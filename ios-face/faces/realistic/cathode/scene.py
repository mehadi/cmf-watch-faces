# Cathode: four nixie tubes on a blackened-steel chassis. 1 unit = 100 px on the watch, digit plane z=0, camera on +z.
# Blender -b --factory-startup --python scene.py -- OUTDIR SCALE SAMPLES PASS...
# Light is additive, so each source is rendered alone in linear light and comp.py adds them:
#   env          room light only            t<pos>d<digit>[full]  one lit numeral (pos 0..3 = HH MM; full = whole frame, else its cell)
#   a<pos>d<digit> the wire alone, lighting nothing (always-on)
#   s<0|1>g<k>   one segment of a column    n0 n1  neon lamp, left/right electrode     w<k> c<k>  drums showing weekday k / digit k
import bpy, bmesh, sys, os, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler, noise
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../fonts/GoogleSansFlex.ttf')
OUT, SCALE, SPP, *PASSES = sys.argv[sys.argv.index('--') + 1:]
SCALE, SPP = float(SCALE), int(SPP)
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
random.seed(7)

def coll(name):
    c = bpy.data.collections.new(name); S.collection.children.link(c); return c
MAIN, ENV = coll('main'), coll('env')

# ---------- materials
class N:
    """tiny node helper"""
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear()
        s.out = s.t.nodes.new('ShaderNodeOutputMaterial')
    def __call__(s, kind, _out=0, **kw):
        n = s.t.nodes.new('ShaderNode' + kind)
        for k, v in kw.items():
            if hasattr(n, k) and k not in n.inputs: setattr(n, k, v)
            else:
                i = n.inputs[int(k[1:])] if k[0] == 'i' and k[1:].isdigit() else n.inputs[k.replace('_', ' ')]
                if hasattr(v, 'is_output'): s.t.links.new(v, i)
                else: i.default_value = v
        return n.outputs[_out]
    def math(s, op, a, b=0.0, c=None, clamp=False):
        n = s.t.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for i, v in enumerate([a, b] + ([c] if c is not None else [])):
            if hasattr(v, 'is_output'): s.t.links.new(v, n.inputs[i])
            else: n.inputs[i].default_value = v
        return n.outputs[0]
    def ramp(s, x, *stops):
        n = s.t.nodes.new('ShaderNodeValToRGB'); s.t.links.new(x, n.inputs[0]); e = n.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for el, (p, c) in zip(e, stops): el.position = p; el.color = (c, c, c, 1) if not hasattr(c, '__len__') else (*c, 1)
        return n.outputs[0]
    def mixc(s, f, a, b, mode='MIX'):
        n = s.t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode
        for i, v in ((0, f), (6, a), (7, b)):
            if hasattr(v, 'is_output'): s.t.links.new(v, n.inputs[i])
            else: n.inputs[i].default_value = v if i == 0 else (*v, 1)
        return n.outputs[2]
    def coord(s, scale=(1, 1, 1), rot=(0, 0, 0), kind='Object'):
        tc = s.t.nodes.new('ShaderNodeTexCoord')
        m = s.t.nodes.new('ShaderNodeMapping'); m.inputs['Scale'].default_value = scale; m.inputs['Rotation'].default_value = rot
        s.t.links.new(tc.outputs[kind], m.inputs[0]); return m.outputs[0]
    def surf(s, sh, vol=None):
        s.t.links.new(sh, s.out.inputs[0]); return s.m

def metal(name, col, rough, col2=None, brush=(1, 1, 1), brushamt=.08, wear=None, bump=.02, aniso=0., grime=.5, metallic=1.):
    n = N(name)
    br = n('TexNoise', Vector=n.coord(brush), Scale=9., Detail=5., Roughness=.7)
    cl = n('TexNoise', Vector=n.coord(), Scale=3.1, Detail=6., Roughness=.62)
    fine = n('TexNoise', Vector=n.coord(), Scale=26., Detail=4.)
    c = n.mixc(n.ramp(cl, (.35, 0), (.68, 1)), col, col2 or tuple(x * .6 for x in col))
    c = n.mixc(n.math('MULTIPLY', n.ramp(fine, (.45, 0), (.75, 1)), grime), c, tuple(x * .25 for x in col))
    r = n.math('ADD', n.math('ADD', rough, n.math('MULTIPLY', n.math('SUBTRACT', br, .5), brushamt * 4)), n.math('MULTIPLY', n.math('SUBTRACT', cl, .5), .35), clamp=True)
    b = n('Bump', Strength=.5, Distance=bump, Height=br)
    kw = dict(Metallic=metallic)
    if wear:
        bv = n('Bevel', Radius=.03, samples=6)
        g = n.t.nodes.new('ShaderNodeNewGeometry')
        d = n.t.nodes.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'
        n.t.links.new(bv, d.inputs[0]); n.t.links.new(g.outputs['Normal'], d.inputs[1])
        e = n.math('SUBTRACT', 1., d.outputs['Value'])
        e = n.math('MULTIPLY', n.math('MULTIPLY', e, 9.), n.ramp(fine, (.3, 0), (.62, 1)), clamp=True)
        c = n.mixc(e, c, wear); r = n.mixc(e, (.0,)*3, (.0,)*3) if False else n.math('SUBTRACT', r, n.math('MULTIPLY', e, .2), clamp=True)
        if metallic < 1: kw['Metallic'] = n.math('MAXIMUM', metallic, e)
    return n.surf(n('BsdfPrincipled', Base_Color=c, Roughness=r, Normal=b, Anisotropic=aniso, **kw))

