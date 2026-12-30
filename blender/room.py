"""Builds the "One Desk" room, bakes its lighting into vertex colours and exports a .glb.

Run:  blender -b -P blender/room.py
Coordinates below are written as Three.js sees them: x right, y up, z towards the viewer.
"""
import math, os, random
import bpy, bmesh
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', 'room.glb')
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def B(x, y, z):
    return Vector((x, -z, y))


def srgb(h):
    def lin(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(h >> 16 & 255), lin(h >> 8 & 255), lin(h & 255), 1)


materials = {}


def mat(colour, glow=0):
    key = (colour, glow)
    if key not in materials:
        m = bpy.data.materials.new(f'm{colour:06x}_{glow}')
        m.use_nodes = True
        p = m.node_tree.nodes['Principled BSDF']
        p.inputs['Base Color'].default_value = srgb(colour)
        p.inputs['Roughness'].default_value = 0.8
        if glow:
            p.inputs['Emission Color'].default_value = srgb(colour)
            p.inputs['Emission Strength'].default_value = glow
        materials[key] = m
    return materials[key]


def finish(obj, colour, group, bevel, glow=0):
    obj.data.materials.append(mat(colour, glow))
    obj['group'] = group
    if bevel:
        mod = obj.modifiers.new('bevel', 'BEVEL')
        mod.width = bevel
        mod.segments = 2
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj


def box(group, x, y, z, w, h, d, colour, bevel=0.025, turn=0, glow=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=B(x, y, z))
    o = bpy.context.object
    o.scale = (w, d, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler.z = turn
    return finish(o, colour, group, min(bevel, min(w, h, d) * 0.3), glow)


def cyl(group, x, y, z, r, h, colour, sides=24, top=None, bevel=0.02, glow=0):
    bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=r, radius2=r if top is None else top,
                                    depth=h, location=B(x, y, z))
    return finish(bpy.context.object, colour, group, bevel, glow)


def ball(group, x, y, z, r, colour, squash=1.0, glow=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=r, location=B(x, y, z))
    o = bpy.context.object
    o.scale.z = squash
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    return finish(o, colour, group, 0, glow)


def limb(group, a, b, r, colour):
    """A rounded rod from a to b."""
    a, b = B(*a), B(*b)
    mid, d = (a + b) / 2, b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=r, depth=d.length, location=mid)
    o = bpy.context.object
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    finish(o, colour, group, 0)
    for end in (a, b):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=r, location=end)
        finish(bpy.context.object, colour, group, 0)


WALL, FLOOR, WOOD, DARKWOOD, CHAR = 0x8a7f9c, 0x8a5a3c, 0xb07a4c, 0x5a3b2a, 0x25232d
CREAM, ROSE, TEAL, MUSTARD, BLUE, GREEN, SKIN = 0xeadfce, 0xd9737a, 0x3f8f8a, 0xd9a441, 0x4a6fa5, 0x5f8f5a, 0xc98e6a

# ---- room shell: floor, back wall, left wall ----
box('room', 0, -0.15, 0, 10.4, 0.3, 8.4, FLOOR, 0.04)
for i in range(1, 10):
    box('room', 0, 0.003, -4 + i * 0.8, 10.2, 0.006, 0.015, DARKWOOD, 0)
box('room', 0, 2.5, -4.15, 10.4, 5, 0.3, WALL)
box('room', -5.15, 2.5, 0, 0.3, 5, 8.4, WALL)
box('room', 0, 0.12, -3.97, 10.0, 0.24, 0.06, CREAM)
box('room', -4.97, 0.12, 0, 0.06, 0.24, 8.0, CREAM)
cyl('room', 0.6, 0.015, -0.2, 2.9, 0.03, 0x6c5a86, 64)
cyl('room', 0.6, 0.02, -0.2, 2.3, 0.035, 0x7d6b99, 64)

# window frame on the back wall (the sky itself is a separate glowing pane)
for dx in (-1.05, 0, 1.05):
    box('room', 2.7 + dx, 3.15, -3.95, 0.09, 1.9, 0.12, CREAM)
