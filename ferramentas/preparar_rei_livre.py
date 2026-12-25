"""Rei da versão pública: a armadura do Medieval Knight (CC BY 4.0) banhada em ouro, com manto, arminho, tabardo e coroa próprios.

Uso, dentro da pasta do projeto:
  blender -b --factory-startup -P ferramentas/preparar_rei_livre.py -- modelos-originais/cavaleiro destino/rei.glb
Tem os mesmos ossos, peças e materiais que `src/duelo/soberano.ts` espera.
"""
import math, os, sys, bpy, bmesh, numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ORIGEM, SAIDA = [os.path.abspath(p) for p in sys.argv[sys.argv.index("--") + 1:][:2]]
bpy.ops.wm.read_factory_settings(use_empty=True)
from forja import OURO, JOIA, VELHO, forja, volta
from coroa_do_rei import cruz, fazer_coroa
from espadas_recebidas import borrar, fazer_montante, gravar, ler, relevo, sm, unir
from manoplas_do_rei import fazer_manoplas
un = lambda v: np.array(v, float) / np.linalg.norm(v)

# ---------------------------------------------------------------- armadura
bpy.ops.import_scene.fbx(filepath=os.path.join(ORIGEM, "fonte", "Knight 07 for UE.fbx"))
fbx = bpy.data.objects["root"]
# Parte: (coluna e linha no atlas, fração de triângulos)
PARTES = {"Body": (0, 1, .9), "Head": (1, 1, .9), "Arms": (0, 0, .62), "Legs": (1, 0, .75)}
E = .86; chao = .094
jogo = lambda q: (np.asarray(q, float) - (0, .035, chao)) * E
pos = {b.name: jogo(fbx.matrix_world @ b.head_local) for b in fbx.data.bones}
JUNTAR = {"clavicle": "spine_03", "upperarm_twist": "upperarm", "lowerarm_twist": "lowerarm", "thigh_twist": "thigh", "calf_twist": "calf", "ball": "foot"}
DEDOS = ("hand", "thumb", "index", "middle", "ring", "pinky")
def osso(nome):
    base, lado = nome, ""
    if nome[-2:] in ("_l", "_r"): base, lado = nome[:-2], nome[-2:]
    for a, b in JUNTAR.items():
        if base.startswith(a): return b if b == "spine_03" else b + lado
    if base.split("_")[0] in DEDOS: return "hand" + lado
    return nome
V, F, UV, PESO = [], [], [], []
for parte, (col, lin, fracao) in PARTES.items():
    o = bpy.data.objects[parte]; bpy.context.view_layer.objects.active = o
    m = o.modifiers.new("leve", "DECIMATE"); m.ratio = fracao
    while o.modifiers[0].name != "leve": bpy.ops.object.modifier_move_up(modifier="leve")
    bpy.ops.object.modifier_apply(modifier="leve")
    me = o.data; uv = me.uv_layers[0].data; nomes = [osso(g.name) for g in o.vertex_groups]
    ini = len(V); pesos = []
    for v in me.vertices:
        w = {}
        for g in v.groups: w[nomes[g.group]] = w.get(nomes[g.group], 0) + g.weight
        pesos.append(w)
    # A mão aberta sai; entra a manopla fechada.
    mao = [sum(p for k, p in w.items() if k.startswith("hand")) > .55 for w in pesos]
    V += jogo([o.matrix_world @ v.co for v in me.vertices]).tolist(); PESO += pesos
    for p in me.polygons:
        if any(mao[i] for i in p.vertices): continue
        F.append([ini + i for i in p.vertices]); UV.append([((np.clip(uv[i].uv[0], .001, .999) + col) / 2, (np.clip(uv[i].uv[1], .001, .999) + lin) / 2) for i in p.loop_indices])
V = np.array(V)
for o in [o for o in bpy.data.objects]: bpy.data.objects.remove(o)
print("ALTURA", V.min(0).round(3), V.max(0).round(3))

# ---------------------------------------------------------------- esqueleto
MAOS, OSSOS = {}, {}
for n, pai, fim in (("pelvis", None, "spine_01"), ("spine_01", "pelvis", "spine_02"), ("spine_02", "spine_01", "spine_03"), ("spine_03", "spine_02", "neck_01"), ("neck_01", "spine_03", "head")):
    OSSOS[n] = (pai, pos[n], pos[fim])
