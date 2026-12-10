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
  "viral_analyze_script",
  "viral_build_edit_plan",
  "viral_generate_hooks",
  "viral_get_guide",
  "viral_get_niche_playbook",
  "viral_prepublish_checklist",
  "viral_recommend_length"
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

  const { resources } = await client.listResources();
  assert.ok(resources.length >= 16, `${label}: resources listed`);
  const { prompts } = await client.listPrompts();
  assert.deepEqual(prompts.map(p => p.name).sort(), ["crear_video_viral", "revisar_mi_video"], `${label}: prompts`);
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
