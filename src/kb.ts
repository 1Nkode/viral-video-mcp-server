/**
 * Base de conocimiento de desarrollo de juegos en Roblox, construida desde el vault "LihFolk Vault V1"
 * (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/). Las notas están en inglés; las herramientas
 * aceptan búsquedas en español o inglés. Se sirven desde kb-public/roblox (archivos estáticos en Cloudflare,
 * o el disco en Node), y se regeneran con scripts/build-kb.mjs.
 */
import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";

export const KB_ATTRIBUTION =
  "Fuente: LihFolk Vault V1, licencia CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Datos de Roblox revisados en octubre de 2026: comprueba precios, pagos y políticas en create.roblox.com. Roblox es marca de Roblox Corporation; este MCP no está afiliado.";

export interface KbNote {
  id: string;
  t: string; // título
  s: string; // sección (carpeta)
  f: "md" | "txt";
  g: string; // etiquetas
  h: string; // encabezados
  d: string; // primer párrafo
  k: string; // palabras clave
  l: string[]; // enlaces [[...]]
  n: number; // tamaño en caracteres
}
export interface KbIndex {
  kb: string;
  built: string;
  count: number;
  notes: KbNote[];
}
export interface KbSource {
  index(): Promise<KbIndex>;
  note(file: string): Promise<string>;
}

/** Lee la base desde una función que devuelve el texto de una ruta relativa (disco o assets). */
export function makeKbSource(read: (path: string) => Promise<string>, kb = "roblox"): KbSource {
  let cached: Promise<KbIndex> | undefined;
  return {
    index: () => (cached ??= read(`${kb}/index.json`).then(t => JSON.parse(t) as KbIndex).catch(e => { cached = undefined; throw e; })),
    note: file => read(`${kb}/notes/${file}`)
  };
}

// ----------------------------------------------------------------- búsqueda

const deaccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Términos en español → inglés, porque las notas están en inglés. */
const ES_EN: Record<string, string> = {
  guardar: "datastore save", datos: "data datastore", tienda: "shop", comprar: "purchase", compras: "purchases monetization",
  dinero: "monetization robux devex", ganar: "monetization earn", monetizar: "monetization", monetizacion: "monetization",
  animacion: "animation", animar: "animation animator", animaciones: "animation", esqueleto: "rig skeleton", rig: "rig",
  iluminacion: "lighting", luz: "lighting light", luces: "lighting", sombras: "shadows lighting", efectos: "vfx effects particles",
  particulas: "particles", sonido: "audio sound", musica: "music audio", interfaz: "ui gui", menu: "ui menu gui", boton: "button ui",
  botones: "button ui", pantalla: "screen gui", jugador: "player", jugadores: "players", enemigo: "enemy npc", enemigos: "enemies npc",
  arma: "weapon", armas: "weapons", combate: "combat melee", espada: "sword melee", disparos: "shooting gun", coche: "vehicle car",
  coches: "vehicles", vehiculo: "vehicle", fisica: "physics", mapa: "map level", nivel: "level", niveles: "levels design",
  mundo: "world terrain", terreno: "terrain", modelo: "model modeling", modelar: "modeling", texturas: "textures pbr", textura: "texture",
  materiales: "materials", trucos: "exploit cheat", hackers: "exploiters exploit", seguridad: "security anti exploit", hack: "exploit",
  errores: "bugs debugging errors", error: "error debugging", lag: "performance lag", rendimiento: "performance optimization",
  optimizar: "optimization performance", publicar: "publishing publish", lanzamiento: "launch", lanzar: "launch publish",
  marketing: "marketing", anuncios: "ads advertising", anuncio: "ad advertising", miniatura: "thumbnail", miniaturas: "thumbnails",
  icono: "icon", video: "video trailer", trailer: "trailer video", jugabilidad: "gameplay", diseno: "design", inventario: "inventory",
  misiones: "quests", mision: "quest", tutorial: "onboarding tutorial ftue", retencion: "retention", progresion: "progression",
  economia: "economy", objetos: "items", mascotas: "pets", carreras: "racing", tycoon: "tycoon", simulador: "simulator", obby: "obby",
  terror: "horror", historia: "narrative story", dialogo: "dialogue", personaje: "character avatar", personajes: "characters avatars",
  avatar: "avatar", ropa: "clothing ugc layered", accesorios: "accessories ugc", ia: "ai agent", agente: "agent ai", agentes: "agents ai",
  multijugador: "multiplayer", servidor: "server", cliente: "client", red: "network networking", remotos: "remoteevents remotes",
  procedural: "procedural generation", aleatorio: "random procedural", matematicas: "math vector cframe", vectores: "vector math",
  camara: "camera", accesibilidad: "accessibility", equipo: "team collaboration", comunidad: "community", moderacion: "moderation",
  negocio: "business", empleo: "careers jobs", plugin: "plugin", plugins: "plugins", graficos: "graphics", sensacion: "game feel juice",
  impacto: "hit impact feedback juice", eventos: "events live ops", temporada: "season live ops", pase: "pass gamepass", voxel: "voxel",
  estilizado: "stylised stylized", "2d": "2d", principiante: "start beginner fundamentals", empezar: "start beginner", aprender: "start learn"
};

