"""Dá material a cada parte do cavaleiro: aço, latão, malha de ferro, madeira e o esmalte do exército.

Uso, dentro da pasta do projeto, com a sombra feita por assar_sombras.py:
  python ferramentas/acabar_cavaleiro.py cavaleiro-base.glb sombra.npy public/modelos/cavaleiro/cavaleiro.glb

O rei veste a mesma armadura, em ouro:
  python ferramentas/acabar_cavaleiro.py cavaleiro-base.glb sombra.npy public/modelos/rei/rei.glb rei-base.glb sombra-do-rei.npy

O esmalte sai em verde na textura de cor: o jogo o troca pela cor do exército.
"""
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

from glb import Glb

base, sombra, destino = sys.argv[1:4]
rei = sys.argv[4:6] if len(sys.argv) > 5 else None
g = Glb(base)
cor = np.asarray(g.imagem(1).convert("RGB"), np.float32) / 255
rel = np.asarray(g.imagem(0).convert("RGB"), np.float32) / 127.5 - 1
A, L = cor.shape[:2]
sorte = np.random.default_rng(7)
ao = np.asarray(Image.fromarray(np.load(sombra).clip(0, 1)).resize((L, A), Image.BICUBIC))


def degrau(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ruido(tamanho, oitavas=1):
    soma = np.zeros((A, L), np.float32)
    for o in range(oitavas):
        t = max(2, tamanho / 2 ** o)
        m = sorte.random((int(A / t) + 3, int(L / t) + 3)).astype(np.float32)
        soma += np.asarray(Image.fromarray(m).resize((L, A), Image.BICUBIC)) / 2 ** o
    return (soma - soma.mean()) / soma.std()


claro, escuro = cor.max(2), cor.min(2)
saturado = (claro - escuro) / np.maximum(claro, 0.01)
cinza = cor.mean(2)
cheio = claro > 0.06
quente = cor[..., 0] - cor[..., 2]
dourado = cheio & (saturado > 0.72) & (quente > 0.35)
pele = cheio & (saturado > 0.35) & (cor[..., 1] < cor[..., 0] * 0.68) & (claro > 0.35) & ~dourado
madeira = np.zeros_like(cheio)
# O verso do escudo fica na segunda coluna, na metade de cima.
madeira[: A // 2, L // 3: int(L * 0.46)] = True
madeira &= cheio & (saturado > 0.2)
variacao = np.sqrt(np.maximum(0, nd.uniform_filter(cinza ** 2, 25) - nd.uniform_filter(cinza, 25) ** 2))
malha = nd.gaussian_filter((variacao > 0.17).astype(np.float32), 5) > 0.5
malha[: A // 2] = False
malha[:, L // 3:] = False
malha &= cheio & ~dourado
# A frente do escudo: campo pintado na cor do exército, com as barras e a cruz em marfim.
escudo = np.zeros_like(cheio)
escudo[int(A * 0.19): A // 2, int(L * 0.457): int(L * 0.571)] = True
escudo &= cheio
brasao = np.zeros_like(cheio)
brasao[int(A * 0.329): int(A * 0.45), int(L * 0.48): int(L * 0.549)] = True
branco = brasao & escudo & ~dourado & nd.binary_fill_holes(dourado)
barras = np.zeros_like(cheio)
barras[int(A * 0.19): A // 2, int(L * 0.505): int(L * 0.5235)] = True
barras[int(A * 0.404): int(A * 0.432), int(L * 0.457): int(L * 0.571)] = True
branco |= barras & escudo & ~nd.binary_fill_holes(dourado) & ~brasao
branco = nd.binary_opening(branco, iterations=2)
campo_do_escudo = escudo & ~branco & ~dourado
aco = cheio & ~(dourado | pele | madeira | malha | escudo)

# Emendas miúdas do dourado somem; o que sobra são frisos, cruzes e rebites.
dourado = nd.binary_closing(dourado, iterations=2)
rotulos, n = nd.label(dourado)
areas = nd.sum(dourado, rotulos, range(1, n + 1))
caixas = nd.find_objects(rotulos)
rebite = np.zeros_like(dourado)
for i, (a, c) in enumerate(zip(areas, caixas)):
    alto, largo = c[0].stop - c[0].start, c[1].stop - c[1].start
    if a < 420 and max(alto, largo) < 1.9 * min(alto, largo):
        rebite[c] |= rotulos[c] == i + 1
friso = dourado & ~rebite

dentro = nd.distance_transform_edt(cheio)
no_friso = nd.distance_transform_edt(friso)
ate_dourado = nd.distance_transform_edt(~dourado)
no_rebite = nd.distance_transform_edt(rebite)

# Relevo que se soma ao original, em pixels de altura.
alto = np.zeros((A, L), np.float32)
alto += np.sqrt(np.clip(no_friso / 9, 0, 1)) * 3.4
filete = degrau(0.4, 1.8, no_friso) * (1 - degrau(3.2, 4.8, no_friso))
alto += filete * 1.5
alto += np.sqrt(np.clip(no_rebite / 6, 0, 1)) * 5

# Placas grandes: em volta delas corre um ramo gravado a ácido, entre dois sulcos.
def beira(mascara):
    """Distância até o contorno de cada ilha e quanto já se andou ao longo dele."""
    andado = np.zeros((A, L), np.float32)
    volta = np.ones((A, L), np.float32)
    na_borda = np.zeros((A, L), bool)
    contornos, _ = cv2.findContours(mascara.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    for c in contornos:
        p = c[:, 0, :]
        passo = np.hypot(*(np.roll(p, -1, 0) - p).T)
        soma = np.concatenate([[0], np.cumsum(passo)[:-1]])
        andado[p[:, 1], p[:, 0]] = soma
        volta[p[:, 1], p[:, 0]] = passo.sum()
        na_borda[p[:, 1], p[:, 0]] = True
    longe, (iy, ix) = nd.distance_transform_edt(~na_borda, return_indices=True)
    return longe.astype(np.float32), andado[iy, ix], volta[iy, ix]


v, u, volta = beira(cheio)
ilhas, m = nd.label(cheio)
tamanho = np.concatenate([[0], nd.maximum(dentro, ilhas, range(1, m + 1))])[ilhas]
espada = np.zeros_like(cheio)
espada[: A // 2, L * 2 // 3:] = True
mao = np.zeros_like(cheio)
mao[int(A * 0.84):, L * 2 // 3: int(L * 0.845)] = True
placa = aco & (tamanho > 24) & ~espada & ~mao & ~escudo & (ate_dourado > 2.5)
largura = 17
de = 11.0
meio = (v - de) / largura * 2 - 1
sulco = np.exp(-((v - de) / 1.1) ** 2) + np.exp(-((v - de - largura) / 1.1) ** 2)
campo = degrau(de + 0.8, de + 2, v) * (1 - degrau(de + largura - 2, de + largura - 0.8, v)) * placa
# Um número inteiro de voltas do ramo em cada placa, para o desenho fechar.
fase = u / np.maximum(volta, 1) * np.maximum(1, np.round(volta / 46)) * 2 * np.pi
caule = np.exp(-((meio - 0.42 * np.sin(fase)) * 5.2) ** 2)
onde = np.mod(fase, np.pi) / np.pi - 0.5
lado = np.where(np.mod(fase, 2 * np.pi) < np.pi, -1.0, 1.0)
cacho = np.hypot(onde * 1.55, (meio - lado * 0.34) * 0.62)
folhas = np.exp(-((cacho - 0.24) * 15) ** 2) + np.exp(-(cacho * 11) ** 2)
folha = np.clip(caule + folhas, 0, 1)
alto -= sulco * placa * 1.7
alto += campo * (folha * 1.6 - 1.2)
alto += np.where(aco & ~espada, -1.6 * np.exp(-v / 2.2), 0)

# Amassados de martelo e de batalha, e riscos.
alto += np.where(aco, ruido(44, 2) * np.where(espada, 0.2, 0.55), 0)
riscos = Image.new("L", (L, A))
d = ImageDraw.Draw(riscos)
for _ in range(1500):
    px, py = sorte.random(2) * (L, A)
    r, a = sorte.gamma(2.0, 14), sorte.normal(0.7, 0.6) + (sorte.random() > 0.5) * 1.6
    d.line((px, py, px + np.cos(a) * r, py + np.sin(a) * r), fill=int(sorte.integers(60, 255)), width=1 + (sorte.random() > 0.93))
riscos = nd.gaussian_filter(np.asarray(riscos, np.float32) / 255, 0.6) * (aco | friso | escudo)
alto -= riscos * 1.3
# Os braços da cruz do escudo são tiras presas por cima.
alto += np.sqrt(np.clip(nd.distance_transform_edt(branco) / 4, 0, 1)) * 2.4
alto = nd.gaussian_filter(alto, 0.7)

dy, dx = np.gradient(alto)
nx, ny = rel[..., 0] * 1.35 - dx * 0.62, rel[..., 1] * 1.35 + dy * 0.62
fora = ~nd.binary_dilation(cheio, iterations=4)
nx[fora], ny[fora] = 0, 0
nz = np.ones_like(nx)
tam = np.sqrt(nx ** 2 + ny ** 2 + 1)
normal = np.stack([nx / tam, ny / tam, nz / tam], 2)

# Onde o relevo afunda junta fuligem; onde salta, o uso deixa o metal claro.
saliente = alto - nd.gaussian_filter(alto, 6)
fresta = degrau(0.25, 2.2, -saliente)
gasto = degrau(0.5, 2.0, saliente) * degrau(-0.9, 0.7, ruido(30, 3))
quina = np.exp(-dentro / 2.5) * aco * degrau(-0.7, 0.8, ruido(24, 2))
gasto = np.clip(gasto + quina, 0, 1)
sujo = np.clip(fresta * 0.75 + (1 - degrau(0.1, 0.62, ao)) * 0.7 + degrau(0.7, 2.4, ruido(90, 4)) * 0.3, 0, 1)

nova = np.zeros((A, L, 3), np.float32)
nova[:] = 0.42
tom = 1 + ruido(120, 3) * 0.045 + ruido(5) * 0.012
antigo = np.clip(cinza / 0.78, 0.45, 1.08)


def pintar(onde, rgb, vezes=1.0):
    m = nd.gaussian_filter(nd.binary_dilation(onde, iterations=1).astype(np.float32), 0.6)[..., None]
    v = np.asarray(rgb, np.float32) * np.broadcast_to(np.asarray(vezes, np.float32), (A, L))[..., None]
    nova[:] = nova * (1 - m) + v * m


ACO = (0.95, 0.73, 0.38) if rei else (0.80, 0.80, 0.80)
FUNDO = (0.34, 0.17, 0.06) if rei else (0.42, 0.41, 0.40)
LATAO = (0.98, 0.93, 0.82) if rei else (0.80, 0.60, 0.30)
pintar(nd.binary_dilation(aco, iterations=4), ACO, tom * (0.55 + 0.45 * antigo))
pintar(campo > 0.4, FUNDO, 0.85 + folha * (2.4 if rei else 1.0))
pintar(malha, (0.8, 0.6, 0.3) if rei else (0.62, 0.62, 0.63), 0.28 + cinza * 0.95)
pintar(madeira, cor.reshape(-1, 3)[madeira.ravel()].mean(0) * 1.15, 0.45 + cinza / cinza[madeira].mean() * 0.6)
pintar(pele, (0.05, 0.04, 0.04))
pintar(branco, (0.93, 0.91, 0.86), tom)
esmalte = friso & (no_friso > 4) & ~escudo
latao = (friso & ~esmalte) | rebite
pintar(campo_do_escudo, (0.02, 0.5, 0.02), 0.9 + ruido(60, 3) * 0.1)
pintar(esmalte, (0.02, 0.62, 0.02), 0.9 + ruido(40, 2) * 0.07)
pintar(latao, LATAO, tom)
nova *= (1 - 0.62 * sujo * ~pele)[..., None]
marrom = np.array([0.23, 0.17, 0.12], np.float32)
k = (sujo * 0.3 * (aco | malha | latao))[..., None]
nova = nova * (1 - k) + marrom * k
# O esmalte lasca nas quinas e mostra o aço.
lasca = degrau(0.75, 0.95, gasto) * esmalte + campo_do_escudo * np.clip(degrau(2.15, 2.3, ruido(22, 4)) + riscos * 1.1, 0, 1)
lasca = np.clip(lasca, 0, 1)
nova = nova * (1 - lasca[..., None]) + np.array([0.72, 0.7, 0.67], np.float32) * lasca[..., None]
nova += (gasto * 0.16 * (aco | latao))[..., None]

aspero = np.full((A, L), 0.5, np.float32)
aspero[aco] = 0.25
aspero += np.where(aco, ruido(70, 4) * 0.055, 0)
aspero = np.where(campo > 0.4, 0.55 - folha * 0.2, aspero)
aspero[malha] = 0.42
aspero[mao] = 0.4
aspero[madeira] = 0.72
aspero[pele] = 0.9
aspero[branco] = 0.36
aspero[latao] = 0.27
aspero[esmalte] = 0.24
aspero += sujo * 0.28 - gasto * 0.12 + riscos * 0.1
metal = np.ones((A, L), np.float32)
metal[madeira | pele | esmalte | campo_do_escudo] = 0
aspero[campo_do_escudo] = 0.46
metal[branco] = 0
metal = np.maximum(metal, lasca) * (1 - 0.35 * sujo)
oclusao = np.clip(0.2 + ao * 1.0, 0, 1) * (1 - 0.45 * fresta)


def imagem(v, tam=None):
    im = Image.fromarray((np.clip(v, 0, 1) * 255 + 0.5).astype(np.uint8))
    return im.resize(tam, Image.LANCZOS) if tam else im


if rei:
    # O rei usa as mesmas quatro partes do corpo, em uma grade de duas colunas.
    C = L // 3
    corpo, cabeca, bracos, pernas = [(A - C, 0), (A - C, C), (A - C, 2 * C), (0, 0)]

    def grade(v):
        parte = lambda p: v[p[0]:p[0] + C, p[1]:p[1] + C]
        return np.vstack([np.hstack([parte(corpo), parte(cabeca)]), np.hstack([parte(bracos), parte(pernas)])])

    r = Glb(rei[0])
    mat = r.material("rei_corpo")
    nomes = [r.json["images"][r.fonte(r.json["textures"][t["index"]])]["name"] for t in (
        mat["pbrMetallicRoughness"]["baseColorTexture"], mat["normalTexture"], mat["pbrMetallicRoughness"]["metallicRoughnessTexture"])]
    ao_rei = np.asarray(Image.fromarray(np.load(rei[1]).clip(0, 1)).resize((C * 2, C * 2), Image.BICUBIC))
    ocl = np.clip(0.2 + ao_rei, 0, 1) * (1 - 0.45 * grade(fresta))
    r.guardar(imagem(grade(nova) * (1 - 0.4 * (1 - degrau(0.05, 0.5, ao_rei)))[..., None], (2048, 2048)), nomes[0], 80)
    r.guardar(imagem(grade(normal) * 0.5 + 0.5, (1536, 1536)), nomes[1], 84)
    orm = r.guardar(imagem(np.dstack([ocl, grade(aspero), grade(metal)]), (1024, 1024)), nomes[2], 78)
    mat["occlusionTexture"] = {"index": orm}
    r.salvar(destino)
    sys.exit()

g.guardar(imagem(nova), g.json["images"][1]["name"], 80)
g.guardar(imagem(normal * 0.5 + 0.5), g.json["images"][0]["name"], 84)
orm = g.guardar(imagem(np.stack([oclusao, aspero, metal], 2), (L * 3 // 4, A * 3 // 4)), "cavaleiro_orm", 78)
mat = g.material("cavaleiro")
mat["occlusionTexture"] = {"index": orm}
mat["pbrMetallicRoughness"].update(metallicRoughnessTexture={"index": orm}, metallicFactor=1, roughnessFactor=1)
g.salvar(destino)
