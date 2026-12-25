"""Gera a versão leve e articulada do cruzado a cavalo usada nos duelos.

O original é uma estátua: uma malha única, sem ossos. Aqui ela é reduzida, o
machado é solto do resto e tudo ganha um esqueleto simples.

Uso, dentro da pasta do projeto:
  blender -b --factory-startup -P ferramentas/preparar_cruzado.py -- modelos-originais/cruzado-montado.glb public/modelos/cruzado
"""
import os
import sys

import bmesh
import bpy
import numpy as np

origem, destino = [os.path.abspath(p) for p in sys.argv[sys.argv.index("--") + 1:][:2]]
TRIANGULOS = 26000
# O original mede 2 de altura, centrado em zero; no jogo, 2,7 m com os cascos no chão.
ESCALA = 1.35

# Medidas no original: frente em +x, esquerda em +y, alto em +z.
# Osso: (pai, início, fim, raio de influência)
OSSOS = {
    "corpo": (None, (-0.5, 0.03, 0.05), (0.3, 0.03, 0.05), 0.3),
    "pescoco": ("corpo", (0.34, 0.03, 0.06), (0.7, 0.03, 0.45), 0.2),
    "cabeca": ("pescoco", (0.7, 0.03, 0.45), (0.86, 0.03, 0.08), 0.14),
    "rabo_1": ("corpo", (-0.64, 0.03, 0.16), (-0.8, 0.03, -0.1), 0.09),
    "rabo_2": ("rabo_1", (-0.8, 0.03, -0.1), (-0.88, 0.03, -0.5), 0.09),
    "frente_e_1": ("corpo", (0.34, 0.2, -0.15), (0.26, 0.24, -0.6), 0.1),
    "frente_e_2": ("frente_e_1", (0.26, 0.24, -0.6), (0.23, 0.24, -0.87), 0.08),
    "frente_e_3": ("frente_e_2", (0.23, 0.24, -0.87), (0.3, 0.24, -1.0), 0.08),
    "frente_d_1": ("corpo", (0.43, -0.1, -0.15), (0.37, -0.08, -0.6), 0.1),
    "frente_d_2": ("frente_d_1", (0.37, -0.08, -0.6), (0.35, -0.08, -0.87), 0.08),
    "frente_d_3": ("frente_d_2", (0.35, -0.08, -0.87), (0.42, -0.08, -1.0), 0.08),
    "tras_e_1": ("corpo", (-0.5, 0.18, 0.0), (-0.44, 0.2, -0.32), 0.13),
    "tras_e_2": ("tras_e_1", (-0.44, 0.2, -0.32), (-0.6, 0.15, -0.6), 0.09),
    "tras_e_3": ("tras_e_2", (-0.6, 0.15, -0.6), (-0.57, 0.15, -0.86), 0.08),
    "tras_e_4": ("tras_e_3", (-0.57, 0.15, -0.86), (-0.5, 0.16, -1.0), 0.08),
    "tras_d_1": ("corpo", (-0.5, -0.14, 0.0), (-0.4, -0.16, -0.32), 0.13),
    "tras_d_2": ("tras_d_1", (-0.4, -0.16, -0.32), (-0.54, -0.1, -0.6), 0.09),
    "tras_d_3": ("tras_d_2", (-0.54, -0.1, -0.6), (-0.51, -0.09, -0.86), 0.08),
    "tras_d_4": ("tras_d_3", (-0.51, -0.09, -0.86), (-0.44, -0.09, -1.0), 0.08),
    "tronco": ("corpo", (-0.16, 0.0, 0.2), (-0.13, 0.0, 0.76), 0.2),
    "elmo": ("tronco", (-0.11, 0.0, 0.76), (-0.05, 0.0, 1.0), 0.1),
    "braco": ("tronco", (-0.18, -0.24, 0.66), (-0.2, -0.33, 0.44), 0.12),
    "antebraco": ("braco", (-0.2, -0.33, 0.44), (-0.16, -0.4, 0.18), 0.09),
    "machado": ("antebraco", (-0.16, -0.4, 0.17), (0.345, -0.47, -0.345), 0.03),
}
PONTA_DO_CABO = np.array([-0.59, 0.65])
CABO_NA_LAMINA = np.array([0.345, -0.345])

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=origem)
malhas = [o for o in bpy.data.objects if o.type == "MESH"]
bpy.ops.object.select_all(action="DESELECT")
for o in malhas:
    o.select_set(True)
