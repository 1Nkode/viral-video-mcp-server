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

### Desarrollo de juegos en Roblox (v2.3.0)
- `roblox_kb_search`: busca (en español o inglés) en una guía de ~840 notas de nivel senior sobre Roblox Studio, Luau, red, DataStores, UI, mundos, iluminación/VFX/audio, animación, jugabilidad, diseño, monetización, live ops, rendimiento, anti-exploits, IA y el MCP de Roblox Studio, Blender, recetario de Luau, marketing y casos de juegos top.
- `roblox_kb_read`: lee una nota completa (paginada), con su código y sus notas enlazadas.
- `roblox_kb_sections`: secciones e índice; empieza por la nota "00 Start Here" (rutas por perfil).
- `roblox_game_media_plan`: icono, miniaturas, tráiler y vídeos para redes de tu juego, uniendo el conector Roblox Studio, Blender y el editor local.
- Conector recomendado nuevo: **Roblox Studio** (MCP oficial integrado en Studio).

La guía viene de **LihFolk Vault V1**, con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); se regenera con `node scripts/build-kb.mjs <carpeta_del_vault> roblox`. Roblox es marca de Roblox Corporation; este proyecto no está afiliado.

## Licencia

El contenido de `kb-public/roblox` es de LihFolk Vault V1 (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/); el resto del código, MIT.

MIT

## Memoria de tus vídeos (v1.2)

El servidor público pide iniciar sesión con Google la primera vez que lo conectas. Así cada persona tiene su propio historial de vídeos y nadie ve los datos de otra.

- `viral_log_video` / `viral_update_stats`: registra un vídeo publicado y sus números (vistas, likes, compartidos, guardados, seguidores…), copiándolos de una captura o escribiéndolos.
- `viral_my_insights`: qué gancho, duración, franja horaria, día y plataforma te funcionan mejor, comparando cada vídeo con tu mediana de vistas en esa plataforma.
- `viral_compare_experiment`: compara dos versiones (A/B) o resubidas del mismo vídeo; responde a "¿compensa subirlo 2 o 3 veces?" con tus datos.
- `viral_council_calibration`: comprueba si el consejo de audiencia acierta con tus resultados reales.
- `viral_delete_my_video` / `viral_delete_all_my_data`: borra un vídeo o todos tus datos.

El inicio de sesión no usa ningún secreto de cliente: Google devuelve una identidad firmada que el servidor verifica con las claves públicas de Google. Solo se guardan tu identificador de Google, tu correo y tu nombre. Política de privacidad: `/privacidad`.

En local (`npm start`), la memoria vive en RAM y se pierde al cerrar; `MEMORY=off` la desactiva.

## Editor de vídeo local (nuevo)

En la carpeta [`editor/`](editor/) hay un segundo MCP que **edita vídeos en tu ordenador**: copia el estilo de un vídeo viral (ritmo de cortes, zooms, subtítulos, música al golpe), quita silencios y muletillas, y exporta en vertical 9:16. Corre en tu PC con ffmpeg y Whisper local: no usa servidores, solo tu límite de Claude. Instrucciones en [editor/README.md](editor/README.md).

## Animación (v1.3)

Herramientas para vídeos animados, con conocimiento actualizado a diciembre de 2026:

- `viral_animation_plan`: elige el estilo según el nicho y el nivel del usuario. Hay 11 estilos, de motion graphics y parallax a personaje 3D, stop motion o anime. Da una lista de planos con tiempos, las etapas que hay que seguir, las herramientas y cómo terminarlo en CapCut, DaVinci, Premiere o Blender.
- `viral_animation_coach`: consejos para la etapa en la que estás, de la idea a la publicación, pasando por rigging, bloqueo, pulido y render. Incluye comprobaciones y soluciones a problemas típicos: pies que patinan, movimiento robótico, mocap que tiembla, render lento, transparencia que no llega al editor.
- `viral_design_brief`: convierte tus preferencias o tus imágenes de referencia en una ficha de diseño, con formas, paleta, proporciones, vistas para pasar la imagen a 3D, poses y prompts.
- `viral_animation_tools`: herramientas por categoría y nivel (imagen a 3D, rigging, bibliotecas de animación, captura de movimiento con IA, editores).
- `viral_blender_script`: siete plantillas de Blender 5.x probadas (texto 3D, producto, logo, parallax, personaje con esqueleto, lienzo 2D y escena base), para ejecutarlas con el conector de Blender o con el editor local.
- `viral_animation_prompt`: el prompt listo para animar cualquier escena en 16 looks (pixel art, pizarra, boceto luminoso, PS2 low poly, cómic, vector plano, línea minimalista, CGI, bloques, 3D explicativo, collage estilo Vox, papel recortado, plastilina, neón, voxel, cine 3D, cómic 3D multiverso, acción TV limpia, 3D pintado a mano, 2D con luz volumétrica y cuaderno de garabatos), para HTML con three.js, HyperFrames, Remotion, Blender o vídeo con IA.
- `viral_animation_principles`: los 12 principios de animación de Disney aplicados a vídeo corto (Blender, código y CapCut), con revisión de tu animación y las novedades de Disney en 2026.
- `viral_open_source_repos`: repositorios de GitHub para animar, diseñar y editar (motores de vídeo por código, skills, add-ons de Blender, rigging con IA, subtítulos), con su licencia.
- `viral_connection_check`: se ejecuta al empezar cada conversación. Comprueba si tienes conectado lo imprescindible (editor local, Blender y Adobe o Canva) y, si falta algo, te pide que lo conectes con los pasos exactos antes de seguir. Las herramientas que funcionan mejor con un conector también te lo recuerdan.
- `viral_connect_setup`: bienvenida. Te hace 4 preguntas (qué quieres hacer, presupuesto, dispositivo y app de Claude) y te dice qué conectores añadir, gratis y de pago (Blender, Adobe, Canva, Figma, Google Stitch, Descript, ElevenLabs, DaVinci, After Effects, Krita, Inkscape, ComfyUI…), con los pasos.
- `viral_drawing_style`: lenguaje de formas, línea de acción, silueta y 10 estilos de dibujo (minimalista, detallista, cómic, línea clara, manga, cartoon, vector, 3D toon, acuarela, boceto); ficha de personaje con su esqueleto y prompt.
- `viral_design_md`: crea el DESIGN.md de tu marca (formato abierto de Google Labs) para que webs, miniaturas y vídeos compartan colores, tipografía y movimiento; avisa de contrastes bajos.
- `viral_learning_path`: dónde aprender a dibujar, animar, usar Blender, editar y contar historias (Pixar in a Box, Blender Studio, Blender Guru, Toon Boom, DaVinci Resolve, School of Motion, Drawabox, Proko…), con precio, nivel e idioma, y una ruta de 4 semanas por tema.
- `viral_film_techniques`: técnicas de películas y series de animación premiadas (KPop Demon Hunters, Flow, El chico y la garza, El viaje de Chihiro, Spider-Verse, Pinocho de del Toro, Pixar, Robot salvaje, El Gato con Botas, Klaus, Arcane, Los Mitchell) explicadas y aplicadas a Blender, CapCut y código. Solo técnicas, nunca personajes.
- `viral_pro_techniques`: edición profesional por áreas: montaje (regla de seis de Murch, corte en la acción, J/L, match cut, encuadre centrado), retención, color (scopes, línea de piel), iluminación, sombras, composición (light wrap, grano, negros), sonido y acabado.
- `viral_polish_review`: describe tu edición y te da una nota y las mejoras por prioridad antes de publicar.
- `viral_tech_specs`: especificaciones por plataforma, resoluciones, fps, códecs y audio, texturas PBR, render en Blender 5 y recetas de After Effects.
- `viral_marketing_playbook`: qué vídeo hacer según lo que sabe tu público, estructuras de guion, formatos de anuncio y cómo probarlos.
- `viral_image_prompt`: prompt listo para generar imágenes con IA (miniatura, anuncio, personaje, fondo, producto, póster, textura) y qué generador usar.
- Prompt `configurar_mi_estudio`: la bienvenida en un clic.
- Guías nuevas: `animacion_estilos`, `blender_personajes`, `interoperabilidad`, `curvas_animacion` y `recetas_virales`.