def wrinkle():
    """black wrinkle-finish enamel of old lab instruments"""
    n = N('wrinkle')
    warp = n('TexNoise', 1, Vector=n.coord(), Scale=7., Detail=2.)
    co = n.mixc(.12, (0, 0, 0), warp, 'ADD')
    va = n.t.nodes.new('ShaderNodeVectorMath'); va.operation = 'ADD'
    n.t.links.new(n.coord(), va.inputs[0]); n.t.links.new(co, va.inputs[1])
    v1 = n('TexVoronoi', Vector=va.outputs[0], Scale=58., feature='SMOOTH_F1', Smoothness=.6)
    ns = n('TexNoise', Vector=va.outputs[0], Scale=80., Detail=3., Distortion=1.2)
    h = n.math('ADD', n.math('MULTIPLY', v1, 1.1), n.math('MULTIPLY', ns, .55))
    dust = n('TexNoise', Vector=n.coord(), Scale=70., Detail=2.)
    cl = n('TexNoise', Vector=n.coord(), Scale=1.6, Detail=4.)
    c = n.mixc(n.math('MULTIPLY', n.ramp(dust, (.62, 0), (.8, 1)), n.ramp(cl, (.4, .1), (.7, .8))), (.017, .016, .016), (.12, .11, .10))
    return n.surf(n('BsdfPrincipled', Base_Color=c, Roughness=n.math('ADD', .30, n.math('MULTIPLY', cl, .25)), Specular_IOR_Level=.6,
                    Normal=n('Bump', Strength=.9, Distance=.010, Height=h)))

def glass(name, tint=(1, 1, 1), getter=False):
    n = N(name)
    smudge = n('TexNoise', Vector=n.coord((1, .6, 1)), Scale=4., Detail=7., Roughness=.7, Distortion=.6)
    wav = n('TexNoise', Vector=n.coord((1, .35, 1)), Scale=2.2, Detail=1.)
    bump = n('Bump', Strength=.12, Distance=.05, Height=wav)
    g = n('BsdfGlass', Color=(*tint, 1), Roughness=n.ramp(smudge, (.5, .0), (.8, .09)), IOR=1.5, Normal=bump)
    # dust specks that catch light
    dn = n('TexVoronoi', Vector=n.coord(), Scale=14., Randomness=1.)
    dm = n('TexNoise', Vector=n.coord(), Scale=5.)
    dustf = n.math('MULTIPLY', n.math('LESS_THAN', dn, .055), n.math('GREATER_THAN', dm, .55))
    sh = n('MixShader', Fac=n.math('MULTIPLY', dustf, .30), i1=g, i2=n('BsdfDiffuse', Color=(.6, .56, .5, 1)))
    if getter:   # flashed barium mirror inside the dome, brown and thin at its rim
        co = n.t.nodes.new('ShaderNodeSeparateXYZ'); n.t.links.new(n.coord(), co.inputs[0])
        gn = n('TexNoise', Vector=n.coord(), Scale=5., Detail=5., Roughness=.65)
        y = n.math('ADD', co.outputs[1], n.math('MULTIPLY', n.math('SUBTRACT', gn, .5), .30))
        y = n.math('SUBTRACT', y, n.math('MULTIPLY', co.outputs[0], .16))
        f = n.ramp(n.math('MULTIPLY', n.math('SUBTRACT', y, 1.76), 3.2), (.05, 0), (.45, .93))
        mc = n.mixc(n.ramp(f, (.25, 0), (.8, 1)), (.20, .10, .045), (.62, .60, .58))
        ms = n('BsdfPrincipled', Base_Color=mc, Metallic=1., Roughness=n.math('ADD', .16, n.math('MULTIPLY', gn, .30)), Normal=bump)
        sh = n('MixShader', Fac=f, i1=sh, i2=ms)
    lp = n.t.nodes.new('ShaderNodeLightPath')
    pas = n.math('MAXIMUM', lp.outputs['Is Shadow Ray'], lp.outputs['Is Diffuse Ray'])
    return n.surf(n('MixShader', Fac=pas, i1=sh, i2=n('BsdfTransparent', Color=(.93, .92, .90, 1))))

def mica():
    n = N('mica')
    ns = n('TexNoise', Vector=n.coord((1, 1, 4)), Scale=9., Detail=6.)
    c = n.mixc(ns, (.62, .50, .36), (.35, .25, .16))
    s1 = n('MixShader', Fac=.45, i1=n('BsdfTranslucent', Color=c), i2=n('BsdfDiffuse', Color=c))
    s2 = n('MixShader', Fac=.40, i1=s1, i2=n('BsdfTransparent', Color=(.95, .85, .7, 1)))
    return n.surf(n('MixShader', Fac=n('Fresnel', IOR=1.6), i1=s2, i2=n('BsdfGlossy', Color=(1, .95, .85, 1), Roughness=.12)))

def shell_mat(name, col, k):
    """additive neon sheath: |N.I| on both walls equals the chord through a glowing cylinder"""
    n = N(name)
    g = n.t.nodes.new('ShaderNodeNewGeometry'); d = n.t.nodes.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'
    n.t.links.new(g.outputs['Normal'], d.inputs[0]); n.t.links.new(g.outputs['Incoming'], d.inputs[1])
    e = n('Emission', Color=(*col, 1), Strength=n.math('MULTIPLY', n.math('ABSOLUTE', d.outputs['Value']), k))
    m = n.surf(n('AddShader', i0=n('BsdfTransparent'), i1=e)); m.cycles.emission_sampling = 'NONE'; return m

