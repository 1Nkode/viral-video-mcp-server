#!/usr/bin/env node
/**
 * Punto de entrada para Node.js.
 * - TRANSPORT=stdio  → servidor local (Claude Desktop, Cursor…)
 * - por defecto      → Streamable HTTP en /mcp (servidor público)
 *
 * Variables:
 *   PORT           Puerto HTTP (por defecto 3000)
 *   HOST           Dirección de escucha (por defecto 0.0.0.0; usa 127.0.0.1 en local)
 *   ALLOWED_HOSTS  Lista separada por comas de dominios aceptados (p. ej. mcp.midominio.com)
 */
import { createMcpExpressApp } from "@modelcontextprotocol/express";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createServer, SERVER_NAME, SERVER_VERSION } from "./server.js";
import { MemoryStore } from "./store.js";
import { readFile } from "node:fs/promises";
import { makeKbSource } from "./kb.js";

// En Node la memoria es local y temporal (se borra al reiniciar), con un único usuario "local".
// Desactívala con MEMORY=off. La versión pública (Cloudflare) usa D1 y login con Google.
const store = process.env.MEMORY === "off" ? undefined : new MemoryStore();
const kbRoot = new URL("../kb-public/", import.meta.url);
const kb = makeKbSource(path => readFile(new URL(path.split("/").map(encodeURIComponent).join("/"), kbRoot), "utf8"));
const factory = () => createServer({ store, userId: "local", kb });

if (process.env.TRANSPORT === "stdio") {
  serveStdio(factory);
  console.error(`${SERVER_NAME} ${SERVER_VERSION} running on stdio`);
} else {
  const host = process.env.HOST ?? "0.0.0.0";
  const allowedHosts = process.env.ALLOWED_HOSTS?.split(",").map(h => h.trim()).filter(Boolean);
  const app = createMcpExpressApp({ host, ...(allowedHosts?.length ? { allowedHosts } : {}) });

  const handler = createMcpHandler(factory, {
    onerror: (error: unknown) => console.error("MCP handler error:", error)
  });
  const nodeHandler = toNodeHandler(handler);

  app.all("/mcp", (req, res) => void nodeHandler(req, res, req.body));
  app.get("/", (_req, res) => {
    res.json({ name: SERVER_NAME, version: SERVER_VERSION, mcp_endpoint: "/mcp", status: "ok" });
  });

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, host, () => {
    console.error(`${SERVER_NAME} ${SERVER_VERSION} listening on http://${host}:${port}/mcp`);
  });
}