bpy.context.view_layer.objects.active = malhas[0]
bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
bpy.ops.object.join()
corpo = bpy.context.object
corpo.name = "cruzado"
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [o for o in bpy.data.objects if o != corpo]:
    bpy.data.objects.remove(o)
while len(corpo.data.uv_layers) > 1:
    corpo.data.uv_layers.remove(corpo.data.uv_layers[-1])

bm = bmesh.new()
bm.from_mesh(corpo.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.00005)
total = len(bm.faces)
bm.to_mesh(corpo.data)
bm.free()
m = corpo.modifiers.new("leve", "DECIMATE")
m.ratio = TRIANGULOS / total
bpy.ops.object.modifier_apply(modifier="leve")


def pontos():
    c = np.empty(len(corpo.data.vertices) * 3, dtype=np.float64)
    corpo.data.vertices.foreach_get("co", c)
    return c.reshape(-1, 3)


def ate_segmento(p, a, b):
    a, b = np.array(a), np.array(b)
    t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
    return np.linalg.norm(p - (a + t[:, None] * (b - a)), axis=1)


def do_machado(p):
    """Cabo: perto da reta, vista de lado, e do lado de fora do corpo. Lâmina: a placa à direita das patas."""
    d = CABO_NA_LAMINA - PONTA_DO_CABO
    t = ((p[:, [0, 2]] - PONTA_DO_CABO) @ d) / (d @ d)
    longe = np.abs((p[:, 0] - PONTA_DO_CABO[0]) * d[1] - (p[:, 2] - PONTA_DO_CABO[1]) * d[0]) / np.hypot(*d)
    na_reta = (longe < 0.034) & (t > -0.05) & (t < 1.02)
    # A profundidade do cabo muda ao longo dele: ajusta uma reta aos pontos soltos do corpo.
    soltos = na_reta & ((t < 0.22) | ((t > 0.6) & (p[:, 1] < -0.36)))
    y = np.polyfit(t[soltos], p[soltos, 1], 1)
    for _ in range(6):
        erro = np.abs(p[:, 1] - np.polyval(y, t))
        y = np.polyfit(t[soltos & (erro < 0.05)], p[soltos & (erro < 0.05), 1], 1)
    print("CABO y =", y.round(3))
    cabo = na_reta & (np.abs(p[:, 1] - np.polyval(y, t)) < 0.034)
    lamina = (p[:, 0] > 0.1) & (p[:, 1] < -0.36) & (p[:, 2] < -0.2) & (t > 0.72)
    return cabo | lamina


def classificar(p):
    nomes = list(OSSOS)
    d = np.stack([ate_segmento(p, OSSOS[n][1], OSSOS[n][2]) / OSSOS[n][3] for n in nomes], axis=1)
    x, y, z = p.T
    cavaleiro = ((z > 0.3) & (x < 0.13)) | ((z > 0.17) & (x > -0.32) & (x < 0.0))
    braco = cavaleiro & (y < -0.2) & (z > 0.1)
    for i, n in enumerate(nomes):
        if n in ("tronco", "elmo"):
            d[~cavaleiro | braco, i] = 99
        elif n in ("braco", "antebraco"):
            d[~(braco | ((y < -0.3) & (z > 0.08) & (z < 0.35) & (x > -0.3) & (x < 0.0))), i] = 99
        elif n == "machado":
            d[:, i] = 99
        else:
            d[cavaleiro, i] = 99
        if n.startswith(("frente", "tras")):
            # As pernas e o manto de quem monta ficam presos ao corpo do cavalo.
            d[(x > -0.33) & (x < 0.14), i] = 99
            d[(y > 0.09) if "_d_" in n else (y < 0.03), i] = 99
    return d.argmin(axis=1)


p = pontos()
machado = do_machado(p)
print("MACHADO", int(machado.sum()), "de", len(p))
rotulo = classificar(p)
nomes = list(OSSOS)
mao = nomes.index("antebraco")

# Solta o machado de tudo que não é a mão.
bm = bmesh.new()
bm.from_mesh(corpo.data)
bm.verts.ensure_lookup_table()
ruins = []
for f in bm.faces:
    dentro = [machado[v.index] for v in f.verts]
    if any(dentro) and not all(dentro):
        ruins.append(f)