def core_mat(name, col, cam, light):
    n = N(name); lp = n.t.nodes.new('ShaderNodeLightPath')
    vis = n.math('MAXIMUM', lp.outputs['Is Camera Ray'], n.math('MAXIMUM', lp.outputs['Is Transmission Ray'], lp.outputs['Is Glossy Ray']))
    st = n.math('MULTIPLY_ADD', light, n.math('SUBTRACT', 1., vis), n.math('MULTIPLY', vis, cam))
    m = n.surf(n('Emission', Color=(*col, 1), Strength=st)); m.cycles.emission_sampling = 'FRONT_BACK'; return m

BRASS = metal('brass', (.62, .40, .17), .24, (.36, .21, .09), bump=.004, grime=.75)
BRASSB = metal('brass_turned', (.66, .43, .19), .20, (.40, .24, .10), brush=(1, 40, 1), brushamt=.10, bump=.004, grime=.6)
STEEL = metal('blacksteel', (.030, .029, .030), .36, (.050, .043, .038), brush=(.5, 34, 34), brushamt=.09, wear=(.42, .33, .24), bump=.006, grime=.3, metallic=.75)
NICKEL = metal('nickel', (.44, .42, .40), .30, bump=.002)
DARKNI = metal('cathode', (.20, .185, .175), .42, bump=.001)
SHIELD = metal('shield', (.050, .046, .044), .50, brush=(1, 24, 1), bump=.004)
MESHM = metal('mesh', (.34, .32, .30), .36, bump=.0005)
WRINKLE, GLASS, GLASSG, MICA = wrinkle(), glass('glass'), glass('glassg', getter=True), mica()
def plain(name, col, rough=.5, **k):
    n = N(name); return n.surf(n('BsdfPrincipled', Base_Color=(*col, 1), Roughness=rough, **k))
CERAMIC, DRUM, CREAM = plain('ceramic', (.72, .68, .62), .45), plain('drum', (.012, .012, .012), .42), plain('cream', (.86, .78, .62), .55, Emission_Color=(1, .86, .62, 1), Emission_Strength=.11)
ENGR = plain('engr', (.62, .56, .46), .6, Emission_Color=(1, .84, .6, 1), Emission_Strength=.035)

# ---------- geometry
def link(me, name, mat, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True, c=None):
    if isinstance(me, bmesh.types.BMesh):
        bm = me; me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); (c or MAIN).objects.link(o); o.location = loc; o.rotation_euler = rot
    if mat: me.materials.append(mat)
    if smooth and hasattr(me, 'polygons'): me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def bevel(o, w, seg=3):
    m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'; m.harden_normals = False
    return o
def box(name, x0, x1, y0, y1, z0, z1, mat, bw=.02):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = ((x0 + x1) / 2 + v.co.x * (x1 - x0), (y0 + y1) / 2 + v.co.y * (y1 - y0), (z0 + z1) / 2 + v.co.z * (z1 - z0))
    o = link(bm, name, mat, smooth=False); bevel(o, bw); wn = o.modifiers.new('w', 'WEIGHTED_NORMAL'); o.data.polygons.foreach_set('use_smooth', [True] * 6); return o
def lathe(name, prof, mat, seg=96, loc=(0, 0, 0), rot=(0, 0, 0), closed=False, wob=None):
    """prof = [(r, y)], turned about Y"""
    bm = bmesh.new(); rings = []
    for r, y in prof:
        if r < 1e-6: rings.append([bm.verts.new((0, y, 0))]); continue
        ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg; rr = wob(r, y, a) if wob else r
            ring.append(bm.verts.new((rr * math.sin(a), y, rr * math.cos(a))))
        rings.append(ring)
    for A, B in list(zip(rings, rings[1:])) + ([(rings[-1], rings[0])] if closed else []):
        for i in range(seg):
            j = (i + 1) % seg
            f = [A[i % len(A)], A[j % len(A)], B[j % len(B)], B[i % len(B)]]; f = list(dict.fromkeys(f))
            if len(f) > 2: bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link(bm, name, mat, loc, rot)
def wire(name, paths, r, mat, loc=(0, 0, 0), caps=False, res=4, cyclic=(), rot=(0, 0, 0)):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = not caps
    for k, p in enumerate(paths):
        p = [Vector(q if len(q) == 3 else (*q, 0)) for q in p]; rad = [1.] * len(p)
        if caps and k not in cyclic:   # round the ends of glow sheaths
            a, b = (p[0] - p[1]).normalized(), (p[-1] - p[-2]).normalized(); st = [math.sin(t * math.pi / 12) for t in range(1, 7)]
            p = [p[0] + a * r * s for s in reversed(st)] + p + [p[-1] + b * r * s for s in st]
            cr = [max(.02, math.sqrt(max(0, 1 - s * s))) for s in st]; rad = cr[::-1] + rad + cr
        sp = cu.splines.new('POLY'); sp.points.add(len(p) - 1)
        for q, v, w in zip(sp.points, p, rad): q.co = (*v, 1); q.radius = w
        sp.use_cyclic_u = k in cyclic; sp.use_smooth = True
    cu.materials.append(mat); o = bpy.data.objects.new(name, cu); MAIN.objects.link(o); o.location = loc; o.rotation_euler = rot; return o
def text(s, size, mat, loc, rot=(0, 0, 0), bold=.0, extrude=.004, align='CENTER', name=None):
    f = bpy.data.fonts.get('GoogleSansFlex') or bpy.data.fonts.load(FONT); f.name = 'GoogleSansFlex'
    cu = bpy.data.curves.new(name or 'txt', 'FONT'); cu.body = s; cu.font = f; cu.size = size; cu.offset = bold; cu.extrude = extrude; cu.align_x = align; cu.align_y = 'CENTER'
    cu.materials.append(mat); o = bpy.data.objects.new(name or 'txt', cu); MAIN.objects.link(o); o.location = loc; o.rotation_euler = rot; return o