OSSOS["head"] = ("neck_01", pos["head"], pos["head"] + (0, 0, .2))
for l, s in (("l", 1), ("r", -1)):
    P = {k: pos[f"{k}_{l}"] for k in ("upperarm", "lowerarm", "hand", "thigh", "calf", "foot", "ball")}
    P["foot"][2] = .114  # altura do tornozelo que as poses do rei usam
    d = un(P["hand"] - P["lowerarm"]); palma = np.array((-s, 0, -.35)); palma = un(palma - d * (d @ palma)); L = np.cross(d, palma); L *= np.sign(-L[1])
    G = P["hand"] + d * .092 + palma * .012; MAOS[l] = (P["hand"], G, L, palma, d)
    OSSOS |= {f"upperarm_{l}": ("spine_03", P["upperarm"], P["lowerarm"]), f"lowerarm_{l}": (f"upperarm_{l}", P["lowerarm"], P["hand"]), f"hand_{l}": (f"lowerarm_{l}", P["hand"], P["hand"] + d * .1),
              f"arma_{l}": (f"hand_{l}", G, G + L * .1), f"thigh_{l}": ("pelvis", P["thigh"], P["calf"]), f"calf_{l}": (f"thigh_{l}", P["calf"], P["foot"]), f"foot_{l}": (f"calf_{l}", P["foot"], P["ball"])}
FITAS, NC = 5, (1.35, .91, .475, .05)
largura = lambda h: np.interp(h, [.03, .475, .91, 1.35, 1.46], [.60, .46, .37, .30, .20])
fundo = lambda h, u: np.interp(h, [.03, .475, .91, 1.35, 1.46], [.30, .235, .20, .185, .10]) - np.interp(h, [.03, .9, 1.35, 1.46], [.20, .15, .15, .10]) * np.abs(u) ** 2.2
for k in range(FITAS):
    u = -1 + 2 * k / (FITAS - 1); nos = [np.array((u * .94 * largura(h), fundo(h, u), h)) for h in NC]
    for i in range(3): OSSOS[f"capa_{k}_{i + 1}"] = ("spine_03" if i == 0 else f"capa_{k}_{i}", nos[i], nos[i + 1])
NA = (.93, .80, .67, .54); FRENTE, TRAS = -.168, .15
for k, fy in enumerate((FRENTE, TRAS)):
    for i in range(3): OSSOS[f"aba_{k}_{i + 1}"] = ("pelvis" if i == 0 else f"aba_{k}_{i}", np.array((0, fy, NA[i])), np.array((0, fy, NA[i + 1])))
arm = bpy.data.objects.new("esqueleto", bpy.data.armatures.new("esqueleto")); bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="EDIT")
for k, (pai, a, b) in OSSOS.items():
    b_ = arm.data.edit_bones.new(k); b_.head, b_.tail = a, b
    if pai: b_.parent = arm.data.edit_bones[pai]
    if k.startswith("arma"): b_.align_roll(Vector(np.cross(MAOS[k[-1]][3], MAOS[k[-1]][2])))
bpy.ops.object.mode_set(mode="OBJECT")

def malha(nome, vs, fs, uvs, mats, pesos, qual=None, solda=0.):
    """Cria a malha já presa aos ossos. `pesos` é uma lista de {osso: peso}, um por ponto."""
    me = bpy.data.meshes.new(nome); me.from_pydata([tuple(v) for v in vs], [], fs); lu = me.uv_layers.new(name="UVMap").data
    i = 0
    for u in uvs:
        for c in u: lu[i].uv = c; i += 1
    for m in mats: me.materials.append(m)
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    if qual is not None:
        for p, q in zip(me.polygons, qual): p.material_index = q
    grupos = {}
    for v, w in enumerate(pesos):
        t = sorted(((p, k) for k, p in w.items() if p > .004 and k in OSSOS), reverse=True)[:4]; soma = sum(p for p, _ in t) or 1
        for p, k in t: grupos.setdefault(k, []).append((v, p / soma))
    for k, lista in grupos.items():
        g = o.vertex_groups.new(name=k)
        for v, p in lista: g.add([v], p, "REPLACE")
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    if solda: bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=solda)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(50))
    o.parent = arm; o.modifiers.new("esqueleto", "ARMATURE").object = arm
    me.calc_loop_triangles(); print("MALHA", nome, len(me.loop_triangles)); return o

