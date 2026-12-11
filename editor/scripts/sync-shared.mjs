// Copia las plantillas de Blender del servidor público (../src) para que el editor use exactamente las mismas.
import { copyFileSync, existsSync } from "node:fs";
const from = new URL("../../src/blender-templates.ts", import.meta.url);
const to = new URL("../src/shared/blender-templates.ts", import.meta.url);
if (existsSync(from)) {
  copyFileSync(from, to);
  console.log("plantillas de Blender sincronizadas");
}
