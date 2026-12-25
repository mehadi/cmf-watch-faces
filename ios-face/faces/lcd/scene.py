# Housings for the LCD faces: metal or plastic plate, bevelled windows, the LCD's back plate and a curved glass, path-traced.
# Blender -b --factory-startup --python scene.py -- <face> [samples] [scale]     reads <face>/tex/print.png and back.png, writes <face>/tex/render_*.png
# 1 unit = 100 watch px, plate surface at z=0, camera on +z
import bpy, sys, os, math, random
from mathutils import Vector
A = sys.argv[sys.argv.index('--') + 1:]; FACE = A[0]; SPP = int(A[1]) if len(A) > 1 else 64; SCALE = float(A[2]) if len(A) > 2 else 2
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), FACE, 'tex')
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection; random.seed(4)
P = lambda x, y, z=0: Vector(((x - 233) / 100, (233 - y) / 100, z))
def link(n, d): o = bpy.data.objects.new(n, d); C.objects.link(o); return o

class Mat:
    def __init__(s, name, col, metal=0, rough=.5, coat=0, spec=.5):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.b = s.t.nodes['Principled BSDF']
        s.set('Base Color', (*col, 1)); s.set('Metallic', metal); s.set('Roughness', rough); s.set('Coat Weight', coat); s.set('Specular IOR Level', spec); s.set('Coat Roughness', .06)
    def set(s, k, v): s.b.inputs[k].default_value = v
    def n(s, k, **kw):
        x = s.t.nodes.new(k)
        for a, v in kw.items(): setattr(x, a, v)
        return x
    def l(s, a, b): s.t.links.new(a, b)
    def pos(s, sc):
        g = s.n('ShaderNodeNewGeometry'); m = s.n('ShaderNodeMapping'); m.inputs['Scale'].default_value = sc; s.l(g.outputs['Position'], m.inputs[0]); return m.outputs[0]
    def noise(s, sc, scale=1, detail=6, rough=.6):
        x = s.n('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = scale; x.inputs['Detail'].default_value = detail; x.inputs['Roughness'].default_value = rough; s.l(s.pos(sc), x.inputs['Vector']); return x.outputs[0]
    def ramp(s, src, lo, hi, a=.35, b=.65):
        r = s.n('ShaderNodeMapRange'); r.inputs[1].default_value = a; r.inputs[2].default_value = b; r.inputs[3].default_value = lo; r.inputs[4].default_value = hi; s.l(src, r.inputs[0]); return r.outputs[0]
    def bump(s, src, st, d=.01):
        b = s.n('ShaderNodeBump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = d; s.l(src, b.inputs['Height'])
        old = s.b.inputs['Normal'].links
        if old: s.l(old[0].from_socket, b.inputs['Normal'])
        s.l(b.outputs[0], s.b.inputs['Normal'])
    def image(s, f):
        g = s.n('ShaderNodeNewGeometry'); m = s.n('ShaderNodeMapping'); m.inputs['Scale'].default_value = (1 / 4.66,) * 3; m.inputs['Location'].default_value = (.5, .5, 0); i = s.n('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.join(D, f)); i.extension = 'EXTEND'
        s.l(g.outputs['Position'], m.inputs[0]); s.l(m.outputs[0], i.inputs[0]); return i
    def printed(s, f='print.png'):   # screen-printed ink: opaque paint over whatever the plate is made of
        i = s.image(f); mix = s.n('ShaderNodeMix', data_type='RGBA'); mix.inputs[6].default_value = s.b.inputs['Base Color'].default_value
        if s.b.inputs['Base Color'].links: s.l(s.b.inputs['Base Color'].links[0].from_socket, mix.inputs[6])
        s.l(i.outputs['Alpha'], mix.inputs[0]); s.l(i.outputs['Color'], mix.inputs[7]); s.l(mix.outputs[2], s.b.inputs['Base Color'])
        me = s.b.inputs['Metallic'].default_value; r = s.n('ShaderNodeMapRange'); r.inputs[3].default_value = me; r.inputs[4].default_value = 0; s.l(i.outputs['Alpha'], r.inputs[0]); s.l(r.outputs[0], s.b.inputs['Metallic']); s.bump(i.outputs['Alpha'], .25, .006)
def brushed(name, col, rough=.3, radial=False, k=1.):
    m = Mat(name, col, 1, rough); n = m.noise((.35, 60, 60), 3, 8, .7)
    m.l(m.ramp(n, rough - .08, rough + .14), m.b.inputs['Roughness']); m.bump(n, .16 * k, .006); s = m.noise((1.4, 1.1, 1), 2, 8, .7); m.bump(s, .03, .02); m.set('Anisotropic', .6); return m
def plastic(name, col, rough=.42, grain=.35, size=26):
    m = Mat(name, col, 0, rough, 0, .5); v = m.n('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = size; m.l(m.pos((1, 1, 1)), v.inputs['Vector']); m.bump(v.outputs[0], grain, .012); m.bump(m.noise((1, 1, 1), size * 2), grain * .6, .006); return m

def spline(cu, pts, r=0):   # closed polygon with rounded corners, pts in watch px
    out = []; n = len(pts)
    for i, p in enumerate(pts):
        p = Vector(p); a = Vector(pts[i - 1]); b = Vector(pts[(i + 1) % n]); u = (a - p).normalized(); v = (b - p).normalized(); ang = u.angle(v); d = r / math.tan(ang / 2) if r else 0
        if not r: out.append(p); continue
        s, e = p + u * d, p + v * d
        for k in range(9):
            t = k / 8; h = (u + v).normalized(); c = p + h * (r / math.sin(ang / 2)); q = s.lerp(e, t) - c; out.append(c + q.normalized() * r)
    sp = cu.splines.new('POLY'); sp.points.add(len(out) - 1); sp.use_cyclic_u = True
    for q, o in zip(sp.points, out): q.co = (*P(o[0], o[1]).xy, 0, 1)
circ = lambda x, y, r, n=96: [(x + r * math.cos(i * math.tau / n), y + r * math.sin(i * math.tau / n)) for i in range(n)]
def plate(name, outer, holes, z, th, bev, mat):   # outer/holes: (points, corner radius)
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    for p, r in [outer, *holes]: spline(cu, p, r)
    cu.extrude = th / 2 - bev; cu.bevel_depth = bev; cu.bevel_resolution = 4; cu.offset = -bev
    o = link(name, cu); o.location.z = z - th / 2; cu.materials.append(mat.m); return o
def trim(name, pts, r, rad, z, mat):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; spline(cu, pts, r); cu.bevel_depth = rad; cu.bevel_resolution = 6; o = link(name, cu); o.location.z = z; cu.materials.append(mat.m); return o
def quad(name, z, mat, h=3.2):
    me = bpy.data.meshes.new(name); me.from_pydata([(-h, -h, z), (h, -h, z), (h, h, z), (-h, h, z)], [], [(0, 1, 2, 3)]); me.materials.append(mat.m); return link(name, me)
def button(x, y, r, hgt, mat, dome=.35, z=0):
    me = bpy.data.meshes.new('b'); prof = [(r, -.2), (r, hgt * .6)] + [(r - hgt * .4 * (1 - math.cos(a)) - 0, hgt * .6 + hgt * .4 * math.sin(a)) for a in [math.pi / 2 * i / 8 for i in range(1, 9)]] ; e = prof[-1][0]; prof += [(e * (1 - i / 10), prof[-1][1] + dome * .1 * (1 - (1 - i / 10) ** 2)) for i in range(1, 11)]
    N = 72; vs = [(q * math.cos(k * math.tau / N), q * math.sin(k * math.tau / N), h) for q, h in prof for k in range(N)]; fs = [(i * N + k, i * N + (k + 1) % N, (i + 1) * N + (k + 1) % N, (i + 1) * N + k) for i in range(len(prof) - 1) for k in range(N)]
    me.from_pydata(vs, [], fs); me.shade_smooth(); me.materials.append(mat.m); o = link('b', me); o.location = P(x, y, z); return o
def screw(x, y, r, mat, dark):
    button(x, y, r, .035, mat, .05); a = random.uniform(0, math.pi)
    for t in (a, a + math.pi / 2):
        bpy.ops.mesh.primitive_cube_add(size=1, location=P(x, y, .042)); o = bpy.context.object; o.scale = (r * 1.15, r * .24, .012); o.rotation_euler.z = t; o.data.materials.append(dark.m)
def backplate(f='back.png', emit=0, tintc=None):   # the LCD's reflector: fine grain, almost matt
    m = Mat('back', (.6, .65, .5), 0, .55, .25, .35); i = m.image(f); m.l(i.outputs['Color'], m.b.inputs['Base Color']); m.bump(m.noise((60, 60, 60), 1.4, 2), .05, .004); m.b.inputs['Coat Roughness'].default_value = .3
    if emit: m.l(i.outputs['Color'], m.b.inputs['Emission Color']); m.set('Emission Strength', emit)
    return m
def glass(tint=(1, 1, 1), z=.10, R=16., refl=1.):   # shallow dome: mirrors the lights, lets the camera see through
    m = Mat('glass', (1, 1, 1)); t = m.t; o = t.nodes['Material Output']; tr = m.n('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (*tint, 1); gl = m.n('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .03; f = m.n('ShaderNodeFresnel'); f.inputs[0].default_value = 1.45; k = m.n('ShaderNodeMath', operation='MULTIPLY'); k.inputs[1].default_value = refl; mx = m.n('ShaderNodeMixShader')
    m.l(f.outputs[0], k.inputs[0]); m.l(k.outputs[0], mx.inputs[0]); m.l(tr.outputs[0], mx.inputs[1]); m.l(gl.outputs[0], mx.inputs[2]); m.l(mx.outputs[0], o.inputs[0])
    N, K = 96, 24; vs = [(0, 0, z)]; fs = []
    for i in range(1, K + 1):
        r = 2.6 * i / K; vs += [(r * math.cos(a * math.tau / N), r * math.sin(a * math.tau / N), z - (R - math.sqrt(R * R - r * r))) for a in range(N)]
    fs += [(0, 1 + a, 1 + (a + 1) % N) for a in range(N)]
    for i in range(K - 1): fs += [(1 + i * N + a, 1 + (i + 1) * N + a, 1 + (i + 1) * N + (a + 1) % N, 1 + i * N + (a + 1) % N) for a in range(N)]
    me = bpy.data.meshes.new('glass'); me.from_pydata(vs, [], fs); me.shade_smooth(); me.materials.append(m.m); g = link('glass', me); g.visible_shadow = False
def soft(loc, at, w, h, pw, col=(1, 1, 1)):
    l = bpy.data.lights.new('soft', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = w, h; l.energy = pw; l.color = col; o = link('soft', l); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; BG = W.node_tree.nodes.get('Background') or W.node_tree.nodes.new('ShaderNodeBackground'); BG.inputs[0].default_value = (.09, .095, .11, 1)
cam = bpy.data.cameras.new('cam'); co = link('cam', cam); S.camera = co; co.location = (0, 0, 13); cam.sensor_width = 36; cam.lens = 36 * 13 / 4.66
S.render.engine = 'CYCLES'; cy = S.cycles; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'METAL'
cy.device = 'GPU'; cy.samples = SPP; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.transparent_max_bounces = 16; cy.sample_clamp_indirect = 6; cy.caustics_reflective = cy.caustics_refractive = False
S.render.resolution_x = S.render.resolution_y = round(466 * SCALE); S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGB'; S.render.use_persistent_data = True
def shoot(n): S.render.filepath = os.path.join(D, f'render_{n}.png'); bpy.ops.render.render(write_still=True); print('SHOT', n, flush=True)
exec(open(os.path.join(D, '..', 'housing.py')).read())
