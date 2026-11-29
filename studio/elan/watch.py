# watch.py face look cam pct samples out [y0 y1] : the Élan watch, rebuilt from its published renders, for close shots at full window size.
import bpy, sys, math
from mathutils import Vector
face, look, cam, pct, samples, out = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
band = (float(sys.argv[7]), float(sys.argv[8])) if len(sys.argv) > 8 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
sc.cycles.use_denoising = True; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
sc.render.threads_mode = 'AUTO'; sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 3840, 2160, pct
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
night = look == 'night'
def mat(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for key, v in k.items(): b.inputs[key].default_value = v
    return m
metal = mat('metal', **{'Base Color': (0.07, 0.075, 0.08, 1) if night else (0.80, 0.81, 0.82, 1), 'Metallic': 1.0, 'Roughness': 0.26 if night else 0.2})
polish = mat('polish', **{'Base Color': (0.5, 0.51, 0.53, 1) if night else (0.9, 0.9, 0.91, 1), 'Metallic': 1.0, 'Roughness': 0.09})
rubber = mat('rubber', **{'Base Color': (0.018, 0.019, 0.021, 1) if night else (0.72, 0.73, 0.74, 1), 'Roughness': 0.42, 'Coat Weight': 0.2, 'Coat Roughness': 0.3})
def smooth(o, bevel=None, seg=5):
    bpy.context.view_layer.objects.active = o; bpy.ops.object.shade_smooth()
    if bevel:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(40)
    return o
# the case
bpy.ops.mesh.primitive_cylinder_add(vertices=160, radius=1.0, depth=0.34); case = smooth(bpy.context.object, 0.085, 8); case.data.materials.append(metal)
# the polished lip around the glass
bpy.ops.mesh.primitive_torus_add(major_radius=0.948, minor_radius=0.034, major_segments=160, minor_segments=20, location=(0, 0, 0.158)); lip = smooth(bpy.context.object); lip.data.materials.append(polish)
# the screen under its glass: the product's own screen, emitting light
bpy.ops.mesh.primitive_circle_add(vertices=160, radius=0.925, fill_type='NGON', calc_uvs=True, location=(0, 0, 0.172)); glass = bpy.context.object
gm = bpy.data.materials.new('screen'); gm.use_nodes = True; nt = gm.node_tree; b = nt.nodes['Principled BSDF']
tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(f'/home/claude/elan-art/face-{face}.png'); tex.extension = 'EXTEND'
b.inputs['Base Color'].default_value = (0.004, 0.004, 0.004, 1); b.inputs['Roughness'].default_value = 0.08
nt.links.new(tex.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.0 if night else 1.45
b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = 0.025
glass.data.materials.append(gm)
# two buttons on the right edge
for a in (24, -24):
    r = math.radians(a); bpy.ops.mesh.primitive_cube_add(size=1, location=(math.cos(r) * 1.02, math.sin(r) * 1.02, 0.0)); o = bpy.context.object
    o.scale = (0.075, 0.2, 0.085); o.rotation_euler[2] = r; bpy.ops.object.transform_apply(scale=True); smooth(o, 0.034, 6); o.data.materials.append(polish)
# the strap: one band looping under the wrist
bpy.ops.mesh.primitive_cylinder_add(vertices=200, radius=1.52, depth=1.16, end_fill_type='NOTHING', location=(0, 0, -1.52 - 0.165), rotation=(0, math.radians(90), 0)); strap = bpy.context.object
m = strap.modifiers.new('s', 'SOLIDIFY'); m.thickness = 0.075; m.offset = -1
smooth(strap, 0.03, 4); strap.data.materials.append(rubber)
# light
def area(name, loc, target, size, energy, color=(1, 1, 1), size_y=None):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = energy; d.color = color; d.size = size
    if size_y: d.shape = 'RECTANGLE'; d.size_y = size_y
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0.0 if night else 0.42
w.node_tree.nodes['Background'].inputs[0].default_value = (0.9, 0.9, 0.9, 1)
if night:
    area('rim', (4.2, 3.8, -0.5), (0, 0, -0.4), 2.2, 700, (0.78, 0.86, 1.0))          # a cold light from behind, on the edge only
    area('strip', (2.5, 7.5, 3.4), (0, 0.6, 0), 7.0, 45, (1, 1, 1), 0.22)
    area('rim2', (-4.6, 3.2, 0.4), (0, 0, -0.5), 2.4, 420, (0.8, 0.87, 1.0))        # the same, from the other side: the case and the strap come out of the dark
    area('fill', (-3.0, -5.0, 1.2), (0, 0, -0.3), 4.0, 22, (1.0, 0.86, 0.87))          # a breath of the screen's own colour on the near side        # a thin line of light for the lip and the glass
else:
    area('top', (1.5, 4.5, 4.2), (0, 0, 0), 5.0, 300); area('side', (-4.5, -1.5, 1.6), (0, 0, 0), 3.5, 190)
# camera
CAMS = {'night': dict(loc=(-4.3, -6.9, 4.5), at=(0.1, 0.1, -0.35), lens=85, f=2.4, sx=-0.2, sy=0.02),
        'macro': dict(loc=(-2.1, -3.7, 1.25), at=(0.05, -0.05, 0.1), lens=105, f=1.8, sx=0.0, sy=-0.03),
        'rest':  dict(loc=(3.4, -6.2, 6.4), at=(0.0, 0.2, -0.3), lens=80, f=2.8, sx=0.18, sy=0.0)}[cam]
cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); sc.collection.objects.link(co); sc.camera = co
co.location = CAMS['loc']; co.rotation_euler = (Vector(CAMS['at']) - Vector(CAMS['loc'])).to_track_quat('-Z', 'Y').to_euler()
cd.lens = CAMS['lens']; cd.sensor_width = 36; cd.shift_x = CAMS['sx']; cd.shift_y = CAMS['sy']
cd.dof.use_dof = True; cd.dof.focus_distance = (Vector((0.1, -0.2, 0.17)) - Vector(CAMS['loc'])).length; cd.dof.aperture_fstop = CAMS['f']
if band:
    sc.render.use_border = True; sc.render.use_crop_to_border = True; sc.render.border_min_x = 0; sc.render.border_max_x = 1; sc.render.border_min_y, sc.render.border_max_y = band
sc.render.filepath = out; bpy.ops.render.render(write_still=True); print('rendered', out)
