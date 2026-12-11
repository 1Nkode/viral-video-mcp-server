/** Arranca el editor por stdio como lo haría Claude Desktop y prueba sus herramientas. */
import { Client } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const dir = process.argv[2] ?? "/tmp/vt/media";
const client = new Client({ name: "check", version: "1" });
await client.connect(new StdioClientTransport({ command: "node", args: ["dist/index.js"], env: { ...getDefaultEnvironment(), VIRAL_EDITOR_HOME: process.env.VIRAL_EDITOR_HOME ?? "/tmp/vt/home" } }));
const tools = (await client.listTools()).tools.map(t => t.name);
console.log(tools.join(", "));
const show = (r: Awaited<ReturnType<Client["callTool"]>>) => (r.content as { type: string; text?: string }[]).map(c => (c.type === "text" ? c.text : `[${c.type}]`)).join("\n");
console.log(show(await client.callTool({ name: "editor_check_setup", arguments: {} })));
const ref = await client.callTool({ name: "editor_analyze_reference", arguments: { path: `${dir}/reference.mp4`, transcribe: false } });
console.log(show(ref).slice(0, 900));
console.log(show(await client.callTool({ name: "editor_save_style", arguments: { name: "Mi estilo rápido", from_reference: `${dir}/reference.mp4`, overrides: { captions: { position: "center", highlight: "#FFE600", words_per_line: 2 } } } })));
const plan = await client.callTool({ name: "editor_plan_edit", arguments: { paths: [`${dir}/footage.mp4`], style: "mi_estilo_rapido", music_path: `${dir}/music.wav`, drop_ranges: [{ source: 0, start: 15, end: 18 }], style_overrides: { target_duration_s: 15 } } });
const pt = show(plan);
console.log(pt.slice(0, 700));
const id = pt.match(/plan_id="([^"]+)"/)?.[1];
const rr = await client.callTool({ name: "editor_render", arguments: { plan_id: id, preview: true } });
console.log(show(rr), rr.isError ? "ERROR" : "");
await client.close();
