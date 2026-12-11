import { createHash } from "node:crypto";
import { closeSync, mkdirSync, openSync, readSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";

export const DATA_DIR = process.env.VIRAL_EDITOR_HOME ?? join(homedir(), ".viral-video-editor");
mkdirSync(DATA_DIR, { recursive: true });

/** Huella rápida de un archivo: tamaño, fecha y los primeros/últimos 1 MB. */
export function hashFile(path: string): string {
  const st = statSync(path);
  const h = createHash("sha1").update(`${resolve(path)}|${st.size}|${st.mtimeMs}`);
  const fd = openSync(path, "r");
  try {
    const n = Math.min(st.size, 1 << 20);
    const buf = Buffer.alloc(n);
    readSync(fd, buf, 0, n, 0);
    h.update(buf);
    if (st.size > n) {
      readSync(fd, buf, 0, n, st.size - n);
      h.update(buf);
    }
  } finally {
    closeSync(fd);
  }
  return h.digest("hex").slice(0, 16);
}

/** Ruta de salida junto al primer vídeo: "<nombre>_editado.mp4", sin sobrescribir. */
export function outputPathFor(input: string, suffix = "editado"): string {
  const dir = dirname(resolve(input));
  const name = basename(input, extname(input));
  let p = join(dir, `${name}_${suffix}.mp4`);
  for (let i = 2; exists(p); i++) p = join(dir, `${name}_${suffix}_${i}.mp4`);
  return p;
}

function exists(p: string) {
  try {
    statSync(p);
    return true;
  } catch {
    return false;
  }
}

/** Acepta rutas de Windows o Unix y quita comillas sobrantes. */
export function cleanPath(p: string): string {
  return resolve(p.trim().replace(/^["']|["']$/g, ""));
}

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tif", ".tiff", ".gif"]);
/** true si la ruta es una imagen fija (se anima con zoom tipo Ken Burns). */
export function isImage(p: string): boolean {
  return IMAGE_EXT.has(extname(p).toLowerCase());
}