for dy in (-0.95, 0.95):
    box('room', 2.7, 3.15 + dy, -3.95, 2.2, 0.09, 0.14, CREAM)
box('room', 2.7, 2.1, -3.84, 2.4, 0.1, 0.34, CREAM)
for side in (-1, 1):
    for k in range(3):
        cyl('room', 2.7 + side * (1.3 + k * 0.14), 3.15, -3.86, 0.09, 2.2, ROSE, 12)

# desk
box('room', -0.4, 1.5, -3.05, 4.4, 0.14, 1.7, WOOD, 0.04)
for x in (-2.45, 1.65):
    for z in (-3.75, -2.35):
        box('room', x, 0.72, z, 0.14, 1.44, 0.14, DARKWOOD)
box('room', 1.15, 0.95, -3.05, 0.95, 0.95, 1.5, DARKWOOD)
for y in (0.72, 1.18):
    box('room', 1.15, y, -2.28, 0.34, 0.06, 0.04, MUSTARD)
# monitor, keyboard, mouse, mug, lamp
box('room', -0.7, 2.45, -3.45, 1.9, 1.15, 0.1, CHAR)
box('room', -0.7, 1.75, -3.52, 0.16, 0.45, 0.1, CHAR)
box('room', -0.7, 1.6, -3.45, 0.8, 0.05, 0.45, CHAR)
box('room', -0.75, 1.61, -2.6, 1.15, 0.07, 0.42, CHAR)
for row in range(4):
    for col in range(12):
        box('room', -1.23 + col * 0.087, 1.66, -2.74 + row * 0.092, 0.068, 0.03, 0.068, CREAM, 0.006)
box('room', 0.05, 1.61, -2.6, 0.16, 0.07, 0.25, CREAM, 0.05)
cyl('room', 0.55, 1.72, -2.8, 0.13, 0.3, ROSE)
cyl('room', -2.15, 1.6, -3.4, 0.25, 0.07, CHAR)
limb('room', (-2.15, 1.63, -3.4), (-2.35, 2.35, -3.45), 0.04, CHAR)
limb('room', (-2.35, 2.35, -3.45), (-1.95, 2.75, -3.2), 0.04, CHAR)
cyl('room', -1.9, 2.66, -3.14, 0.26, 0.26, MUSTARD, 24, 0.1)

# shelf with books
box('room', -0.8, 3.75, -3.83, 3.4, 0.08, 0.36, WOOD)
x = -2.35
while x < 0.55:
    w, h = random.uniform(0.09, 0.18), random.uniform(0.34, 0.6)
    box('room', x + w / 2, 3.79 + h / 2, -3.83, w, h, 0.26, random.choice([ROSE, TEAL, MUSTARD, BLUE, CREAM, GREEN]), 0.012)
    x += w + 0.012
# posters
for x, y, c in [(-3.7, 3.4, TEAL), (-3.0, 2.7, MUSTARD)]:
    box('room', x, y, -3.98, 0.75, 1.0, 0.04, CREAM)
    box('room', x, y, -3.95, 0.62, 0.86, 0.03, c)

# bed along the left wall
box('room', -3.9, 0.35, -2.3, 1.9, 0.45, 3.1, DARKWOOD, 0.06)
box('room', -3.9, 0.66, -2.3, 1.8, 0.24, 2.98, CREAM, 0.1)
box('room', -3.9, 0.82, -1.7, 1.86, 0.14, 1.8, BLUE, 0.07)
box('room', -3.9, 0.88, -3.35, 1.2, 0.22, 0.6, CREAM, 0.11)
# plant
cyl('room', 4.3, 0.35, -3.3, 0.3, 0.7, 0xb5654a, 20, 0.42)
for i in range(16):
    a, r = i * 2.4, 0.1 + (i % 4) * 0.11
    ball('room', 4.3 + math.cos(a) * r, 0.95 + (i % 6) * 0.17, -3.3 + math.sin(a) * r, 0.2, GREEN, 0.7)
