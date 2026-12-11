#!/usr/bin/env node
/**
 * Editor de vídeo viral (MCP local por stdio). Se configura en Claude Desktop como servidor local:
 *   { "command": "npx", "args": ["-y", "viral-video-editor-mcp"] }  o  node <ruta>/dist/index.js
 */
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createEditorServer, EDITOR_NAME, EDITOR_VERSION } from "./server.js";

serveStdio(createEditorServer);
console.error(`${EDITOR_NAME} ${EDITOR_VERSION} running on stdio`);