# ---------- numerals: bent wire, 0.60 x 1.10
def arc(cx, cy, rx, ry, a0, a1, n=40):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def bez(a, b, c, d, n=24):
    return [tuple((1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k] for k in (0, 1)) for t in [i / n for i in range(n + 1)]]
def fillet(p, r=.035, n=6):
    out = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]):
        va, vc = Vector(a) - Vector(b), Vector(c) - Vector(b)
        if va.angle(vc) > 2.6 or va.length < r or vc.length < r: out.append(b); continue
        s, e, m = Vector(b) + va.normalized() * r, Vector(b) + vc.normalized() * r, Vector(b)
        out += [tuple((1 - t) ** 2 * s + 2 * (1 - t) * t * m + t * t * e) for t in [i / n for i in range(n + 1)]]
    return out + [p[-1]]
def superell(cx, cy, rx, ry, e=2.35, n=80):
    return [(cx + rx * math.copysign(abs(math.cos(a)) ** (2 / e), math.cos(a)), cy + ry * math.copysign(abs(math.sin(a)) ** (2 / e), math.sin(a))) for a in [2 * math.pi * i / n for i in range(n)]]
six = bez((.17, 1.1), (-.10, .92), (-.30, .62), (-.30, .335)) + arc(0, .335, .30, .335, 180, 540, 64)[1:]
GLYPH = {  # paths, cyclic indexes
    0: ([superell(0, .55, .30, .55)], (0,)), 1: ([fillet([(-.15, .90), (.03, 1.1), (.03, 0)])], ()),
    2: ([fillet(arc(0, .80, .285, .30, 168, -28) + [(-.29, 0), (.30, 0)])], ()),
    3: ([arc(0, .825, .255, .275, 152, -90) + arc(0, .275, .30, .275, 90, -154)[1:]], ()),
    4: ([fillet([(.13, 0), (.13, 1.1), (-.31, .33), (.31, .33)])], ()),
    5: ([fillet([(.25, 1.1), (-.21, 1.1), (-.245, .60)] + arc(0, .345, .30, .345, 134, -150))], ()),
    6: ([six], ()), 7: ([fillet([(-.30, 1.1), (.30, 1.1)]) [:1] + fillet([(-.30, 1.1), (.30, 1.1), (.05, .55), (-.09, 0)])[1:]], ()),
    8: ([superell(0, .83, .245, .27, 2.1), superell(0, .28, .30, .28, 2.1)], (0, 1)), 9: ([[(-x, 1.1 - y) for x, y in six]], ())}
def plen(d): return sum(math.dist(a, b) for p in GLYPH[d][0] for a, b in zip(p, p[1:]))
ORDER = [1, 7, 4, 2, 5, 0, 6, 9, 3, 8]           # front to back, as the ten cathodes are stacked
DEPTH = {d: .20 - i * .043 for i, d in enumerate(ORDER)}
TX, TY = .665, 1.145                              # tube axis, numeral centre
NEON, NEONW, ROSE, VIOLET = (1, .185, .020), (1, .30, .055), (1, .105, .022), (.22, .10, 1)
CORE = core_mat('core', (1, .42, .13), 4.2, 21)
SHELLS = [(r, shell_mat(f'sh{k}', c, e)) for k, (r, c, e) in enumerate(((.022, NEONW, .62), (.030, NEONW, .30), (.038, NEON, .24), (.047, NEON, .17), (.057, ROSE, .10), (.070, ROSE, .05), (.088, ROSE, .025), (.112, VIOLET, .014)))]
LIT = {}

def hexmesh(w, h, rad, pitch, t):
    """photo-etched hexagonal anode screen on a shallow cylinder"""
    bm = bmesh.new(); R = pitch / math.sqrt(3); seen = {}
    def V(x, y):
        k = (round(x, 4), round(y, 4))
        if k not in seen: seen[k] = bm.verts.new((x, y, 0))
        return seen[k]
    E = set(); ny = int(h / (1.5 * R)) + 2; nx = int(w / pitch) + 2
    for j in range(-ny, ny):
        for i in range(-nx, nx):
            cx, cy = (i + (j & 1) / 2) * pitch, j * 1.5 * R
            c = [(cx + R * math.sin(math.radians(60 * k)), cy + R * math.cos(math.radians(60 * k))) for k in range(6)]
            for a, b in zip(c, c[1:] + c[:1]):
                if all(abs(q[0]) < w / 2 and abs(q[1]) < h / 2 for q in (a, b)): E.add(tuple(sorted([(round(a[0], 4), round(a[1], 4)), (round(b[0], 4), round(b[1], 4))])))
    out = bmesh.new(); f = lambda x, y: (rad * math.sin(x / rad), y, rad * math.cos(x / rad))
    for a, b in E:   # each bar is a flat strip with a little depth
        d = (Vector(b) - Vector(a)); L = d.normalized() * (t * .3); s = Vector((-d.y, d.x)).normalized() * t / 2; A, B = Vector(a) - L, Vector(b) + L
        q = [A - s, B - s, B + s, A + s]
        top = [out.verts.new(Vector(f(*v))) for v in q]; bot = [out.verts.new(Vector(f(*v)) * 1) for v in q]
        for v in bot: v.co.z -= t * 1.2
        out.faces.new(top); [out.faces.new([top[i], bot[i], bot[(i + 1) % 4], top[(i + 1) % 4]]) for i in range(4)]
    bm.free(); bmesh.ops.recalc_face_normals(out, faces=out.faces); return out