# display table where each project appears
cyl('room', 2.75, 1.05, -0.3, 1.35, 0.12, CREAM, 64, bevel=0.04)
cyl('room', 2.75, 0.55, -0.3, 0.16, 0.9, DARKWOOD)
cyl('room', 2.75, 0.06, -0.3, 0.7, 0.12, DARKWOOD, 48)
# door frame on the left wall
for z in (0.35, 2.05):
    box('room', -4.96, 1.65, z, 0.1, 3.3, 0.12, CREAM)
box('room', -4.96, 3.32, 1.2, 0.1, 0.12, 1.82, CREAM)

# chair (moves aside when the character stands)
box('chair', -0.7, 0.95, -1.45, 0.95, 0.14, 0.9, TEAL, 0.07)
box('chair', -0.7, 1.55, -0.98, 0.9, 0.85, 0.12, TEAL, 0.1)
cyl('chair', -0.7, 0.55, -1.45, 0.08, 0.75, CHAR)
for i in range(5):
    a = i * math.tau / 5
    limb('chair', (-0.7, 0.18, -1.45), (-0.7 + math.cos(a) * 0.55, 0.09, -1.45 + math.sin(a) * 0.55), 0.05, CHAR)

# door leaf, separate so it can swing open; its origin is moved to the hinge later
box('door', -4.95, 1.62, 1.2, 0.08, 3.22, 1.56, WOOD, 0.02)
ball('door', -4.86, 1.55, 1.75, 0.07, MUSTARD)


# ---- one diorama per project, all standing on the display table (top at y = 1.11) ----
PX, PY, PZ = 2.75, 1.11, -0.3


def at(dx, dy, dz):
    return PX + dx, PY + dy, PZ + dz


def figure(g, dx, dz, c):
    cyl(g, *at(dx, 0.2, dz), 0.14, 0.4, c, 16, 0.08)
    ball(g, *at(dx, 0.52, dz), 0.12, SKIN)


def house(g, dx, dz, c):
    box(g, *at(dx, 0.14, dz), 0.3, 0.28, 0.3, CREAM)
    cyl(g, *at(dx, 0.4, dz), 0.28, 0.24, c, 4, 0.0, 0)


g = 'p_huddle'
cyl(g, *at(0, 0.3, 0), 0.45, 0.07, WOOD, 40)
cyl(g, *at(0, 0.14, 0), 0.07, 0.3, DARKWOOD)
for i, c in enumerate([ROSE, TEAL, MUSTARD, BLUE]):
    figure(g, math.cos(i * math.pi / 2 + 0.5) * 0.78, math.sin(i * math.pi / 2 + 0.5) * 0.78, c)

g = 'p_news'
for i in range(12):
    box(g, *at(random.uniform(-0.05, 0.05), 0.04 + i * 0.065, random.uniform(-0.05, 0.05)), 1.1, 0.05, 0.8,
        ROSE if i == 11 else CREAM, 0.008, random.uniform(-0.2, 0.2))
for k in range(4):
    box(g, *at(-0.05, 0.815, -0.24 + k * 0.15), 0.8 - 0.1 * (k % 2), 0.012, 0.05, CHAR, 0)
box(g, *at(0.75, 0.45, 0.2), 0.07, 0.9, 0.55, BLUE, 0.01, 0.4)

g = 'p_raahat'
cyl(g, *at(0, 0.04, 0), 1.0, 0.07, 0x5aa6b8, 48)
limb(g, at(0.35, 0.05, -0.3), at(0.3, 1.0, -0.3), 0.09, DARKWOOD)
for i in range(18):
    a, r = i * 2.4, 0.1 + (i % 4) * 0.12
    ball(g, *at(0.3 + math.cos(a) * r, 1.05 + (i % 5) * 0.11, -0.3 + math.sin(a) * r), 0.2, 0xe9a0a8 if i % 3 else ROSE)
