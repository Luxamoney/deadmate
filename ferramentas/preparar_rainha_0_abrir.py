"""blender -b --factory-startup -P preparar_rainha_0_abrir.py -- modelos-originais/ivorae pasta : abre o original e guarda a malha solta em perto.blend"""
import glob, os, sys, bpy
ORIGEM, P = sys.argv[sys.argv.index("--") + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath(glob.glob(f"{ORIGEM}/**/*.glb", recursive=True)[0]))
o = next(o for o in bpy.data.objects if o.type == "MESH")
bpy.context.view_layer.objects.active = o; o.select_set(True)
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.transform_apply()
for x in [x for x in bpy.data.objects if x != o]: bpy.data.objects.remove(x)
o.name = "alta"
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.abspath(P), "perto.blend"))
