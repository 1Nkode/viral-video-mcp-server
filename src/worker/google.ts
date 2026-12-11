/** Verificación de identidades de Google (id_token de OpenID Connect) sin secreto de cliente. */

const fromB64url = (s: string) => Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/") + "=".repeat((4 - (s.length % 4)) % 4)), c => c.charCodeAt(0));

export interface GoogleIdentity {
  sub: string;
  email?: string;
  name?: string;
}

/** Verifica un id_token de Google: firma RS256 con sus claves públicas, audiencia, emisor, caducidad y nonce. */
export async function verifyGoogleIdToken(token: string, clientId: string, nonce: string): Promise<GoogleIdentity> {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("La identidad de Google no tiene un formato válido.");
  const header = JSON.parse(new TextDecoder().decode(fromB64url(parts[0]))) as { kid?: string; alg?: string };
  if (header.alg !== "RS256" || !header.kid) throw new Error("La identidad de Google usa un algoritmo no válido.");
  const jwks = (await (await fetch("https://www.googleapis.com/oauth2/v3/certs", { cf: { cacheTtl: 3600 } } as RequestInit)).json()) as {
    keys: (JsonWebKey & { kid: string })[];
  };
  const jwk = jwks.keys.find(k => k.kid === header.kid);
  if (!jwk) throw new Error("La identidad de Google está firmada con una clave desconocida.");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, fromB64url(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  if (!valid) throw new Error("La firma de la identidad de Google no es válida.");
  const p = JSON.parse(new TextDecoder().decode(fromB64url(parts[1]))) as {
    sub: string; email?: string; name?: string; aud: string; iss: string; exp: number; nonce?: string;
  };
  const now = Math.floor(Date.now() / 1000);
  if (p.aud !== clientId) throw new Error("La identidad de Google no corresponde a esta app.");
  if (p.iss !== "https://accounts.google.com" && p.iss !== "accounts.google.com") throw new Error("La identidad no la emitió Google.");
  if (p.exp < now - 60) throw new Error("La identidad de Google ha caducado.");
  if (!p.nonce || p.nonce !== nonce) throw new Error("La identidad de Google no corresponde a este inicio de sesión.");
  return { sub: p.sub, email: p.email, name: p.name };
}

