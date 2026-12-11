# Render aset hero: blender -b -P scripts/render-space.py
import bpy, math, os
from mathutils import Vector, noise

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'space')

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]

def reset(w, h, scale, cam_y):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 48
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.view_settings.view_transform = 'Standard'
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = scale
    ob = bpy.data.objects.new('c', cam); sc.collection.objects.link(ob)
    ob.location = (0, -10, cam_y); ob.rotation_euler = (math.pi / 2, 0, 0); sc.camera = ob
    return sc

def sun(sc, direction, color, power):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = power; l.color = lin(color)[:3]
    ob = bpy.data.objects.new('s', l); sc.collection.objects.link(ob)
    ob.rotation_euler = Vector(direction).to_track_quat('Z', 'Y').to_euler()

def material(colors, scale, rim=None, bump=0.4):
    m = bpy.data.materials.new('m'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    bsdf = n['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.85
    tc = n.new('ShaderNodeTexCoord')
    tex = n.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value = scale
    tex.inputs['Detail'].default_value = 12
    tex.inputs['Roughness'].default_value = 0.68
    tex.inputs['Distortion'].default_value = 0.6
    l.new(tc.outputs['Object'], tex.inputs['Vector'])
    ramp = n.new('ShaderNodeValToRGB')
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.38, lin(colors[0])
    els[1].position, els[1].color = 0.66, lin(colors[2])
    mid = els.new(0.51); mid.color = lin(colors[1])
    l.new(tex.outputs['Fac'], ramp.inputs['Fac'])
    l.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
    bp.inputs['Distance'].default_value = 0.05
    l.new(tex.outputs['Fac'], bp.inputs['Height']); l.new(bp.outputs['Normal'], bsdf.inputs['Normal'])
    if rim:
        lw = n.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5
        pw = n.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 5
        l.new(lw.outputs['Facing'], pw.inputs[0])
        mul = n.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 2.2
        l.new(pw.outputs[0], mul.inputs[0])
        bsdf.inputs['Emission Color'].default_value = lin(rim)
        l.new(mul.outputs[0], bsdf.inputs['Emission Strength'])
    return m

def render(sc, name):
    sc.render.filepath = os.path.join(OUT, name)
    bpy.ops.render.render(write_still=True)

# Asteroid: 3 bentuk
for i, seed in enumerate((3.1, 11.7, 27.4)):
    sc = reset(420, 420, 2.9, 0)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1)
    a = bpy.context.object
    off = Vector((seed, seed * 1.7, seed * 0.4))
    for v in a.data.vertices:
        d = v.co.normalized()
        k = 1 + 0.42 * noise.fractal(d * 1.1 + off, 1, 2, 4) + 0.1 * noise.noise(d * 5 + off)
        v.co = d * k * 0.95
    a.scale = (1.15, 0.9, 0.82); a.rotation_euler = (seed, seed / 2, seed / 3)
    a.data.materials.append(material(('1B1030', '3A2860', '6D55A0'), 2.2, bump=1.0))
    sun(sc, (-0.7, -0.6, 0.7), 'E9D5FF', 3.5)
    sun(sc, (0.9, 0.3, -0.5), '8B5CF6', 5)
    render(sc, f'rock{i + 1}.png')
