/**
 * Self-check: arranca el servidor compilado (stdio y HTTP), llama a sus herramientas y sale con error si algo falla.
 * Uso: npm run build && npm run smoke
 */
import { strict as assert } from "node:assert";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const EXPECTED_TOOLS = [
  "roblox_game_media_plan",
  "roblox_kb_read",
  "roblox_kb_search",
  "roblox_kb_sections",
  "viral_analyze_script",
  "viral_animation_coach",
  "viral_animation_plan",
  "viral_animation_principles",
  "viral_animation_prompt",
  "viral_animation_tools",
  "viral_blender_script",
  "viral_build_edit_plan",
  "viral_compare_experiment",
  "viral_connect_setup",
  "viral_connection_check",
  "viral_council_calibration",
  "viral_council_convene",
  "viral_council_verdict",
  "viral_delete_all_my_data",
  "viral_delete_my_video",
  "viral_design_brief",
  "viral_design_md",
  "viral_drawing_style",
  "viral_film_techniques",
  "viral_generate_hooks",
  "viral_get_guide",
  "viral_get_niche_playbook",
  "viral_image_prompt",
  "viral_learning_path",
  "viral_list_my_videos",
  "viral_log_video",
  "viral_marketing_playbook",
  "viral_my_insights",
  "viral_open_source_repos",
  "viral_polish_review",
  "viral_prepublish_checklist",
  "viral_pro_techniques",
  "viral_recommend_length",
  "viral_tech_specs",
  "viral_update_stats"
];

type Result = Awaited<ReturnType<Client["callTool"]>>;
const text = (r: Result) => (r.content as { type: string; text: string }[]).map(c => c.text).join("\n");

