"""Alisa o contorno das peças do Chess Set (Poly Haven) e junta tudo em um .glb leve.

Uso, dentro da pasta do projeto:
  python ferramentas/preparar_pecas.py pasta-do-original/chess_set.gltf public/modelos/xadrez/xadrez.glb

Precisa do pacote `bpy` (o Blender como biblioteca do Python).
"""
import sys

import bpy

origem, destino = sys.argv[1:3]
TIPOS = ["pawn", "rook", "knight", "bishop", "queen", "king"]
# Triângulos que sobram depois de dobrar a malha: os giros ficam redondos e as partes planas, leves.
SOBRA = 0.42

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=origem)
ver = bpy.context.view_layer


def malhas(nome):
    raiz = bpy.data.objects[nome]
    return [o for o in [raiz, *raiz.children_recursive] if o.type == "MESH"]


ficam = [malhas("board")[0]]
ficam[0].name = "board"
for cor in ("white", "black"):
    for tipo in TIPOS:
        nome = f"piece_{tipo}_{cor}" + ("" if tipo in ("queen", "king") else "_01")
        partes = malhas(nome)
        bpy.ops.object.select_all(action="DESELECT")
        for o in partes:
            o.select_set(True)
        ver.objects.active = partes[0]
        if len(partes) > 1:
            bpy.ops.object.join()
        o = ver.objects.active
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.remove_doubles(threshold=1e-6)
        bpy.ops.mesh.tris_convert_to_quads()
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
        bpy.ops.object.mode_set(mode="OBJECT")
        antes = len(o.data.loop_triangles) or sum(len(p.vertices) - 2 for p in o.data.polygons)
        # Quinas vivas continuam vivas.
        bpy.ops.object.shade_smooth_by_angle(angle=0.9)
        liso = o.modifiers.new("liso", "SUBSURF")
        liso.levels = 1
        bpy.ops.object.modifier_apply(modifier="liso")
        fonte = o.copy()
        fonte.data = o.data.copy()
        bpy.context.collection.objects.link(fonte)
        leve = o.modifiers.new("leve", "DECIMATE")
        leve.ratio = SOBRA
        bpy.ops.object.modifier_apply(modifier="leve")
        # A luz da malha cheia passa para a leve.
        t = o.modifiers.new("normais", "DATA_TRANSFER")
        t.object = fonte
        t.use_loop_data = True
        t.data_types_loops = {"CUSTOM_NORMAL"}
        t.loop_mapping = "POLYINTERP_NEAREST"
        bpy.ops.object.modifier_apply(modifier="normais")
        bpy.data.objects.remove(fonte)
        mundo = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = mundo
        for outro in bpy.data.objects:
            if outro is not o and outro.name == nome:
                outro.name = "velho"
        o.name = nome
        print(nome, antes, "->", sum(len(p.vertices) - 2 for p in o.data.polygons))
        ficam.append(o)

bpy.ops.object.select_all(action="DESELECT")
for o in ficam:
    # O segundo mapa de textura não é usado.
    while len(o.data.uv_layers) > 1:
        o.data.uv_layers.remove(o.data.uv_layers[-1])
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=destino, export_format="GLB", use_selection=True, export_image_format="WEBP", export_image_quality=84, export_yup=True)
