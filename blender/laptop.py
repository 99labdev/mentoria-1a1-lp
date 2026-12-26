"""Filme do site da mentoria: um notebook com o Claude Code no comando da operação.

  blender -b --factory-startup -P blender/laptop.py -- frames 0-440 OUT_DIR [px] [samples]
  blender -b --factory-startup -P blender/laptop.py -- camera ARQUIVO.json
  blender -b --factory-startup -P blender/laptop.py -- night ARQUIVO.png

Depois: blender/encode.sh gera os webp de public/story.
A tela é um furo (holdout): o site encaixa HTML de verdade ali, usando a matriz
de projeção exportada por "camera" (src/landing/film.json).
Eixos: frente do aparelho = -Y, topo = +Z. Mesma base do filme do AutomateFlow.
"""
import bpy, json, math, os, random, sys
from math import pi, sin, cos, radians as rad
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.preferences.addon_enable(module="io_curve_svg")
S = bpy.context.scene
COL = S.collection
LAST = 440
random.seed(7)


# ---------- materiais ----------
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]


def mat(name, color, rough=.4, metal=0., coat=0., trans=0., emit=0., ior=1.45):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    i = p.inputs
    i["Base Color"].default_value = lin(color)
    i["Roughness"].default_value = rough
    i["Metallic"].default_value = metal
    i["Coat Weight"].default_value = coat
    i["Coat Roughness"].default_value = .06
    i["Transmission Weight"].default_value = trans
    i["IOR"].default_value = ior
    if emit:
        i["Emission Color"].default_value = lin(color)
        i["Emission Strength"].default_value = emit
    m["p"] = p.name
    return m