# ---------------------------------------------------------------- texturas
def material(nome, cor, orm, nor):
    """No jogo, o verde e o azul puros viram as cores do exército."""
    m = bpy.data.materials.new(nome); m.use_nodes = True; nos, elos = m.node_tree.nodes, m.node_tree.links; b = nos["Principled BSDF"]
    def tex(im): t = nos.new("ShaderNodeTexImage"); t.image = im; return t.outputs[0]
    elos.new(tex(cor), b.inputs["Base Color"]); s = nos.new("ShaderNodeSeparateColor"); elos.new(tex(orm), s.inputs[0])
    elos.new(s.outputs["Green"], b.inputs["Roughness"]); elos.new(s.outputs["Blue"], b.inputs["Metallic"])
    k = nos.new("ShaderNodeNormalMap"); elos.new(tex(nor), k.inputs["Color"]); elos.new(k.outputs[0], b.inputs["Normal"]); return m
suave = lambda d, l: np.clip(.5 - d / l, 0, 1)
def arabescos(X, Y, passo):
    """Volutas que se alternam de lado, com folhas: 1 no traço."""
    i, j = np.floor(X / passo), np.floor(Y / passo); lado = np.where((i + j) % 2 == 0, 1., -1.)
    x, y = (X / passo - i - .5) * 2, (Y / passo - j - .5) * 2
    r = np.hypot(x, y) + 1e-4; t = np.arctan2(y, x * lado) + np.where(lado > 0, 0, math.pi)
    fase = np.log(r) * 1.55 - t / (2 * math.pi); d = np.abs(fase - np.round(fase))
    traco = suave((d * r / 1.55 - .045 - .03 * r) * passo / 2, 2.2) * (r < 1.02) * (r > .08)
    # Folhas que nascem do lado de fora de cada voluta.
    a = (t * 5 / (2 * math.pi) + np.log(r) * 2.2); p = (a - np.round(a)); folha = suave((np.abs(p) * r - .10 * np.clip(1 - ((r - .78) / .2) ** 2, 0, 1)) * passo / 2, 2.2) * (np.abs(r - .78) < .2)
    canto = np.hypot(np.abs(x) - 1, np.abs(y) - 1); florao = suave((canto - .2 - .07 * np.cos(4 * np.arctan2(np.abs(y) - 1, np.abs(x) - 1))) * passo / 2, 2.2)
    return np.maximum(np.maximum(traco, folha), florao)
def rampa(k): return np.stack([np.interp(k, [0, .35, .7, 1], v) for v in ((.09, .46, .84, .98), (.045, .27, .58, .78), (.018, .075, .21, .42))], -1)

