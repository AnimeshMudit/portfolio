"""Builds the character with MPFB (MakeHuman), poses it sitting and standing, and exports a textured .glb.

Needs the MPFB extension and the "MakeHuman system assets" pack (CC0).
Run:  blender -b -P blender/character.py
"""
import math, os
import numpy as np
import bpy
from mathutils import Matrix, Vector
from bl_ext.blender_org.mpfb.services.humanservice import HumanService
from bl_ext.blender_org.mpfb.services.targetservice import TargetService
from bl_ext.blender_org.mpfb.services.locationservice import LocationService

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', 'character.glb')
DATA = LocationService.get_user_data()
SCALE = 1.75                 # room units per metre
SEAT = Vector((-0.7, 1.4, 0))  # the chair, in Blender coordinates

# Look of the character: change these to taste
HAIR = 'hair/short04/short04'
OUTFIT = 'clothes/male_casualsuit05/male_casualsuit05'
SHOES = 'clothes/shoes05/shoes05'
SKIN = 'skins/young_caucasian_male/young_caucasian_male'
SKIN_TINT = (0.80, 0.64, 0.52)

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)

macro = TargetService.get_default_macro_info_dict()
macro.update(gender=1.0, age=0.47, muscle=0.5, weight=0.45, height=0.55, proportions=0.6)
macro['race'] = {'asian': 0.35, 'caucasian': 0.5, 'african': 0.15}
body = HumanService.create_human(macro_detail_dict=macro)
rig = HumanService.add_builtin_rig(body, 'game_engine')


def textures(mhmat):
    found = {}
    with open(mhmat, encoding='utf-8', errors='ignore') as handle:
        for line in handle:
            words = line.split()
            if len(words) > 1 and words[0] in ('diffuseTexture', 'normalmapTexture'):
                found[words[0]] = os.path.normpath(os.path.join(os.path.dirname(mhmat), words[-1]))
    return found


def image(path, size, tint=None):
    img = bpy.data.images.load(path)
    if max(img.size) > size:
        k = size / max(img.size)
        img.scale(int(img.size[0] * k), int(img.size[1] * k))
    if tint:
        pixels = np.empty(len(img.pixels), dtype=np.float32)
        img.pixels.foreach_get(pixels)
        pixels.reshape(-1, 4)[:, :3] *= tint
        img.pixels.foreach_set(pixels)
    img.pack()
    return img