# ---------- geometria ----------
def empty(name, parent=None, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    COL.objects.link(o)
    o.parent, o.location = parent, loc
    return o


def loft(name, rings, m, parent=None, loc=(0, 0, 0), closed=False, sharp=35):
    """rings: [(pts[(x,z)], y)], todos com o mesmo nº de pontos."""
    n = len(rings[0][0])
    v = [(x, y, z) for pts, y in rings for x, z in pts]
    f = []
    k = len(rings)
    for r in range(k if closed else k - 1):
        a, b = r * n, ((r + 1) % k) * n
        for i in range(n):
            j = (i + 1) % n
            f.append((a + i, a + j, b + j, b + i))
    if not closed:
        f += [tuple(range(n))[::-1], tuple(range((k - 1) * n, k * n))]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    me.shade_smooth()
    me.set_sharp_from_angle(angle=rad(sharp))
    me.materials.append(m)
    o = bpy.data.objects.new(name, me)
    COL.objects.link(o)
    o.parent, o.location = parent, loc
    return o


def inset(pts, d):
    n, out = len(pts), []
    for i in range(n):
        a, b = Vector(pts[i - 1]), Vector(pts[(i + 1) % n])
        t = (b - a).normalized()
        out.append((pts[i][0] - t.y * d, pts[i][1] + t.x * d))  # contorno anti-horário
    return out


def prism(name, pts, y0, y1, bev, m, parent=None, loc=(0, 0, 0), seg=6):
    r = []
    for i in range(seg + 1):
        a = pi / 2 * i / seg
        r.append((inset(pts, bev * (1 - sin(a))), y0 + bev * (1 - cos(a))))
    for i in range(seg + 1):
        a = pi / 2 * i / seg
        r.append((inset(pts, bev * (1 - cos(a))), y1 - bev * (1 - sin(a))))
    return loft(name, r, m, parent, loc)


def circle(r, n=96, cx=0, cz=0):
    return [(cx + r * cos(2 * pi * i / n), cz + r * sin(2 * pi * i / n)) for i in range(n)]


def rrect(w, h, r, k=14, cx=0, cz=0):
    p = []
    for q, (sx, sz) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for i in range(k + 1):
            a = pi / 2 * (q + i / k)
            p.append((cx + sx * (w / 2 - r) + r * cos(a), cz + sz * (h / 2 - r) + r * sin(a)))
    return p


def polyround(corners, step=.02):
    """polígono [(x,z,raio)] -> contorno com cantos arredondados"""
    out, n = [], len(corners)
    for i in range(n):
        p = Vector(corners[i][:2]); r = corners[i][2]
        a = (Vector(corners[i - 1][:2]) - p).normalized()
        b = (Vector(corners[(i + 1) % n][:2]) - p).normalized()
        half = a.angle(b) / 2
        t = r / math.tan(half)
        c = p + (a + b).normalized() * (r / sin(half))
        s, e_ = p + a * t - c, p + b * t - c
        ang = s.angle_signed(e_)
        k = 12
        a0 = math.atan2(s.y, s.x)
        for q in range(k + 1):
            w = a0 - ang * q / k
            out.append((c.x + r * cos(w), c.y + r * sin(w)))
    return out


def bubble(s=1., tip=.075, n=220):
    """balão do logo: círculo + rabicho embaixo à esquerda (anti-horário)"""
    a1, a2 = rad(219.4), rad(244.4)         # onde o rabicho encontra o círculo
    j1, j2, t = Vector((cos(a1), sin(a1))), Vector((cos(a2), sin(a2))), Vector((-.996, -1.169))
    u, w = (j1 - t).normalized(), (j2 - t).normalized()
    half = u.angle(w) / 2
    c = t + (u + w).normalized() * (tip / sin(half))
    d = tip / math.tan(half)
    p = [(cos(a2 + (2 * pi - (a2 - a1)) * i / n), sin(a2 + (2 * pi - (a2 - a1)) * i / n)) for i in range(n + 1)]
    s0, s1 = t + u * d, t + w * d
    for i in range(1, 12): p.append(tuple(j1.lerp(s0, i / 12)))
    v0, v1 = s0 - c, s1 - c
    A0, A1 = math.atan2(v0.y, v0.x), math.atan2(v1.y, v1.x)
    if A1 < A0: A1 += 2 * pi
    for i in range(15):
        a = A0 + (A1 - A0) * i / 14
        p.append((c.x + tip * cos(a), c.y + tip * sin(a)))
    for i in range(1, 12): p.append(tuple(s1.lerp(j2, i / 12)))
    return [(x * s, z * s) for x, z in p]


def tube(name, pts, r, m, parent):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", r, 3
    for line in pts:
        sp = cu.splines.new("POLY")
        sp.points.add(len(line) - 1)
        for q, c in zip(sp.points, line): q.co = (*c, 1)
    cu.materials.append(m)
    o = bpy.data.objects.new(name, cu)
    COL.objects.link(o)
    o.parent = parent
    return o


def box(name, w, h, d, m, parent, loc, bev=.008, r=.012, rot=0):
    o = prism(name, rrect(w, h, r, 3), -d, 0, bev, m, parent, loc, 2)
    o.rotation_euler.y = rot
    return o



def center(objs):
    """o importador deixa o desenho fora do meio: centraliza pelo contorno real, não pela caixa do SVG"""
    bpy.context.view_layer.update()
    c = [o.matrix_basis @ Vector(b) for o in objs for b in o.bound_box]
    dx, dz = ((min(v[i] for v in c) + max(v[i] for v in c)) / 2 for i in (0, 2))
    for o in objs: o.location.x -= dx; o.location.z -= dz


def icon(name, m, parent, size, y, r=.045, loc=(0, 0)):
    """ícone do lucide (blender/icons) em relevo"""
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=os.path.join(HERE, "icons", name + ".svg"))
    k = size / (24 * .0254 / 72)  # o importador usa 72 dpi, em metros
    e_ = empty("ico_" + name, parent, (loc[0], y, loc[1]))
    new = set(bpy.data.objects) - before - {e_}
    for o in new:
        d = o.data
        d.transform(Matrix.Translation(o.location)); o.location = (0, 0, 0)
        d.dimensions, d.fill_mode, d.resolution_u = "3D", "FULL", 10
        d.bevel_depth, d.bevel_resolution = r / k, 4
        d.use_fill_caps = True
        d.materials.clear(); d.materials.append(m)
        for c in o.users_collection: c.objects.unlink(o)
        COL.objects.link(o)
        o.parent, o.scale, o.rotation_euler = e_, (k,) * 3, (pi / 2, 0, 0)
        o.location = (0, 0, 0)
    center(new)
    return e_


def glyph(name, m, parent, size, y, bev=.004):
    """logo de marca preenchido (blender/icons)"""
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=os.path.join(HERE, "icons", name + ".svg"))
    k = size / (24 * .0254 / 72)
    new = set(bpy.data.objects) - before
    for o in new:
        d = o.data
        d.dimensions, d.fill_mode, d.resolution_u = "2D", "BOTH", 12
        d.extrude, d.bevel_depth, d.bevel_resolution = .012 / k, bev / k, 2
        d.materials.clear(); d.materials.append(m)
        for c in o.users_collection: c.objects.unlink(o)
        COL.objects.link(o)
        o.parent, o.scale, o.rotation_euler = parent, (k,) * 3, (pi / 2, 0, 0)
        o.location = (0, y, 0)
    center(new)


