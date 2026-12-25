"""blender -b leve.blend -P ossos.py -- pasta destino.glb : dedos fechados, esqueleto, panos, espada e exportação
Com --livres no fim, as espadas saem da espada do rei (CC0), para a versão pública."""
import math, os, sys, bpy, bmesh, numpy as np
from mathutils import Vector
P, SAIDA = sys.argv[sys.argv.index("--") + 1:][:2]
o = bpy.data.objects["rainha"]
me = o.data
n = len(me.vertices)
def ler():
    c = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", c); return c.reshape(-1, 3).astype(float)
p = ler()
parte = np.empty(n, np.int32); me.attributes["parte"].data.foreach_get("value", parte)
print("PARTES", np.bincount(parte.clip(0), minlength=5))
COROA, CAPUZ, MANTO, VESTIDO, PELE = range(5)
e = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", e); e = e.reshape(-1, 2)
un = lambda v: np.array(v, float) / np.linalg.norm(v)
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# Medidas no original: esquerda em +x, frente em -y, alto em +z.
J = {
    "bacia": (-.035, -.12, .04), "cintura": (-.035, -.12, .16), "costelas": (-.035, -.125, .27), "peito": (-.035, -.13, .39),
    "pescoco": (-.035, -.14, .575), "cabeca": (-.03, -.15, .66), "topo": (-.02, -.15, .86),
    "ombro_r": (-.183, -.16, .54), "cotovelo_r": (-.205, -.172, .3), "punho_r": (-.343, -.285, .213), "dedos_r": (-.41, -.325, .17),
    "ombro_l": (.115, -.1, .54), "cotovelo_l": (.2, -.145, .295), "punho_l": (.267, -.238, .487), "dedos_l": (.325, -.265, .54),
    "anca_r": (-.105, -.13, 0), "joelho_r": (-.085, -.15, -.42), "tornozelo_r": (-.03, -.125, -.835), "ponta_r": (-.025, -.17, -.9),
    "anca_l": (.04, -.12, 0), "joelho_l": (.045, -.05, -.42), "tornozelo_l": (.028, .13, -.82), "ponta_l": (.035, .09, -.9),
}
J = {k: np.array(v) for k, v in J.items()}

# Mãos: centro do cabo, direção da lâmina e direção dos dedos.
MAOS = {}
L, h = un((0, -1, 0)), un((-.87, 0, -.45)); f = np.cross(L, h)
MAOS["r"] = (np.array((-.392, -.3235, .155)) + h * .006 - f * .001, L, f, h)
L0, h0 = un((.34, 0, .94)), un((.94, 0, -.34)); f0 = np.cross(L0, h0)
L = un(L0 + .175 * h0 + .35 * f0); h = un(h0 - L * (h0 @ L)); f = np.cross(L, h)
MAOS["l"] = (np.array((.31, -.2616, .55)) - h0 * .015 - f0 * .0045, L, -f, h)

def fechar(mascara, c, L, h, f, pivo, graus, forca):
    q = p[mascara] - c; a, b, k = q @ h - pivo[0], q @ f - pivo[1], q @ L
    t = np.radians(graus) * forca(a + pivo[0], b + pivo[1])
    p[mascara] = c + np.outer(a * np.cos(t) - b * np.sin(t) + pivo[0], h) + np.outer(a * np.sin(t) + b * np.cos(t) + pivo[1], f) + np.outer(k, L)
L, h = un((0, -1, 0)), un((-.87, 0, -.45)); f = np.cross(L, h); c = np.array((-.392, -.3235, .155))
def dedos(c, L, h, f, cond):
    q = p - c; return (parte == PELE) & (np.linalg.norm(q, axis=1) < .085) & cond(q @ h, q @ f)
m = dedos(c, L, h, f, lambda a, b: (a > .008) & (b > 0))
fechar(m, c, L, h, f, (.027, .022), 42, lambda a, b: sm(b, .016, .028))
fechar(m, c, L, h, f, (.0255, .003), 30, lambda a, b: sm(b, .0, .01))
c, L, f, h = MAOS["l"]; f = -f
m = dedos(c, L, h, f, lambda a, b: b < -.012)
fechar(m, c, L, h, f, (.012, -.028), -38, lambda a, b: (1 - sm(a, .002, .016)) * (1 - sm(b, -.024, -.013)))