export function expandQuery(q: string): string[] {
  const words = deaccent(q).match(/[a-z0-9]+/g) ?? [];
  const out = new Set<string>();
  for (const w of words) {
    if (w.length > 1) out.add(w);
    const tr = ES_EN[w];
    if (tr) for (const x of tr.split(" ")) out.add(x);
  }
  return [...out];
}

export interface KbHit { note: KbNote; score: number }

export function searchKb(idx: KbIndex, query: string, opts: { section?: string; limit?: number } = {}): KbHit[] {
  const terms = expandQuery(query);
  if (!terms.length) return [];
  const phrase = deaccent(query).trim();
  const sec = opts.section ? deaccent(opts.section) : undefined;
  const hits: KbHit[] = [];
  for (const n of idx.notes) {
    if (sec && !deaccent(n.s).includes(sec)) continue;
    const title = deaccent(n.t), head = deaccent(n.h), tags = deaccent(n.g), desc = deaccent(n.d);
    const kw = n.k.split(" ");
    let score = 0, matched = 0;
    for (const t of terms) {
      let s = 0;
      if (title.includes(t)) s += 10;
      if (tags.includes(t)) s += 4;
      if (head.includes(t)) s += 3;
      const pos = kw.indexOf(t);
      if (pos >= 0) s += 4 * (1 - pos / 50);
      else if (kw.some(k => k.startsWith(t) && t.length > 3)) s += 1;
      if (desc.includes(t)) s += 1;
      if (s > 0) matched++;
      score += s;
    }
    if (!score) continue;
    score *= 0.5 + matched / terms.length; // premia cubrir todos los términos
    if (phrase.length > 4 && title.includes(phrase)) score += 15;
    if (/start here/i.test(n.t)) score += 1;
    hits.push({ note: n, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, opts.limit ?? 8);
}

export function findNote(idx: KbIndex, ref: string): KbNote | undefined {
  const r = deaccent(ref.trim().replace(/^\[\[|\]\]$/g, "").replace(/\.md$/i, ""));
  return (
    idx.notes.find(n => n.id === r) ??
    idx.notes.find(n => deaccent(n.t) === r) ??
    idx.notes.find(n => deaccent(n.t).startsWith(r)) ??
    searchKb(idx, ref, { limit: 1 })[0]?.note
  );
}

// ----------------------------------------------------------------- Roblox + vídeo

export const ROBLOX_MEDIA = {
  especificaciones: [
    "Icono del juego: cuadrado, plantilla de 512×512 px; tiene que leerse bien en pequeño (una idea, un personaje o un objeto, mucho contraste).",
    "Miniaturas (thumbnails): 16:9, ideal 1920×1080 px; varias activas para que Roblox personalice cuál ve cada jugador en Inicio.",
    "Vídeo en miniaturas: gratis con cupo de 3 subidas al mes; debe mostrar juego real sin alteraciones engañosas (se puede poner el logo). No se ve en Xbox, PlayStation ni VR.",
    "Métricas para decidir: impresiones por miniatura y tasa de juego cualificada por miniatura (Creator Dashboard). Prueba miniaturas nuevas con cada actualización grande y luego no las toques hasta la siguiente."
  ],
  flujo_trailer: [
    "1. Guion con viral_analyze_script / viral_generate_hooks: el gancho es el momento más espectacular del juego en los 2 primeros segundos.",
    "2. Graba en Roblox Studio: con el conector Roblox Studio Claude puede iniciar la prueba (start_stop_play), mover al personaje y grabar (video_capture / screen_capture). Usa una cámara scriptada para planos limpios.",
    "3. Escenas de héroe en Blender: exporta el mapa o los modelos y anímalos con viral_blender_script para planos cinematográficos (sin HUD).",
    "4. Edita con el editor local: cortes al ritmo, subtítulos y versiones 9:16 (TikTok, Reels, Shorts) y 16:9 (miniatura de vídeo en Roblox).",
    "5. Pulido con viral_polish_review y portada con viral_image_prompt (respeta la estética real del juego).",
    "6. Publica, apunta estadísticas con viral_log_video y compara miniaturas en el Creator Dashboard."
  ],
  ideas_de_videos: [
    "Devlog en serie: 'día X haciendo mi juego de Roblox' (proceso + resultado, ideal para crecer desde cero).",
    "Antes/después de una mecánica o del mapa (iluminación, VFX, game feel).",
    "Reto o momento épico de jugadores reales (con permiso; nada de nombres de usuario de menores en pantalla).",
    "Tutorial corto de Luau o de Studio (gancho: 'esto en 30 segundos').",
    "Tráiler de actualización con cuenta atrás al evento en vivo."
  ],
  reglas: [
    "Todo contenido debe cumplir las Community Standards de Roblox y la política de anuncios de vídeo; nada de clickbait engañoso.",
    "Usa música del catálogo de Roblox dentro de Roblox; fuera (TikTok/YouTube) usa música con licencia para esa plataforma.",
    "No uses personajes, logos ni nombres de otros juegos o marcas.",
    "La audiencia incluye menores: nada de presión para comprar ni promesas de Robux gratis."
  ]
};

// ----------------------------------------------------------------- herramientas

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });
const fail = (t: string) => ({ content: [{ type: "text" as const, text: t }], isError: true });
const line = (n: KbNote) => `- **${n.t}** (\`${n.id}\`, ${n.s}) — ${n.d.slice(0, 160)}${n.d.length > 160 ? "…" : ""}`;

