"""Gera a versão leve do cavaleiro usada nos duelos.

Uso, dentro da pasta do projeto:
  blender -b --factory-startup -P ferramentas/preparar_cavaleiro.py -- modelos-originais/cavaleiro public/modelos/cavaleiro
"""
import os
import sys

import bpy
import numpy as np

origem, destino = [os.path.abspath(p) for p in sys.argv[sys.argv.index("--") + 1:][:2]]
CELULA = 680
# Parte: (coluna, linha no atlas, fração de triângulos mantida)
PARTES = {
    "Body": (0, 0, 0.42),
    "Head": (1, 0, 0.6),
    "Arms": (2, 0, 0.42),
    "Legs": (0, 1, 0.42),
    "Shield": (1, 1, 0.3),
    "Sword": (2, 1, 0.22),
}

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=os.path.join(origem, "fonte", "Knight 07 for UE.fbx"))


def atlas(sufixo, nome, cor):
    tela = np.ones((CELULA * 2, CELULA * 3, 4), dtype=np.float32)
    for parte, (col, lin, _) in PARTES.items():
        img = bpy.data.images.load(os.path.join(origem, "textures", f"{parte}_{sufixo}.jpeg"))
        img.scale(CELULA, CELULA)
        px = np.empty(CELULA * CELULA * 4, dtype=np.float32)
        img.pixels.foreach_get(px)
        tela[lin * CELULA:(lin + 1) * CELULA, col * CELULA:(col + 1) * CELULA] = px.reshape(CELULA, CELULA, 4)
    saida = bpy.data.images.new(nome, CELULA * 3, CELULA * 2)
    saida.colorspace_settings.name = "sRGB" if cor else "Non-Color"
    saida.pixels.foreach_set(tela.ravel())
    saida.pack()
    return saida


cor = atlas("TXTR", "cavaleiro_cor", True)
normal = atlas("NM", "cavaleiro_normal", False)

mat = bpy.data.materials.new("cavaleiro")
mat.use_nodes = True
nos, elos = mat.node_tree.nodes, mat.node_tree.links
bsdf = next(n for n in nos if n.type == "BSDF_PRINCIPLED")
bsdf.inputs["Metallic"].default_value = 0.8
bsdf.inputs["Roughness"].default_value = 0.4
n_cor = nos.new("ShaderNodeTexImage")
n_cor.image = cor
elos.new(n_cor.outputs["Color"], bsdf.inputs["Base Color"])
n_nor = nos.new("ShaderNodeTexImage")
n_nor.image = normal
mapa = nos.new("ShaderNodeNormalMap")
elos.new(n_nor.outputs["Color"], mapa.inputs["Color"])
elos.new(mapa.outputs["Normal"], bsdf.inputs["Normal"])

malhas = []
for parte, (col, lin, fracao) in PARTES.items():
    o = bpy.data.objects[parte]
    uv = o.data.uv_layers[0].data
    c = np.empty(len(uv) * 2, dtype=np.float32)
    uv.foreach_get("uv", c)
    c = c.reshape(-1, 2)
    print("UV", parte, c.min(0), c.max(0))
    c = np.clip(c, 0.001, 0.999)
    c[:, 0] = (c[:, 0] + col) / 3
    c[:, 1] = (c[:, 1] + lin) / 2
    uv.foreach_set("uv", c.ravel())
    o.data.materials.clear()
    o.data.materials.append(mat)
    m = o.modifiers.new("leve", "DECIMATE")
    m.ratio = fracao
    bpy.context.view_layer.objects.active = o
    while o.modifiers[0].name != "leve":
        bpy.ops.object.modifier_move_up(modifier="leve")
    bpy.ops.object.modifier_apply(modifier="leve")
    malhas.append(o)

bpy.ops.object.select_all(action="DESELECT")
for o in malhas:
    o.select_set(True)
bpy.context.view_layer.objects.active = malhas[0]
bpy.ops.object.join()
corpo = malhas[0]
corpo.name = "cavaleiro"
corpo.data.calc_loop_triangles()
print("TRIANGULOS", len(corpo.data.loop_triangles))

os.makedirs(destino, exist_ok=True)
arquivo = os.path.join(destino, "cavaleiro.glb")
bpy.ops.export_scene.gltf(
    filepath=arquivo,
    export_format="GLB",
    export_image_format="WEBP",
    export_image_quality=82,
    export_animations=False,
    export_skins=True,
    export_yup=True,
)
print("ARQUIVO", arquivo, os.path.getsize(arquivo))
