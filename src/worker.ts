/**
 * Punto de entrada para Cloudflare Workers (gratis, global, sin servidor que mantener).
 * Despliegue: npx wrangler deploy
 */
import { createMcpHandler } from "@modelcontextprotocol/server";
import { createServer, SERVER_NAME, SERVER_VERSION } from "./server.js";

const handler = createMcpHandler(createServer);

export default {
  async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === "/mcp") return handler.fetch(request);
    if (pathname === "/" && request.method === "GET") {
      return Response.json({ name: SERVER_NAME, version: SERVER_VERSION, mcp_endpoint: "/mcp", status: "ok" });
    }
    return new Response("Not found. The MCP endpoint is /mcp", { status: 404 });
  }
};
