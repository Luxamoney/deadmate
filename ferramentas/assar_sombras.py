"""Assa a sombra de contato (oclusão) de um modelo pronto, para a textura de materiais.

Uso, dentro da pasta do projeto:
  python ferramentas/assar_sombras.py public/modelos/cavaleiro/cavaleiro.glb saida.npy largura altura alcance [material]

Precisa do pacote `bpy` (o Blender como biblioteca do Python).
"""
import sys

import bpy
import numpy as np

entrada, saida, largura, altura, alcance = sys.argv[1:6]
so = sys.argv[6] if len(sys.argv) > 6 else None
largura, altura = int(largura), int(altura)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=entrada)
cena = bpy.context.scene
cena.render.engine = "CYCLES"
cena.cycles.device = "CPU"
cena.cycles.samples = 48
cena.render.bake.margin = 6

imagem = bpy.data.images.new("sombra", largura, altura, float_buffer=True)
imagem.colorspace_settings.name = "Non-Color"
mudo = bpy.data.images.new("mudo", 8, 8)

malhas = [o for o in bpy.data.objects if o.type == "MESH" and o.visible_get() and len(o.data.uv_layers)]
alvos = []
for o in malhas:
    for vaga in o.material_slots:
        origem = vaga.material
        m = bpy.data.materials.new("assar")
        m.use_nodes = True
        nos, elos = m.node_tree.nodes, m.node_tree.links
        nos.clear()
        ao = nos.new("ShaderNodeAmbientOcclusion")
        ao.inputs["Distance"].default_value = float(alcance)
        ao.samples = 16
        luz = nos.new("ShaderNodeEmission")
        elos.new(ao.outputs["AO"], luz.inputs["Color"])
        fim = nos.new("ShaderNodeOutputMaterial")
        elos.new(luz.outputs["Emission"], fim.inputs["Surface"])
        t = nos.new("ShaderNodeTexImage")
        serve = so is None or (origem and origem.name == so)
        t.image = imagem if serve else mudo
        nos.active = t
        vaga.material = m
        if serve:
            alvos.append(o)

bpy.ops.object.select_all(action="DESELECT")
for o in set(alvos):
    o.select_set(True)
bpy.context.view_layer.objects.active = alvos[0]
bpy.ops.object.bake(type="EMIT", use_clear=False)
px = np.empty(largura * altura * 4, dtype=np.float32)
imagem.pixels.foreach_get(px)
# O Blender guarda de baixo para cima; as texturas do glTF começam no alto.
np.save(saida, px.reshape(altura, largura, 4)[::-1, :, 0])
