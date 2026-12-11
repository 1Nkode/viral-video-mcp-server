/**
 * Servidor público en Cloudflare Workers.
 * - /mcp: endpoint MCP protegido con OAuth (inicio de sesión con Google). Cada usuario tiene su memoria privada en D1.
 * - /authorize, /callback: flujo de inicio de sesión.
 * - /, /privacidad: páginas públicas.
 */
import { OAuthProvider, type OAuthResourceContext } from "@cloudflare/workers-oauth-provider";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { createServer, SERVER_VERSION } from "../server.js";
import { D1Store, type D1Like } from "../store.js";
import { handleDefault, type AuthProps, type Env } from "./auth.js";
import { homePage, PUBLIC_URL } from "./pages.js";

const mcpApi = {
  async fetch(request: Request, env: Env, ctx: OAuthResourceContext<AuthProps>): Promise<Response> {
    const userId = ctx.props?.userId;
    if (!userId) return new Response("Unauthorized", { status: 401 });
    const store = new D1Store(env.DB as unknown as D1Like);
    const handler = createMcpHandler(() => createServer({ store, userId }));
    return handler.fetch(request);
  }
};

const home = () => new Response(homePage(SERVER_VERSION), { headers: { "Content-Type": "text/html; charset=utf-8" } });

export default new OAuthProvider<Env>({
  apiRoute: "/mcp",
  apiHandler: mcpApi as never,
  defaultHandler: { fetch: (request: Request, env: Env) => handleDefault(request, env, home) } as never,
  authorizeEndpoint: "/authorize",
  tokenEndpoint: "/oauth/token",
  clientRegistrationEndpoint: "/register",
  clientIdMetadataDocumentEnabled: true,
  scopesSupported: ["mcp"],
  requiredScopes: ["mcp"],
  resourceMetadata: {
    resource: `${PUBLIC_URL}/mcp`,
    authorization_servers: [PUBLIC_URL],
    resource_name: "Vídeo viral MCP"
  }
});
