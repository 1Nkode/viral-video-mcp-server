/** Detecta las skills y herramientas que complementan al editor y dice cómo añadir las que faltan. */
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { findBlender } from "./blender.js";
import { run } from "./ffmpeg.js";

export interface Complement {
  id: string;
  nombre: string;
  para: string;
  instalado: boolean | null;
  como: string;
  nota?: string;
}

const PUBLIC_MCP = "https://viral-video-mcp-server.nksleepp.workers.dev/mcp";

function skillDirs(): string[] {
  const dirs = [join(homedir(), ".claude", "skills"), join(homedir(), ".agents", "skills")];
  const names: string[] = [];
  for (const d of dirs) if (existsSync(d)) names.push(...readdirSync(d).map(n => n.toLowerCase()));
  return names;
}

export async function detectComplements(): Promise<Complement[]> {
  const skills = skillDirs();
  const has = (re: RegExp) => skills.some(s => re.test(s));
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  const git = await run("git", ["--version"]).then(r => r.code === 0).catch(() => false);
  const blender = findBlender();
  return [
    {
      id: "conector_publico",
      nombre: "Conector Vídeo viral (consejo de audiencia, memoria, animación)",
      para: "Fichas por nicho, consejo de audiencia, aprender de tus estadísticas, planes de animación",
      instalado: null,
      como: `En Claude: Personalizar → Conectores → Añadir conector personalizado → ${PUBLIC_MCP}`
    },
    {
      id: "higgsfield",
      nombre: "Conector Higgsfield (vídeo con IA)",
      para: "Generar vídeos, imágenes y voces con IA (Shorts Studio: plantillas con tus fotos y tu guion)",
      instalado: null,
      como: "En Claude: Personalizar → Conectores → Añadir conector personalizado → nombre Higgsfield → https://mcp.higgsfield.ai/mcp → iniciar sesión",
      nota: "Necesita una suscripción de pago de Higgsfield; cada generación gasta créditos. Sus vídeos se pueden montar luego con este editor (como clips o B-roll)."
    },
    {
      id: "invideo",
      nombre: "Conector invideo (editor profesional en la nube)",
      para: "Línea de tiempo, color, audio y generación de imágenes y vídeo dentro de invideo, desde Claude",
      instalado: null,
      como: "En Claude: Personalizar → Conectores → Añadir conector personalizado → nombre invideo → https://mcp.invideo.io/mcp → iniciar sesión",
      nota: "Necesita cuenta de invideo; el uso intensivo es de pago."
    },
    {
      id: "openmontage",
      nombre: "OpenMontage",
      para: "Producción completa con agentes (guion, recursos, montaje) a partir de una idea o un vídeo de referencia",
      instalado: has(/openmontage/),
      como: "git clone https://github.com/calesthio/OpenMontage y luego make setup (Python 3.10+, Node 18+, FFmpeg); se usa con Claude Code",
      nota: "Licencia AGPL-3.0. Algunos proveedores que usa son de pago."
    },
    {
      id: "remotion",
      nombre: "Skills de Remotion",
      para: "Títulos, tarjetas y animaciones hechas con código (React)",
      instalado: has(/remotion/),
      como: "npx -y skills add remotion-dev/skills -g -a claude-code -y",
      nota: "Gratis para particulares y empresas pequeñas; empresas grandes necesitan licencia de Remotion."
    },
    {
      id: "hyperframes",
      nombre: "HyperFrames (HeyGen)",
      para: "Motion graphics de HTML a vídeo",
      instalado: has(/^hyperframes/),
      como: "npx -y skills add heygen-com/hyperframes --skill hyperframes -g -a claude-code -y",
      nota: nodeMajor < 22 ? `Necesita Node 22 o superior (tienes ${process.versions.node}).` : "Necesita Node 22+ y FFmpeg."
    },
    {
      id: "embedded_captions",
      nombre: "Embedded Captions (HyperFrames)",
      para: "Subtítulos cinematográficos detrás de la persona",
      instalado: has(/embedded-captions/),
      como: "npx -y skills add heygen-com/hyperframes --skill embedded-captions -g -a claude-code -y"
    },
    {
      id: "video_use",
      nombre: "video-use (Browser Use)",
      para: "Edición conversacional con transcripción de ElevenLabs",
      instalado: has(/video-use/),
      como: git
        ? `git clone https://github.com/browser-use/video-use "${join(homedir(), ".claude", "skills", "video-use")}" y luego en Claude Code: "Set up video-use for me"`
        : "Instala git y luego clona https://github.com/browser-use/video-use en ~/.claude/skills/video-use",
      nota: "Necesita Python y una clave de la API de ElevenLabs (de pago según uso). Este editor ya transcribe gratis en tu PC."
    },
    {
      id: "blender",
      nombre: "Blender 5.1+",
      para: "Plantillas de animación 3D (editor_blender_render)",
      instalado: !!blender && existsSync(blender),
      como: "Descarga en blender.org (o Microsoft Store / Steam). Si no se detecta, indica blender_path."
    }
  ];
}

export function complementsText(list: Complement[]): string {
  const icon = (c: Complement) => (c.instalado === null ? "•" : c.instalado ? "✅" : "➕");
  return [
    "## Complementos",
    ...list.map(c => `${icon(c)} **${c.nombre}** — ${c.para}${c.instalado ? "" : `\n   Cómo: \`${c.como}\``}${c.nota ? `\n   _${c.nota}_` : ""}`),
    "",
    "_Las skills con `npx skills add` se instalan para Claude Code. En la app de Claude, las skills se añaden desde Personalizar → Skills, y los conectores desde Personalizar → Conectores: eso lo hace cada usuario._"
  ].join("\n");
}
