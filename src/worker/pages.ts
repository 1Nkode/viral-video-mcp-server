/** Páginas HTML del servidor público: portada, consentimiento y privacidad. */

export const PUBLIC_URL = "https://viral-video-mcp-server.nksleepp.workers.dev";

export function page(title: string, body: string) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Vídeo viral MCP</title>
<style>
  :root { color-scheme: light dark; --fg:#1a1a1a; --muted:#666; --bg:#faf9f7; --card:#fff; --accent:#e4572e; --line:#e6e3de; }
  @media (prefers-color-scheme: dark) { :root { --fg:#f2f0ec; --muted:#a8a39b; --bg:#151413; --card:#1f1d1b; --line:#34312d; } }
  * { box-sizing: border-box; }
  body { margin:0; font:16px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; background:var(--bg); color:var(--fg); }
  main { max-width: 640px; margin: 0 auto; padding: 48px 20px 64px; }
  h1 { font-size: 1.6rem; line-height:1.25; margin:0 0 16px; }
  h2 { font-size: 1.1rem; margin: 28px 0 8px; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:24px; }
  .brand { font-weight:700; letter-spacing:.02em; color:var(--accent); margin-bottom:20px; }
  code { background: color-mix(in srgb, var(--accent) 10%, transparent); padding: 2px 6px; border-radius: 6px; font-size: .92em; word-break: break-all; }
  button { font: inherit; font-weight:600; padding: 10px 18px; border-radius: 10px; border: 0; background: var(--accent); color: #fff; cursor: pointer; }
  button.secondary { background: transparent; color: var(--fg); border: 1px solid var(--line); }
  .actions { display:flex; gap:10px; flex-wrap:wrap; margin-top:20px; }
  .warn { border-left: 3px solid var(--accent); padding-left: 12px; }
  .small, .muted { color: var(--muted); font-size: .9rem; }
  a { color: var(--accent); }
  li { margin: 4px 0; }
</style>
</head>
<body><main><div class="brand">▶ Vídeo viral MCP</div><div class="card">${body}</div></main></body>
</html>`;
}

export function homePage(version: string) {
  return page(
    "Inicio",
    `<h1>Tu asistente para vídeos virales</h1>
<p>Servidor MCP gratuito para TikTok, Instagram Reels y YouTube Shorts: fichas por nicho, hooks, análisis de guion, planes de edición, un consejo de audiencia que juzga tu vídeo antes de publicarlo, y una memoria privada que aprende de tus estadísticas.</p>
<h2>Cómo conectarlo</h2>
<ol>
  <li>En Claude: <strong>Personalizar → Conectores → Añadir conector personalizado</strong>.</li>
  <li>Pega esta URL: <code>${PUBLIC_URL}/mcp</code></li>
  <li>Inicia sesión con Google cuando te lo pida.</li>
</ol>
<p class="small">Versión ${version} · <a href="/privacidad">Privacidad</a> · <a href="https://github.com/1Nkode/viral-video-mcp-server">Código</a></p>`
  );
}

export function privacyPage() {
  return page(
    "Privacidad",
    `<h1>Privacidad</h1>
<p class="muted">Última actualización: diciembre de 2026</p>
<h2>Qué se guarda</h2>
<ul>
  <li>De tu cuenta de Google: un identificador anónimo, tu email y tu nombre. No se pide acceso a nada más (ni correo, ni Drive, ni contactos).</li>
  <li>Los vídeos y estadísticas que tú registras desde tu asistente: títulos, hooks, fechas, duración y métricas.</li>
</ul>
<h2>Para qué</h2>
<p>Solo para calcular qué te funciona y mostrártelo a ti. Tus datos no se comparten, no se venden y no se usan para entrenar ningún modelo. Ningún otro usuario puede verlos.</p>
<h2>Dónde</h2>
<p>En Cloudflare (Workers, D1 y KV). Las credenciales de sesión se guardan cifradas.</p>
<h2>Borrar tus datos</h2>
<p>Pídeselo a tu asistente: la herramienta <code>viral_delete_all_my_data</code> borra todo tu historial al momento. Para revocar el acceso, quita el conector de tu asistente y retira la app en <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>.</p>
<h2>Contacto</h2>
<p>Abre un issue en <a href="https://github.com/1Nkode/viral-video-mcp-server/issues">GitHub</a>.</p>`
  );
}