FRAME = mat("frame", "5A45B8", .3, .92, .25)
INNER = mat("inner", "33246B", .5, .4)
PIT = mat("pit", "030205", .7)
GLASS = mat("glass", "050309", .08, 0, 1)
LENS = mat("lens", "0A0718", .04, 0, 1)
CERAMIC = mat("ceramic", "F4F2FA", .24, 0, .8)
VIOLET = mat("violet", "6E42F5", .28, .15, .7)
LILAC = mat("lilac", "B9A6FF", .3, 0, .6)
DEEP = mat("deep", "2A1470", .3, .1, .7)
INK = mat("ink", "120B26", .3, 0, .7)
GOLD = mat("gold", "E8B45A", .25, 1)
PAPER = mat("paper", "F7F6FB", .6)
LINE = mat("line", "B9B3CC", .6)
TRAY = mat("tray", "E9E7F1", .4, 0, .3)
GROOVE = mat("groove", "D3CFE0", .6)
GREEN = mat("won", "1FC45C", .34, .1, .6)
HOLE = bpy.data.materials.new("hole")
HOLE.use_nodes = True
nt = HOLE.node_tree
out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
nt.links.new(nt.nodes.new("ShaderNodeHoldout").outputs[0], out.inputs["Surface"])


def grad(name, a, b, h):
    """gradiente vertical (capas dos posts)"""
    m = mat(name, a, .3, 0, .6)
    t = m.node_tree
    tc, sx, mr, rp = (t.nodes.new("ShaderNode" + n) for n in ("TexCoord", "SeparateXYZ", "MapRange", "ValToRGB"))
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = -h / 2, h / 2
    t.links.new(tc.outputs["Object"], sx.inputs[0]); t.links.new(sx.outputs["Z"], mr.inputs["Value"])
    t.links.new(mr.outputs[0], rp.inputs[0])
    rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = lin(b), lin(a)
    t.links.new(rp.outputs[0], t.nodes[m["p"]].inputs["Base Color"])
    return m


# ---------- notebook ----------
SW, SH = 960, 600                       # tela em pontos: o HTML usa a mesma medida
U = 2.9 / SW
LW, LH, LD = 3.04, 2.0, 2.06            # largura, altura da tampa, profundidade da base
HINGE = (0, .72, -.78)
CZ = .115 + SH * U / 2                  # centro da tela, contado da dobradiça
KEY = mat("key", "1B1433", .5)
DECK = mat("deckm", "7A66D6", .36, .55, .3)
WELL = mat("well", "5543AE", .5, .3)
PAD = mat("pad", "8D7BE4", .25, .4, .4)
dev = empty("dev")
base = empty("base", dev, HINGE)
base.rotation_euler.x = -pi / 2          # contorno (x, z) deitado: z do contorno = -profundidade
deck = rrect(LW, LD, .14, 14, 0, -LD / 2)
prism("deck", deck, -.012, .098, .035, DECK, base)
prism("well", rrect(LW - .34, .86, .05, 5, 0, -.68), -.0135, -.010, .001, WELL, base, seg=1)
prism("pad", rrect(1.16, .72, .06, 6, 0, -1.6), -.0145, -.010, .001, PAD, base, seg=1)
KW = (LW - .4) / 14
for row in range(5):
    x, z = -(LW - .4) / 2, -.68 + .34 - row * .17
    n = 14 if row < 4 else 9
    for c in range(n):
        w = KW * (6 if row == 4 and c == 4 else 1)
        prism("k", rrect(w - .024, .143, .025, 3, x + w / 2, z), -.026, -.012, .005, KEY, base, seg=1)
        x += w
lid = empty("lid", dev, HINGE)
P = rrect(LW, LH, .13, 14, 0, LH / 2)
prism("lid", P, -.006, .055, .022, FRAME, lid)
prism("glass", inset(P, .016), -.018, 0, .007, GLASS, lid)
hole = prism("hole", rrect(SW * U, SH * U, 16 * U, 10, 0, CZ), -.0188, -.0182, .0001, HOLE, lid, seg=1)
prism("cam", circle(.013, 24, 0, LH - .034), -.0195, -.0175, .0003, LENS, lid, seg=1)
prism("bar", rrect(LW - .5, .07, .03, 4, 0, .0), .0, .05, .01, INNER, lid, seg=2)
screen = empty("screen", lid, (0, -.0188, CZ))

