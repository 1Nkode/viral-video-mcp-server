// Convierte un vault de Obsidian en notas servibles + índice de búsqueda compacto.
// Uso: node scripts/build-kb.mjs <carpeta_del_vault> <nombre_kb>
// Ej.:  node scripts/build-kb.mjs "/home/claude/vault" roblox
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const [src, kb] = process.argv.slice(2);
if (!src || !kb) throw new Error("uso: build-kb.mjs <vault> <kb>");
const out = join(new URL("..", import.meta.url).pathname, "kb-public", kb);
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "notes"), { recursive: true });

const SKIP_DIRS = new Set([".obsidian", ".claude", ".git", ".trash"]);
const SKIP_FILES = new Set(["CLAUDE.md", "AGENTS.md"]);
const EXT = /\.(md|luau|py)$/i;

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) { if (!SKIP_DIRS.has(name)) walk(p); }
    else if (EXT.test(name) && !SKIP_FILES.has(name)) files.push(p);
  }
})(src);

const deaccent = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const slug = s => deaccent(s).toLowerCase().replace(/\.(md)$/i, "").replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);
const STOP = new Set("the a an and or of to in on for with is are be as by it its this that from at your you can not use when how what which into more than but if then so do does all each one two any have has was were will they their them our we also only other most some just like over under same these those there where while about after before between both very many much such own out up down get set new see note notes".split(" "));

const used = new Set();
const index = [];
for (const f of files) {
  const rel = relative(src, f).split(sep).join("/");
  const raw = readFileSync(f, "utf8");
  const parts = rel.split("/");
  const isMd = /\.md$/i.test(rel);
  const base = parts[parts.length - 1].replace(/\.md$/i, "");
  const title = /^(SKILL|README|index)$/i.test(base) && parts.length > 2 ? `${parts[parts.length - 2]} (${base})` : base;
  const section = parts.length > 1 ? (parts[0] === "_tools" ? "Vault Tools (scripts)" : parts[0]) : "General";
  let id = slug(parts.length > 1 ? `${section.replace(/^\d+\s*/, "")}--${title}` : title);
  while (used.has(id)) id += "-x";
  used.add(id);
  const ext = isMd ? "md" : rel.split(".").pop();
  writeFileSync(join(out, "notes", `${id}.${ext === "md" ? "md" : "txt"}`), raw);

  const body = isMd ? raw.replace(/^---[\s\S]*?---\n/, "") : raw;
  const tagsM = raw.match(/^tags:\s*\[([^\]]*)\]/m);
  const tags = tagsM ? tagsM[1].split(",").map(t => t.trim()).filter(Boolean) : [];
  const headings = isMd ? [...body.matchAll(/^#{2,3}\s+(.+)$/gm)].map(m => m[1].replace(/[*`]/g, "").trim()).slice(0, 20) : [];
  const text = body.replace(/```[\s\S]*?```/g, " ").replace(/\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, "$1").replace(/[#*_>`|\-]/g, " ");
  const firstPara = (text.split(/\n\s*\n/).map(p => p.trim()).find(p => p.length > 60 && !p.startsWith("tags")) ?? "").replace(/\s+/g, " ").slice(0, 260);
  const freq = new Map();
  for (const w of deaccent(text.toLowerCase()).match(/[a-z][a-z0-9]{2,}/g) ?? []) if (!STOP.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
  const keywords = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([w]) => w);
  const links = isMd ? [...new Set([...body.matchAll(/\[\[([^\]|#]+)/g)].map(m => m[1].trim()))].slice(0, 60) : [];
  index.push({ id, t: title, s: section, f: ext === "md" ? "md" : "txt", g: tags.join(" "), h: headings.join(" | "), d: firstPara, k: keywords.join(" "), l: links, n: raw.length });
}
writeFileSync(join(out, "index.json"), JSON.stringify({ kb, built: new Date().toISOString().slice(0, 10), count: index.length, notes: index }));
console.log(`${kb}: ${index.length} notas → ${out}`);