C = 1024; cor, orm, nor = np.zeros((2 * C, 2 * C, 3)), np.zeros((2 * C, 2 * C, 3)), np.zeros((2 * C, 2 * C, 3))
Y, X = np.mgrid[0:C, 0:C].astype(float)
for parte, (col, lin, _) in PARTES.items():
    cru = ler(bpy.data.images.load(os.path.join(ORIGEM, "textures", f"{parte}_TXTR.jpeg")), C)[..., :3]
    n = ler(bpy.data.images.load(os.path.join(ORIGEM, "textures", f"{parte}_NM.jpeg")), C)[..., :3] * 2 - 1; n[..., 2] = np.maximum(n[..., 2], .25)
    r, g, b = np.moveaxis(cru, -1, 0); mx, mn = cru.max(-1), cru.min(-1); sat = (mx - mn) / np.maximum(mx, .02)
    friso = sm(sat, .55, .8) * sm(mx, .3, .5) * (g > r * .58); vazio = sm(mx, .1, .03)
    pele = sm(sat, .15, .3) * (1 - friso) * (1 - vazio) * (parte == "Head") * ((X > 380 / 700 * C) | (Y < 280 / 700 * C)); pele = borrar(pele, 3) > .25
    lum = cru @ np.array([.3, .5, .2]); chapa = 1 - np.maximum(friso, vazio)
    cinza = np.abs(lum - borrar(lum, 5)); malha_ = sm(borrar(cinza, 18), .09, .13) * (parte == "Body")
    # Amassados e sujeira do original ficam, mais leves: o ouro do rei é bem cuidado.
    media = float(np.median(lum[(chapa > .9) & (malha_ < .1)])); k = np.clip(.66 + (lum - media) * .75, .05, 1)
    dentro = np.clip(borrar(((chapa > .9) & (malha_ < .3) & ~pele).astype(float), 14) * 1.9 - .9, 0, 1)
    arab = arabescos(X, Y, {"Body": 92, "Head": 78, "Arms": 58, "Legs": 66}[parte]) * dentro
    lisa = {"Head": .55}.get(parte, 1.); arab = arab * lisa
    ouro = rampa(k * (1 - .06 * dentro) + .2 * arab)
    ouro = ouro * (1 - .13 * dentro * (1 - arab))[..., None]
    # As cruzes do peito viram esmalte na cor do exército; os frisos, ouro claro; os do elmo, aço polido.
    esm = friso * (parte == "Body"); prata = friso * (parte == "Head"); claro = friso * ((parte == "Arms") | (parte == "Legs"))
    c = ouro * (1 - friso)[..., None] + np.array((.015, .62, .015)) * (.55 + .5 * lum)[..., None] * esm[..., None] + np.array((.93, .90, .84)) * prata[..., None] + np.array((.98, .80, .46)) * claro[..., None]
    anel = np.clip(lum * 1.1, .04, 1)[..., None] * np.array((.50, .36, .17)); c = c * (1 - malha_[..., None]) + anel * malha_[..., None]
    c = np.where(pele[..., None], .004, c); c = np.where((vazio > .5)[..., None], (.5, .3, .1), c)
    asp = .27 - .1 * arab + .16 * dentro * (1 - arab) + (1 - k) * .25; asp = asp * (1 - friso) + .3 * esm + .16 * prata + .18 * claro; asp = np.where(pele, .9, asp * (1 - malha_) + .42 * malha_)
    met = np.where(pele, 0, 1 - .75 * esm)
    alto = borrar(arab, 1) * .9; fio = unir(n, relevo(alto, .55))
    a, d_ = (1 - lin) * C, col * C; cor[a:a + C, d_:d_ + C] = c; orm[a:a + C, d_:d_ + C] = np.stack([np.ones_like(k), asp, met], -1); nor[a:a + C, d_:d_ + C] = fio
corpo = material("rei_corpo", gravar("rei_cor", cor, True), gravar("rei_orm", orm, False, 1024), gravar("rei_nor", nor, False))
malha("rei", V, F, UV, [corpo], PESO, solda=.00001)

# Panos: à esquerda o lado de fora do manto (azul), no meio o forro e à direita o tabardo (verde).
H_, W_ = 1024, 2048; cor, ouro_ = np.zeros((H_, W_, 3)), np.zeros((H_, W_))
def cruz_plana(x, y, raio):
    x, y = np.abs(x), np.abs(y); a, c = np.maximum(x, y), np.minimum(x, y)
    return suave(np.maximum(c - (raio * .13 + .42 * raio * (a / raio) ** 2.2), a - raio * (1 - .1 * (c / raio))), 1.6)
def flor(x, y, t):
    """Flor-de-lis simples: pétala do meio, duas dobradas e a faixa."""
    x, y = np.abs(x) / t, y / t
    meio = np.abs(x) - .20 * np.clip(1 - ((y + .25) / .78) ** 2, 0, 1) ** .8 * (y < .53)
    q = np.hypot(x - .36, y + .02); lado = np.maximum(np.abs(q - .24) - .085 * np.clip(1.2 - (y + .3), .2, 1.2), np.maximum(y - .2, -(x - .06)))
    pe = np.maximum(np.abs(y - .58) - .16, x - .1 - .3 * np.clip(y - .5, 0, 1)); faixa = np.maximum(np.abs(y - .3) - .07, x - .4)
    return suave(np.minimum(np.minimum(np.where(np.abs(y + .25) < .78, meio, 9), lado), np.minimum(pe, faixa)) * t, 1.6)