# ---------- objetos ----------
IG = grad("ig", "7A3BE0", "FF9A3D", .7)
rp = next(q for q in IG.node_tree.nodes if q.type == "VALTORGB").color_ramp
rp.elements.new(.5).color = lin("E8306E")
CLAUDE = mat("claude", "D97757", .3, 0, .6)
WA = mat("wa", "1FC45C", .28, 0, .7)


def tile(name, m, ico, mi, parent=None, brand=False, w=.66):
    e_ = empty(name, parent)
    prism("t", rrect(w, w, w * .25, 12), -.07, .07, .042, m, e_, seg=8)
    if brand: glyph(ico, mi, e_, w * .72, -.079)
    else: icon(ico, mi, e_, w * .56, -.075, .02 if w > .6 else .011)
    return e_


# abertura: as peças da operação
apps = [tile("app0", CLAUDE, "claude", CERAMIC, brand=True), tile("app1", IG, "instagram", CERAMIC, brand=True),
        tile("app2", WA, "whatsapp", CERAMIC, brand=True), tile("app3", VIOLET, "brain", CERAMIC)]

docs = []  # segundo cérebro: documentos soltos
for i in range(5):
    e_ = empty(f"doc{i}")
    prism("page", rrect(.62, .8, .04, 5), -.008, .008, .003, PAPER, e_, seg=1)
    def bar(x, z, w, h, m=LINE): prism("bar", rrect(w, h, min(w, h) * .45, 4, x, z), -.012, -.007, .0006, m, e_, seg=1)
    bar(-.12, .3, .26, .045, VIOLET)
    if i % 2:
        for k, h in enumerate((.14, .24, .19, .31)): bar(-.18 + k * .12, -.05 + h / 2, .08, h, VIOLET if k == 3 else LINE)
        for k in range(3): bar(0, -.17 - k * .06, .48, .02)
    else:
        for k in range(8): bar(-.04 if k % 4 == 3 else 0, .2 - k * .07, .4 if k % 4 == 3 else .48, .02)
    docs.append(e_)

posts = []  # conteúdo: sai pronto da tela
for i, (a, b, g) in enumerate((("8E5BFF", "3B17B0", "play"), ("D9CCFF", "7A4DF0", "images"), ("5B35D8", "1E0C5E", "play"), ("C9B8FF", "6E42F5", "play"))):
    e_ = empty(f"post{i}")
    m = grad(f"post{i}", a, b, 1.0)
    prism("p", rrect(.58, .94, .09, 8), -.03, .03, .015, m, e_, seg=3)
    icon(g, CERAMIC, e_, .2, -.034, .014 if g == "play" else .007, (.015 if g == "play" else 0, 0))
    posts.append(e_)

says = []  # comentários (o texto entra em HTML)
for i, (w, h, m) in enumerate(((.92, .38, VIOLET), (.82, .34, CERAMIC), (.82, .34, LILAC))):
    e_ = empty(f"say{i}")
    prism("c", rrect(w, h, h * .46, 10), -.05, .05, .035, m, e_)
    s = 1 if i % 2 else -1
    x = s * w * .28
    prism("t", polyround([(a, b, .02) for a, b in ((x - .08, -h / 2 + .05), (x + s * .07, -h / 2 - .11), (x + .08, -h / 2 + .05))][::1 if s < 0 else 1]), -.04, .04, .012, m, e_, seg=2)
    says.append(e_)

leads = []
for i, t in enumerate((VIOLET, DEEP, VIOLET)):
    e_ = empty(f"lead{i}")
    prism("c", rrect(.94, .46, .1, 8), -.03, .03, .015, CERAMIC, e_, seg=3)
    prism("av", circle(.12, 40, -.29, 0), -.045, -.02, .008, t, e_, seg=2)
    icon("user", CERAMIC, e_, .13, -.048, .007, (-.29, 0))
    for z, w in ((.09, .43), (.0, .33), (-.09, .39)):
        prism("b", rrect(w, .034, .015, 4, -.1 + w / 2, z), -.034, -.028, .001, LINE, e_, seg=1)
    leads.append(e_)

# agentes: cada serviço pluga no notebook por um cabo
CABLE = mat("cable", "8F6BFF", .3, .1, .6, emit=.5)
SPARK = mat("spark", "FFFFFF", .3, emit=9)
LINKS = [("whatsapp", WA, CERAMIC, True, (-2.02, -.2, 1.2)), ("sheet", CERAMIC, VIOLET, False, (2.02, -.2, 1.12)),
         ("calendar-days", CERAMIC, VIOLET, False, (-2.1, -.6, .12)), ("globe", CERAMIC, VIOLET, False, (2.1, -.6, .04))]