def tube(pos):
    cx, sg = (-TX if pos % 2 == 0 else TX), (1 if pos < 2 else -1)
    ax = (cx, 0, 0); rot = (0, 0, 0 if sg > 0 else math.pi); rnd = random.Random(pos * 11 + 3)
    # envelope: a real wall with thickness, domed end and evacuation tip
    out = [(.585, .24), (.597, .34), (.600, .6), (.600, 1.55)] + [(.600 * math.cos(a) ** .78 if a < 1.5 else 0, 1.70 + .345 * math.sin(a)) for a in [i * math.pi / 2 / 22 for i in range(0, 21)]]
    out = [p for p in out if p[0] > .085]; yt = out[-1][1]
    tip = [(.075, yt + .012), (.052, yt + .035), (.043, yt + .065), (.038, yt + .10), (.030, yt + .128), (.016, yt + .146), (0, yt + .152)]
    th = .034; inn = [(max(r - th, .0), min(y, yt + .02) - (.03 if y > 1.9 else (y - 1.7) * .09 if y > 1.7 else 0)) for r, y in out]
    inn += [(.040, yt + .0), (.018, yt + .045), (0, yt + .06)]
    prof = [(r, y) for r, y in out + tip] ; phase = rnd.random() * 6
    wob = lambda r, y, a: r * (1 + .004 * math.sin(2 * a + phase) + (.05 * math.sin(a * 2 + y * 60 + phase) if y > yt else 0))
    lathe(f'glassO{pos}', prof, GLASSG, 128, ax, rot, wob=wob); i = lathe(f'glassI{pos}', inn, GLASS, 128, ax, rot, wob=wob)
    i.data.flip_normals()
    # mica spacers with their notched rims
    for y in (.475, 1.765):
        bm = bmesh.new(); pts = []
        for k in range(72):
            a = 2 * math.pi * k / 72; r = .50 + (.045 if k % 12 in (0, 1, 11) else 0); pts.append((r * math.sin(a), r * math.cos(a)))
        lo = [bm.verts.new((x, y - .006, z)) for x, z in pts]; hi = [bm.verts.new((x, y + .006, z)) for x, z in pts]
        bm.faces.new(hi); bm.faces.new(lo[::-1]); [bm.faces.new([lo[k], lo[(k + 1) % 72], hi[(k + 1) % 72], hi[k]]) for k in range(72)]
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); link(bm, f'mica{pos}', MICA, ax, rot, smooth=False)
    # support rods with weld blobs, leads into the pinch
    rods = [[(sx * .435, .30, z), (sx * .435, 1.83, z)] for sx in (-1, 1) for z in (.17, -.20)]
    wire(f'rods{pos}', rods, .017, NICKEL, ax, rot=rot)
    for sx in (-1, 1):
        for y in (.62, 1.62): wire('collar', [[(sx * .435, y, .17), (sx * .435, y + .05, .17)]], .028, NICKEL, ax, rot=rot)
    leads = []
    for k in range(11):
        t = (k - 5) / 5; x = t * .40; leads.append([(x + rnd.uniform(-.01, .01), .47, rnd.uniform(-.1, .22)), (x * .93, .40, .06), (x * .85, .28, 0)])
    wire(f'leads{pos}', leads, .010, NICKEL, ax, rot=rot)
    lathe('stem', [(0, .37), (.26, .37), (.32, .35), (.40, .29), (.44, .22)], GLASS, 48, ax, rot)
    # back shield
    bm = bmesh.new(); g = []
    for k in range(25):
        a = math.radians(-78 + 156 * k / 24); g.append([bm.verts.new((.44 * math.sin(a), y, -.44 * math.cos(a) * .82)) for y in (.50, 1.74)])
    [bm.faces.new([a[0], b[0], b[1], a[1]]) for a, b in zip(g, g[1:])]
    link(bm, f'shield{pos}', SHIELD, ax, rot)
    # anode screen and its frame, in front
    cy = sg * TY; hexo = link(hexmesh(.83, 1.27, .62, .068, .0062), f'mesh{pos}', MESHM, (cx, cy, -.62 + .37), smooth=False)
    fr = [[(.62 * math.sin(x / .62), y, .62 * math.cos(x / .62)) for x in np.linspace(-.42, .42, 15)] for y in (-.63, .63)]
    wire('frame', fr + [[(s * .4, -.63, .62 * math.cos(.42 / .62)), (s * .4, .63, .62 * math.cos(.42 / .62))] for s in (-1, 1)], .010, MESHM, (cx, cy, -.25), res=2)
    # stack rods with ceramic beads, seen end-on
    for e in (-1, 1):
        wire('stack', [[(0, e * .60, .27), (0, e * .60, -.27)]], .012, NICKEL, (cx, cy, 0)); wire('bead', [[(0, e * .60, .245), (0, e * .60, -.25)]], .024, CERAMIC, (cx, cy, 0))
    # ten cathodes
    for d in range(10):
        paths, cyc = GLYPH[d]; loc = (cx, cy - .55, DEPTH[d]); tabs = [[(0, 1.1), (0, 1.15)], [(.03 if d == 1 else .13 if d == 4 else -.09 if d == 7 else 0, 0), (0, -.05)]]
        if d == 4: tabs[0] = [(.13, 1.1), (0, 1.15)]
        if d == 1: tabs[0] = [(.03, 1.1), (0, 1.15)]
        if d == 6: tabs[0] = [(.17, 1.1), (0, 1.15)]
        if d == 9: tabs[1] = [(-.17, 0), (0, -.05)]
        wire(f'c{pos}{d}', paths, .0070, DARKNI, loc, cyclic=cyc, res=3); wire('tab', tabs, .005, DARKNI, loc, res=2)
        if any(p[1:].startswith(f'{pos}d{d}') for p in PASSES):
            L = [wire(f'L{pos}{d}', paths, .0135, CORE, loc, cyclic=cyc, res=3)] + [wire(f'L{pos}{d}{k}', paths, r, m, loc, True, 6, cyc) for k, (r, m) in enumerate(SHELLS)]
            for o in L[1:]: o.visible_diffuse = o.visible_shadow = False
            for o in L: o.hide_render = True
            LIT[f't{pos}d{d}'] = LIT[f'a{pos}d{d}'] = L