async function exercise(client: Client, label: string) {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name).sort(), EXPECTED_TOOLS, `${label}: tool list`);

  const playbook = await client.callTool({ name: "viral_get_niche_playbook", arguments: { niche: "fitness" } });
  assert.ok(!playbook.isError && text(playbook).includes("Ficha de nicho: Fitness"), `${label}: playbook`);

  const length = await client.callTool({
    name: "viral_recommend_length",
    arguments: { platform: "reels", niche: "comida", response_format: "json" }
  });
  const lr = length.structuredContent as { rango_recomendado_s: number[]; hook_limite_s: number };
  assert.deepEqual(lr.rango_recomendado_s, [15, 30], `${label}: length range`);
  assert.equal(lr.hook_limite_s, 1, `${label}: reels hook limit`);

  const hooks = await client.callTool({
    name: "viral_generate_hooks",
    arguments: { topic: "las sentadillas", niche: "fitness", count: 5, response_format: "json" }
  });
  const hk = hooks.structuredContent as { hooks: { tipo: string; hook: string }[] };
  assert.equal(hk.hooks.length, 5, `${label}: 5 hooks`);
  assert.equal(hk.hooks[0].tipo, "romper_creencia", `${label}: fitness hooks start with romper_creencia`);
  assert.ok(hk.hooks.every(h => h.hook.includes("las sentadillas")), `${label}: topic inserted`);

  const bad = await client.callTool({
    name: "viral_analyze_script",
    arguments: {
      script:
        "Hola a todos, bienvenidos a mi canal, hoy os voy a enseñar a hacer una receta muy rica que me encanta. El secreto es la mantequilla. Bueno, o sea, primero cortamos la cebolla, tipo fina. Luego la ponemos en la sartén. Y ya está.",
      niche: "comida",
      platform: "tiktok",
      response_format: "json"
    }
  });
  const ba = bad.structuredContent as { puntuacion: number; revelacion_temprana: boolean; problemas: unknown[] };
  assert.ok(ba.puntuacion < 60, `${label}: weak script scores low (${ba.puntuacion})`);
  assert.equal(ba.revelacion_temprana, true, `${label}: early reveal detected`);

  const good = await client.callTool({
    name: "viral_analyze_script",
    arguments: {
      script:
        "Este café no debería estar bueno. Lleva arándanos, vainilla y hielo. Pero espera, porque lo raro no es eso. Primero aplasto los arándanos con azúcar. Después cargo el hielo hasta arriba. Y entonces viene el paso que nadie hace. Echo el espresso muy despacio sobre la leche fría. Al final, el resultado: capas perfectas y un sabor que no esperaba.",
      niche: "comida",
      platform: "tiktok",
      response_format: "json"
    }
  });
  const ga = good.structuredContent as { puntuacion: number };
  assert.ok(ga.puntuacion >= 80, `${label}: strong script scores high (${ga.puntuacion})`);

  const plan = await client.callTool({
    name: "viral_build_edit_plan",
    arguments: { duration_seconds: 25, niche: "comida", bpm: 120, response_format: "json" }
  });
  const pl = plan.structuredContent as { beat_s: number; segmentos: { parte: string; fin_s: number }[] };
  assert.equal(pl.beat_s, 0.5, `${label}: beat at 120 BPM`);
  assert.equal(pl.segmentos[0].parte, "Hook", `${label}: plan starts with hook`);
  assert.equal(pl.segmentos.at(-1)?.fin_s, 25, `${label}: plan ends at duration`);

  const md = await client.callTool({ name: "viral_build_edit_plan", arguments: { duration_seconds: 40, niche: "historias" } });
  assert.ok(text(md).includes("| Hook |"), `${label}: markdown plan table`);

  const check = await client.callTool({
    name: "viral_prepublish_checklist",
    arguments: { hook_rapido: false, subtitulos: true, response_format: "json" }
  });
  const ch = check.structuredContent as { siguiente_paso: string };
  assert.ok(ch.siguiente_paso.includes("hook"), `${label}: checklist prioritises hook`);

  const guide = await client.callTool({ name: "viral_get_guide", arguments: { topic: "audio" } });
  assert.ok(text(guide).includes("-14 LUFS"), `${label}: guide`);

  const invalid = await client.callTool({ name: "viral_get_niche_playbook", arguments: { niche: "gaming" } });
  assert.equal(invalid.isError, true, `${label}: invalid niche rejected`);

  const convene = await client.callTool({
    name: "viral_council_convene",
    arguments: { video: "Hook: Este café no debería estar bueno. Luego preparo un latte de arándanos.", niche: "comida", platform: "reels", goal: "seguidores", include_client: true, response_format: "json" }
  });
  const cv = convene.structuredContent as { perfiles: { id: string }[] };
  assert.equal(cv.perfiles.length, 9, `${label}: council has 9 personas with client`);
  assert.ok(cv.perfiles.some(p => p.id === "cocinero_con_prisa"), `${label}: niche persona present`);
  assert.equal(cv.perfiles.at(-1)?.id, "algoritmo", `${label}: algorithm last`);

  const verdict = await client.callTool({
    name: "viral_council_verdict",
    arguments: {
      niche: "comida",
      goal: "seguidores",
      response_format: "json",
      votes: [
        { persona_id: "scroller_impaciente", para_scroll: 8, se_queda: 7, accion: 6, confianza: 8 },
        { persona_id: "fan_del_nicho", para_scroll: 5, se_queda: 4, accion: 3, confianza: 6, objecion: "Ya he visto este latte", mejora: "Enseña un truco que nadie hace" },
        { persona_id: "cocinero_con_prisa", para_scroll: 7, se_queda: 6, accion: 7, confianza: 7, mejora: "Pon las cantidades en pantalla" },
        { persona_id: "algoritmo", para_scroll: 7, se_queda: 6, accion: 5, confianza: 7 },
        { persona_id: "inventado", para_scroll: 1, se_queda: 1, accion: 1, confianza: 1 }
      ]
    }
  });
  const vd = verdict.structuredContent as { potencial: number; veredicto: string; mejoras_prioritarias: { persona: string }[]; perfiles_desconocidos: string[] };
  assert.ok(vd.potencial > 40 && vd.potencial < 80, `${label}: plausible potential (${vd.potencial})`);
  assert.equal(vd.mejoras_prioritarias[0].persona, "Fan del nicho", `${label}: heaviest persona's fix first`);
  assert.deepEqual(vd.perfiles_desconocidos, ["inventado"], `${label}: unknown persona reported`);

  // ---- memoria (almacén temporal en Node)
  const call = async (name: string, args: object) => {
    const r = await client.callTool({ name, arguments: { ...args, response_format: "json" } });
    assert.ok(!r.isError, `${label}: ${name} failed: ${text(r)}`);
    return r.structuredContent as Record<string, any>;
  };
  const hookTypes = ["romper_creencia", "romper_creencia", "romper_creencia", "hueco_curiosidad", "hueco_curiosidad", "hueco_curiosidad"];
  const views = [30000, 25000, 40000, 8000, 9000, 7000];
  const ids: string[] = [];
  for (let i = 0; i < 6; i++) {
    const r = await call("viral_log_video", {
      platform: "tiktok", title: `Video ${i}`, niche: "fitness", hook_type: hookTypes[i], duration_s: 20 + i,
      published_at: `2026-12-0${i + 1}T${i < 3 ? "21" : "09"}:00`, council_score: [80, 70, 85, 40, 45, 35][i],
      stats: { views: views[i], likes: views[i] / 10, shares: 50, saves: 30 }
    });
    ids.push(r.video.id);
  }
  const upd = await call("viral_update_stats", { video_id: ids[0], views: 32000 });
  assert.equal(upd.estadisticas.views, 32000, `${label}: stats updated`);
  const repost = await call("viral_log_video", { platform: "tiktok", title: "Video 0 resubido", repost_of: ids[0], hook_type: "romper_creencia", published_at: "2026-12-08T21:00", stats: { views: 9000 } });
  assert.ok(repost.video.id, `${label}: repost logged`);
  const badRepost = await client.callTool({ name: "viral_log_video", arguments: { platform: "tiktok", title: "x", repost_of: "v_nope" } });
  assert.equal(badRepost.isError, true, `${label}: unknown repost_of rejected`);

  const listed = await call("viral_list_my_videos", { limit: 3 });
  assert.equal(listed.total, 7, `${label}: 7 videos listed`);
  assert.equal(listed.next_offset, 3, `${label}: pagination`);

  const ins = await call("viral_my_insights", { dimensions: ["hook_type", "franja_horaria", "original_o_resubida"] });
  const hookIns = ins.analisis.find((a: any) => a.dimension === "hook_type");
  assert.equal(hookIns.grupos[0].grupo, "romper_creencia", `${label}: best hook type found`);
  assert.ok(hookIns.conclusion.includes("rinde"), `${label}: insight conclusion (${hookIns.conclusion})`);
  assert.equal(ins.resubidas.pares.length, 1, `${label}: repost pair found`);

  await call("viral_log_video", { platform: "reels", title: "Café A", experiment: "cafe", variant: "A", stats: { views: 5000 } });
  await call("viral_log_video", { platform: "reels", title: "Café B", experiment: "cafe", variant: "B", stats: { views: 9000 } });
  const ab = await call("viral_compare_experiment", { experiment: "cafe" });
  assert.equal(ab.ganador, "B", `${label}: A/B winner`);
  assert.equal(ab.mejora_pct, 80, `${label}: A/B lift`);

  const cal = await call("viral_council_calibration", {});
  assert.ok(cal.correlacion > 0.5, `${label}: council calibration correlation (${cal.correlacion})`);

  const del = await client.callTool({ name: "viral_delete_my_video", arguments: { video_id: ids[5] } });
  assert.ok(text(del).includes("Borrado"), `${label}: delete one`);
  const delAll = await client.callTool({ name: "viral_delete_all_my_data", arguments: { confirm: true } });
  assert.ok(text(delAll).includes("Borrados 8"), `${label}: delete all (${text(delAll)})`);

  // Animación
  const raw = async (name: string, args: object) => {
    const r = await client.callTool({ name, arguments: args });
    assert.ok(!r.isError, `${label}: ${name} failed: ${text(r)}`);
    return r;
  };
  // Base de conocimiento de Roblox
  const rs = await raw("roblox_kb_search", { query: "guardar inventario con DataStore" });
  assert.match(text(rs), /DataStore|Inventory/i, `${label}: roblox search`);
  assert.match(text(rs), /CC BY 4\.0/, `${label}: roblox attribution`);
  const rr = await raw("roblox_kb_read", { note: "Roblox Studio MCP Server", max_chars: 3000 });
  assert.match(text(rr), /Enable Studio as MCP server/, `${label}: roblox read`);
  assert.match(text(rr), /offset=3000/, `${label}: roblox paging`);
  const rsec = await raw("roblox_kb_sections", {});
  assert.match(text(rsec), /Luau Cookbook/, `${label}: roblox sections`);
  const rsec2 = await raw("roblox_kb_sections", { section: "luau cookbook", limit: 5 });
  assert.match(text(rsec2), /offset=5/, `${label}: roblox section paging`);
  const rm = await raw("roblox_game_media_plan", { game: "obby de lava" });
  assert.match(text(rm), /512×512/, `${label}: roblox media`);
  const rbad = await client.callTool({ name: "roblox_kb_read", arguments: { note: "" } });
  assert.ok(rbad.isError, `${label}: empty note rejected`);
  const aplan = await raw("viral_animation_plan", { idea: "Cómo hacer pan en 30 segundos", niche: "comida", platform: "tiktok", level: "principiante", response_format: "json" });
  const pj = JSON.parse(text(aplan));
  assert.equal(pj.estilo, "stop_motion_cgi", `${label}: default style for comida`);
  assert.ok(pj.planos.length >= 5 && pj.planos[0].parte === "Gancho", `${label}: shot list`);
  assert.ok(!pj.etapas.some((e: { id: string }) => e.id === "rigging"), `${label}: no rigging for stop motion`);
  const aplan2 = await raw("viral_animation_plan", { idea: "Mi abuela me contó un secreto", niche: "historias", level: "principiante", has_images: true });
  assert.ok(text(aplan2).includes("Parallax"), `${label}: images -> parallax`);
  const acoach = await raw("viral_animation_coach", { stage: "animacion_pulido", level: "intermedio", problem: "los pies patinan y se ve robótico", response_format: "json" });
  const cj = JSON.parse(text(acoach));
  assert.equal(cj.soluciones.length, 2, `${label}: coach matches 2 problems`);
  assert.equal(cj.siguiente_etapa.id, "camara_luz", `${label}: next stage`);
  const abrief = await raw("viral_design_brief", { subject: "an avocado athlete with a cap", personality: ["simpático", "rápido"], mood: "energético", style: "personaje_3d", use: "mascota_marca", response_format: "json" });
  const bj = JSON.parse(text(abrief));
  assert.equal(bj.lenguaje_de_formas.length, 2, `${label}: shape language`);
  assert.ok(bj.paleta.colores.includes("#FF3B30") && bj.prompts.imagen.includes("A-pose"), `${label}: palette + prompts`);
  const bs = await raw("viral_blender_script", { template: "texto_cinetico", params: { lines: [{ text: "HOLA", start: 0, end: 1 }] } });
  assert.ok(text(bs).includes("PLANTILLA_OK") && text(bs).includes("```python"), `${label}: blender script`);
  const tl = await raw("viral_animation_tools", { category: "captura_movimiento" });
  assert.ok(text(tl).includes("Rokoko"), `${label}: tools`);
  const lp = await raw("viral_animation_prompt", { scene: "un mapache con traje amarillo explica un volcán", look: "ps2_low_poly", script: "Hola. Esto es un volcán." });
  assert.ok(text(lp).includes("270×480") && text(lp).includes("vertical 9:16"), `${label}: look prompt`);
  const ll = await raw("viral_animation_prompt", { scene: "paracaidista en la ciudad" });
  assert.ok(text(ll).includes("Voxel") && text(ll).includes("Pizarra"), `${label}: looks list`);
  const ge = await raw("viral_get_guide", { topic: "curvas_animacion" });
  assert.ok(text(ge).includes("back.out"), `${label}: easing guide`);
  const pr = await raw("viral_animation_principles", { review: "el logo entra de golpe en línea recta y todo aparece a la vez", medium: "capcut" });
  assert.ok(text(pr).includes("Revisión de tu animación") && text(pr).includes("Anticipación") && text(pr).includes("Lilo"), `${label}: principles`);
  const one = await raw("viral_animation_principles", { principle: "arcos", response_format: "json" });
  assert.ok(text(one).includes("Motion Paths"), `${label}: one principle`);
  const rp = await raw("viral_open_source_repos", { category: "blender" });
  assert.ok(text(rp).includes("rhubarb-lip-sync") && !text(rp).includes("hyperframes"), `${label}: repos`);
  const gd = await raw("viral_get_guide", { topic: "principios_disney" });
  assert.ok(text(gd).includes("Illusion of Life"), `${label}: disney guide`);
  const w0 = await raw("viral_connect_setup", {});
  assert.ok(text(w0).includes("Bienvenida") && text(w0).includes("solo_gratis"), `${label}: welcome questions`);
  const w1 = await raw("viral_connect_setup", { goals: ["diseno_web", "animacion_3d"], budget: "solo_gratis", device: "windows", app: "claude_desktop" });
  assert.ok(text(w1).includes("Blender") && text(w1).includes("Stitch") && !text(w1).includes("Higgsfield"), `${label}: welcome recommendations`);
  const w2 = await raw("viral_connect_setup", { goals: ["video_con_ia"], budget: "lo_mejor", device: "solo_movil", app: "claude_web_o_movil", response_format: "json" });
  assert.ok(text(w2).includes("higgsfield") && text(w2).includes("comfyui") && text(w2).includes("para_mas_adelante"), `${label}: welcome mobile`);
  const ds = await raw("viral_drawing_style", { style: "comic_americano", character: "un mapache cocinero", personality: "gracioso" });
  assert.ok(text(ds).includes("Línea de acción") === false && text(ds).includes("línea de acción") && text(ds).includes("halftone"), `${label}: drawing style`);
  const dm = await raw("viral_design_md", { name: "Nk Studio", primary: "#FF3366", accent: "#FFE600", background: "#FFFFFF", text: "#FFFFFF", personality: "atrevido" });
  assert.ok(text(dm).includes("version: alpha") && text(dm).includes("## Do's and Don'ts") && text(dm).includes("contraste 1.0:1"), `${label}: design md`);
  const badDm = await client.callTool({ name: "viral_design_md", arguments: { name: "x", primary: "rojo" } });
  assert.ok(badDm.isError, `${label}: design md bad color`);
  const lp1 = await raw("viral_learning_path", { topic: "blender_3d" });
  assert.ok(text(lp1).includes("Blender Guru") && text(lp1).includes("Manual de Blender") && text(lp1).includes("Semana 4"), `${label}: learning blender`);
  const lp2 = await raw("viral_learning_path", { topic: "dibujo", free_only: true, response_format: "json" });
  assert.ok(text(lp2).includes("Drawabox") && !text(lp2).includes("Domestika"), `${label}: learning free drawing`);
  const sp = await raw("viral_get_guide", { topic: "estilo_spider" });
  assert.ok(text(sp).includes("A doses") && text(sp).includes("Stepped Interpolation"), `${label}: spider guide`);
  const sl = await raw("viral_animation_prompt", { scene: "un repartidor salta entre azoteas", look: "comic_3d_multiverso" });
  assert.ok(text(sl).includes("halftone") && !/Anima esta escena en estilo[^:]*spider/i.test(text(sl)), `${label}: spider look`);
  const ft = await raw("viral_film_techniques", {});
  assert.ok(text(ft).includes("KPop Demon Hunters") && text(ft).includes("EEVEE") && text(ft).includes("color script"), `${label}: film techniques`);
  const ft1 = await raw("viral_film_techniques", { film: "klaus", response_format: "json" });
  assert.ok(text(ft1).includes("luz_volumetrica_2d") && !text(ft1).includes("Arcane"), `${label}: one film`);
  const lk = await raw("viral_animation_prompt", { scene: "una tetera que cobra vida", look: "cuaderno_garabatos" });
  assert.ok(text(lk).includes("doodle"), `${label}: doodle look`);
  const pt = await raw("viral_pro_techniques", {});
  assert.ok(text(pt).includes("Murch") && text(pt).includes("Light wrap") && text(pt).includes("LUFS"), `${label}: pro techniques`);
  const pr2 = await raw("viral_polish_review", { description: "Empieza con el resultado, cortes en el beat, subtítulos grandes", kind: "producto", response_format: "json" });
  assert.ok(text(pr2).includes("Sombra de contacto") && text(pr2).includes("alta"), `${label}: polish review`);
  const ts = await raw("viral_tech_specs", {});
  assert.ok(text(ts).includes("1080×1920") && text(ts).includes("posterizeTime") && text(ts).includes("AgX") && text(ts).includes("Non-Color"), `${label}: tech specs`);
  const mk = await raw("viral_marketing_playbook", { stage: "consciente_del_problema" });
  assert.ok(text(mk).includes("PAS") && text(mk).includes("tasa de gancho"), `${label}: marketing`);
  const ip = await raw("viral_image_prompt", { subject: "una taza de café humeante", purpose: "miniatura", text: "5 TRUCOS" });
  assert.ok(text(ip).includes('"5 TRUCOS"') && text(ip).includes("16:9") && text(ip).includes("Ideogram"), `${label}: image prompt`);
  const cc0 = await raw("viral_connection_check", { connected: ["viral_get_guide", "ElevenLabs:creative_generate_speech"] });
  assert.ok(text(cc0).includes("conecta esto primero") && text(cc0).includes("Blender") && text(cc0).includes("ElevenLabs"), `${label}: connection check missing`);
  const cc1 = await raw("viral_connection_check", { connected: ["editor_render", "Blender__execute_blender_code", "Canva:search"], response_format: "json" });
  assert.ok(text(cc1).includes('"completo": true'), `${label}: connection check complete`);
  const cc2 = await raw("viral_connection_check", { device: "solo_movil" });
  assert.ok(!text(cc2).includes("Editor local") || !text(cc2).includes("Mensaje para el usuario") || text(cc2).includes("Adobe"), `${label}: mobile`);
  const nb = await raw("viral_image_prompt", { subject: "un perro astronauta", purpose: "personaje" });
  assert.ok(text(nb).includes("viral_connection_check"), `${label}: nudge`);
  const gw = await raw("viral_get_guide", { topic: "diseno_web" });
  assert.ok(text(gw).includes("stitch.googleapis.com"), `${label}: web guide`);
  const g = await raw("viral_get_guide", { topic: "interoperabilidad" });
  assert.ok(text(g).includes("ProRes 4444"), `${label}: interop guide`);

  const { resources } = await client.listResources();
  assert.ok(resources.length >= 16, `${label}: resources listed`);
  const { prompts } = await client.listPrompts();
  assert.deepEqual(prompts.map(p => p.name).sort(), ["configurar_mi_estudio", "consejo_de_audiencia", "crear_video_viral", "revisar_mi_video"], `${label}: prompts`);
}

// stdio
const stdioClient = new Client({ name: "smoke-stdio", version: "1.0.0" });
await stdioClient.connect(
  new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"],
    env: { ...getDefaultEnvironment(), TRANSPORT: "stdio" }
  })
);
await exercise(stdioClient, "stdio");
await stdioClient.close();

// HTTP
const port = 3917;
const child = spawn("node", ["dist/index.js"], {
  env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
  stdio: ["ignore", "ignore", "inherit"]
});
try {
  await sleep(1200);
  const health = await fetch(`http://127.0.0.1:${port}/`).then(r => r.json()) as { status: string };
  assert.equal(health.status, "ok", "http: health check");
  const httpClient = new Client({ name: "smoke-http", version: "1.0.0" });
  await httpClient.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`)));
  await exercise(httpClient, "http");
  await httpClient.close();
} finally {
  child.kill();
}

console.error("Smoke test passed (stdio + http)");