# Esqueleto: (pai, início, fim)
OSSOS = {
    "pelvis": (None, J["bacia"], J["cintura"]), "spine_01": ("pelvis", J["cintura"], J["costelas"]), "spine_02": ("spine_01", J["costelas"], J["peito"]),
    "spine_03": ("spine_02", J["peito"], J["pescoco"]), "neck_01": ("spine_03", J["pescoco"], J["cabeca"]), "head": ("neck_01", J["cabeca"], J["topo"]),
}
for l in "lr":
    OSSOS |= {
        f"upperarm_{l}": ("spine_03", J[f"ombro_{l}"], J[f"cotovelo_{l}"]), f"lowerarm_{l}": (f"upperarm_{l}", J[f"cotovelo_{l}"], J[f"punho_{l}"]),
        f"hand_{l}": (f"lowerarm_{l}", J[f"punho_{l}"], J[f"dedos_{l}"]), f"arma_{l}": (f"hand_{l}", MAOS[l][0], MAOS[l][0] + MAOS[l][1] * .1),
        f"thigh_{l}": ("pelvis", J[f"anca_{l}"], J[f"joelho_{l}"]), f"calf_{l}": (f"thigh_{l}", J[f"joelho_{l}"], J[f"tornozelo_{l}"]),
        f"foot_{l}": (f"calf_{l}", J[f"tornozelo_{l}"], J[f"ponta_{l}"]),
    }

# Panos: oito correntes em volta do corpo, do quadril à barra.
PANOS, NIVEIS = 8, (.03, -.27, -.57, -.86)
pano = ((parte == MANTO) | (parte == VESTIDO)) & (p[:, 2] < .1)
centro = lambda z: np.stack([np.interp(z, (-.86, .03), (-.01, -.035)), np.interp(z, (-.86, .03), (-.05, -.1))], -1)
ang = lambda q: np.arctan2(q[:, 0] - centro(q[:, 2])[:, 0], -(q[:, 1] - centro(q[:, 2])[:, 1])) / (2 * np.pi) * PANOS % PANOS
nos_ = np.zeros((PANOS, 4, 3))
q = p[pano]; aq = ang(q); rq = np.linalg.norm(q[:, :2] - centro(q[:, 2]), axis=1)
for k in range(PANOS):
    d = np.abs((aq - k + PANOS / 2) % PANOS - PANOS / 2) < .5
    for i, z in enumerate(NIVEIS):
        s = d & (np.abs(q[:, 2] - z) < .05)
        r = np.percentile(rq[s], 65) if s.sum() > 4 else 0.2
        t = 2 * np.pi * k / PANOS
        nos_[k, i] = (*(centro(z) + r * np.array((np.sin(t), -np.cos(t)))), z)
    for i in range(3):
        OSSOS[f"pano_{k}_{i + 1}"] = ("pelvis" if i == 0 else f"pano_{k}_{i}", nos_[k, i], nos_[k, i + 1])
print("RAIOS", [[round(float(np.linalg.norm(nos_[k, i, :2] - centro(NIVEIS[i]))), 2) for i in range(4)] for k in range(PANOS)])

nomes = list(OSSOS); I = {k: i for i, k in enumerate(nomes)}
def ate(p, a, b):
    t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(p - (a + t[:, None] * (b - a)), axis=1)
D = {k: ate(p, OSSOS[k][1], OSSOS[k][2]) for k in nomes}
W = np.zeros((n, len(nomes)))
z = p[:, 2]
# Tronco por altura.
TRONCO = [("pelvis", .06), ("spine_01", .2), ("spine_02", .32), ("spine_03", .43)]
def tronco(m):
    for i, (k, a) in enumerate(TRONCO):
        w = np.interp(z[m], [TRONCO[max(0, i - 1)][1], a, TRONCO[min(3, i + 1)][1]] if 0 < i < 3 else ([a, TRONCO[1][1]] if i == 0 else [TRONCO[2][1], a]), [0, 1, 0] if 0 < i < 3 else ([1, 0] if i == 0 else [0, 1]))
        W[m, I[k]] += w
