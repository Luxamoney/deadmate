"""Separa no cruzado o que é aço, latão, couro, pelo e pano, e reforça o relevo.

Uso, dentro da pasta do projeto, com a sombra feita por assar_sombras.py:
  python ferramentas/acabar_cruzado.py cruzado-base.glb sombra.npy public/modelos/cruzado/cruzado.glb
"""
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

from glb import Glb

base, sombra, destino = sys.argv[1:4]
g = Glb(base)
T = 2048
cor = np.asarray(g.imagem(1).convert("RGB"), np.float32) / 255
rel = np.asarray(g.imagem(0).convert("RGB").resize((T, T), Image.BICUBIC), np.float32) / 127.5 - 1
ao = np.asarray(Image.fromarray(np.load(sombra).clip(0, 1)).resize((T, T), Image.BICUBIC))


def degrau(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# Pinta na textura de quem é cada triângulo: do cavalo ou de quem monta.
p = g.json["meshes"][0]["primitives"][0]
at = p["attributes"]
pos, uv = g.acessor(at["POSITION"]), g.acessor(at["TEXCOORD_0"])
osso, peso = g.acessor(at["JOINTS_0"]), g.acessor(at["WEIGHTS_0"])
tri = g.acessor(p["indices"]).reshape(-1, 3)
nomes = [g.json["nodes"][i]["name"] for i in g.json["skins"][0]["joints"]]
principal = osso[np.arange(len(osso)), peso.argmax(1)]
do_cavaleiro = np.isin(principal, [nomes.index(n) for n in ("tronco", "braco", "antebraco", "machado", "elmo")])
da_pata = np.isin(principal, [i for i, n in enumerate(nomes) if n.startswith(("frente", "tras"))])
# As pernas de quem monta seguem o corpo do cavalo, mas ficam bem abertas dos lados.
da_perna = ~do_cavaleiro & ~da_pata & (np.abs(pos[:, 0]) > 0.36) & (pos[:, 1] < 1.75)
do_aco = np.zeros((T, T), np.uint8)
da_pele = np.zeros((T, T), np.uint8)
pontos = np.round(uv[tri] * T * 16).astype(np.int32)
for onde, vertices in ((do_aco, do_cavaleiro | da_perna), (da_pele, ~(do_cavaleiro | da_perna))):
    quais = vertices[tri].sum(1) >= 2
    for t in pontos[quais]:
        cv2.fillConvexPoly(onde, t, 1, shift=4)
do_aco = nd.gaussian_filter(do_aco.astype(np.float32), 1)
total = do_aco + nd.gaussian_filter(da_pele.astype(np.float32), 1)
do_aco = do_aco / np.maximum(total, 1e-3)

claro, escuro = cor.max(2), cor.min(2)
sat = (claro - escuro) / np.maximum(claro, 0.01)
quente = (cor[..., 0] - cor[..., 2]) / np.maximum(claro, 0.01)
pano = degrau(0.42, 0.6, claro) * (1 - degrau(0.28, 0.5, sat))
latao = degrau(0.22, 0.42, quente) * degrau(0.24, 0.4, claro) * (1 - pano)
couro = degrau(0.2, 0.4, quente) * (1 - degrau(0.24, 0.4, claro)) * (1 - pano)
aco = do_aco * (1 - pano) * (1 - latao) * (1 - couro) * degrau(0.06, 0.16, claro)

luz = cor @ np.float32([0.3, 0.6, 0.1])
# O claro e o escuro pintados na textura viram relevo fino.
alto = luz - nd.gaussian_filter(luz, 7)
alto = np.clip(alto, -0.16, 0.16)
dy, dx = np.gradient(nd.gaussian_filter(alto, 0.8))
forca = 7.0 + aco * 4.0
nx, ny = rel[..., 0] * 1.5 - dx * forca, rel[..., 1] * 1.5 + dy * forca
tam = np.sqrt(nx ** 2 + ny ** 2 + 1)
normal = np.dstack([nx / tam, ny / tam, 1 / tam])

nova = cor.copy()
# Aço: tira a cor pintada e deixa o reflexo trabalhar.
prata = np.clip(0.3 + luz * 1.35, 0, 0.92)[..., None] * np.float32([0.96, 0.98, 1.0])
nova = nova * (1 - aco[..., None]) + prata * aco[..., None]
ouro = np.clip(0.35 + luz * 1.1, 0, 1)[..., None] * np.float32([0.98, 0.72, 0.36])
nova = nova * (1 - latao[..., None]) + ouro * latao[..., None]
frestas = (1 - degrau(0.0, 0.5, ao))[..., None]
nova *= 1 - 0.45 * frestas

pelo = (1 - aco) * (1 - latao) * (1 - pano) * (1 - couro)
aspero = pelo * 0.5 + aco * (0.36 - alto * 1.2) + latao * 0.3 + pano * 0.85 + couro * 0.6 + frestas[..., 0] * 0.2
metal = np.clip(aco + latao, 0, 1)
oclusao = np.clip(0.15 + ao * 1.05, 0, 1)


def imagem(v, tam=None):
    im = Image.fromarray((np.clip(v, 0, 1) * 255 + 0.5).astype(np.uint8))
    return im.resize((tam, tam), Image.LANCZOS) if tam else im


n = [i["name"] for i in g.json["images"]]
g.guardar(imagem(nova), n[1], 78)
g.guardar(imagem(normal * 0.5 + 0.5, 1536), n[0], 78)
orm = g.guardar(imagem(np.dstack([oclusao, aspero, metal]), 1024), n[2], 78)
mat = g.material("cruzado")
mat["occlusionTexture"] = {"index": orm}
g.salvar(destino)