Y, X = np.mgrid[0:H_, 0:1024].astype(float)
borda = np.minimum(np.minimum(X, 1023 - X), 1023 - Y); d = suave(np.abs(borda - 34) - 28, 2) * (1 - arabescos(X, Y, 64) * .0)
barra = arabescos(X + 2, Y + 2, 56); d = np.where(np.abs(borda - 34) < 23, barra, d); d = np.maximum(d, suave(np.abs(borda - 74) - 2.4, 2))
campo = borda > 92; passo = 128
for dx in (0, 1):
    cx, cy = (np.floor((X + dx * passo / 2) / passo) + .5) * passo - dx * passo / 2, (np.floor((Y + dx * passo / 2) / passo) + .5) * passo - dx * passo / 2
    longe = np.hypot(cx - 511.5, cy - 430) > 215; inteiro = np.minimum(np.minimum(cx, 1023 - cx), 1023 - cy) > 125
    d = np.where(campo, np.maximum(d, flor(X - cx, Y - cy, 24) * longe * inteiro), d)
raio = np.hypot(X - 511.5, Y - 430); d = np.maximum(d, np.maximum(cruz_plana(X - 511.5, Y - 430, 128), np.maximum(suave(np.abs(raio - 168) - 5, 2), suave(np.abs(raio - 152) - 2, 2))))
sorte = np.random.default_rng(3); trama = borrar(sorte.random((H_, W_)), 1); trama = (trama - trama.mean()) / trama.std() * .03
ouro_[:, :1024] = d; cor[:, :1024] = (.02, .02, .78)
cor[:, 1024:1536] = (.02, .56, .02)
Y, X = np.mgrid[0:H_, 0:512].astype(float); borda = np.minimum(np.minimum(X, 511 - X), 1023 - Y)
d = np.maximum(suave(np.abs(borda - 26) - 20, 2), 0); d = np.where(np.abs(borda - 26) < 15, arabescos(X, Y, 40), d); d = np.maximum(d, suave(np.abs(borda - 56) - 2, 2))
d = np.maximum(d, np.maximum(cruz_plana(X - 255.5, (Y - 470) * .62, 135), flor(X - 255.5, (Y - 800) * .62, 70))); ouro_[:, 1536:] = d; cor[:, 1536:] = (.02, .72, .02)
fio = rampa(.62 + trama * 3); cor = (cor * (1 + trama * 1.6)[..., None]) * (1 - ouro_[..., None]) + fio * ouro_[..., None]
alto = borrar(ouro_, 2) * 1.2 + trama * 1.4
pano = material("rei_corpo", gravar("pano_cor", cor, True), gravar("pano_orm", np.stack([np.ones_like(ouro_), .82 - .42 * ouro_, ouro_ * .85], -1), False, 1024), gravar("pano_nor", unir(relevo(alto, .8)), False, 1024))