tec = (parte == MANTO) | (parte == VESTIDO)
tronco(tec)
m = tec
queda = 1 - sm(z, -.05, .08)
A = np.zeros((n, len(nomes)))
a = ang(p); alt = np.interp(-z, [-x for x in NIVEIS], range(4))
for k in range(PANOS):
    d = np.abs((a - k + PANOS / 2) % PANOS - PANOS / 2); wk = np.clip(1 - d, 0, 1); wk = wk * wk * (3 - 2 * wk)
    for i in range(3):
        meio = i + .5; ws = np.clip(1 - np.abs(np.clip(alt, .5, 2.5) - meio), 0, 1)
        A[:, I[f"pano_{k}_{i + 1}"]] = wk * ws
A /= np.maximum(A.sum(1), 1e-9)[:, None]
W[m] = W[m] * (1 - queda[m, None]) + A[m] * queda[m, None]
# As mangas do manto seguem o braço que passa por elas.
for l in "lr":
    fora = (p[:, 0] < -.1) if l == "r" else (p[:, 0] > .04)
    w = (1 - sm(D[f"upperarm_{l}"], .05, .15)) * ((parte == MANTO) & fora & (z > .1)) * (.35 + .65 * (1 - sm(z, .47, .56)))
    W *= (1 - w)[:, None]; W[:, I[f"upperarm_{l}"]] += w
# Gola.
g = (parte == MANTO) & (z > .52); w = sm(z, .53, .62) * g * .8
W *= (1 - w)[:, None]; W[:, I["neck_01"]] += w
# Véu e coroa.
c = parte == CAPUZ; w = sm(z, .565, .63)
W[c] = 0; W[c, I["head"]] = w[c]; W[c, I["neck_01"]] = 1 - w[c]
c = parte == COROA; W[c] = 0; W[c, I["head"]] = 1
# Pele: cada ponto no osso mais perto.
RAIO = {"upperarm": .05, "lowerarm": .042, "hand": .045, "thigh": .1, "calf": .06, "foot": .05}
s = parte == PELE
cand = {}
for l in "lr":
    for k in ("upperarm", "lowerarm", "hand"): cand[f"{k}_{l}"] = np.where(z > 0, D[f"{k}_{l}"] / RAIO[k], 99)
    for k in ("thigh", "calf", "foot"): cand[f"{k}_{l}"] = np.where(z < -.05, D[f"{k}_{l}"] / RAIO[k], 99)
cand["spine_03"] = np.where(z > .35, np.maximum(0, np.abs(p[:, 0] + .035) - .075) / .03 + .45, 99)
cn = list(cand); mais = np.stack([cand[k] for k in cn], 1).argmin(1)
W[s] = 0; W[np.nonzero(s)[0], np.array([I[k] for k in cn])[mais[s]]] = 1
W /= np.maximum(W.sum(1), 1e-9)[:, None]
# Espalhar pela malha suaviza as juntas.
grau = np.maximum(np.bincount(e.ravel(), minlength=n), 1)[:, None]
fixo = (parte == COROA)[:, None]
for _ in range(7):
    viz = np.stack([np.bincount(e[:, 0], W[e[:, 1], j], n) + np.bincount(e[:, 1], W[e[:, 0], j], n) for j in range(len(nomes))], 1) / grau
    W = np.where(fixo, W, .5 * W + .5 * viz)
corte = np.sort(W, 1)[:, -4][:, None]; W = np.where(W >= corte, W, 0); W /= W.sum(1, keepdims=True)