for p in range(4): tube(p)

# ---------- chassis
lathe('back', [(0, 0), (2.9, 0)], WRINKLE, 128, (0, 0, -.86), (math.pi / 2, 0, 0))
BX = 1.44; FZ = .16                               # half width and front face of the bridge
def cut(o, boxes):
    for k, (x0, x1, y0, y1, z0) in enumerate(boxes):
        c = box('cut', x0, x1, y0, y1, z0, 1, None, .012); c.modifiers.clear(); c.hide_render = True; c.display_type = 'WIRE'
        m = o.modifiers.new('c', 'BOOLEAN'); m.object = c; m.solver = 'EXACT'
bar = box('bar', -BX, BX, -.245, .245, -.86, FZ, STEEL, .03); bar.modifiers.clear()
DW, DH = .1585, .145                               # drum pitch, half height of the windows
WX = (-1.215, -.785); DX = (-.7627, -.7627 + 2 * DW); HX = (.4259, .4259 + 3 * DW)   # drum cells land on whole px (16 each)
cut(bar, [(WX[0], WX[1], -DH, DH, -.30), (DX[0], DX[1], -DH, DH, -.30), (HX[0], HX[1], -DH, DH, -.30)])
bevel(bar, .016, 3); bar.modifiers.new('w', 'WEIGHTED_NORMAL')
for x0, x1 in (WX, DX, HX):                       # thin brass window frames
    t, z = .012, FZ + .004; p = [(x0 - t, -DH - t, z), (x1 + t, -DH - t, z), (x1 + t, DH + t, z), (x0 - t, DH + t, z)]
    wire('win', [p], .011, BRASS, cyclic=(0,), res=3)
DR, DZ = .225, -.10                               # counter drums
def drum(x0, x1):
    o = lathe('drum', [(DR - .012, x0 + .006), (DR, x0 + .012), (DR, x1 - .012), (DR - .012, x1 - .006)], DRUM, 64, (0, 0, DZ), (0, 0, -math.pi / 2)); return o
drum(*WX); [drum(DX[0] + k * DW, DX[0] + (k + 1) * DW) for k in range(2)]; [drum(HX[0] + k * DW, HX[0] + (k + 1) * DW) for k in range(3)]
def drumtext(s, x, size, name):
    o = text(s, size, CREAM, (0, 0, 0), bold=.0035, extrude=0, name=name); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    ys = [v.co.y for v in me.vertices]; mid = (max(ys) + min(ys)) / 2; xs = [v.co.x for v in me.vertices]; mx = (max(xs) + min(xs)) / 2
    bm = bmesh.new(); bm.from_mesh(me); [bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, mid - .12 + k * .02, 0), plane_no=(0, 1, 0)) for k in range(13)]
    for v in bm.verts:
        a = (v.co.y - mid) / DR; v.co = (v.co.x - mx + x, (DR + .0025) * math.sin(a), DZ + (DR + .0025) * math.cos(a))
    o = link(bm, name, CREAM, smooth=False); return o
WEEK = [drumtext(s, sum(WX) / 2, .185, 'wk') for s in ('SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT')]
CNT = [[drumtext(str(d), x + DW / 2, .225, 'cn') for x in (DX[0], DX[0] + DW, HX[0], HX[0] + DW, HX[0] + 2 * DW)] for d in range(10)]
def show(w, c):
    for k, o in enumerate(WEEK): o.hide_render = k != w
    for k, L in enumerate(CNT):
        for o in L: o.hide_render = k != c
