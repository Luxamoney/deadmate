"""Espadas baixadas do Sketchfab, preparadas para o jogo: as duas da rainha e a do rei.

Usado por preparar_rainha_3_ossos.py e preparar_rei_2_ossos.py.
Sozinho, para ver o resultado: blender -b --factory-startup -P espadas_recebidas.py -- saida.glb
Todas ficam com a lâmina em +z, o punho da mão direita na origem e a face larga em ±x. Medidas em metros.
"""
import math, os, sys, bpy, bmesh, numpy as np

ORIGINAIS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "modelos-originais")
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def ler(im, lado=None):
    """Imagem como matriz, com a primeira linha em cima."""
    if lado: im = im.copy(); im.scale(lado, lado)
    a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a)
    return a.reshape(im.size[1], im.size[0], 4)[::-1].copy()


def gravar(nome, a, srgb, lado=None):
    if a.ndim == 2: a = np.repeat(a[..., None], 3, -1)
    a = np.concatenate([np.clip(a[..., :3], 0, 1), np.ones_like(a[..., :1])], -1)[::-1].astype(np.float32)
    im = bpy.data.images.new(nome, a.shape[1], a.shape[0]); im.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
    im.pixels.foreach_set(a.ravel())
    if lado: im.scale(lado, lado)
    im.pack(); return im


def borrar(a, vezes):
    for _ in range(vezes): a = (a * 2 + sum(np.roll(a, d, e) for e in (0, 1) for d in (1, -1))) / 6
    return a


def relevo(alt, forca):
    """Mapa de relevo a partir de alturas; as linhas da imagem descem, o verde do mapa sobe."""
    gx, gy = (np.roll(alt, -1, 1) - np.roll(alt, 1, 1)) * forca, (np.roll(alt, 1, 0) - np.roll(alt, -1, 0)) * forca
    return np.stack([-gx, -gy, np.ones_like(alt)], -1)


def unir(*ns):
    n = np.stack([sum(k[..., 0] / k[..., 2] for k in ns), sum(k[..., 1] / k[..., 2] for k in ns), np.ones(ns[0].shape[:2])], -1)
    return n / np.linalg.norm(n, axis=-1, keepdims=True) * .5 + .5


