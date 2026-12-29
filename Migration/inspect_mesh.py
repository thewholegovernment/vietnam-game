"""Blender 4.3 QA of source meshes, not a UE screenshot."""
import bpy, os, sys, json
from pathlib import Path
import numpy as np
from mathutils import Vector
from math import radians
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
material=bpy.data.materials.new('H47')
material.use_nodes=True
tree=material.node_tree
attr=tree.nodes.new('ShaderNodeVertexColor')
attr.layer_name='paint'
tree.links.new(attr.outputs['Color'],tree.nodes.get('Principled BSDF').inputs['Base Color'])
def mesh(name):
    a=np.fromfile(root/'Unreal/Hem47/Content/Migration'/(name+'.h47'),dtype='<f4').reshape(-1,9)
    assert np.isfinite(a).all()
    a[:,6] = np.where(a[:,6]<0,-1-a[:,6],a[:,6])
    verts=a[:,[1,0,2]]/100
    print(name,verts.min(axis=0),verts.max(axis=0))
    m=bpy.data.meshes.new(name)
    m.from_pydata(verts.tolist(),[],np.arange(len(a)).reshape(-1,3).tolist())
    m.update()
    m.materials.append(material)
    paint=m.color_attributes.new(name='paint',type='FLOAT_COLOR',domain='POINT')
    paint.data.foreach_set('color',np.column_stack((a[:,6:],np.ones(len(a),dtype='f'))).flatten())
    ob=bpy.data.objects.new(name,m)
    scene.collection.objects.link(ob)
    return ob
for part in ('DreamBody','DreamFront'):
    mesh(part)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Dream.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'Dream.glb'),export_format='GLB')
scene.world=bpy.data.worlds.new('Studio')
scene.world.color=(.6,.6,.6)
bpy.ops.object.light_add(type='AREA',location=(-2,1,4))
bpy.context.object.data.energy=240
bpy.context.object.data.shape='DISK'
bpy.context.object.data.size=3
bpy.ops.object.camera_add(location=(2.25,2.5,1.23))
cam=bpy.context.object
cam.rotation_euler=(Vector((0,0,.6))-cam.location).to_track_quat('-Z','Y').to_euler()
scene.camera=cam
scene.render.engine='CYCLES'
scene.cycles.samples=5
scene.cycles.use_denoising=False
scene.render.resolution_x=720
scene.render.resolution_y=480
scene.render.resolution_percentage=100
scene.render.filepath=str(out/'Dream.png')
bpy.ops.render.render(write_still=True)