cyl(g, *at(-0.55, 0.35, 0.35), 0.05, 0.6, CHAR)
box(g, *at(-0.55, 0.77, 0.35), 0.25, 0.25, 0.25, 0xffc46b, glow=3)
cyl(g, *at(-0.55, 0.98, 0.35), 0.26, 0.18, CHAR, 4, 0.0, 0)

g = 'p_setu'
box(g, *at(0, 0.03, 0), 1.8, 0.05, 1.45, 0x9bb58a)
for dx, dz in [(-0.62, -0.42), (-0.1, -0.55), (0.55, -0.42), (0.68, 0.2), (-0.68, 0.15)]:
    house(g, dx, dz, ROSE)
pts = [(-0.5, 0.45), (-0.2, 0.05), (0.15, 0.25), (0.42, -0.02)]
for a, b in zip(pts, pts[1:]):
    limb(g, at(a[0], 0.09, a[1]), at(b[0], 0.09, b[1]), 0.04, 0xff6f61)
figure(g, -0.5, 0.45, ROSE)
cyl(g, *at(0.42, 0.3, -0.02), 0.0, 0.45, MUSTARD, 4, 0.18, 0)

g = 'p_rezolve'
for level in range(4):
    w = 0.85 - level * 0.12
    box(g, *at(0.15, 0.17 + level * 0.43, -0.1), w, 0.34, w, CREAM)
    cyl(g, *at(0.15, 0.4 + level * 0.43, -0.1), w * 0.95, 0.14, CHAR, 4, w * 0.45, 0)
for i in range(4):
    x_, h = -0.8 + i * 0.32, 0.35 + i * 0.17
    cyl(g, *at(x_, h / 2, 0.55), 0.022, h, CHAR, 8)
    box(g, *at(x_, h + 0.09, 0.55), 0.16, 0.18, 0.16, 0xffa45c, glow=3)

g = 'p_crafty'
for x_ in (-0.75, 0.75):
    for z_ in (-0.38, 0.38):
        cyl(g, *at(x_, 0.6, z_), 0.035, 1.2, DARKWOOD, 10)
for i in range(7):
    box(g, *at(-0.69 + i * 0.23, 1.24, 0), 0.225, 0.06, 1.0, ROSE if i % 2 else CREAM, 0.015)
box(g, *at(0, 0.27, 0.15), 1.55, 0.5, 0.55, TEAL)
box(g, *at(-0.45, 0.66, 0.2), 0.24, 0.24, 0.24, MUSTARD, 0.04)
ball(g, *at(-0.05, 0.68, 0.2), 0.15, ROSE)
cyl(g, *at(0.34, 0.68, 0.2), 0.14, 0.3, BLUE, 16, 0.08)
cyl(g, *at(0.62, 0.66, 0.15), 0.13, 0.26, GREEN, 6, 0.0, 0)

g = 'p_ideapad'
box(g, *at(0, 0.06, 0.15), 1.4, 0.08, 0.95, 0x9a9aa6)
box(g, *at(0, 0.55, -0.36), 1.4, 0.95, 0.07, 0x9a9aa6)
box(g, *at(0, 0.55, -0.315), 1.27, 0.82, 0.02, CHAR, 0)
for i, h in enumerate([0.22, 0.42, 0.3, 0.55, 0.38, 0.48]):
    box(g, *at(-0.45 + i * 0.18, 0.2 + h / 2, -0.29), 0.11, h, 0.015, 0x6be3b0, 0, glow=2)
for row in range(3):
    for col in range(9):
        box(g, *at(-0.52 + col * 0.13, 0.11, -0.05 + row * 0.13), 0.1, 0.025, 0.1, CHAR, 0.005)

g = 'p_today'
for i, c in enumerate([BLUE, TEAL, MUSTARD, ROSE, GREEN]):
    box(g, *at(random.uniform(-0.08, 0.08), 0.1 + i * 0.17, 0), 1.05 - i * 0.07, 0.16, 0.75, c, 0.025, random.uniform(-0.25, 0.25))