def material(cor, orm, nor, brilho):
    """O nome "aco" diz ao jogo que o brilho desta peça se acende na cor do exército."""
    m = bpy.data.materials.new("aco"); m.use_nodes = True; nos, elos = m.node_tree.nodes, m.node_tree.links; b = nos["Principled BSDF"]
    def tex(im): t = nos.new("ShaderNodeTexImage"); t.image = im; return t.outputs[0]
    elos.new(tex(cor), b.inputs["Base Color"])
    s = nos.new("ShaderNodeSeparateColor"); elos.new(tex(orm), s.inputs[0]); elos.new(s.outputs["Green"], b.inputs["Roughness"]); elos.new(s.outputs["Blue"], b.inputs["Metallic"])
    k = nos.new("ShaderNodeNormalMap"); elos.new(tex(nor), k.inputs["Color"]); elos.new(k.outputs[0], b.inputs["Normal"])
    elos.new(tex(brilho), b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1
    return m


def importar(caminho):
    # Libera os nomes: o arquivo aberto pode ter imagens chamadas como as que vão chegar.
    for i in bpy.data.images: i.name = "antes_" + i.name
    antes = set(bpy.data.objects); imagens = set(bpy.data.images)
    if caminho.endswith(".fbx"): bpy.ops.import_scene.fbx(filepath=caminho)
    else: bpy.ops.import_scene.gltf(filepath=caminho)
    return [o for o in bpy.data.objects if o not in antes], {i.name.split(".")[0]: i for i in bpy.data.images if i not in imagens and i.name.count(".") == 0}


def peca(nome, objetos, mudar, mats, qual=None, quina=0.):
    """Junta as malhas, leva os pontos para as medidas do jogo e arredonda as quinas."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new("UVMap")
    for o in objetos:
        me = o.data; co = np.array([o.matrix_world @ v.co for v in me.vertices]); novo = mudar(co)
        vs = [bm.verts.new(c) for c in novo.tolist()]; luv = me.uv_layers[0].data
        for p in me.polygons:
            try: f = bm.faces.new([vs[i] for i in p.vertices])
            except ValueError: continue
            for l, i in zip(f.loops, p.loop_indices): l[uv].uv = luv[i].uv
            if qual: f.material_index = qual(np.mean([luv[i].uv for i in p.loop_indices], 0))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.00004)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=.00002)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nome); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT"); bpy.context.view_layer.objects.active = o; o.select_set(True)
    if quina:
        b = o.modifiers.new("quina", "BEVEL"); b.width = quina; b.segments = 2; b.limit_method = "ANGLE"; b.angle_limit = math.radians(24); b.use_clamp_overlap = True
        bpy.ops.object.modifier_apply(modifier="quina")
    return o


def acabar(o, alvo=None):
    if alvo:
        o.data.calc_loop_triangles(); n = len(o.data.loop_triangles)
        d = o.modifiers.new("leve", "DECIMATE"); d.ratio = min(1, alvo / n); bpy.ops.object.modifier_apply(modifier="leve")
    for p in o.data.polygons: p.use_smooth = True
    o.data.set_sharp_from_angle(angle=math.radians(38))
    o.data.calc_loop_triangles(); c = np.array([v.co for v in o.data.vertices])
    print("ESPADA", o.name, len(o.data.loop_triangles), "triângulos", c.min(0).round(3), c.max(0).round(3))
    return o


def limpar(objetos):
    for o in objetos: bpy.data.objects.remove(o)


# ---------------------------------------------------------------- rainha
def fazer_espadas_da_rainha():
    pasta = os.path.join(ORIGINAIS, "espadas-da-rainha")
    novos, _ = importar(os.path.join(pasta, "source", "Dual Swords.fbx"))
    cru = ler(bpy.data.images.load(os.path.join(pasta, "textures", "Double_swords.jpg")))[..., :3]
    r, g, b = np.moveaxis(cru, -1, 0); mx, mn = cru.max(-1), cru.min(-1)
    Y, X = np.mgrid[0:1024, 0:1024]
    ouro = sm(r - b, .12, .24) * sm(mx, .3, .45)
    esmalte = sm(b - r, .12, .22) * sm(mx, .22, .34)
    # A chapa da frente de um enfeite ficou sem pintura no original: vira ouro como o resto dele.
    sem_tinta = (X > 480) & (X < 549) & (Y > 826) & (Y < 922); ouro = np.where(sem_tinta, 1, ouro)
    escuro = (1 - sm(mx, .27, .38)) * (1 - ouro) * (1 - esmalte)
    aco = np.clip(1 - ouro - esmalte - escuro, 0, 1)
    # Os encaixes escuros da lâmina e as pedras azul-noite acendem; o couro do cabo, não.
    pedra = np.zeros_like(r)
    for x0, x1, y0, y1 in PEDRAS: pedra = np.where((X > x0) & (X < x1) & (Y > y0) & (Y < y1), escuro, pedra)
    pedra = sm(borrar(pedra, 2), .3, .6)
    na_lamina = (X < 279) & (Y > 18)
    fundo = np.maximum(escuro * na_lamina, pedra)
    borda = np.clip(borrar(1 - fundo, 7) * 2.1, 0, 1)
    sulco = np.maximum(np.exp(-((X - 89) / 2.6) ** 2) * sm(Y, 262, 330) * (1 - sm(Y, 880, 945)), np.exp(-((X - 217) / 2.4) ** 2) * sm(Y, 268, 330) * (1 - sm(Y, 730, 775))) * aco
    # Um traço claro repetido ao longo do sulco, como letras gravadas.
    passo = (Y % 34) / 34.; sinal = np.zeros_like(r)
    for cx in (89, 217):
        d = np.abs(X - cx); v = np.abs(passo - .5) * 34
        sinal = np.maximum(sinal, (sm(1.6 - np.abs(d + v * .75 - 9), 0, 1.2) + sm(2.6 - (d + v * .8), 0, 1.5)) * (np.abs(X - cx) < 14))
    trecho = ((X < 150) & (Y > 372) & (Y < 800)) | ((X > 180) & (X < 260) & (Y > 372) & (Y < 690))
    sinal = np.clip(sinal, 0, 1) * trecho * aco
    brilho = np.clip(fundo * (.10 + .9 * borda) + esmalte * .42 + sulco * .75 + sinal * .95, 0, 1)

    # O ouro e o aço do original traziam luz pintada: refaço os tons pela luminosidade.
    lum = cru @ np.array([.3, .5, .2]); k = np.where(sem_tinta, .68, np.clip(lum / .82, 0, 1))
    rampa = np.stack([np.interp(k, [0, .45, .75, 1], v) for v in ((.16, .62, .92, 1), (.07, .36, .66, .86), (.02, .08, .27, .52))], -1)
    fio = sm(lum, .66, .8) * aco; suave = borrar(lum, 10)
    chapa = .60 + (suave - .55) * .55 + (lum - suave) * .5
    metal = np.stack([chapa * .97, chapa, chapa * 1.05], -1) + fio[..., None] * .2
    couro = cru * np.array([.55, .42, .5])
    cor = rampa * ouro[..., None] + metal * aco[..., None] + couro * escuro[..., None] + np.array([.10, .11, .14]) * esmalte[..., None] * (.5 + k[..., None])
    cor *= (1 - .55 * np.maximum(sulco, sinal))[..., None] * (1 - .35 * fundo)[..., None]
    asp = (.36 - .16 * k) * ouro + (.33 - .20 * fio - (lum - suave) * .8) * aco + (.62 - .4 * pedra) * escuro + .12 * esmalte
    met = np.clip(ouro + aco, 0, 1)
    alto = borrar(ouro * 1. - fundo * .7 - sulco * .8 - sinal * .8, 2) + (lum - suave) * .5
    um = np.ones_like(r)
    m = material(gravar("espadas_cor", cor, True), gravar("espadas_orm", np.stack([um, np.clip(asp, .08, .9), met], -1), False, 512),
                 gravar("espadas_nor", unir(relevo(alto, 1.5)), False), gravar("espadas_brilho", brilho, True, 1024))

    def medidas(sentido, punho, escala):
        """Ao longo da lâmina, `escala`; de lado, mais estreita, e o cabo mais fino, para caber na mão dela."""
        def mudar(c):
            z = (c[:, 0] * sentido - punho) * escala; largo, meio = c[:, 2] - centro, c[:, 1] - fundo_
            s = np.interp(z, [-.2, -.09, -.075, .06, .085, 1], [.86, .86, .72, .72, .82, .82])
            t = np.interp(z, [-.2, -.09, -.075, .06, .085, .16, .2], [.86, .86, .72, .72, .92, .92, 1])
            return np.stack([meio * sentido * escala * t, largo * escala * s, z], -1)
        return mudar
    feitas = []
    for nome, no, sentido in (("espada_r", "Object.001", 1), ("espada_l", "Object", -1)):
        o = next(x for x in novos if x.name == no); c = np.array([o.matrix_world @ v.co for v in o.data.vertices])
        x = c[:, 0] * sentido; perto = x < x.min() + 25
        centro, fundo_ = [(c[perto, i].min() + c[perto, i].max()) / 2 for i in (2, 1)]
        punho = x.min() + 14.6
        feitas.append(acabar(peca(nome, [o], medidas(sentido, punho, PONTA_DA_RAINHA / (x.max() - punho)), [m], quina=.0011)))
    limpar(novos)
    return feitas


# Onde ficam, na textura, as pedras em forma de escudo da guarda.
PEDRAS = ((570, 641, 336, 408), (446, 514, 484, 560), (568, 616, 612, 668), (406, 456, 944, 1006))
PONTA_DA_RAINHA, PONTA_DO_REI = .82, 1.12


# ---------------------------------------------------------------- rei
def fazer_montante():
    """O original celebra uma cidade: saem as letras e os emblemas dele, entram ramos e a cruz da peça do rei."""
    novos, imagens = importar(os.path.join(ORIGINAIS, "espada-do-rei", "the_sword_of_victory.glb"))
    L = 2048; f = L / 1024
    cru = ler(imagens["Image_1"], L); nor = ler(imagens["Image_2"], L)[..., :3] * 2 - 1; ao = ler(imagens["Image_3"], L)[..., 0]
    gloss, cru = cru[..., 3], cru[..., :3]
    Y, X = np.mgrid[0:L, 0:L] / f; r, g, b = np.moveaxis(cru, -1, 0); mx = cru.max(-1)
    ouro = sm(r - b, .12, .26) * sm(g, .3, .5); negro = 1 - sm(mx, .22, .34)
    encaixe = sm(mx, .34, .4) * (1 - sm(mx, .52, .62)) * (1 - ouro) * (Y > 842)
    suave = lambda d, l=.45: np.clip(.5 - d / l, 0, 1)
    feito = np.zeros_like(r)  # o que eu desenhei: ouro sobre fundo escuro
    fora = np.zeros_like(r, bool)

    def cruz(cx, cy, raio):
        x, y = np.abs(X - cx), np.abs(Y - cy); a, c = np.maximum(x, y), np.minimum(x, y)
        return suave(np.maximum(c - (raio * .13 + .42 * raio * (a / raio) ** 2.2), a - raio * (1 - .1 * (c / raio))))

    # Lâmina: duas hastes entrelaçadas com folhas, no lugar das letras.
    for cy, fim in ((894.5, 429), (971.5, 763)):
        campo = (X > 121) & (X < fim) & (np.abs(Y - cy) < 13.5); fora |= campo; d = np.zeros_like(r); y = Y - cy
        passo = (fim - 122) / round((fim - 122) / 30)
        for s in (1, -1): d = np.maximum(d, suave(np.abs(y - s * 4.6 * np.sin(np.pi * (X - 122) / passo)) - .8))
        for k in range(round((fim - 122) / passo) + 1):
            x0 = 122 + k * passo; d = np.maximum(d, suave(np.abs(X - x0) / 1.7 + np.abs(y) - 2.7))
            d = np.maximum(d, suave(np.abs(X - x0 - passo / 2) / 2.2 + np.abs(y) - 1.7))
            for s in (1, -1):
                for dx, dy, giro, tam in ((.27, 8.6, .30, 5.2), (.62, 9.2, .42, 5.6), (.95, 7.2, .75, 4.2)):
                    p, q = X - x0 - dx * passo, y - s * dy; p, q = p * math.cos(giro) + s * q * math.sin(giro), q * math.cos(giro) - s * p * math.sin(giro)
                    # Folha: larga perto da haste e com a ponta fina.
                    d = np.maximum(d, suave(np.abs(q) - 1.9 * np.clip(1 - (p / tam) ** 2, -1, 1) * (1 - .35 * p / tam), .7) * (np.abs(p) < tam))
        feito = np.where(campo, d, feito)
    campo = np.hypot(X - 67.5, Y - 971.5) < 13; fora |= campo; feito = np.where(campo, np.maximum(cruz(67.5, 971.5, 8.5), suave(np.abs(np.hypot(X - 67.5, Y - 971.5) - 11.6) - .7)), feito)
    # Cabo: losangos de fio de ouro sobre couro, com uma cruz pequena em cada um. A altura é esticada depois.
    campo = (X > 370) & (X < 627) & (Y > 252) & (Y < 568); fora |= campo
    u, v = (X - 377) / 243 * 6, (Y - 256) / 307 * 9; i, j = u + v, u - v
    fio = np.minimum(np.abs(i - np.round(i)), np.abs(j - np.round(j))); d = suave((fio - .075) * 20, .8)
    du, dv = np.abs(u - np.round(u * 2) / 2), np.abs(v - np.round(v * 2) / 2)
    centro = np.minimum(np.hypot(u - np.floor(u) - .5, v - np.floor(v)), np.minimum(np.hypot(u - np.floor(u) - .5, v - np.ceil(v)), np.minimum(np.hypot(u - np.round(u), v - np.floor(v) - .5), 9)))
    d = np.maximum(d, suave((centro - .15) * 20, .8)); d = np.maximum(d, ((Y < 268) | (Y > 552)) * 1.)
    feito = np.where(campo, d, feito)
    # Escudo da guarda e pomo: a cruz.
    for cy, ate in ((486, 1), (725, -1)):
        campo = (np.abs(X - 738) < 39) & (np.abs(Y - cy) < 47); fora |= campo
        feito = np.where(campo, np.maximum(cruz(738, cy, 27), suave(np.abs(np.hypot(X - 738, Y - cy) - 34) - 1.1)), feito)
    for cx in (42, 94, 145, 196):
        campo = (np.hypot(X - cx, Y - 392) < 20.5); fora |= campo
        feito = np.where(campo, np.maximum(cruz(cx, 392, 12.5), suave(np.abs(np.hypot(X - cx, Y - 392) - 16.5) - .9)), feito)
    ouro = np.where(fora, feito, ouro)
    lamina = fora & (Y > 842); encaixe = np.where(lamina, 1 - feito, np.where(fora, 0, encaixe)); negro = np.where(fora & ~lamina, 1 - feito, np.where(fora, 0, negro))
    # O fundo da gravação fica da cor da lâmina e as folhas do original continuam.
    nor = np.where(fora[..., None], np.array([0, 0, 1.]), nor)
    resto = np.clip(1 - ouro - negro - encaixe, 0, 1)
    branco = resto * (Y < 842); aco = resto * (Y >= 842)
    sorte = np.random.default_rng(5); riscos = np.repeat(sorte.random((L, L // 64)), 64, 1); riscos = (riscos + np.roll(riscos, 23, 1)) / 2
    somb = np.clip(ao, 0, 1) ** .7; tom = np.clip(mx / .94, .5, 1)
    camada = lambda c, m: np.array(c)[None, None] * m[..., None]
    cor = camada((.90, .60, .20), ouro) * tom[..., None] + camada((.035, .03, .035), negro) + camada((.23, .235, .26), encaixe) + camada((.80, .80, .84), branco)
    cor = cor + camada((.70, .72, .77), aco) * (.93 + .1 * riscos)[..., None]
    cor *= somb[..., None]
    asp = .23 * ouro + .5 * negro + .38 * encaixe + .3 * branco + (.17 + .1 * riscos) * aco + (1 - gloss) * .12
    met = np.clip(ouro + aco + encaixe + branco * .85, 0, 1)
    na_folha = (Y > 842) * (X < 850)
    # Emblemas com brilho mais baixo que o da lâmina.
    escudo = (np.abs(X - 738) < 60) & (Y > 400) & (Y < 810) & fora; pomo = fora & (X < 230) & (Y < 420)
    brilho = ouro * na_folha + borrar(ouro * na_folha, 10) * .22 + ouro * escudo * .8 + ouro * pomo * .5
    alto = borrar(np.where(fora, feito, 0) * np.where(lamina, -.8, 1.), 2)
    m = material(gravar("montante_cor", cor, True), gravar("montante_orm", np.stack([somb, np.clip(asp, .1, .9), met], -1), False, 512),
                 gravar("montante_nor", unir(np.stack([nor[..., 0], nor[..., 1], np.maximum(nor[..., 2], .2)], -1), relevo(alto, 1.1)), False, 1024), gravar("montante_brilho", brilho, True, 1024))
    joia = bpy.data.materials.new("joia"); joia.use_nodes = True; bs = joia.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (.5, .5, .5, 1); bs.inputs["Roughness"].default_value = .08; bs.inputs["Metallic"].default_value = .1

    obs = [o for o in novos if o.name.split(".")[0] in ("Object_3", "Object_4")]
    todos = np.concatenate([[o.matrix_world @ v.co for v in o.data.vertices] for o in obs]); topo, ponta = todos[:, 2].max(), todos[:, 2].min()
    lam = todos[todos[:, 2] < 20]; cx, cy = [(lam[:, i].min() + lam[:, i].max()) / 2 for i in (0, 1)]
    def mudar(c):
        # O cabo do original é de uma mão só: estica, para caberem as duas.
        z = np.interp(-c[:, 2], [-topo, -52.4, -42.6, -ponta], [-.30, -.212, .058, PONTA_DO_REI])
        s = np.interp(z, [-.3, -.225, -.205, .05, .075, 1.2], [1.25, 1.25, 1.02, 1.02, 1.34, 1.34]) * .01064
        t = np.interp(z, [-.3, -.225, -.205, .05, .075, .16, .2], [1.25, 1.25, 1.02, 1.02, 1.3, 1.3, 1.5]) * .01064
        return np.stack([(c[:, 1] - cy) * t, (c[:, 0] - cx) * s, z], -1)
    pedra = lambda uv: int((uv[1] > 1 - 272 / 1024 and uv[0] < 500 / 1024) or (uv[1] > 1 - 364 / 1024 and uv[0] > 645 / 1024))
    o = acabar(peca("montante", obs, mudar, [m, joia], pedra), 11000)
    limpar(novos)
    return o


def fazer_par_livre():
    """Espadas da rainha para a versão pública: a do rei, menor, mais fina e com cabo de uma mão."""
    r = fazer_montante(); c = np.array([v.co for v in r.data.vertices]); z = c[:, 2]
    novo = np.interp(z, [-.30, -.212, .058, .09, PONTA_DO_REI], [-.150, -.098, .052, .076, PONTA_DA_RAINHA])
    largo = np.interp(z, [-.30, -.212, -.19, .05, .075, .16, 1.2], [.66, .66, .72, .72, .56, .74, .74])
    fino = np.interp(z, [-.30, -.212, -.19, .05, .075, .16, 1.2], [.66, .66, .72, .72, .62, .70, .70])
    r.data.vertices.foreach_set("co", np.stack([c[:, 0] * fino, c[:, 1] * largo, novo], -1).astype(np.float32).ravel()); r.data.update()
    r.name = r.data.name = "espada_r"
    acabar(r, 7000)
    l = r.copy(); l.name = "espada_l"; bpy.context.scene.collection.objects.link(l)
    return [r, l]


if __name__ == "__main__" and "--" in sys.argv and sys.argv[-1].endswith(".glb") and "espadas" in sys.argv[-1]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for i, o in enumerate((*fazer_espadas_da_rainha(), fazer_montante())): o.location.y = (i - 1) * .42
    bpy.ops.export_scene.gltf(filepath=sys.argv[-1], export_format="GLB", export_image_format="WEBP", export_image_quality=84)
    print("ARQUIVO", os.path.getsize(sys.argv[-1]))