def folha(nome, ponto, peso, nu, nv, grosso, fora, dentro):
    """Pano com espessura: `ponto(u, v)`, u de -1 a 1 e v de 0 (alto) a 1 (barra). `fora` e `dentro` são trechos (u0, u1) da textura."""
    us, vs = np.linspace(-1, 1, nu), np.linspace(0, 1, nv); g = np.array([[ponto(u, v) for u in us] for v in vs])
    n = np.cross(np.gradient(g, axis=1), np.gradient(g, axis=0)); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
    if n[nv // 2, nu // 2, 1] * (1 if g[..., 1].mean() > 0 else -1) < 0: n = -n
    pts = np.concatenate([(g + n * grosso / 2).reshape(-1, 3), (g - n * grosso / 2).reshape(-1, 3)]); w = [peso(u, v) for v in vs for u in us] * 2
    fs, uv = [], []; N = nu * nv
    t = lambda i, j, f: (f[0] + (f[1] - f[0]) * i / (nu - 1), 1 - j / (nv - 1))
    vira = np.cross(g[0, 1] - g[0, 0], g[1, 0] - g[0, 0]) @ n[0, 0] < 0
    def face(a, u_): fs.append(a[::-1] if vira else a); uv.append(u_[::-1] if vira else u_)
    for j in range(nv - 1):
        for i in range(nu - 1):
            q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            face([b_ * nu + a for a, b_ in q], [t(a, b_, fora) for a, b_ in q]); face([N + b_ * nu + a for a, b_ in q[::-1]], [t(a, b_, dentro) for a, b_ in q[::-1]])
    beira = [(i, 0) for i in range(nu)] + [(nu - 1, j) for j in range(1, nv)] + [(i, nv - 1) for i in range(nu - 2, -1, -1)] + [(0, j) for j in range(nv - 2, 0, -1)]
    for (a, b_), (c, d_) in zip(beira, beira[1:] + beira[:1]):
        meio = [(fora[0] + (fora[1] - fora[0]) * .03, .03)] * 4; face([d_ * nu + c, b_ * nu + a, N + b_ * nu + a, N + d_ * nu + c], meio)
    return malha(nome, pts, fs, uv, [pano], w)
def corrente(h, niveis):
    alt = np.interp(-h, [-v for v in niveis], range(4)); return [float(np.clip(1 - abs(np.clip(alt, .5, 2.5) - i - .5), 0, 1)) for i in range(3)]
def p_capa(u, v):
    h = 1.462 - v * 1.432; a = np.interp(h, [.03, .5, 1.1, 1.4], [.030, .022, .010, .002])
    y = fundo(h, u) + a * (math.sin(u * 17 + 1.2 * math.sin(v * 3)) + .35 * math.sin(u * 31 + 2))
    # A barra arrasta um pouco para trás.
    return (u * largura(h) + a * .5 * math.cos(u * 17), y + .05 * max(0, v - .85) / .15, h)
def w_capa(u, v):
    h = 1.462 - v * 1.432; k = (np.clip(u / .94, -1, 1) + 1) / 2 * (FITAS - 1); s = 1 - float(sm(h, 1.24, 1.40)); w = {"spine_03": 1 - s}
    for f in range(FITAS):
        q = max(0., 1 - abs(k - f)); q = q * q * (3 - 2 * q)
        for i, c_ in enumerate(corrente(h, NC)): w[f"capa_{f}_{i + 1}"] = s * q * c_
    return w
folha("manto", p_capa, w_capa, 61, 42, .008, (0, .5), (.51, .74))
for k, (fy, s) in enumerate(((FRENTE, -1), (TRAS, 1))):
    def ponto(u, v, fy=fy, s=s):
        h = .955 - v * .43 + .045 * abs(u) ** 1.5 * v; x = u * (.118 + .022 * v)
        return (x, fy + s * (.012 + .03 * v - .9 * x * x + .006 * v * math.sin(u * 9 + k)), h)
    def peso(u, v, k=k):
        h = .955 - v * .43; s_ = 1 - float(sm(h, .90, .95)); w = {"pelvis": 1 - s_}
        for i, c_ in enumerate(corrente(h, NA)): w[f"aba_{k}_{i + 1}"] = s_ * c_
        return w
    folha(f"tabardo_{k}", ponto, peso, 21, 18, .007, (.75, 1), (.51, .74))

# Arminho: pele branca com pontas pretas, em volta dos ombros.
N_ = 512; Y, X = np.mgrid[0:N_, 0:N_ * 2].astype(float); pelo = borrar(sorte.random((N_, N_ * 2)), 1)
for _ in range(7): pelo = (pelo + np.roll(pelo, 1, 0)) / 2 + (sorte.random(pelo.shape) - .5) * .05
pelo = (pelo - pelo.mean()) / pelo.std(); tufo = np.zeros_like(pelo)
for lin_, y0 in enumerate((130, 270, 410)):
    cx = (np.floor(X / 64 + .5 * (lin_ % 2)) - .5 * (lin_ % 2) + .5) * 64; y = (Y - y0) / 40
    tufo = np.maximum(tufo, suave(np.abs(X - cx + pelo * 1.5) - 8.5 * np.clip(1 - np.abs(y), 0, 1) ** .7 * (1 - .35 * y), 4) * (np.abs(y) < 1))
branco = np.array((.86, .82, .74)) * (.88 + .07 * pelo)[..., None]
arminho = material("arminho", gravar("arminho_cor", branco * (1 - tufo[..., None]) + np.array((.02, .017, .015)) * tufo[..., None], True), gravar("arminho_orm", np.stack([np.ones_like(pelo), np.full_like(pelo, .95), np.zeros_like(pelo)], -1), False, 256), gravar("arminho_nor", unir(relevo(pelo * .25, 1.2)), False))
K, M = 72, 12; pts, w, uv, fs = [], [], [], []
for j in range(M + 1):
    t = j / M; ang = t * 2 * math.pi
    for i in range(K):
        a = 2 * math.pi * i / K; dx, dy = math.sin(a), -math.cos(a)  # a = 0 é a frente
        # Acompanha o pescoço por dentro e cobre o alto dos ombros por fora.
        ri = np.array((.135 * dx, .125 * dy - .005)); re = np.array((.262 * dx, (.185 if dy < 0 else .20) * dy + .012))
        hi, he = 1.478, 1.392 - .055 * max(0, -dy) ** 2 + .012 * math.sin(a * 13)
        f = .5 - .5 * math.cos(ang); alto_ = .030 * math.sin(ang) if ang < math.pi else .012 * math.sin(ang)
        c_ = ri + (re - ri) * f; h = hi + (he - hi) * f ** 1.6 + alto_ + .012
        pts.append((*c_, h)); w.append({"spine_03": 1.})
for j in range(M):
    for i in range(K):
        a, b_ = i, (i + 1) % K; fs.append([j * K + a, (j + 1) * K + a, (j + 1) * K + b_, j * K + b_]); uv.append([(i / K * 2, 1 - 2 * j / M), (i / K * 2, 1 - 2 * (j + 1) / M), ((i + 1) / K * 2, 1 - 2 * (j + 1) / M), ((i + 1) / K * 2, 1 - 2 * j / M)])
gola = malha("arminho", pts, fs, uv, [arminho], w, solda=.0005)
bm = bmesh.new(); bm.from_mesh(gola.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(gola.data); bm.free()

# ---------------------------------------------------------------- ouro: cinto, colar e coroa
loft, girado, tubo, joia, pronto = forja()
def contorno(h, folga, fatia=.02, k=48):
    """Contorno do corpo em uma altura, só do tronco, com folga."""
    s = (np.abs(V[:, 2] - h) < fatia) & np.array([sum(p for n_, p in w_.items() if n_.startswith(("pelvis", "spine", "head", "neck"))) > .6 for w_ in PESO]); q = V[s][:, :2]
    c_ = (q.min(0) + q.max(0)) / 2; q = q - c_; ang, raio_ = np.arctan2(q[:, 1], q[:, 0]), np.hypot(*q.T); an = volta(k)
    r_ = np.array([np.sort(raio_[np.argsort(np.abs((ang - a + np.pi) % (2 * np.pi) - np.pi))[:8]])[-2] for a in an])
    for _ in range(6): r_ = (np.roll(r_, 1) + 2 * r_ + np.roll(r_, -1)) / 4
    return c_, np.stack([np.cos(an), np.sin(an)], -1), r_ + folga
def aro(c_, dire, r_, h, perfil, mat):
    pf = perfil + [perfil[0]]; loft([[(*(c_ + dire[i] * (r_[i] + dr)), h + dz) for i in range(len(r_))] for dr, dz in pf], mat, tampas=False)
c_, dire, r_ = contorno(.965, .008)
aro(c_, dire, r_, .965, [(-.006, -.026), (.006, -.026), (.009, -.018), (.006, -.012), (.006, .012), (.009, .018), (.006, .026), (-.006, .026)], OURO)
aro(c_, dire, r_, .965, [(.004, -.011), (.0085, -.009), (.0085, .009), (.004, .011)], VELHO)
for i in range(0, 48, 4):
    if i == 36: continue
    b_ = np.array((*(c_ + dire[i] * (r_[i] + .007)), .965)); n_ = np.array((*dire[i], 0)); l_ = np.array((-dire[i][1], dire[i][0], 0)); z_ = np.array((0, 0, 1.))
    for ra, h0, h1, mat in ((.0125, 0, .004, OURO), (.0088, .003, .010, JOIA)): loft([[tuple(b_ + n_ * h + (l_ * math.cos(t) + z_ * math.sin(t)) * ra * g) for t in volta(12)] for h, g in ((h0, 1), (h0 + (h1 - h0) * .5, 1), (h1, .55))], mat, mat == OURO)
def broche(c, n_, l_, z_, r0):
    for ra, h0, h1, mat in ((r0, -.004, .007, OURO), (r0 * .86, .006, .009, VELHO)): loft([[tuple(c + n_ * h + (l_ * math.cos(t) + z_ * math.sin(t)) * ra * g) for t in volta(28)] for h, g in ((h0, 1), (h0 + (h1 - h0) * .6, 1), (h1, .9))], mat)
    cruz(loft, c + n_ * .0105, l_, z_, n_, r0 * .74, .0035, OURO)
    loft([[tuple(c + n_ * h + (l_ * math.cos(t) + z_ * math.sin(t)) * r0 * .24 * g) for t in volta(10)] for h, g in ((.011, 1), (.016, 1), (.021, .5))], JOIA, False)
ex, ez = np.array((1., 0, 0)), np.array((0, 0, 1.)); i = 36
broche(np.array((c_[0], c_[1] - r_[i] - .008, .965)), np.array((0, -1., 0)), ex, ez, .042)
cinto = pronto("cinto")
cinto.vertex_groups.new(name="pelvis").add(list(range(len(cinto.data.vertices))), 1, "REPLACE")
loft, girado, tubo, joia, pronto = forja()
# Fecho do manto, no peito, sobre o arminho.
n_ = un((0, -1, .35)); broche(np.array((0, -.212, 1.372)), n_, ex, np.cross(n_, ex) * -1, .036)
for s in (1, -1):
    for q in range(7):
        t = (q + 1) / 8; a = np.array((s * (.036 + .125 * t), -.210 + .055 * t * t, 1.372 + .052 * t - .055 * math.sin(math.pi * t)))
        loft([[tuple(a + np.array((.0115 * math.cos(u) * math.sin(v_), -.0115 * math.cos(v_), .0115 * math.sin(u) * math.sin(v_)))) for u in volta(10)] for v_ in np.linspace(.15, math.pi - .15, 6)], OURO if q % 2 else JOIA)
fecho = pronto("fecho"); fecho.vertex_groups.new(name="spine_03").add(list(range(len(fecho.data.vertices))), 1, "REPLACE")
man = fazer_manoplas(MAOS)
for o in (cinto, fecho, man): o.parent = arm; o.modifiers.new("esqueleto", "ARMATURE").object = arm
topo = V[:, 2].max(); H = topo - .088; c_, dire, r_ = contorno(H + .02, .003, .02, 72)
coroa = fazer_coroa(dire * r_[:, None]); coroa.location = (*c_, H); print("COROA", H, r_.min(), r_.max(), c_)
# Gorro de veludo dentro da coroa, para o alto do elmo não ficar reto.
nv = 9; pts, fs, uv = [], [], []; topo_gomos = 8
for j in range(nv + 1):
    f = j / nv * math.pi / 2
    for i in range(72):
        g = 1 + .035 * math.sin(f * 1.4) * math.cos(topo_gomos * 2 * math.pi * i / 72); pts.append((*(dire[i] * (r_[i] - .003) * math.cos(f) ** .42 * g), .03 + .082 * math.sin(f) ** .9))
for j in range(nv):
    for i in range(72): fs.append([j * 72 + i, j * 72 + (i + 1) % 72, (j + 1) * 72 + (i + 1) % 72, (j + 1) * 72 + i]); uv.append([(.6, .5), (.62, .5), (.62, .52), (.6, .52)])
me = bpy.data.meshes.new("gorro"); me.from_pydata([tuple(p) for p in pts], [], fs); lu = me.uv_layers.new(name="UVMap").data
for i, c in enumerate([c for u in uv for c in u]): lu[i].uv = c
me.materials.append(pano); gorro = bpy.data.objects.new("gorro", me); bpy.context.scene.collection.objects.link(gorro); gorro.location = coroa.location
for p in me.polygons: p.use_smooth = True
bpy.ops.object.select_all(action="DESELECT"); gorro.select_set(True); coroa.select_set(True); bpy.context.view_layer.objects.active = coroa; bpy.ops.object.join()
fazer_montante()

os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=SAIDA, export_format="GLB", export_image_format="WEBP", export_image_quality=84, export_animations=False, export_skins=True, export_yup=True, export_tangents=False, export_def_bones=False)
print("ARQUIVO", os.path.getsize(SAIDA))
