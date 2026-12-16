/**
 * Inicio de sesión con Google para el conector público.
 * Flujo: /authorize (consentimiento) → Google → /callback → token MCP para el cliente (Claude, etc.).
 * No usa secreto de cliente: Google devuelve un id_token firmado (OpenID Connect, flujo implícito) y el
 * servidor verifica su firma con las claves públicas de Google, la audiencia, el emisor, la caducidad y el nonce.
 * Sigue las pautas de seguridad de MCP: consentimiento por cliente antes de ir a Google, página que no
 * se puede enmarcar ni falsificar, y state ligado al navegador (lo gestionan los helpers de la librería).
 */
import { AuthorizationError, authorizationErrorRedirect, CimdFetchError, type ConsentDescription, type OAuthHelpers } from "@cloudflare/workers-oauth-provider";
import { verifyGoogleIdToken } from "./google.js";
import { privacyPage, page } from "./pages.js";

export interface Env {
  OAUTH_KV: KVNamespace;
  DB: D1Database;
  OAUTH_PROVIDER: OAuthHelpers;
  GOOGLE_CLIENT_ID: string;
  ASSETS: Fetcher;
}

export interface AuthProps {
  userId: string;
  email?: string;
  name?: string;
}

const escape = (value: string) => value.replace(/[&<>"']/gu, c => `&#${c.charCodeAt(0)};`);

function consentHtml(d: ConsentDescription, handle: string) {
  const name = escape(d.clientName);
  const origin = d.clientDomain
    ? `Publicada por <strong>${escape(d.clientDomain)}</strong>.`
    : "Esta app se registró sola; su nombre no está verificado.";
  return page(
    `Conectar ${name}`,
    `<h1>¿Conectar <em>${name}</em> con Vídeo viral?</h1>
<p>${origin} El acceso se enviará a <strong>${escape(d.redirectHost)}</strong>.</p>
${d.redirectIsLoopback ? "<p class=\"warn\"><strong>Esto envía el acceso a una app de tu ordenador.</strong> Sigue solo si acabas de empezar a conectar desde ella.</p>" : ""}
<p>Podrá guardar y leer <strong>tu</strong> historial de vídeos y estadísticas en este servidor. Nadie más lo ve. Iniciarás sesión con Google; solo se usa tu identificador y tu email.</p>
<form method="post">
  <input type="hidden" name="handle" value="${escape(handle)}">
  ${d.scope.map(s => `<input type="hidden" name="scope" value="${escape(s)}">`).join("")}
  <p class="actions"><button name="decision" value="approve">Continuar con Google</button> <button name="decision" value="deny" class="secondary">Cancelar</button></p>
</form>
<p class="small"><a href="/privacidad">Privacidad</a></p>`
  );
}

function googleAuthorizeUrl(env: Env, redirectUri: string, state: string, nonce: string) {
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  u.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  u.searchParams.set("redirect_uri", redirectUri);
  u.searchParams.set("response_type", "id_token");
  u.searchParams.set("scope", "openid email profile");
  u.searchParams.set("state", state);
  u.searchParams.set("nonce", nonce);
  u.searchParams.set("prompt", "select_account");
  return u.toString();
}

/** Google devuelve el id_token en el fragmento (#) de la URL, que no llega al servidor: esta página lo reenvía por POST. */
function relayPage() {
  return page(
    "Conectando",
    `<h1>Conectando…</h1><p class="muted">Un momento.</p>
<form id="f" method="post"><input type="hidden" name="id_token"><input type="hidden" name="error"></form>
<script>
  var h = new URLSearchParams(location.hash.slice(1));
  var f = document.getElementById("f");
  f.action = "/callback?state=" + encodeURIComponent(h.get("state") || "");
  f.id_token.value = h.get("id_token") || "";
  f.error.value = h.get("error") || (h.get("id_token") ? "" : "no_token");
  history.replaceState(null, "", "/callback");
  f.submit();
</script>`
  );
}

function errorPage(message: string, status = 400) {
  return new Response(page("No se pudo conectar", `<h1>No se pudo conectar</h1><p>${escape(message)}</p><p>Vuelve a tu app y empieza la conexión otra vez.</p>`), {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8" }
  });
}

export async function handleDefault(request: Request, env: Env, home: () => Response): Promise<Response> {
  const url = new URL(request.url);
  const oauth = env.OAUTH_PROVIDER;
  const callbackUrl = `${url.origin}/callback`;

  try {
    if (url.pathname === "/authorize" && request.method === "GET") {
      if (!env.GOOGLE_CLIENT_ID) {
        return errorPage("El servidor aún no tiene configurado el inicio de sesión con Google.", 503);
      }
      const authRequest = await oauth.parseAuthRequest(request);
      const details = await oauth.describeConsent(authRequest);
      const consent = await oauth.beginConsent(authRequest);
      consent.headers.set("Content-Type", "text/html; charset=utf-8");
      return new Response(consentHtml(details, consent.handle), { headers: consent.headers });
    }

    if (url.pathname === "/authorize" && request.method === "POST") {
      const form = await request.formData();
      const handle = String(form.get("handle") ?? "");
      if (form.get("decision") !== "approve") {
        const denied = await oauth.denyConsent(request, handle);
        return new Response(null, { status: 302, headers: denied.headers });
      }
      const approved = await oauth.approveConsent(request, handle, { scope: form.getAll("scope").map(String) });
      const nonce = crypto.randomUUID() + crypto.randomUUID();
      const { state, headers } = await oauth.beginUpstream(approved.request, { data: { nonce }, headers: approved.headers });
      headers.set("Location", googleAuthorizeUrl(env, callbackUrl, state, nonce));
      return new Response(null, { status: 302, headers });
    }

    if (url.pathname === "/callback" && request.method === "GET") {
      return new Response(relayPage(), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
    }

    if (url.pathname === "/callback" && request.method === "POST") {
      const { request: original, data, headers } = await oauth.finishUpstream<{ nonce: string }>(request);
      const form = await request.formData();
      const idToken = String(form.get("id_token") ?? "");
      if (form.get("error") || !idToken) {
        headers.set("Location", authorizationErrorRedirect(original, "access_denied"));
        return new Response(null, { status: 302, headers });
      }
      const google = await verifyGoogleIdToken(idToken, env.GOOGLE_CLIENT_ID, data.nonce);
      const props: AuthProps = { userId: `google_${google.sub}`, email: google.email, name: google.name };
      const { redirectTo } = await oauth.completeAuthorization({
        request: original,
        userId: props.userId,
        metadata: { email: google.email ?? "" },
        scope: original.scope,
        props
      });
      headers.set("Location", redirectTo);
      return new Response(null, { status: 302, headers });
    }

    if (url.pathname === "/privacidad") {
      return new Response(privacyPage(), { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    return home();
  } catch (error) {
    if (error instanceof AuthorizationError && error.redirectTo) return Response.redirect(error.redirectTo, 302);
    if (error instanceof AuthorizationError) return errorPage(error.description ?? "La solicitud ha caducado.");
    if (error instanceof CimdFetchError) return errorPage("No se pudo verificar la app que intenta conectarse.");
    if (error instanceof Error && /^(La identidad|La firma)/u.test(error.message)) return errorPage(error.message, 403);
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    console.error("auth error", url.pathname, request.method, detail, error instanceof Error ? error.stack : "");
    return errorPage(`Error inesperado en ${url.pathname}. Detalle técnico: ${detail}`, 500);
  }
}
