# viral-video-mcp-server

Servidor MCP con las reglas de vídeo viral de 2026 para TikTok, Instagram Reels y YouTube Shorts. Da a cualquier asistente de IA (Claude, ChatGPT, Cursor…) fichas por nicho, hooks, análisis de guion y planes de edición segundo a segundo. Todo el contenido está en español.

Es la **capa de conocimiento**: no edita vídeos, no guarda datos y no llama a servicios externos. Por eso no necesita claves ni cuentas.

## Herramientas

| Herramienta | Qué hace |
| --- | --- |
| `viral_get_niche_playbook` | Ficha de un nicho: duración, estilo, hook, estructura, edición, sonido, color, errores |
| `viral_recommend_length` | Duración recomendada por plataforma y nicho, límite del hook y retención objetivo |
| `viral_generate_hooks` | Hooks para un tema, ordenados por los tipos que mejor funcionan en el nicho |
| `viral_analyze_script` | Puntúa un guion o transcripción (0–100): hook, duración, muletillas, bucles, revelación temprana |
| `viral_build_edit_plan` | Plan de edición Hook–Progresión–Clímax con cortes al beat (si das el BPM) |
| `viral_prepublish_checklist` | Checklist de 14 puntos con puntuación ponderada |
| `viral_council_convene` | Convoca el **consejo de audiencia**: 8–9 perfiles (scroller impaciente, fan del nicho, novato, el que comparte, escéptico, comprador, un perfil propio del nicho, el cliente/marca y el algoritmo) que juzgan el vídeo desde su punto de vista |
| `viral_council_verdict` | Junta los votos del consejo en un veredicto ponderado según el objetivo (alcance, seguidores, ventas o cliente): potencial 0–100, publicar/ajustar/rehacer, punto más débil y mejoras por prioridad |
| `viral_get_guide` | Secciones de la guía: reglas, HPC, ritmo, estilos, animación, color, audio, exportación, Blender, IA |

Nichos: `comida`, `fitness`, `vlog`, `historias`, `educacion`, `anuncios_app`. Plataformas: `tiktok`, `reels`, `shorts`.

También incluye **recursos** (`viral://guia/...`, `viral://nicho/...`) y tres **prompts**: `crear_video_viral`, `revisar_mi_video` y `consejo_de_audiencia`.

## Publicarlo (gratis) en Cloudflare Workers

Es la opción recomendada: gratis, rápida en todo el mundo y sin servidor que mantener. El resultado es una URL pública tipo `https://viral-video-mcp-server.<tu-cuenta>.workers.dev/mcp`.

**Opción A, desde tu ordenador (Windows, Mac o Linux):**

1. Instala [Node.js](https://nodejs.org) 20 o superior.
2. En la carpeta del proyecto, abre una terminal y ejecuta:
   ```
   npm install
   npx wrangler login
   npx wrangler deploy
   ```
3. Copia la URL que aparece al final y añade `/mcp`.

**Opción B, sin instalar nada:** sube esta carpeta a un repositorio de GitHub y, en el panel de Cloudflare, ve a *Workers & Pages → Create → Import a repository*. Cloudflare lo despliega solo cada vez que cambies el código.

**Otras opciones:** cualquier servicio que ejecute Node.js o Docker (Render, Railway, Fly.io, un VPS). Incluye `Dockerfile`. Arranca con `npm run build && npm start` y escucha en `PORT` (3000 por defecto). Si quieres limitar los dominios aceptados, define `ALLOWED_HOSTS=mcp.tudominio.com`.

## Conectarlo

**Claude (web, escritorio y móvil):** *Customize → Connectors → + Add → Add custom connector* y pega la URL terminada en `/mcp`. Una vez añadido, funciona en todos tus dispositivos.

**Claude Desktop, Cursor u otros clientes locales sin desplegar nada:**

```json
{
  "mcpServers": {
    "viral-video": {
      "command": "node",
      "args": ["C:\\ruta\\a\\viral-video-mcp-server\\dist\\index.js"],
      "env": { "TRANSPORT": "stdio" }
    }
  }
}
```

## Desarrollo

```
npm install
npm run build
npm run smoke        # prueba todas las herramientas por stdio y por HTTP
npx wrangler dev     # prueba la versión de Cloudflare en local
npx @modelcontextprotocol/inspector node dist/index.js   # explorador visual (con TRANSPORT=stdio)
```

Estructura:

- `src/knowledge.ts`: la base de conocimiento (fichas, reglas, plantillas de hook, guías). Para actualizar las reglas, edita este archivo.
- `src/analysis.ts`: cálculos (duración, hooks, análisis de guion, plan de edición, checklist).
- `src/server.ts`: registro de herramientas, recursos y prompts.
- `src/index.ts`: entrada para Node (HTTP o stdio). `src/worker.ts`: entrada para Cloudflare Workers.

## Privacidad

El servidor no guarda nada: cada petición se procesa en memoria y se descarta. No usa cookies, cuentas ni analítica.

## Licencia

MIT