agents = []
for k, m, mi, brand, p in LINKS:
    e_ = tile("agent_" + k, m, k, mi, dev, brand, .58)
    side = 1 if p[0] > 0 else -1
    up = p[2] > .6
    a = Vector((p[0] - side * .05, p[1] + .1, p[2] - .26))
    d = Vector((side * (LW / 2 - .02), .3 if up else -.6, HINGE[2] - .045))
    b, c = a + Vector((side * (.34 if up else .04), .2, -.75 if up else -.4)), d + Vector((side * (.7 if up else .45), .05, -.04))
    line = [((1 - t) ** 3) * a + 3 * ((1 - t) ** 2) * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d for t in (i / 40 for i in range(41))]
    cable = tube("cable", [line], .02, CABLE, dev)
    cable.data.use_fill_caps = True
    plug = prism("plug", circle(.034, 32), -.06, .03, .01, CERAMIC, dev, d, 3)
    plug.rotation_euler.z = -side * pi / 2
    sparks = [prism("spark", circle(.032, 24), -.032, .032, .028, SPARK, dev, seg=5) for _ in range(3)]
    agents.append((e_, p, side, line, cable, plug, sparks))

# encontros: quatro blocos numerados (o número é HTML)
weeks = []
for i in range(4):
    e_ = empty(f"week{i}")
    prism("w", rrect(.6, .6, .16, 12), -.09, .09, .045, CERAMIC, e_, seg=8)
    weeks.append(e_)

# ---------- luz, câmera, chão ----------
def area(name, loc, size, energy, color="FFFFFF", target=(0, 0, 0), sy=None):
    l = bpy.data.lights.new(name, "AREA")
    l.shape, l.size, l.size_y = "RECTANGLE", size, sy or size
    l.energy, l.color = energy, lin(color)[:3]
    o = bpy.data.objects.new(name, l)
    COL.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


