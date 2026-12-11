/** Subtítulos animados en formato ASS (los dibuja libass dentro de ffmpeg). */
import type { CaptionLine } from "./plan.js";
import type { CaptionStyle } from "./styles.js";

/** "#RRGGBB" → "&H00BBGGRR" (formato de color ASS). */
export function assColor(hex: string, alpha = 0): string {
  const h = hex.replace("#", "").padEnd(6, "0").slice(0, 6);
  const [r, g, b] = [h.slice(0, 2), h.slice(2, 4), h.slice(4, 6)];
  return `&H${alpha.toString(16).padStart(2, "0").toUpperCase()}${b}${g}${r}`.toUpperCase();
}

function ts(t: number): string {
  const cs = Math.max(0, Math.round(t * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  const c = cs % 100;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(c).padStart(2, "0")}`;
}

const esc = (s: string) => s.replace(/[{}\\]/g, "");

export function buildAss(lines: CaptionLine[], style: CaptionStyle, width: number, height: number): string {
  const scale = height / 1920;
  const size = Math.round(style.font_size * scale);
  const align = style.position === "center" ? 5 : style.position === "lower" ? 2 : 8;
  const marginV = Math.round((style.position === "lower" ? 420 : style.position === "upper" ? 320 : 0) * scale);
  const border = style.box ? 3 : 1;
  const outline = Math.round(style.outline * scale);
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,${style.font},${size},${assColor(style.color)},${assColor(style.highlight)},${assColor(style.outline_color)},${assColor(style.box ? style.outline_color : "#000000", style.box ? 0x40 : 0x80)},-1,0,0,0,100,100,0,0,${border},${outline},${style.box ? 0 : Math.round(2 * scale)},${align},${Math.round(70 * scale)},${Math.round(70 * scale)},${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  const hl = assColor(style.highlight);
  const base = assColor(style.color);
  const events: string[] = [];
  for (const line of lines) {
    const words = line.words.map(w => esc(style.uppercase ? w.w.toUpperCase() : w.w));
    if (style.animation === "none" || words.length === 0) {
      events.push(`Dialogue: 0,${ts(line.start)},${ts(line.end)},Cap,,0,0,0,,${words.join(" ")}`);
      continue;
    }
    for (let i = 0; i < line.words.length; i++) {
      const s = i === 0 ? line.start : line.words[i].start;
      const e = i === line.words.length - 1 ? line.end : line.words[i + 1].start;
      if (e - s < 0.02) continue;
      const parts = words.map((w, j) => {
        if (j !== i) return w;
        if (style.animation === "pop") return `{\\c${hl}\\fscx112\\fscy112\\t(0,90,\\fscx100\\fscy100)}${w}{\\c${base}\\fscx100\\fscy100}`;
        return `{\\c${hl}}${w}{\\c${base}}`;
      });
      const intro = i === 0 && style.animation === "pop" ? "{\\fscx85\\fscy85\\t(0,80,\\fscx100\\fscy100)}" : "";
      events.push(`Dialogue: 0,${ts(s)},${ts(e)},Cap,,0,0,0,,${intro}${parts.join(" ")}`);
    }
  }
  return header + events.join("\n") + "\n";
}