def material(name, mhmat, size=1024, tint=None, cut=False, rough=0.75):
    """A plain material that survives glTF export."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    shader = tree.nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value = rough
    maps = textures(mhmat)
    colour = tree.nodes.new('ShaderNodeTexImage')
    colour.image = image(maps['diffuseTexture'], size, tint)
    tree.links.new(colour.outputs['Color'], shader.inputs['Base Color'])
    if cut:  # hair, brows and lashes are cut out of flat cards
        clip = tree.nodes.new('ShaderNodeMath')
        clip.operation = 'GREATER_THAN'
        clip.inputs[1].default_value = 0.35
        tree.links.new(colour.outputs['Alpha'], clip.inputs[0])
        tree.links.new(clip.outputs[0], shader.inputs['Alpha'])
        m.use_backface_culling = False
    else:
        m.use_backface_culling = True
    if 'normalmapTexture' in maps:
        normal = tree.nodes.new('ShaderNodeTexImage')
        normal.image = image(maps['normalmapTexture'], size)
        normal.image.colorspace_settings.name = 'Non-Color'
        bump = tree.nodes.new('ShaderNodeNormalMap')
        tree.links.new(normal.outputs['Color'], bump.inputs['Color'])
        tree.links.new(bump.outputs['Normal'], shader.inputs['Normal'])
    return m


def wear(path, kind, mat_path=None, **look):
    before = set(bpy.data.objects)
    HumanService.add_mhclo_asset(os.path.join(DATA, path + '.mhclo'), body, asset_type=kind,
                                 subdiv_levels=0, material_type='MAKESKIN')
    obj = (set(bpy.data.objects) - before).pop()
    obj.data.materials.clear()
    obj.data.materials.append(material(obj.name, os.path.join(DATA, mat_path or path + '.mhmat'), **look))
    return obj


body.data.materials.clear()
body.data.materials.append(material('skin', os.path.join(DATA, SKIN + '.mhmat'), size=2048, tint=SKIN_TINT, rough=0.6))
parts = [body]
parts.append(wear('eyes/low-poly/low-poly', 'Eyes', 'eyes/materials/brown.mhmat', size=512, rough=0.15))
parts.append(wear('eyebrows/eyebrow001/eyebrow001', 'Eyebrows', size=512, cut=True))
parts.append(wear('eyelashes/eyelashes01/eyelashes01', 'Eyelashes', size=512, cut=True))
parts.append(wear(HAIR, 'Hair', size=1024, cut=True, rough=0.55))
parts.append(wear(OUTFIT, 'Clothes', size=2048))
parts.append(wear(SHOES, 'Clothes', size=1024))

for o in (body, parts[1], parts[5], parts[6]):
    mod = o.modifiers.new('smooth', 'SUBSURF')
    mod.levels = mod.render_levels = 1


def update():
    bpy.context.view_layer.update()


def aim(name, direction):
    """Turns a pose bone so that it points along direction (armature space)."""
    bone = rig.pose.bones[name]
    turn = (bone.tail - bone.head).rotation_difference(Vector(direction)).to_matrix().to_4x4()
    bone.matrix = Matrix.Translation(bone.head) @ turn @ Matrix.Translation(-bone.head) @ bone.matrix
    update()


def reach(side, wrist):
    """Two-bone reach: bends the arm so the wrist lands on the target, elbow low and out."""
    upper, lower = rig.pose.bones[f'upperarm_{side}'], rig.pose.bones[f'lowerarm_{side}']
    shoulder, a, b = upper.head.copy(), upper.length, lower.length
    to = wrist - shoulder
    d = min(to.length, (a + b) * 0.999)
    u = to.normalized()
    pole = Vector((1.0 if shoulder.x > 0 else -1.0, 0.2, -1.0))
    pole = (pole - u * pole.dot(u)).normalized()
    along = (a * a - b * b + d * d) / (2 * d)
    elbow = shoulder + u * along + pole * math.sqrt(max(0, a * a - along * along))
    aim(f'upperarm_{side}', elbow - shoulder)
    aim(f'lowerarm_{side}', wrist - rig.pose.bones[f'lowerarm_{side}'].head)


def clear():
    for bone in rig.pose.bones:
        bone.matrix_basis = Matrix()
    update()


def freeze(name, place):
    """Copies every part, as currently posed, into one static object."""
    update()
    graph = bpy.context.evaluated_depsgraph_get()
    copies = []
    for part in parts:
        mesh = bpy.data.meshes.new_from_object(part.evaluated_get(graph), depsgraph=graph)
        mesh.transform(place @ part.matrix_world)
        copy = bpy.data.objects.new(f'{name}_{part.name}', mesh)
        bpy.context.scene.collection.objects.link(copy)
        copies.append(copy)
    bpy.ops.object.select_all(action='DESELECT')
    for c in copies:
        c.select_set(True)
    bpy.context.view_layer.objects.active = copies[0]
    bpy.ops.object.join()
    copies[0].name = name
    for poly in copies[0].data.polygons:
        poly.use_smooth = True


# The model faces -Y; the room's desk is towards +Y, so it is turned round when placed
TURN = Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Scale(SCALE, 4)
rest_foot = {s: (rig.pose.bones[f'foot_{s}'].tail - rig.pose.bones[f'foot_{s}'].head).copy() for s in 'lr'}

# ---- sitting at the desk, hands on the keyboard ----
for s in 'lr':
    out = 1 if rig.pose.bones[f'thigh_{s}'].head.x > 0 else -1
    aim(f'thigh_{s}', (out * 0.09, -1, -0.17))
    aim(f'calf_{s}', (0, -0.04, -1))
    aim(f'foot_{s}', rest_foot[s])
hips = (rig.pose.bones['thigh_l'].head + rig.pose.bones['thigh_r'].head) / 2
place = Matrix.Translation(Vector((SEAT.x, SEAT.y, 1.19))) @ TURN @ Matrix.Translation(-hips)
for s in 'lr':
    out = 1 if rig.pose.bones[f'upperarm_{s}'].head.x > 0 else -1
    # wrists just short of the keys (keyboard top is at height 1.69)
    target = place.inverted() @ Vector((SEAT.x - out * 0.26, 2.37, 1.76))
    reach(s, target)
    aim(f'hand_{s}', (-out * 0.12, -1, -0.16))
freeze('sitting', place)

# ---- turned from the desk to say hello: hands resting on the thighs ----
for s in 'lr':
    out = 1 if rig.pose.bones[f'upperarm_{s}'].head.x > 0 else -1
    reach(s, place.inverted() @ Vector((SEAT.x - out * 0.25, 1.77, 1.36)))
    aim(f'hand_{s}', (-out * 0.1, -1, -0.3))
freeze('greeting', place)

# ---- standing ----
clear()
for s in 'lr':
    out = 1 if rig.pose.bones[f'upperarm_{s}'].head.x > 0 else -1
    aim(f'upperarm_{s}', (out * 0.2, 0.02, -1))
    aim(f'lowerarm_{s}', (out * 0.09, -0.1, -1))
    aim(f'hand_{s}', (out * 0.02, -0.08, -1))
update()
graph = bpy.context.evaluated_depsgraph_get()
shoes = parts[6].evaluated_get(graph).to_mesh()
floor = min(v.co.z for v in shoes.vertices)
freeze('standing', Matrix.Translation(Vector((SEAT.x, SEAT.y, 0))) @ TURN @ Matrix.Translation(Vector((0, 0, -floor))))

for o in list(bpy.data.objects):
    if o.name not in ('sitting', 'greeting', 'standing'):
        bpy.data.objects.remove(o)
for o in bpy.data.objects:
    print('BUILT', o.name, len(o.data.vertices), 'verts', [round(d, 2) for d in o.dimensions])

bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_image_format='WEBP', export_image_quality=88,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
print('wrote', OUT, os.path.getsize(OUT), 'bytes')