key = area("key", (-2.5, -4.6, 8.4), 6, 900)
fill = area("fill", (7, -5, 2), 4, 260, "E9E4FF")
face = area("face", (-2.5, -9, 3), 4, 420)
strip = area("strip", (4.5, 2.5, 5), 1.2, 420, sy=6)
edge = area("edge", (-5.5, .5, 1.5), .8, 300, sy=6)
rimv = area("rim_violet", (-4.5, 3.5, 2.5), 2.5, 0, "7A4DFF")
rimb = area("rim_blue", (5, 3, 1), 2, 0, "4FA8FF")
moon = area("moon", (1.5, -5, 6), 3, 0, "DCCFFF")
glow = area("glow", (0, -.1, CZ), 2.6, 0, "CDBBFF", (0, -2, CZ), sy=1.8)  # a tela ilumina o que está na frente dela
glow.parent = lid
W = bpy.data.worlds.new("w"); S.world = W
W.use_nodes = True
bg = next(n for n in W.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = lin("F2F0FA")

bpy.ops.mesh.primitive_plane_add(size=30)
floor = bpy.context.object
floor.is_shadow_catcher = True
nf = bpy.data.collections.new("sem_chao")  # só a luz principal projeta sombra no chão
nf.objects.link(floor)
nf.collection_objects[0].light_linking.link_state = "EXCLUDE"
for l in (fill, strip, edge, face): l.light_linking.receiver_collection = nf

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
COL.objects.link(cam); S.camera = cam
cam.data.lens = 85
aim = empty("aim")
tc = cam.constraints.new("TRACK_TO")
tc.target, tc.track_axis, tc.up_axis = aim, "TRACK_NEGATIVE_Z", "UP_Y"


# ---------- animação ----------
OFF = 0


def K(o, f, loc=None, rot=None, s=None):
    f += OFF
    if loc is not None: o.location = loc; o.keyframe_insert("location", frame=f)
    if rot is not None: o.rotation_euler = [rad(a) for a in rot]; o.keyframe_insert("rotation_euler", frame=f)
    if s is not None: o.scale = (s,) * 3; o.keyframe_insert("scale", frame=f)


def KV(sock, f, v, attr="default_value"):
    setattr(sock, attr, v); sock.keyframe_insert(attr, frame=f)


def fly(o, *steps):
    """steps: (quadro, posição, rotação, escala); fora do intervalo o objeto some"""
    K(o, steps[0][0] - 1, s=1e-6)
    for f, p, r, s in steps: K(o, f, p, r, s)


# quadros-chave: os mesmos de CHAPTERS em src/landing/Story.jsx
# abertura 30 | agora 70-110 | cérebro 140-172 | conteúdo 202-236 | funil 266-304 | agentes (noite) 334-378 | encontros 408-440
for f, p, r in ((0, (0, .5, .3), (4, 0, 38)), (30, (0, 0, 0), (0, 0, -16)), (70, (0, 0, 0), (0, 0, -10)), (110, (0, 0, 0), (0, 0, -4)),
                (140, (0, 0, 0), (0, 0, 19)), (172, (0, 0, 0), (0, 0, 11)), (202, (0, 0, 0), (0, 0, -19)), (236, (0, 0, 0), (0, 0, -10)),
                (266, (0, 0, 0), (0, 0, 17)), (304, (0, 0, 0), (0, 0, 8)), (334, (0, 0, 0), (0, 0, -13)), (378, (0, 0, 0), (0, 0, 7)),
                (408, (0, .3, .34), (0, 0, 10)), (440, (0, .3, .34), (0, 0, -4))): K(dev, f, p, r)
for f, a in ((0, 86), (6, 84), (26, -16), (30, -14), (LAST, -14)):  # a tampa abre
    lid.rotation_euler.x = rad(a); lid.keyframe_insert("rotation_euler", frame=f)

HOVER = [((-2.02, 0, 1.3), (6, -8, 22)), ((-2.14, -.1, .2), (8, 6, 20)), ((2.16, 0, .1), (6, -8, -20)), ((2.12, 0, 1.28), (6, 8, -22))]
for i, (e_, (hp, hr)) in enumerate(zip(apps, HOVER)):
    d = 68 + i * 8
    fly(e_, (0, tuple(a * 2.2 for a in hp), (50, 40 * (-1) ** i, 100), 1), (22 + i * 2, hp, hr, 1), (34, hp, hr, 1),
        (d - 6, (hp[0] * .92, hp[1] - .1, hp[2] + .05), (hr[0], 0, hr[2] * .6), 1.05),
        (d + 5, (hp[0] * .3, -.9, .25 + hp[2] * .15), (0, 0, 90), .55), (d + 9, (0, .2, .2), (0, 0, 170), 1e-6))

DP = [(-1.9, -.2, 1.35), (-2.12, -.5, .2), (1.9, -.2, 1.4), (-1.75, -1.5, -.95), (2.1, -.5, .1)]
for i, (e_, p) in enumerate(zip(docs, DP)):
    sgn = 1 if p[0] < 0 else -1
    r = (6, -7 * sgn, 22 * sgn)
    fly(e_, (116 + i * 2, (p[0] * 2.2, -2, p[2] * 1.7), (30, 40 * sgn, 60 * sgn), .7), (137 + i, p, r, 1))
    d = 144 + i * 5
    K(e_, d, p, r, 1); K(e_, d + 7, (p[0] * .4, -.8, .2 + p[2] * .3), (0, 0, -8), .5); K(e_, d + 11, (0, .2, .2), (0, 0, -12), 1e-6)

PP = [(-1.98, -.3, 1.15), (1.98, -.3, 1.2), (-2.05, -.9, -.3), (2.05, -.8, -.25)]
for i, (e_, p) in enumerate(zip(posts, PP)):
    sgn = 1 if p[0] < 0 else -1
    d = 206 + i * 6
    fly(e_, (d, (0, .3, .2), (0, 0, 0), .15), (d + 4, (p[0] * .5, -.9, .2 + p[2] * .4), (4, 0, 10 * sgn), .7), (d + 10, p, (6, -6 * sgn, 20 * sgn), 1),
        (240, p, (6, -6 * sgn, 20 * sgn), 1), (258 + i, (p[0] * 1.9, -2, p[2] * 1.8 + .6), (20, 30 * sgn, 60 * sgn), 1e-6))

CP = [(-1.75, -.5, 1.36), (1.78, -.5, 1.42), (-1.95, -.9, -.1)]
for i, (e_, p) in enumerate(zip(says, CP)):
    sgn = 1 if p[0] < 0 else -1
    r = (4, -4 * sgn, 14 * sgn)
    fly(e_, (242 + i * 4, (p[0] * 2, -1.8, p[2] - 1.0), (0, 20 * sgn, 50 * sgn), .5), (262 + i * 2, p, r, 1))
    d = 272 + i * 4
    K(e_, d, p, r, 1); K(e_, d + 7, (p[0] * .4, -.7, .2 + p[2] * .3), (0, 0, -8), .5); K(e_, d + 11, (0, .2, .2), (0, 0, -10), 1e-6)
LP = [(1.72, -.8, 1.12), (1.85, -.9, .42), (1.74, -1.0, -.28)]
for i, (e_, p) in enumerate(zip(leads, LP)):
    d = 284 + i * 5
    fly(e_, (d, (.1, .2, .1), (0, 0, 8), .2), (d + 4, (p[0] * .55, -.9, .2 + p[2] * .4), (4, 0, -6), .8), (d + 9, p, (5, 4, -14), 1), (306, p, (5, 4, -14), 1), (322, (p[0] * 1.8, -1.6, p[2] * 1.5), (20, 30, -50), 1e-6))

for i, (e_, p, side, line, cable, plug, sparks) in enumerate(agents):
    t = 310 + i * 3
    fly(e_, (t, (p[0] * 2.3, -2.4, p[2] * 1.7), (40, -50 * side, -160 * side), .7), (t + 16, p, (3, 5 * side, -10 * side), 1),
        (378, p, (0, 2 * side, -4 * side), 1), (384 + i, p, (2, 4 * side, -9 * side), 1),
        (394 + i, (p[0] * .5, -.8, .2 + p[2] * .3), (0, 0, 20 * side), .5), (399 + i, (0, .2, .2), (0, 0, 40 * side), 1e-6))
    on = 328 + i * 3
    for f, v in ((on, 0), (on + 8, 1), (380 + i, 1), (386 + i, 0)): KV(cable.data, f, v, "bevel_factor_end")
    fly(cable, (on, None, None, 1), (386 + i, None, None, 1), (387 + i, None, None, 1e-6))
    fly(plug, (on + 6, None, None, 1e-6), (on + 9, None, None, 1), (379 + i, None, None, 1), (382 + i, None, None, 1e-6))
    for n_, o in enumerate(sparks):
        f0 = on + 10 + n_ * 10 + (i * 5) % 7
        fly(o, (f0, line[0], None, 1e-6), (f0 + 2, line[8], None, 1), (f0 + 7, line[34], None, 1), (f0 + 9, line[40], None, 1e-6))

for i, e_ in enumerate(weeks):
    x = -1.32 + i * .88
    t = 392 + i * 4
    fly(e_, (t, (x * 1.6, -3, -3.2), (60, 0, 90), .6), (t + 14, (x, -1.75, -1.24), (-8, 0, -6), 1.06), (t + 18, (x, -1.75, -1.3), (-8, 0, 0), 1), (LAST, (x, -1.75, -1.3), (-8, 0, 5), 1))

# câmera
for f, d, h, az in ((0, 13.2, 3.6, .1), (30, 12.7, 3.0, .14), (70, 12.5, 2.7, .12), (110, 11.6, 2.2, .14), (140, 12.7, 2.8, .1), (172, 11.9, 2.3, .12),
                    (202, 12.7, 2.9, .1), (236, 12.1, 2.4, .12), (266, 12.6, 2.8, .1), (304, 12.0, 2.3, .12), (334, 12.9, 3.0, .08), (378, 12.3, 2.5, .1),
                    (408, 12.7, 2.9, 0), (440, 12.2, 2.6, 0)):
    K(cam, f, (0, -d, h)); K(aim, f, (0, 0, az))
for f, z in ((0, -.885), (30, -.885), (50, -14)): K(floor, f, (0, 0, z))

# luz: estúdio -> noite -> estúdio
DAY = {face: 420, key: 560, fill: 170, strip: 520, edge: 260, rimv: 0, rimb: 0, moon: 0, glow: 0}
NIGHT = {face: 0, key: 14, fill: 10, strip: 80, edge: 60, rimv: 1100, rimb: 700, moon: 420, glow: 30}
for t, day in ((0, 1), (306, 1), (332, 0), (380, 0), (404, 1)):
    for l in DAY: KV(l.data, t, float((DAY if day else NIGHT)[l]), "energy")
    KV(bg.inputs[1], t, .36 if day else .02)

# ---------- câmera e âncoras para o HTML ----------
MARKS = {}
def mark(name, parent, loc, lo, hi): empty("@" + name, parent, loc); MARKS[name] = (lo, hi)


for i, e_ in enumerate(says): mark(f"say{i}", e_, (0, -.06, 0), 242, 296)
for e_, *_ in agents: mark(e_.name, e_, (0, -.06, .4), 318, 392)
for i, e_ in enumerate(weeks): mark(f"week{i}", e_, (0, -.1, 0), 392, LAST)

def projection(f):
    """matriz 4x4 (colunas, para matrix3d) que leva ponto da tela + altura -> canvas 0..1"""
    S.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    pr = cam.evaluated_get(dg).calc_matrix_camera(dg, x=1, y=1)
    m = pr @ cam.evaluated_get(dg).matrix_world.inverted() @ screen.evaluated_get(dg).matrix_world
    pt = Matrix(((U, 0, 0, -SW * U / 2), (0, 0, -U, 0), (0, -U, 0, SH * U / 2), (0, 0, 0, 1)))
    m = m @ pt
    ndc = Matrix(((.5, 0, 0, .5), (0, -.5, 0, .5), (0, 0, 1, 0), (0, 0, 0, 1)))
    m = ndc @ m
    k = (m @ Vector((SW / 2, SH / 2, 0, 1))).w
    return [[m[r][c] / k for c in range(4)] for r in (0, 1, 3)]


def camera(path):
    out = {"m": [], "a": {n: {"f": lo, "p": []} for n, (lo, hi) in MARKS.items()}}
    for f in range(LAST + 1):
        m = projection(f)
        out["m"].append([float(f"{m[r][c]:.5g}") for c in range(4) for r in range(3)])
        for n, (lo, hi) in MARKS.items():
            if lo <= f <= hi:
                v = world_to_camera_view(S, cam, bpy.data.objects["@" + n].matrix_world.translation)
                out["a"][n]["p"].append([round(v.x, 4), round(1 - v.y, 4)])
    json.dump(out, open(path, "w"), separators=(",", ":"))


# ---------- render ----------
S.frame_start, S.frame_end = 0, LAST
R = S.render
R.engine = "CYCLES"
R.film_transparent = True
R.image_settings.file_format, R.image_settings.color_mode = "PNG", "RGBA"
R.use_persistent_data = True
S.view_settings.view_transform = "Khronos PBR Neutral"
C = S.cycles
C.use_denoising, C.denoiser = True, "OPENIMAGEDENOISE"
C.use_adaptive_sampling, C.adaptive_threshold = True, .03
C.max_bounces, C.transparent_max_bounces = 6, 6
C.caustics_reflective = C.caustics_refractive = False
C.seed = 3
pr = bpy.context.preferences.addons["cycles"].preferences
try:
    if os.environ.get("CPU"): raise TypeError  # CPU=1 deixa a GPU livre
    pr.compute_device_type = "METAL"; pr.get_devices()
    for d in pr.devices: d.use = d.type == "METAL"
    C.device = "GPU"
    C.denoising_use_gpu = True
except TypeError:
    pass


def size(px, sm):
    R.resolution_x = R.resolution_y = px
    R.resolution_percentage = 100
    C.samples = sm


if ARGS[0] == "frames":
    r, out = ARGS[1], ARGS[2]
    size(int(ARGS[3]) if len(ARGS) > 3 else 1280, int(ARGS[4]) if len(ARGS) > 4 else 64)
    fs = []
    for p in r.split(","):
        lo, _, hi = p.partition("-")
        fs += range(int(lo), int(hi or lo) + 1)
    for f in fs:
        fp = os.path.join(out, f"{f:04d}.png")
        if os.path.exists(fp): continue
        S.frame_set(f)
        R.filepath = fp
        bpy.ops.render.render(write_still=True)
elif ARGS[0] == "night":  # still do fechamento: herói à noite, com o logo aceso na tela
    size(int(ARGS[2]) if len(ARGS) > 2 else 1280, 96)
    S.frame_set(30)
    for l, e in NIGHT.items(): l.data.animation_data_clear(); l.data.energy = e
    W.node_tree.animation_data_clear(); bg.inputs[1].default_value = .02
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs[0].default_value, em.inputs[1].default_value = lin("3A18B8"), .8
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    lit = mat("lit", "FFFFFF", .4, emit=1.6)
    glyph("claude", lit, screen, .8, -.03)
    R.filepath = os.path.abspath(ARGS[1])
    bpy.ops.render.render(write_still=True)
elif ARGS[0] == "hero":  # quadro 30 em duas camadas, pra os ícones flutuarem na página: hero.png (sem ícones) e icons.png (só eles)
    size(int(ARGS[2]) if len(ARGS) > 2 else 1280, int(ARGS[3]) if len(ARGS) > 3 else 64)
    S.frame_set(30)
    tiles = {o for a in apps for o in (a, *a.children_recursive)}
    for name, only in (("hero", False), ("icons", True)):
        for o in S.objects: o.visible_camera = (o in tiles) == only
        R.filepath = os.path.join(os.path.abspath(ARGS[1]), name + ".png")
        bpy.ops.render.render(write_still=True)
elif ARGS[0] == "camera":
    size(1000, 1)  # a projeção depende do aspecto
    camera(ARGS[1])
elif ARGS[0] == "save":
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(ARGS[1]))