# Medidas do jogo: metros, pés no chão, corpo no meio.
E = 1.13; MEIO = np.array((-.035, -.12, -.905))
jogo = lambda q: (np.asarray(q, float) - MEIO) * E
me.vertices.foreach_set("co", jogo(p).astype(np.float32).ravel()); me.update()
arm = bpy.data.objects.new("esqueleto", bpy.data.armatures.new("esqueleto")); bpy.context.scene.collection.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="EDIT")
for k, (pai, a, b) in OSSOS.items():
    b_ = arm.data.edit_bones.new(k); b_.head, b_.tail = jogo(a), jogo(b)
    if pai: b_.parent = arm.data.edit_bones[pai]
    if k.startswith("arma"): b_.align_roll(Vector(np.cross(MAOS[k[-1]][2], MAOS[k[-1]][1])))
bpy.ops.object.mode_set(mode="OBJECT")
o.vertex_groups.clear()
for j, k in enumerate(nomes):
    if k.startswith("arma"): continue
    vg = o.vertex_groups.new(name=k)
    for v in np.nonzero(W[:, j] > .004)[0]: vg.add([int(v)], float(W[v, j]), "REPLACE")
o.parent = arm; o.modifiers.new("esqueleto", "ARMATURE").object = arm
bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action="DESELECT"); o.select_set(True)
bpy.ops.object.vertex_group_normalize_all(lock_active=False)
for a in [a.name for a in me.color_attributes]: me.color_attributes.remove(me.color_attributes[a])
me.attributes.remove(me.attributes["parte"])

