/**
 * Plantillas de Blender (Python/bpy) probadas con Blender 5.x.
 * Se ejecutan con el conector oficial de Blender (execute_blender_code), con "blender -b -P script.py"
 * o desde el editor local (editor_blender_render). Los parámetros van embebidos en base64.
 *
 * ESTE ARCHIVO SE COPIA A editor/src/shared/ (npm run sync en editor/). Edita solo el de src/.
 */

export const TEMPLATE_IDS = ["escena_vertical", "texto_cinetico", "producto_giratorio", "parallax_imagenes", "logo_rebote", "personaje_animado", "lienzo_2d"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export interface TemplateParams {
  /** Duración en segundos (por defecto según plantilla). */
  duration_s?: number;
  fps?: number;
  /** Porcentaje de resolución (100 = 1080x1920). Bájalo para pruebas. */
  resolution_percent?: number;
  /** Fondo transparente (para superponer en CapCut u otro editor). */
  transparent?: boolean;
  /** Colores exactos (vista "Standard") en vez de AgX. */
  exact_colors?: boolean;
  background?: string;
  accent?: string;
  text_color?: string;
  /** Si es true el script renderiza al terminar (modo -b). */
  render?: boolean;
  /** Ruta de salida: carpeta para PNG o archivo .mp4. */
  output?: string;
  output_format?: "mp4" | "png";
  engine?: "BLENDER_EEVEE" | "CYCLES" | "BLENDER_WORKBENCH";
  [k: string]: unknown;
}

export interface TemplateInfo {
  nombre: string;
  descripcion: string;
  params: Record<string, string>;
  defaults: TemplateParams;
}

export const TEMPLATE_INFO: Record<TemplateId, TemplateInfo> = {
  escena_vertical: {
    nombre: "Escena vertical base",
    descripcion: "Escena vacía lista para redes: 1080x1920, 30 fps, EEVEE, cámara, luz de 3 puntos, suelo y fondo de color. Punto de partida para cualquier animación 3D.",
    params: { background: "Color de fondo #RRGGBB", floor: "true/false: suelo que recibe sombras", camera: "'perspectiva' u 'ortografica'" },
    defaults: { duration_s: 10, background: "#1E1E28", floor: true, camera: "perspectiva" }
  },
  texto_cinetico: {
    nombre: "Texto cinético 3D",
    descripcion: "Frases en 3D que aparecen palabra a palabra con rebote, sincronizadas con tiempos (p. ej. los subtítulos del editor). Palabras de acento en otro color.",
    params: {
      lines: "Lista de {text, start, end} en segundos (o 'words' con {w,start,end})",
      accent_words: "Palabras a resaltar",
      font_path: "Fuente .ttf/.otf opcional",
      uppercase: "true/false"
    },
    defaults: { background: "#101018", text_color: "#FFFFFF", accent: "#FFE600", uppercase: true, exact_colors: true, lines: [{ text: "ESTO CAMBIA", start: 0.2, end: 1.6 }, { text: "TUS VÍDEOS", start: 1.6, end: 3.2 }] }
  },
  producto_giratorio: {
    nombre: "Producto giratorio",
    descripcion: "Importa un modelo (GLB, FBX, OBJ, STL; p. ej. de Tripo o Meshy) o usa un móvil de ejemplo, lo centra y escala, y lo gira con entrada y salida suaves sobre un fondo de estudio con sombra.",
    params: { model_path: "Ruta del modelo 3D (vacío = móvil de ejemplo)", spins: "Vueltas completas", entrance: "true/false: entra desde abajo con rebote", screen_image: "Imagen para la pantalla del móvil de ejemplo" },
    defaults: { duration_s: 6, spins: 1, entrance: true, background: "#EDE7E0", accent: "#FF5A36" }
  },
  parallax_imagenes: {
    nombre: "Parallax 2.5D con imágenes",
    descripcion: "Convierte imágenes en capas a distinta profundidad (fondo, medio, primer plano en PNG transparente) y mueve la cámara para dar profundidad. Opcional: texto gordo con sombra que entra palabra a palabra DETRÁS del objeto de delante. Con una sola imagen hace un Ken Burns en 3D.",
    params: {
      layers: "Lista de rutas de imagen, de fondo a primer plano (PNG transparente para las capas de delante)",
      move: "'acercar', 'alejar', 'lateral'",
      strength: "Intensidad 0.5–2",
      text: "Texto grande que queda DETRÁS de una capa (efecto texto detrás del sujeto)",
      text_behind: "Índice de la capa que tapa el texto (por defecto la de delante)",
      text_color: "Color del texto",
      words_per_line: "Palabras por línea (2)"
    },
    defaults: { duration_s: 5, move: "acercar", strength: 1 }
  },
  logo_rebote: {
    nombre: "Logo o sticker con rebote",
    descripcion: "Un logo (PNG) o texto que cae, rebota con squash & stretch, se asienta con un pequeño balanceo y sale. Fondo transparente por defecto para superponerlo.",
    params: { image_path: "PNG del logo (vacío = usa 'text')", text: "Texto si no hay imagen", exit: "true/false: salida al final" },
    defaults: { duration_s: 3, transparent: true, text: "¡NUEVO!", accent: "#FF3B6B", exit: true, exact_colors: true }
  },
  personaje_animado: {
    nombre: "Personaje animado",
    descripcion: "Importa un personaje con esqueleto (FBX/GLB de Mixamo, Tripo, Meshy, AccuRIG…) y encadena sus animaciones (mismo esqueleto) en el NLA, con cámara vertical que lo encuadra y luz de estudio.",
    params: {
      character_path: "FBX/GLB con esqueleto (y opcionalmente una animación)",
      animation_paths: "Lista de FBX/GLB con animaciones del mismo esqueleto, en orden",
      framing: "'cuerpo', 'medio' o 'cara'"
    },
    defaults: { duration_s: 8, framing: "medio", background: "#2B2D42" }
  },
  lienzo_2d: {
    nombre: "Lienzo 2D (Grease Pencil)",
    descripcion: "Prepara Blender para dibujar y animar en 2D en vertical: objeto Grease Pencil con capas Fondo / Color / Línea, cámara ortográfica 1080x1920, 24 fps y papel cebolla.",
    params: { fps: "Fotogramas por segundo (12 o 24)" },
    defaults: { duration_s: 10, fps: 24, background: "#FFFFFF" }
  }
};

const COMMON = String.raw`
import bpy, json, base64, math, os
from mathutils import Vector

P = json.loads(base64.b64decode("__PARAMS__").decode("utf-8"))

def hex_rgb(h, a=1.0):
    h = (h or "#000000").lstrip("#")
    r, g, b = (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
    # sRGB -> lineal
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b), a)

def clear_scene():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.curves, bpy.data.images, bpy.data.actions):
        for d in list(coll):
            if d.users == 0:
                coll.remove(d)

def setup_scene(default_duration):
    s = bpy.context.scene
    fps = int(P.get("fps") or 30)
    dur = float(P.get("duration_s") or default_duration)
    s.render.fps = fps
    s.render.fps_base = 1
    s.frame_start = 1
    s.frame_end = max(2, int(round(dur * fps)))
    s.render.resolution_x = 1080
    s.render.resolution_y = 1920
    s.render.resolution_percentage = int(P.get("resolution_percent") or 100)
    eng = P.get("engine") or "BLENDER_EEVEE"
    for e in (eng, "BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
        try:
            s.render.engine = e
            break
        except Exception:
            pass
    s.render.film_transparent = bool(P.get("transparent"))
    try:
        # "Standard" respeta los colores de marca exactos; AgX da un aspecto más cinematográfico.
        s.view_settings.view_transform = "Standard" if P.get("exact_colors") else "AgX"
    except Exception:
        pass
    if s.world is None:
        s.world = bpy.data.worlds.new("Mundo")
    s.world.use_nodes = True
    bg = s.world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = hex_rgb(P.get("background") or "#1E1E28")
        bg.inputs[1].default_value = 1.0
    return s

def fps():
    return bpy.context.scene.render.fps

def fr(t):
    return 1 + int(round(float(t) * fps()))

def fcurves_of(idblock):
    ad = getattr(idblock, "animation_data", None)
    if not ad or not ad.action:
        return []
    try:
        from bpy_extras import anim_utils
        cb = anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot)
        return list(cb.fcurves) if cb else []
    except Exception:
        return list(getattr(ad.action, "fcurves", []))

def set_interp(idblock, interp="BEZIER", easing="AUTO", back=None):
    for fc in fcurves_of(idblock):
        for k in fc.keyframe_points:
            k.interpolation = interp
            k.easing = easing
            if back is not None and interp == "BACK":
                k.back = back

def mat_color(name, color, emission=0.0, rough=0.5, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = hex_rgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metallic
    if emission > 0:
        b.inputs["Emission Color"].default_value = hex_rgb(color)
        b.inputs["Emission Strength"].default_value = emission
    return m

def mat_image(name, path, emission=True):
    img = bpy.data.images.load(path, check_existing=True)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.extension = "CLIP"
    mix = nt.nodes.new("ShaderNodeMixShader")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    if emission:
        sh = nt.nodes.new("ShaderNodeEmission")
        nt.links.new(tex.outputs["Color"], sh.inputs["Color"])
        sh_out = sh.outputs["Emission"]
    else:
        sh = nt.nodes.new("ShaderNodeBsdfPrincipled")
        nt.links.new(tex.outputs["Color"], sh.inputs["Base Color"])
        sh_out = sh.outputs["BSDF"]
    nt.links.new(tex.outputs["Alpha"], mix.inputs["Fac"])
    nt.links.new(tr.outputs["BSDF"], mix.inputs[1])
    nt.links.new(sh_out, mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    try:
        m.surface_render_method = "BLENDED"
    except Exception:
        pass
    return m, img

def image_plane(name, path, height, loc=(0, 0, 0), emission=True):
    m, img = mat_image(name + "_mat", path, emission)
    w, h = img.size[0] or 1, img.size[1] or 1
    width = height * w / h
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = (width, height, 1)
    o.rotation_euler = (math.radians(90), 0, 0)
    o.data.materials.append(m)
    return o, width

def add_camera(ortho=False, loc=(0, -10, 1.0), lens=50, ortho_scale=10.0, target=(0, 0, 1.0)):
    cam_data = bpy.data.cameras.new("Camara")
    cam = bpy.data.objects.new("Camara", cam_data)
    bpy.context.scene.collection.objects.link(cam)
    cam.location = loc
    if ortho:
        cam_data.type = "ORTHO"
        cam_data.ortho_scale = ortho_scale
    else:
        cam_data.lens = lens
    d = Vector(target) - Vector(loc)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam
    return cam

def add_light(name, kind, loc, energy, color="#FFFFFF", size=1.0, target=(0, 0, 1)):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = energy
    ld.color = hex_rgb(color)[:3]
    if hasattr(ld, "size"):
        ld.size = size
    o = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o

def three_point(target=(0, 0, 1), scale=1.0):
    add_light("Luz_principal", "AREA", (3 * scale, -4 * scale, 4 * scale), 600 * scale * scale, "#FFF4E8", 3 * scale, target)
    add_light("Luz_relleno", "AREA", (-4 * scale, -3 * scale, 2 * scale), 200 * scale * scale, "#E8F0FF", 4 * scale, target)
    add_light("Contraluz", "AREA", (0, 4 * scale, 5 * scale), 500 * scale * scale, "#FFFFFF", 2 * scale, target)

def add_floor(color, size=60):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, 0))
    f = bpy.context.active_object
    f.name = "Suelo"
    f.data.materials.append(mat_color("Suelo", color, rough=0.8))
    return f

def finish(default_duration=None):
    s = bpy.context.scene
    out = P.get("output")
    if out:
        fmt = (P.get("output_format") or ("png" if P.get("transparent") else "mp4")).lower()
        if fmt == "png":
            os.makedirs(out, exist_ok=True)
            s.render.filepath = os.path.join(out, "frame_")
            try:
                s.render.image_settings.media_type = "IMAGE"
            except Exception:
                pass
            s.render.image_settings.file_format = "PNG"
            s.render.image_settings.color_mode = "RGBA" if P.get("transparent") else "RGB"
        else:
            s.render.filepath = out
            try:
                s.render.image_settings.media_type = "VIDEO"
            except Exception:
                pass
            s.render.image_settings.file_format = "FFMPEG"
            s.render.ffmpeg.format = "MPEG4"
            s.render.ffmpeg.codec = "H264"
            s.render.ffmpeg.constant_rate_factor = "HIGH"
            s.render.ffmpeg.audio_codec = "NONE"
    if P.get("save_blend"):
        bpy.ops.wm.save_as_mainfile(filepath=P["save_blend"])
    if P.get("render"):
        bpy.ops.render.render(animation=True)
    print("PLANTILLA_OK", s.frame_start, s.frame_end, s.render.filepath)
`;

const BODIES: Record<TemplateId, string> = {
  escena_vertical: String.raw`
clear_scene()
s = setup_scene(10)
ortho = (P.get("camera") == "ortografica")
add_camera(ortho=ortho, loc=(0, -9, 1.6), lens=40, ortho_scale=6, target=(0, 0, 1.2))
three_point((0, 0, 1))
if P.get("floor", True) and not P.get("transparent"):
    add_floor(P.get("background") or "#1E1E28")
finish()
`,

  texto_cinetico: String.raw`
clear_scene()
P.setdefault("duration_s", None)
lines = P.get("lines")
if not lines and P.get("words"):
    # Agrupa palabras en líneas de 2-3
    ws = P["words"]; lines = []; cur = []
    for w in ws:
        cur.append(w)
        if len(cur) >= int(P.get("words_per_line") or 2):
            lines.append({"text": " ".join(x["w"] for x in cur), "start": cur[0]["start"], "end": cur[-1]["end"], "words": cur}); cur = []
    if cur:
        lines.append({"text": " ".join(x["w"] for x in cur), "start": cur[0]["start"], "end": cur[-1]["end"], "words": cur})
lines = lines or [{"text": "HOLA", "start": 0.2, "end": 1.5}]
end_t = max(float(l["end"]) for l in lines) + 0.4
s = setup_scene(P.get("duration_s") or end_t)
add_camera(ortho=True, loc=(0, -10, 0), ortho_scale=9.0, target=(0, 0, 0))
cam = s.camera
cam.keyframe_insert("location", frame=1)
cam.location.x += 0.15; cam.location.z += 0.1
cam.keyframe_insert("location", frame=s.frame_end)
add_light("Luz", "SUN", (2, -6, 6), 3.0, "#FFFFFF", target=(0, 0, 0))
txt_col = P.get("text_color") or "#FFFFFF"
acc_col = P.get("accent") or "#FFE600"
accents = {a.lower().strip(".,!?¿¡") for a in (P.get("accent_words") or [])}
m_txt = mat_color("Texto", txt_col, emission=1.0, rough=0.4)
m_acc = mat_color("Acento", acc_col, emission=1.0, rough=0.4)
font = None
if P.get("font_path") and os.path.exists(P["font_path"]):
    font = bpy.data.fonts.load(P["font_path"])
upper = P.get("uppercase", True)
for li, line in enumerate(lines):
    words = line.get("words") or [{"w": w} for w in str(line["text"]).split()]
    n = len(words)
    t0, t1 = float(line["start"]), float(line["end"])
    # Tiempos por palabra: los dados o repartidos
    times = [float(w.get("start", t0 + (t1 - t0) * i / max(1, n))) for i, w in enumerate(words)]
    objs = []
    for i, w in enumerate(words):
        word = str(w["w"]).upper() if upper else str(w["w"])
        cu = bpy.data.curves.new(f"L{li}_{i}", "FONT")
        cu.body = word
        cu.align_x = "CENTER"; cu.align_y = "CENTER"
        cu.extrude = 0.06; cu.bevel_depth = 0.012; cu.size = 1.0
        if font: cu.font = font
        o = bpy.data.objects.new(f"L{li}_{i}", cu)
        s.collection.objects.link(o)
        o.rotation_euler = (math.radians(90), 0, 0)
        o.data.materials.append(m_acc if word.lower().strip(".,!?¿¡") in accents else m_txt)
        objs.append(o)
    bpy.context.view_layer.update()
    widths = [o.dimensions.x for o in objs]
    gap = 0.25
    total = sum(widths) + gap * (n - 1)
    max_w = 4.3
    k = min(1.4, max_w / total) if total > 0 else 1
    x = -total * k / 2
    for o, wdt, tw in zip(objs, widths, times):
        o.location = (x + wdt * k / 2, 0, 0)
        x += (wdt + gap) * k
        f_in = fr(tw); f_out = fr(t1)
        o.scale = (0, 0, 0); o.keyframe_insert("scale", frame=max(1, f_in - 1))
        o.scale = (k * 1.18, k * 1.18, k * 1.18); o.keyframe_insert("scale", frame=f_in + 3)
        o.scale = (k, k, k); o.keyframe_insert("scale", frame=f_in + 6)
        o.keyframe_insert("scale", frame=max(f_in + 7, f_out - 2))
        o.scale = (0, 0, 0); o.keyframe_insert("scale", frame=max(f_in + 8, f_out + 2))
        set_interp(o, "BEZIER", "EASE_OUT")
finish()
`,

  producto_giratorio: String.raw`
clear_scene()
s = setup_scene(6)
model = P.get("model_path")
objs = []
if model and os.path.exists(model):
    ext = os.path.splitext(model)[1].lower()
    before = set(bpy.data.objects)
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=model)
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=model)
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=model)
    elif ext == ".stl":
        bpy.ops.wm.stl_import(filepath=model)
    elif ext in (".usd", ".usdz", ".usdc"):
        bpy.ops.wm.usd_import(filepath=model)
    objs = [o for o in bpy.data.objects if o not in before]
else:
    # Móvil de ejemplo
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    body = bpy.context.active_object; body.name = "Movil"
    body.scale = (0.75, 0.08, 1.55)
    bev = body.modifiers.new("Bisel", "BEVEL"); bev.width = 0.08; bev.segments = 8
    body.data.materials.append(mat_color("Carcasa", "#1C1C1E", rough=0.25, metallic=0.6))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.081, 0))
    scr = bpy.context.active_object; scr.name = "Pantalla"
    scr.scale = (0.68, 1.42, 1); scr.rotation_euler = (math.radians(90), 0, 0)
    if P.get("screen_image") and os.path.exists(P["screen_image"]):
        scr.data.materials.append(mat_image("Pantalla", P["screen_image"], emission=True)[0])
    else:
        scr.data.materials.append(mat_color("Pantalla", P.get("accent") or "#FF5A36", emission=1.2))
    scr.parent = body
    scr.matrix_parent_inverse = body.matrix_world.inverted()
    objs = [body, scr]
# Pivote común, centrado y escalado a ~2 m de alto
pivot = bpy.data.objects.new("Pivote", None)
s.collection.objects.link(pivot)
roots = [o for o in objs if o.parent is None]
for o in roots:
    o.parent = pivot
bpy.context.view_layer.update()
pts = []
for o in objs:
    if o.type == "MESH":
        pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
if pts:
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    size = max((mx - mn).length, 1e-3)
    sc = 3.0 / size
    for o in roots:
        o.location -= (mn + mx) / 2
    pivot.scale = (sc, sc, sc)
base_z = 1.2
pivot.location = (0, 0, base_z)
if not P.get("transparent"):
    add_floor(P.get("background") or "#EDE7E0")
    s.world.node_tree.nodes["Background"].inputs[0].default_value = hex_rgb(P.get("background") or "#EDE7E0")
add_camera(loc=(0, -7.0, 1.6), lens=55, target=(0, 0, 1.2))
three_point((0, 0, 1.2), 1.2)
fe = s.frame_end
spins = float(P.get("spins") or 1)
pivot.rotation_euler = (0, 0, 0); pivot.keyframe_insert("rotation_euler", frame=1)
pivot.rotation_euler = (0, 0, math.radians(360 * spins)); pivot.keyframe_insert("rotation_euler", frame=fe)
if P.get("entrance", True):
    pivot.location = (0, 0, base_z - 3.5); pivot.keyframe_insert("location", frame=1)
    pivot.location = (0, 0, base_z); pivot.keyframe_insert("location", frame=1 + int(fps() * 0.6))
set_interp(pivot, "BEZIER", "EASE_IN_OUT")
for fc in fcurves_of(pivot):
    if fc.data_path == "location":
        for k in fc.keyframe_points:
            k.interpolation = "BACK"; k.easing = "EASE_OUT"; k.back = 1.6
finish()
`,

  parallax_imagenes: String.raw`
clear_scene()
s = setup_scene(5)
layers = [p for p in (P.get("layers") or []) if os.path.exists(p)]
if not layers:
    raise Exception("Indica 'layers' con al menos una imagen existente (de fondo a primer plano).")
strength = float(P.get("strength") or 1)
n = len(layers)
cam_dist = 10.0
lens = 50.0
# Altura visible a distancia d con sensor 36 mm en vertical (9:16): sensor_fit AUTO usa el lado mayor
for i, path in enumerate(layers):
    depth = (n - 1 - i) * 3.0 * strength      # fondo más lejos
    d = cam_dist + depth
    vis_h = 36.0 / lens * d                   # altura visible (lado mayor = vertical)
    o, w = image_plane(f"Capa_{i}", path, vis_h * (1.25 if i == 0 else 1.0), loc=(0, depth, 0))
    if i == 0:
        vis_w = vis_h * 9 / 16
        if w < vis_w * 1.25:
            k = vis_w * 1.25 / w
            o.scale = (o.scale[0] * k, o.scale[1] * k, 1)
# Texto detrás de una capa (efecto "texto detrás del sujeto")
txt = P.get("text")
if txt and n >= 1:
    behind = int(P.get("text_behind", n - 1))
    behind = max(0, min(n - 1, behind))
    d_front = (n - 1 - behind) * 3.0 * strength
    t_depth = d_front + (1.5 * strength if n > 1 else -1.0)
    if behind == 0:
        t_depth = d_front - 1.0
    d = cam_dist + t_depth - (2.2 * strength if (P.get("move") or "acercar") == "acercar" else 0.0)
    vis_h = 36.0 / lens * d
    vis_w = vis_h * 9 / 16
    words = str(txt).upper().split() if P.get("uppercase", True) else str(txt).split()
    per = int(P.get("words_per_line") or 2)
    lines = [words[i:i + per] for i in range(0, len(words), per)]
    m_txt = mat_color("TextoDetras", P.get("text_color") or "#2E5E3E", emission=0.6, rough=0.6)
    m_sh = mat_color("SombraTexto", "#000000", rough=1.0)
    fps_ = fps()
    t0 = float(P.get("text_start") or 0.3)
    step = float(P.get("text_word_step") or 0.18)
    k = 0
    line_h = vis_w * 0.24
    top = vis_h * float(P.get("text_height", 0.1))
    for li, lw in enumerate(lines):
        for wi, w in enumerate(lw):
            for is_shadow in (True, False):
                cu = bpy.data.curves.new(f"TD{li}_{wi}_{int(is_shadow)}", "FONT")
                cu.body = w
                cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.extrude = 0.02 if not is_shadow else 0.0
                o = bpy.data.objects.new(cu.name, cu)
                bpy.context.scene.collection.objects.link(o)
                o.rotation_euler = (math.radians(90), 0, 0)
                o.data.materials.append(m_sh if is_shadow else m_txt)
                bpy.context.view_layer.update()
                o["word"] = k
                o["line"] = li
                o["is_shadow"] = is_shadow
        k += 1
    # Colocar por líneas: cada línea ocupa el 90 % del ancho visible
    objs = [o for o in bpy.data.objects if o.name.startswith("TD") and not o["is_shadow"]]
    for li in range(len(lines)):
        row = [o for o in objs if o["line"] == li]
        widths = [o.dimensions.x for o in row]
        gap = 0.25
        total = sum(widths) + gap * (len(row) - 1)
        sc = (vis_w * 0.78) / max(total, 0.01)
        sc = min(sc, line_h / max(max(o.dimensions.y for o in row), 0.01))
        x = -total * sc / 2
        z = top - li * line_h * 1.05
        for o, wdt in zip(row, widths):
            cx = x + wdt * sc / 2
            x += (wdt + gap) * sc
            sh = bpy.data.objects[o.name[:-1] + "1"]
            for ob, dy, dx, dz in ((o, 0.0, 0.0, 0.0), (sh, 0.05 * sc, 0.06 * sc, -0.06 * sc)):
                ob.location = (cx + dx, t_depth + dy, z + dz)
                f_in = 1 + int((t0 + o["word"] * step) * fps_)
                ob.scale = (0, 0, 0); ob.keyframe_insert("scale", frame=max(1, f_in - 1))
                ob.scale = (sc * 1.15, sc * 1.15, sc * 1.15); ob.keyframe_insert("scale", frame=f_in + 3)
                ob.scale = (sc, sc, sc); ob.keyframe_insert("scale", frame=f_in + 6)
                set_interp(ob, "BEZIER", "EASE_OUT")
cam = add_camera(loc=(0, -cam_dist, 0), lens=lens, target=(0, 0, 0))
move = P.get("move") or "acercar"
fe = s.frame_end
if move == "acercar":
    cam.location = (0, -cam_dist, 0); cam.keyframe_insert("location", frame=1)
    cam.location = (0.2 * strength, -cam_dist + 2.2 * strength, 0.15 * strength); cam.keyframe_insert("location", frame=fe)
elif move == "alejar":
    cam.location = (0, -cam_dist + 2.2 * strength, 0); cam.keyframe_insert("location", frame=1)
    cam.location = (0, -cam_dist, 0); cam.keyframe_insert("location", frame=fe)
else:
    cam.location = (-0.9 * strength, -cam_dist, 0); cam.keyframe_insert("location", frame=1)
    cam.location = (0.9 * strength, -cam_dist, 0); cam.keyframe_insert("location", frame=fe)
set_interp(cam, "BEZIER", "EASE_IN_OUT")
finish()
`,

  logo_rebote: String.raw`
clear_scene()
P.setdefault("transparent", True)
s = setup_scene(3)
add_camera(ortho=True, loc=(0, -10, 0), ortho_scale=9.0, target=(0, 0, 0))
add_light("Luz", "SUN", (2, -6, 6), 3.0, "#FFFFFF", target=(0, 0, 0))
img = P.get("image_path")
if img and os.path.exists(img):
    o, w = image_plane("Logo", img, 2.6, loc=(0, 0, 0))
    base_scale = tuple(o.scale)
else:
    cu = bpy.data.curves.new("Logo", "FONT")
    cu.body = str(P.get("text") or "¡NUEVO!")
    cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.extrude = 0.12; cu.bevel_depth = 0.03; cu.size = 1.3
    o = bpy.data.objects.new("Logo", cu)
    s.collection.objects.link(o)
    o.rotation_euler = (math.radians(90), 0, 0)
    o.data.materials.append(mat_color("Logo", P.get("accent") or "#FF3B6B", emission=1.5))
    bpy.context.view_layer.update()
    k = min(1.0, 6.0 / max(o.dimensions.x, 0.01))
    o.scale = (k, k, k)
    base_scale = tuple(o.scale)
bx, by, bz = base_scale
F = fps()
def key(frame, z, sx, sy, rot=0.0):
    o.location = (0, 0, z); o.scale = (bx * sx, by * sy if o.type != "FONT" else by * sy, bz)
    if o.type == "FONT":
        o.scale = (bx * sx, by, bz * sy)
    o.rotation_euler[1] = math.radians(rot)
    o.keyframe_insert("location", frame=frame); o.keyframe_insert("scale", frame=frame); o.keyframe_insert("rotation_euler", frame=frame)
f = 1
key(f, 7.0, 0.9, 1.15)                     # arriba, estirado
f += int(F * 0.35); key(f, 0.0, 1.25, 0.75)  # impacto: aplastado
f += int(F * 0.12); key(f, 0.9, 0.92, 1.1)   # rebote
f += int(F * 0.12); key(f, 0.0, 1.08, 0.94)
f += int(F * 0.10); key(f, 0.0, 1.0, 1.0, 4)
f += int(F * 0.15); key(f, 0.0, 1.0, 1.0, -2)
f += int(F * 0.15); key(f, 0.0, 1.0, 1.0, 0)
fe = s.frame_end
if P.get("exit", True) and fe - f > int(F * 0.5):
    key(fe - int(F * 0.3), 0.0, 1.0, 1.0, 0)
    key(fe - int(F * 0.2), 0.0, 1.12, 1.12, 0)
    key(fe, 0.0, 0.0, 0.0, 0)
set_interp(o, "BEZIER", "EASE_IN_OUT")
finish()
`,

  personaje_animado: String.raw`
clear_scene()
s = setup_scene(8)
path = P.get("character_path")
if not path or not os.path.exists(path):
    raise Exception("Indica 'character_path' con un FBX/GLB que tenga esqueleto (p. ej. de Mixamo, Tripo, Meshy o AccuRIG).")
def do_import(p):
    before = set(bpy.data.objects)
    acts_before = set(bpy.data.actions)
    ext = os.path.splitext(p)[1].lower()
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=p)
    else:
        bpy.ops.import_scene.fbx(filepath=p, automatic_bone_orientation=False)
    return [o for o in bpy.data.objects if o not in before], [a for a in bpy.data.actions if a not in acts_before]
objs, acts = do_import(path)
arm = next((o for o in objs if o.type == "ARMATURE"), None)
if arm is None:
    raise Exception("El archivo no tiene esqueleto (armature). Pásalo antes por un auto-rig (Mixamo, Tripo, Meshy, AccuRIG).")
clips = list(acts)
for extra in (P.get("animation_paths") or []):
    if not os.path.exists(extra):
        continue
    eobjs, eacts = do_import(extra)
    clips += eacts
    for o in eobjs:
        bpy.data.objects.remove(o, do_unlink=True)
# Encadenar clips en el NLA
if clips:
    if arm.animation_data is None:
        arm.animation_data_create()
    arm.animation_data.action = None
    track = arm.animation_data.nla_tracks.new()
    track.name = "Animaciones"
    start = 1
    for a in clips:
        a_start, a_end = a.frame_range
        strip = track.strips.new(a.name, int(start), a)
        strip.blend_in = 0 if start == 1 else min(6, (a_end - a_start) / 4)
        start = strip.frame_end - (strip.blend_in or 0)
    total = int(start)
    if not P.get("duration_s"):
        s.frame_end = max(s.frame_end, total)
# Encuadre: caja del personaje
bpy.context.view_layer.update()
pts = []
for o in objs:
    if o.type == "MESH" and o.name in bpy.data.objects:
        pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))) if pts else Vector((-0.5, -0.5, 0))
mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts))) if pts else Vector((0.5, 0.5, 1.8))
h = max(mx.z - mn.z, 0.1)
framing = P.get("framing") or "medio"
if framing == "cuerpo":
    tz, vis = mn.z + h * 0.5, h * 1.15
elif framing == "cara":
    tz, vis = mn.z + h * 0.88, h * 0.32
else:
    tz, vis = mn.z + h * 0.68, h * 0.62
lens = 50.0
dist = vis * lens / 36.0
cx = (mn.x + mx.x) / 2
cam = add_camera(loc=(cx, mn.y - dist, tz), lens=lens, target=(cx, 0, tz))
if not P.get("transparent"):
    add_floor(P.get("background") or "#2B2D42")
three_point((cx, 0, tz), max(1.0, h / 1.8))
finish()
`,

  lienzo_2d: String.raw`
clear_scene()
P.setdefault("fps", 24)
s = setup_scene(10)
add_camera(ortho=True, loc=(0, -10, 0), ortho_scale=10.0, target=(0, 0, 0))
gp = None
try:
    bpy.ops.object.grease_pencil_add(type="EMPTY", location=(0, 0, 0))
    gp = bpy.context.active_object
except Exception:
    bpy.ops.object.gpencil_add(type="EMPTY", location=(0, 0, 0))
    gp = bpy.context.active_object
gp.name = "Dibujo"
data = gp.data
for lname in ("Fondo", "Color", "Linea"):
    try:
        data.layers.new(lname)
    except Exception:
        pass
try:
    data.onion_mode = "RELATIVE"
    data.ghost_before_range = 2
    data.ghost_after_range = 1
except Exception:
    pass
finish()
`
};

function b64(s: string): string {
  // btoa con UTF-8 (funciona en Node y en Workers)
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

/** Devuelve el script de Python listo para ejecutar en Blender 5.x. */
export function buildBlenderScript(id: TemplateId, params: TemplateParams = {}): string {
  const defaults: TemplateParams = { ...TEMPLATE_INFO[id].defaults };
  // Si llegan palabras con tiempos, no se mezclan con las frases de ejemplo.
  if (params.words && !params.lines) delete defaults.lines;
  const merged = { ...defaults, ...params };
  return `# Plantilla "${id}" — Vídeo viral MCP (Blender 5.x)\n` + COMMON.replace("__PARAMS__", b64(JSON.stringify(merged))) + BODIES[id];
}