print("FACES CORTADAS", len(ruins))
bmesh.ops.delete(bm, geom=ruins, context="FACES_ONLY")
arestas = np.array([[e.verts[0].index, e.verts[1].index] for e in bm.edges if e.link_faces])
bm.to_mesh(corpo.data)
bm.free()

# Cada ponto começa preso a um osso; espalhar pela malha suaviza as juntas.
pesos = np.zeros((len(p), len(nomes)))
pesos[np.arange(len(p)), rotulo] = 1
grau = np.bincount(arestas.ravel(), minlength=len(p)).astype(float)
for _ in range(9):
    soma = np.zeros_like(pesos)
    np.add.at(soma, arestas[:, 0], pesos[arestas[:, 1]])
    np.add.at(soma, arestas[:, 1], pesos[arestas[:, 0]])
    pesos = 0.5 * pesos + 0.5 * np.where(grau[:, None] > 0, soma / np.maximum(grau, 1)[:, None], pesos)
pesos[machado] = 0
pesos[machado, nomes.index("machado")] = 1

# Vira para a frente do jogo e põe os cascos no chão.
def virar(q):
    q = np.asarray(q, dtype=float)
    return np.stack([q[..., 1], -q[..., 0], q[..., 2] + 1], axis=-1) * ESCALA


corpo.data.vertices.foreach_set("co", virar(p).ravel())
corpo.data.update()

arm = bpy.data.objects.new("esqueleto", bpy.data.armatures.new("esqueleto"))
bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm
bpy.ops.object.mode_set(mode="EDIT")
for n, (pai, a, b, _) in OSSOS.items():
    osso = arm.data.edit_bones.new(n)
    osso.head, osso.tail = virar(a), virar(b)
    if pai:
        osso.parent = arm.data.edit_bones[pai]
bpy.ops.object.mode_set(mode="OBJECT")
corpo.vertex_groups.clear()
for i, n in enumerate(nomes):
    g = corpo.vertex_groups.new(name=n)
    for v in np.nonzero(pesos[:, i] > 0.02)[0]:
        g.add([int(v)], float(pesos[v, i]), "REPLACE")
corpo.parent = arm
corpo.modifiers.new("esqueleto", "ARMATURE").object = arm
bpy.context.view_layer.objects.active = corpo
bpy.ops.object.select_all(action="DESELECT")
corpo.select_set(True)
bpy.ops.object.vertex_group_limit_total(limit=4)
bpy.ops.object.vertex_group_normalize_all(lock_active=False)
bpy.ops.object.shade_smooth()

velho = corpo.data.materials[0].node_tree
imagens = {n.name: n.image for n in velho.nodes if n.type == "TEX_IMAGE"}
cor, mr, normal = imagens["Image Texture.001"], imagens["Image Texture.002"], imagens["Image Texture.003"]
cor.scale(2048, 2048)
normal.scale(1024, 1024)
mr.scale(512, 512)
mat = bpy.data.materials.new("cruzado")
mat.use_nodes = True
nos, elos = mat.node_tree.nodes, mat.node_tree.links
bsdf = next(n for n in nos if n.type == "BSDF_PRINCIPLED")


def textura(img):
    n = nos.new("ShaderNodeTexImage")
    n.image = img
    return n.outputs["Color"]


elos.new(textura(cor), bsdf.inputs["Base Color"])
canais = nos.new("ShaderNodeSeparateColor")
elos.new(textura(mr), canais.inputs["Color"])
elos.new(canais.outputs["Green"], bsdf.inputs["Roughness"])
elos.new(canais.outputs["Blue"], bsdf.inputs["Metallic"])
mapa = nos.new("ShaderNodeNormalMap")
elos.new(textura(normal), mapa.inputs["Color"])
elos.new(mapa.outputs["Normal"], bsdf.inputs["Normal"])
corpo.data.materials.clear()
corpo.data.materials.append(mat)

os.makedirs(destino, exist_ok=True)
arquivo = os.path.join(destino, "cruzado.glb")
bpy.ops.export_scene.gltf(
    filepath=arquivo,
    export_format="GLB",
    export_image_format="WEBP",
    export_image_quality=82,
    export_animations=False,
    export_skins=True,
    export_yup=True,
)
corpo.data.calc_loop_triangles()
print("TRIANGULOS", len(corpo.data.loop_triangles))
print("ARQUIVO", arquivo, os.path.getsize(arquivo))