# Texturas: a sombra dos vincos entra na cor e no canal vermelho da terceira.
def px(nome, lado=None):
    im = bpy.data.images.load(f"{P}/{nome}.png")
    if lado: im.scale(lado, lado)
    a = np.empty(im.size[0] ** 2 * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(im.size[0], -1, 4)
def nova(nome, a, srgb):
    im = bpy.data.images.new(nome, a.shape[1], a.shape[0]); im.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
    im.pixels.foreach_set(a.astype(np.float32).ravel()); im.pack(); return im
cor, ao2, orm, ao = px("rainha_cor"), px("rainha_ao", 2048), px("rainha_orm"), px("rainha_ao")
# Onde a cópia não achou a superfície original ficou preto: preenche com o que há em volta.
vazio = cor[..., :3].max(-1) < .02
print("VAZIO", round(float(vazio.mean()), 3))
for _ in range(24):
    if not vazio.any(): break
    c, k = cor[..., :3] * ~vazio[..., None], (~vazio).astype(np.float32)
    sc = sum(np.roll(c, d, a) for a in (0, 1) for d in (1, -1)); sk = sum(np.roll(k, d, a) for a in (0, 1) for d in (1, -1))
    novo = vazio & (sk > 0); cor[novo, :3] = sc[novo] / sk[novo][:, None]; vazio &= ~novo
cor[..., :3] *= (np.clip(ao2[..., :1], 0, 1) ** .45); cor[..., 3] = 1
orm[..., 0] = ao[..., 0]; orm[..., 3] = 1
nor = px("rainha_normal", 1536)
print("ORM medio", orm[..., :3].mean((0, 1)), "AO", np.percentile(ao[..., 0], (5, 50, 95)))
bpy.data.materials["rainha"].name = "assado"
mat = bpy.data.materials.new("rainha"); mat.use_nodes = True
nos, elos = mat.node_tree.nodes, mat.node_tree.links; bs = nos["Principled BSDF"]
def tex(im): t = nos.new("ShaderNodeTexImage"); t.image = im; return t.outputs[0]
elos.new(tex(nova("rainha_cor_final", cor, True)), bs.inputs["Base Color"])
se = nos.new("ShaderNodeSeparateColor"); elos.new(tex(nova("rainha_orm_final", orm, False)), se.inputs[0])
elos.new(se.outputs["Green"], bs.inputs["Roughness"]); elos.new(se.outputs["Blue"], bs.inputs["Metallic"])
nm = nos.new("ShaderNodeNormalMap"); elos.new(tex(nova("rainha_nor_final", nor, False)), nm.inputs["Color"]); elos.new(nm.outputs[0], bs.inputs["Normal"])
me.materials.clear(); me.materials.append(mat)

# A coroa vira uma peça solta, com a origem no centro dela, para poder cair.
co = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
cs = co[parte == COROA]; meio_c = Vector(((cs.min(0) + cs.max(0)) / 2).tolist())
coroa = bpy.data.objects.new("coroa", me.copy()); bpy.context.scene.collection.objects.link(coroa); coroa.data.name = "coroa"
# O aro de dentro veio marcado como pele: vai junto com a coroa.
raio_c = np.hypot(co[:, 0] - meio_c.x, co[:, 1] - meio_c.y); base_c = cs[:, 2].min()
eh = (parte == COROA) | ((parte == PELE) & (raio_c < .1) & (co[:, 2] > base_c - .02))
veu_ = (parte == CAPUZ) & (co[:, 2] > base_c - .04) & (co[:, 2] < base_c - .015)
iv = int(np.nonzero(veu_)[0][0])
# A borda entre a coroa e o véu diz onde fica e como se inclina o alto da cabeça.
eh2 = eh[e]; borda = np.unique(e[(eh2[:, 0] != eh2[:, 1])]); borda = co[borda[(parte[borda] == CAPUZ)]]
meio_a = borda.mean(0); eixo_u, eixo_v, eixo_n = np.linalg.svd(borda - meio_a)[2]; eixo_n = eixo_n * np.sign(eixo_n[2])
raio_a = float(np.linalg.norm(borda - meio_a, axis=1).mean()); uv_veu = next(me.uv_layers.active.data[l.index].uv.copy() for l in me.loops if l.vertex_index == iv)
def tampar(bm):
    """Alto da cabeça, que o original não tinha porque a coroa cobria."""
    uv, dv = bm.loops.layers.uv.active, bm.verts.layers.deform.verify(); g = o.vertex_groups["head"].index
    def ponto(r, h, t):
        q_ = meio_a + (eixo_u * math.cos(t) + eixo_v * math.sin(t)) * r + eixo_n * h
        v = bm.verts.new(q_.tolist()); v[dv][g] = 1; return v
    R, k = raio_a * 1.2, 28
    an = [[ponto(R * math.cos(q), -.014 + .034 * math.sin(q), 2 * math.pi * j / k) for j in range(k)] for q in (0, .3, .6, .9, 1.2, 1.45)]
    fs = [bm.faces.new((x[j], x[(j + 1) % k], y[(j + 1) % k], y[j])) for x, y in zip(an, an[1:]) for j in range(k)] + [bm.faces.new(an[-1])]
    for f_ in fs:
        f_.smooth = True
        for l in f_.loops: l[uv].uv = uv_veu
    print("TAMPA raio", round(R, 3), "borda", len(borda))
for obj, fica in ((coroa, True), (o, False)):
    bm = bmesh.new(); bm.from_mesh(obj.data); bm.verts.ensure_lookup_table()
    fora = [f_ for f_ in bm.faces if any(eh[v.index] for v in f_.verts) != fica]
    bmesh.ops.delete(bm, geom=fora, context="FACES")
    if not fica: tampar(bm)
    bm.to_mesh(obj.data); bm.free(); obj.data.update()
coroa.vertex_groups.clear()
coroa.data.transform(__import__("mathutils").Matrix.Translation(-meio_c)); coroa.location = meio_c
print("COROA", len(coroa.data.polygons), "medidas", (cs.max(0) - cs.min(0)).round(3), "corpo", len(me.polygons))

# Uma espada para cada mão: lâmina em +z, punho na origem, face larga em ±x.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from espadas_recebidas import fazer_espadas_da_rainha, fazer_par_livre
(fazer_par_livre if "--livres" in sys.argv else fazer_espadas_da_rainha)()

os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=SAIDA, export_format="GLB", export_image_format="WEBP", export_image_quality=84, export_animations=False, export_skins=True, export_yup=True, export_tangents=False, export_def_bones=False)
print("ARQUIVO", os.path.getsize(SAIDA))