ball(g, *at(0, 1.18, 0), 0.22, 0xffd27a, glow=4)

# ---- lighting: one warm lamp, cool window light and a soft fill ----
world = bpy.data.worlds.new('w')
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes['Background']
bg.inputs['Color'].default_value = srgb(0x8b86b8)
bg.inputs['Strength'].default_value = 0.55


def light(kind, pos, energy, colour, size=0.2, aim=None):
    data = bpy.data.lights.new(kind, kind)
    data.energy, data.color = energy, srgb(colour)[:3]
    if kind == 'AREA':
        data.size = size
    else:
        data.shadow_soft_size = size
    o = bpy.data.objects.new(kind, data)
    scene.collection.objects.link(o)
    o.location = B(*pos)
    if aim:
        o.rotation_euler = (B(*aim) - o.location).to_track_quat('-Z', 'Y').to_euler()


light('POINT', (-1.8, 2.45, -2.9), 90, 0xffb45e, 0.15)
light('AREA', (2.7, 3.3, -3.6), 110, 0x9db8ff, 2.0, (0.5, 0.5, 0))
light('AREA', (3.5, 6.0, 4.0), 260, 0xffe3c4, 4.0, (0, 1, -1.5))

# ---- join each group, subdivide so vertex colours have detail, then bake ----
groups = {}
for o in [o for o in scene.objects if o.type == 'MESH']:
    emits = o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value > 0
    groups.setdefault(('glow_' if emits else '') + o['group'], []).append(o)

joined = {}
for name, objs in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    if not name.startswith('glow_'):
        limit = 0.3 if name in ('room', 'door') else 0.2
        bm = bmesh.new()
        bm.from_mesh(o.data)
        for _ in range(7):
            long = [e for e in bm.edges if e.calc_length() > limit]
            if not long:
                break
            bmesh.ops.subdivide_edges(bm, edges=long, cuts=1, use_grid_fill=True)
        bm.to_mesh(o.data)
        bm.free()
        o.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    joined[name] = o

before = set(scene.objects)
bpy.ops.import_scene.gltf(filepath=os.path.join(os.path.dirname(OUT), 'character.glb'))
people = [o for o in set(scene.objects) - before if o.type == 'MESH']

scene.render.engine = 'CYCLES'
# Bake on the GPU only: stop rather than quietly fall back to the CPU and overheat the laptop
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'HIP'  # AMD; use OPTIX or CUDA on an NVIDIA card
prefs.get_devices()
for device in prefs.devices:
    device.use = device.type == 'HIP'
if not any(device.use for device in prefs.devices):
    raise SystemExit('No HIP GPU found; not baking on the CPU.')
scene.cycles.device = 'GPU'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 2
scene.cycles.samples = 192
passes = [['room', 'chair', 'door']] + [[n] for n in joined if n.startswith('p_')]
for names in passes:
    for n, o in joined.items():
        plain = n.replace('glow_', '')
        shown = plain in names or plain == 'room' or (names[0] != 'room' and plain in ('chair', 'door'))
        o.hide_render = not shown
    for o in people:
        o.hide_render = o.name.split('.')[0] != 'sitting'
    bpy.ops.object.select_all(action='DESELECT')
    for n in names:
        joined[n].select_set(True)
    bpy.context.view_layer.objects.active = joined[names[0]]
    bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS')
    print('baked', names, flush=True)

for o in people:
    bpy.data.objects.remove(o)

# the door swings about its hinge
scene.cursor.location = B(-4.95, 0, 0.42)
for n, o in joined.items():
    o.hide_render = False
    if n == 'door':
        bpy.ops.object.select_all(action='DESELECT')
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.origin_set(type='ORIGIN_CURSOR')

for o in [o for o in scene.objects if o.type == 'LIGHT']:
    bpy.data.objects.remove(o)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_vertex_color='ACTIVE',
                          export_all_vertex_colors=False, export_normals=False, export_texcoords=False,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                          export_draco_color_quantization=10)
print('wrote', OUT, os.path.getsize(OUT), 'bytes')