# engraved heart beside the pulse drums, engraved scale of the columns
hp = [(.052 * 16 * math.sin(t) ** 3 / 16, .052 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [2 * math.pi * i / 48 for i in range(48)]]
bm = bmesh.new(); bm.faces.new([bm.verts.new((x, y, 0)) for x, y in reversed(hp)]); link(bm, 'heart', ENGR, (1.075, .01, FZ + .002), smooth=False)
# knurled collars that clamp the tube bases
def knurl(r, y0, y1, n, mat, loc, rot, depth=.016):
    seg = n * 6
    def w(rr, y, a):
        if y < y0 + .02 or y > y1 - .02 or rr < r - .001: return rr
        return rr - depth * abs(((a * n / 2 / math.pi) % 1) * 2 - 1) ** 1.4
    lathe('knurl', [(r - .14, y0), (r - .035, y0), (r - .02, y0 + .012), (r, y0 + .024), (r, (y0 + y1) / 2), (r, y1 - .024), (r - .02, y1 - .012), (r - .04, y1), (r - .075, y1), (r - .085, y1 - .02)], mat, seg, loc, rot, wob=w)
for cx in (-TX, TX):
    for sg in (1, -1):
        rot = (0, 0, 0 if sg > 0 else math.pi)
        knurl(.655, .262, .375, 96, BRASSB, (cx, 0, -.02), rot)
        lathe('washer', [(.655, .235), (.664, .245), (.664, .262), (.64, .266)], BRASS, 96, (cx, 0, -.02), rot)
def screw(x, y, z, r, a, mat=BRASSB):
    n = 44; seg = n * 4
    w = lambda rr, yy, t: rr - (.012 * abs(((t * n / 2 / math.pi) % 1) * 2 - 1) if .012 < yy < .06 and rr > r - .004 else 0)
    o = lathe('screw', [(r, -.1), (r, .015), (r, .055), (r * .9, .068), (r * .75, .074), (0, .080)], mat, seg, (x, y, z), (math.pi / 2, 0, 0), wob=w)
    c = box('slot', -r * 2, r * 2, .045, 1, -.09 * r - .004, .09 * r + .004, None); c.modifiers.clear(); c.hide_render = True; c.parent = o; c.rotation_euler = (0, a, 0)
    m = o.modifiers.new('c', 'BOOLEAN'); m.object = c; m.solver = 'EXACT'; bevel(o, .004, 2)
for x in (-1.355, 1.355):
    for y in (-.165, .165): screw(x, y, FZ - .045, .044, random.random() * 3, NICKEL)
for x, y, a in ((0, 1.93, .5), (0, -1.93, 1.9)): screw(x, y, -.86, .125, a)

# ---------- side columns: neon bargraph tubes
COLX, CH, NSEG = 1.70, 1.04, 15
COLM, SEG = [], {}
for side, sx in ((0, -1), (1, 1)):
    x = sx * COLX; z = -.40
    lathe('colO', [(0, -1.33), (.07, -1.32), (.086, -1.29), (.088, 1.29), (.07, 1.32), (0, 1.33)], GLASS, 48, (x, 0, z)); i = lathe('colI', [(0, -1.28), (.066, -1.27), (.066, 1.27), (0, 1.28)], GLASS, 48, (x, 0, z)); i.data.flip_normals()
    wire('colw', [[(x, -1.25, z), (x, 1.25, z)]], .0085, DARKNI)
    wire('colsleeve', [[(x + .036 * math.cos(a), -1.26, z + .036 * math.sin(a)), (x + .036 * math.cos(a), 1.26, z + .036 * math.sin(a))] for a in (math.pi * .75, math.pi * 1.5)], .006, NICKEL)
    for e in (-1, 1):
        y = e * 1.27; b = box('clamp', x - .15, x + .15, y - .10, y + .10, -.86, z + .02, STEEL, .02)
        wire('cring', [[(x, y - .045, z), (x, y + .045, z)]], .105, BRASSB, res=12); 
        for q in (-1, 1): screw(x + q * .125, y, z + .02, .036, random.random() * 3) if False else None
    for k in range(11):                           # engraved scale
        y = -CH + 2 * CH * k / 10; L = .11 if k % 5 == 0 else .06
        box('tick', x + sx * .16, x + sx * (.16 + L), y - .0065, y + .0065, -.862, -.850, ENGR, .001).modifiers.clear() if sx > 0 else box('tick', x - .16 - L, x - .16, y - .0065, y + .0065, -.862, -.850, ENGR, .001).modifiers.clear()
    text('STEPS' if side == 0 else 'BATTERY', .16, ENGR, (x + sx * .43, 0, -.848), (0, 0, sx * -math.pi / 2), bold=.002)
    for k in range(NSEG):
        if f's{side}g{k}' in PASSES or f's{side}all' in PASSES:
            y0, y1 = -CH + 2 * CH * k / NSEG, -CH + 2 * CH * (k + 1) / NSEG
            if k == 0: y0 -= .16
            L = [wire('sg', [[(x, y0, z), (x, y1, z)]], .010, CORE)]
            for r, m in SHELLS[:5]: L.append(wire('sgs', [[(x, y0, z), (x, y1, z)]], r * .85, m, res=6)); L[-1].visible_diffuse = L[-1].visible_shadow = False; L[-1].data.use_fill_caps = False
            for o in L: o.hide_render = True
            SEG[(side, k)] = L; LIT[f's{side}g{k}'] = L
    LIT[f's{side}all'] = [o for (s, k), L in SEG.items() if s == side for o in L]

# ---------- neon indicator lamp in the middle of the bridge
lathe('lampring', [(.185, -.02), (.185, .035), (.178, .050), (.160, .056), (.146, .050), (.138, .02), (.138, -.25), (0, -.25)], BRASSB, 96, (0, 0, FZ), (math.pi / 2, 0, 0))
lathe('lampwell', [(.137, .01), (.137, -.24), (0, -.24)], plain('well', (.02, .018, .018), .3), 64, (0, 0, FZ), (math.pi / 2, 0, 0))
lathe('lampglass', [(.124, -.10), (.124, -.03), (.112, .02), (.084, .062), (.045, .086), (0, .094)], GLASS, 64, (0, 0, FZ), (math.pi / 2, 0, 0))
i = lathe('lampglassI', [(.108, -.10), (.108, -.03), (.097, .010), (.072, .046), (.038, .066), (0, .072)], GLASS, 64, (0, 0, FZ), (math.pi / 2, 0, 0)); i.data.flip_normals()
for e, sx in ((0, -1), (1, 1)):
    p = [[(sx * .040, -.062, FZ - .03), (sx * .040, .062, FZ - .03)]]
    wire('elec', p, .017, NICKEL); wire('elecs', [[(sx * .04, 0, FZ - .03), (sx * .04, 0, FZ - .3)]], .010, NICKEL)
    L = [wire('ln', p, .0185, CORE)] + [wire('lns', p, r * .62 + .006, m, caps=True, res=6) for r, m in SHELLS[:6]]
    for o in L[1:]: o.visible_diffuse = o.visible_shadow = False
    for o in L: o.hide_render = True
    LIT[f'n{e}'] = L

# ---------- studio: dark room, a few softboxes with black gaps
def up(loc, aim):   # like to_track_quat, with world +Y as up
    z = (Vector(loc) - Vector(aim)).normalized(); x = Vector((0, 1, 0)).cross(z).normalized(); return Matrix((x, z.cross(x), z)).transposed().to_euler()
def soft(name, loc, aim, sx, sy, power, col, card=1.):
    d = bpy.data.lights.new(name, 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y, d.energy, d.color = sx, sy, power, col
    o = bpy.data.objects.new(name, d); ENV.objects.link(o); o.location = loc; o.rotation_euler = up(loc, aim); o.visible_camera = False; return o
o = soft('key', (-4.5, 3.8, 6.), (0, 0, 0), 2., 2., 520, (1, .93, .85)); o.visible_glossy = False; o.visible_transmission = False
soft('window', (-4.6, 3.6, 6.), (0, 0, 0), .8, 2.2, 14, (1, .95, .9))
soft('stripL', (-7., .3, .6), (0, 0, 0),   .24, 7., 50, (1, .95, .88))
soft('stripR', (7., -.2, -.9), (0, 0, 0), .20, 8., 44, (.74, .85, 1))
soft('top', (.8, 6.5, 3.0), (0, 0, -.5), 5., .7, 90, (.95, .96, 1))
soft('low', (-1.0, -6.5, 2.4), (0, 0, -.5), 4., .6, 60, (1, .88, .75))
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; BG = W.node_tree.nodes['Background'] if 'Background' in W.node_tree.nodes else W.node_tree.nodes.new('ShaderNodeBackground'); BG.inputs[0].default_value = (.010, .011, .014, 1)
_t = W.node_tree; _lp = _t.nodes.new('ShaderNodeLightPath'); _m = _t.nodes.new('ShaderNodeMix'); _m.data_type = 'RGBA'; _m.inputs[6].default_value = (.010, .011, .014, 1); _m.inputs[7].default_value = (.055, .056, .062, 1)
_t.links.new(_lp.outputs['Is Glossy Ray'], _m.inputs[0]); _t.links.new(_m.outputs[2], BG.inputs[0])

cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); S.collection.objects.link(co); S.camera = co
DIST = 13.; co.location = (0, 0, DIST); cam.sensor_width = 36; cam.lens = 36 * DIST / 4.66; cam.clip_start = 1
cam.dof.use_dof = True; cam.dof.focus_distance = DIST - .06; cam.dof.aperture_fstop = cam.lens / 1000 / .30   # aperture 0.30 units across
S.render.engine = 'CYCLES'; cy = S.cycles
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'METAL'
cy.device = 'CPU' if os.environ.get('CPU') else 'GPU'   # small cells: the CPU beats queueing for a shared GPU
cy.samples = SPP; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_prefilter = 'ACCURATE'; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .008
cy.max_bounces = 18; cy.transmission_bounces = 14; cy.glossy_bounces = 6; cy.diffuse_bounces = 4; cy.transparent_max_bounces = 40; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 8; cy.sample_clamp_direct = 0
S.render.resolution_x = S.render.resolution_y = round(466 * SCALE); S.render.resolution_percentage = 100; S.render.use_persistent_data = True
S.view_settings.view_transform = 'Raw'; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_mode = 'RGB'; S.render.image_settings.color_depth = '32'

def cell(name):  # px box on the 466 screen: x, y, w, h
    if name[0] in 'ta': p = int(name[1]); return (98 if p % 2 == 0 else 234, 4 if p < 2 else 256, 134, 206)
    if name[0] == 's': return (30 if name[1] == '0' else 370, 100, 66, 266)
    if name[0] == 'n': return (205, 205, 56, 56)
    return (90, 205, 290, 56)
for p in PASSES:
    full = p == 'env' or p.endswith('full') or p.endswith('all'); key = p.replace('full', '')
    env = p == 'env' or p[0] in 'wc'; ENV.hide_render = not env; BG.inputs[1].default_value = 1. if env else 0.
    for L in LIT.values():
        for o in L: o.hide_render = True
    for o in LIT.get(key, []): o.hide_render = False
    show(int(p[1]) if p[0] == 'w' else 4 if env else -1, int(p[1]) if p[0] == 'c' else 8 if env else -1)
    CORE.node_tree.nodes['Emission'].id_data.update_tag()
    if key[0] == 't': k = (3.0 / plen(int(key[3]))) ** .45; CORE.node_tree.nodes['Emission'].inputs[1].links[0].from_node.inputs[0].default_value = 21 * k
    elif key[0] == 'a': CORE.node_tree.nodes['Emission'].inputs[1].links[0].from_node.inputs[0].default_value = 0; S.cycles.samples = 48
    else: CORE.node_tree.nodes['Emission'].inputs[1].links[0].from_node.inputs[0].default_value = 5
    if key[0] != 'a': S.cycles.samples = SPP * 2 if p == 'env' else SPP
    if not env: CREAM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = ENGR.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
    else: CREAM.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .11; ENGR.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .035
    S.render.use_border = not full; S.render.use_crop_to_border = False
    if not full:
        x, y, w, h = cell(p); S.render.border_min_x, S.render.border_max_x = x / 466, (x + w) / 466; S.render.border_min_y, S.render.border_max_y = 1 - (y + h) / 466, 1 - y / 466
    f = os.path.join(OUT, p + '.exr'); S.render.filepath = f; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(f); im.colorspace_settings.name = 'Non-Color'; a = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(a)
    np.save(os.path.join(OUT, p + '.npy'), a.reshape(im.size[1], im.size[0], -1)[::-1, :, :3].astype(np.float32)); bpy.data.images.remove(im); os.remove(f); print('PASS', p, flush=True)