export function registerRobloxTools(server: McpServer, kb: KbSource) {
  const load = async () => {
    try {
      return await kb.index();
    } catch {
      return undefined;
    }
  };
  const unavailable = () => fail("La base de conocimiento de Roblox no está disponible ahora mismo. Inténtalo de nuevo en un momento.");

  server.registerTool(
    "roblox_kb_search",
    {
      title: "Buscar en la guía de Roblox",
      description: `Search the Roblox game-development knowledge base (≈840 senior-level notes, English, checked Oct 2026): Studio, Luau, networking, DataStores, UI, world building, lighting/VFX/audio, animation, gameplay, game design, monetization, live ops, performance, anti-exploit, AI tools and the Roblox Studio MCP, Blender pipelines, worked builds, Luau cookbook, marketing and top-game case studies.

Query in Spanish or English (Spanish terms are translated). Returns note ids; read one with roblox_kb_read. Use this BEFORE writing Luau or advising on Roblox so the answer follows the note.
Example: "guardar inventario con DataStore" or "anti exploit remote validation".`,
      inputSchema: z.strictObject({
        query: z.string().min(2).max(200).describe("What to look for"),
        section: z.string().max(60).optional().describe("Optional section filter, e.g. 'Luau Cookbook', 'Animation', 'Monetization'"),
        limit: z.number().int().min(1).max(20).default(8)
      }),
      annotations: READ_ONLY
    },
    async ({ query, section, limit }) => {
      const idx = await load();
      if (!idx) return unavailable();
      const hits = searchKb(idx, query, { section, limit });
      if (!hits.length) return text(`Sin resultados para "${query}". Prueba con términos en inglés o mira las secciones con roblox_kb_sections.`);
      return text([`# Roblox: ${hits.length} notas para "${query}"`, "", ...hits.map(h => line(h.note)), "", "Lee una con roblox_kb_read (id).", "", `_${KB_ATTRIBUTION}_`].join("\n"));
    }
  );

  server.registerTool(
    "roblox_kb_read",
    {
      title: "Leer nota de la guía de Roblox",
      description: `Read one note of the Roblox knowledge base by id (from roblox_kb_search) or by exact title, e.g. "Roblox Studio MCP Server" or "00 Start Here". Long notes are paged with offset. Includes Luau code, tables and the notes it links to.

When you reuse or adapt the text for the user, keep the CC BY 4.0 credit line. Code snippets inside notes can be used in games without attribution.`,
      inputSchema: z.strictObject({
        note: z.string().min(1).max(200).describe("Note id or title"),
        offset: z.number().int().min(0).default(0).describe("Character offset for long notes"),
        max_chars: z.number().int().min(1000).max(40000).default(16000)
      }),
      annotations: READ_ONLY
    },
    async ({ note, offset, max_chars }) => {
      const idx = await load();
      if (!idx) return unavailable();
      const n = findNote(idx, note);
      if (!n) return fail(`No encuentro la nota "${note}". Busca primero con roblox_kb_search.`);
      let body: string;
      try {
        body = await kb.note(`${n.id}.${n.f}`);
      } catch {
        return unavailable();
      }
      const part = body.slice(offset, offset + max_chars);
      const more = offset + max_chars < body.length;
      const titles = new Map(idx.notes.map(x => [x.t.toLowerCase(), x.id]));
      const related = n.l.map(l => titles.get(l.toLowerCase())).filter(Boolean).slice(0, 25);
      return text(
        [
          `# ${n.t}  ·  ${n.s}  ·  id \`${n.id}\``,
          offset ? `_(desde el carácter ${offset})_` : "",
          part,
          more ? `\n… sigue: llama a roblox_kb_read con note="${n.id}" y offset=${offset + max_chars} (total ${body.length}).` : "",
          related.length ? `\n**Notas enlazadas (ids):** ${related.join(", ")}` : "",
          `\n_${KB_ATTRIBUTION}_`
        ].filter(Boolean).join("\n")
      );
    }
  );

  server.registerTool(
    "roblox_kb_sections",
    {
      title: "Secciones de la guía de Roblox",
      description: `List the sections of the Roblox knowledge base with note counts, or the notes inside one section (paged). Start with note "00 Start Here" (roblox_kb_read) for reading paths by role: beginner, programmer, artist, animator, designer, AI agents, live game, security.`,
      inputSchema: z.strictObject({
        section: z.string().max(60).optional().describe("Section name or part of it, e.g. 'Luau Cookbook'"),
        offset: z.number().int().min(0).default(0),
        limit: z.number().int().min(1).max(100).default(40)
      }),
      annotations: READ_ONLY
    },
    async ({ section, offset, limit }) => {
      const idx = await load();
      if (!idx) return unavailable();
      if (!section) {
        const counts = new Map<string, number>();
        for (const n of idx.notes) counts.set(n.s, (counts.get(n.s) ?? 0) + 1);
        return text(
          [`# Guía de Roblox: ${idx.count} notas en ${counts.size} secciones`, "", ...[...counts].sort().map(([s, c]) => `- ${s} (${c})`), "", 'Empieza por roblox_kb_read note="00 Start Here".', "", `_${KB_ATTRIBUTION}_`].join("\n")
        );
      }
      const s = deaccent(section);
      const notes = idx.notes.filter(n => deaccent(n.s).includes(s)).sort((a, b) => a.t.localeCompare(b.t));
      if (!notes.length) return fail(`No hay ninguna sección que contenga "${section}". Llama sin section para ver la lista.`);
      const page = notes.slice(offset, offset + limit);
      return text(
        [`# ${notes[0].s}: ${notes.length} notas`, "", ...page.map(line), offset + limit < notes.length ? `\n… más con offset=${offset + limit}.` : "", "", `_${KB_ATTRIBUTION}_`].join("\n")
      );
    }
  );

  server.registerTool(
    "roblox_game_media_plan",
    {
      title: "Vídeos, tráileres y miniaturas para tu juego de Roblox",
      description: `Plan the media for a Roblox game, joining this MCP's video skills with Roblox: icon and thumbnail specs (Oct–Dec 2026), the trailer pipeline (record in Studio via the Roblox Studio MCP, hero shots in Blender, edit with the local editor, 9:16 + 16:9 versions), video ideas for TikTok/Reels/Shorts and platform rules. Content in Spanish.`,
      inputSchema: z.strictObject({
        game: z.string().max(200).optional().describe("Short description of the game, e.g. 'obby de lava con mascotas'")
      }),
      annotations: READ_ONLY
    },
    async ({ game }) =>
      text(
        [
          `# Plan de medios para ${game ? `"${game}"` : "tu juego de Roblox"}`,
          "",
          "## Especificaciones en Roblox",
          ...ROBLOX_MEDIA.especificaciones.map(x => `- ${x}`),
          "",
          "## Tráiler y clips paso a paso",
          ...ROBLOX_MEDIA.flujo_trailer,
          "",
          "## Ideas de vídeos para redes",
          ...ROBLOX_MEDIA.ideas_de_videos.map(x => `- ${x}`),
          "",
          "## Reglas",
          ...ROBLOX_MEDIA.reglas.map(x => `- ${x}`),
          "",
          "Más a fondo: roblox_kb_search \"thumbnails icons marketing launch\" y viral_marketing_playbook.",
          "",
          "Fuentes: create.roblox.com/docs/production/promotion/thumbnails y /game-icons (consultadas en diciembre de 2026)."
        ].join("\n")
      )
  );
}
