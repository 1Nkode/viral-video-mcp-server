# Editor de vídeo viral (MCP local)

Editor que funciona **en tu ordenador** y que Claude maneja por ti: copia el estilo de un vídeo viral que te guste y lo aplica a tus grabaciones, convierte imágenes en vídeo, anima con Blender y exporta a CapCut, DaVinci o Premiere.

- **Copia el estilo de una referencia:** mide la duración de los planos, el ritmo de cortes, si los cortes van al golpe de la música (BPM) y la velocidad de la voz. Claude mira los fotogramas para copiar el estilo de los subtítulos.
- **Cortes automáticos:** quita silencios y muletillas ("eh", "em", "o sea"…) y disimula los saltos con zooms.
- **Subtítulos animados:** palabra a palabra, con la palabra que suena resaltada.
- **Música al ritmo:** detecta el BPM, pone los cortes y zooms en el golpe y baja la música cuando hablas.
- **Exporta en vertical 9:16** (1080x1920), listo para TikTok, Reels y Shorts.

No sube nada a internet: ffmpeg y la transcripción (Whisper) corren en tu equipo, así que no gasta servidores de nadie. Solo usa tu límite de Claude. Lo único que se descarga, una vez, es el modelo de transcripción (~150 MB).

Combinado con el conector público **Vídeo viral** (`https://viral-video-mcp-server.nksleepp.workers.dev/mcp`), el consejo de audiencia revisa el plan antes de renderizar.

## Instalación

Necesitas [Node.js](https://nodejs.org) 20 o superior.

**Windows:** descarga el repositorio, entra en `editor` y haz doble clic en `instalar.bat`.

**Mac / Linux / Windows con terminal:**

```bash
git clone https://github.com/1Nkode/viral-video-mcp-server
cd viral-video-mcp-server/editor
npm install
npm run build
```

Después añádelo a Claude Desktop: **Configuración → Desarrollador → Editar configuración** y pega esto dentro de `"mcpServers"`, cambiando la ruta por la tuya:

```json
"video-editor": {
  "command": "node",
  "args": ["C:\\Users\\TU_USUARIO\\Documents\\viral-video-editor\\dist\\index.js"]
}
```

Reinicia Claude Desktop. En un chat nuevo prueba: *"Comprueba que el editor funciona"*.

## Cómo se usa

1. *"Analiza este vídeo viral y guarda su estilo como `recetas_rapidas`: C:\Users\yo\Videos\viral.mp4"*
2. *"Edita C:\Users\yo\Videos\toma1.mp4 con el estilo `recetas_rapidas` y la canción C:\Users\yo\Music\beat.mp3, que dure 30 segundos"*
3. Claude te enseña el plan (guion final con tiempos) y, si tienes el conector Vídeo viral, lo pasa por el consejo de audiencia.
4. Primero hace una vista previa rápida y después la versión final, que se guarda junto a tu vídeo como `*_editado.mp4`.

Estilos incluidos: `rapido_tiktok`, `storytime`, `vlog_tranquilo`, `tutorial_claro`, `anuncio_app`.

## Herramientas

| Herramienta | Qué hace |
|---|---|
| `editor_check_setup` | Comprueba ffmpeg, subtítulos y dónde se guardan los datos |
| `editor_list_styles` | Lista los estilos incluidos y los tuyos |
| `editor_analyze_reference` | Saca el estilo de un vídeo de referencia y devuelve fotogramas |
| `editor_save_style` | Guarda un estilo (desde una referencia o desde otro estilo) |
| `editor_analyze_footage` | Transcribe tus grabaciones y marca silencios y muletillas |
| `editor_plan_edit` | Crea el plan: cortes, zooms, subtítulos y música |
| `editor_render` | Renderiza el plan (vista previa rápida o versión final) |
| `editor_images_to_video` | Convierte fotos o ilustraciones en vídeo con zoom suave y cortes al ritmo |
| `editor_blender_render` | Renderiza en segundo plano una plantilla de Blender (texto 3D, producto, logo, parallax, personaje, lienzo 2D) |
| `editor_export` | SRT, línea de tiempo OTIO, subtítulos transparentes (MOV ProRes 4444 / WebM) y kit para CapCut |
| `editor_open_file` | Abre el vídeo resultante |

Los estilos, planes y transcripciones se guardan en `~/.viral-video-editor` (en Windows, `C:\Users\TU_USUARIO\.viral-video-editor`).

## Animación con Blender

Si tienes Blender 5.1 o superior instalado, `editor_blender_render` renderiza en segundo plano plantillas probadas:

- `texto_cinetico`: frases en 3D palabra a palabra, sincronizadas con los subtítulos;
- `producto_giratorio`: tu modelo de Tripo o Meshy, o un móvil de ejemplo con tu pantalla;
- `logo_rebote`: logo o sticker con squash & stretch, con fondo transparente;
- `parallax_imagenes`: tus imágenes en capas con profundidad, con texto opcional detrás del objeto de delante;
- `personaje_animado`: personaje con esqueleto de Mixamo, Tripo, Meshy o AccuRIG, con sus animaciones encadenadas;
- `lienzo_2d`: Grease Pencil listo para dibujar en vertical;
- `escena_vertical`: escena base.

Con fondo transparente salen como MOV ProRes 4444 + WebM + PNG, para ponerlos encima en CapCut, DaVinci o Premiere. Los mismos scripts los da el conector público (`viral_blender_script`) para ejecutarlos en tu Blender abierto con el conector de Blender.

## Llevarlo a otras apps

- **CapCut:** `editor_export` con `capcut_kit` crea una carpeta con el vídeo, `subtitulos.srt` (Subtítulos → Importar, en escritorio y web), subtítulos animados transparentes y un `LEEME.txt` con los pasos.
- **DaVinci Resolve / Premiere Pro (25.6+):** `otio` exporta la línea de tiempo (cortes y música; los zooms y subtítulos van aparte en SRT o en la capa transparente).

## Variables opcionales

- `BLENDER_PATH`: ruta de `blender.exe` si no se encuentra solo.

- `FFMPEG_PATH` / `FFPROBE_PATH`: usar tu propio ffmpeg en vez del incluido.
- `WHISPER_MODEL`: otro modelo de transcripción (por defecto `onnx-community/whisper-base_timestamped`; `onnx-community/whisper-small_timestamped` es más preciso y más lento).
- `VIRAL_EDITOR_HOME`: otra carpeta para los datos.

## Pruebas

```bash
npm test -- /ruta/a/media   # necesita music.wav, reference.mp4, footage.mp4 (+ .transcript.json) y broll.mp4
```
