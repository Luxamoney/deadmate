"""Ferramentas para modelar metal em Blender: usadas nas manoplas e na coroa do rei. Medidas em metros."""
import math, bpy, bmesh, numpy as np


def material(nome, cor, asp, met):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1); b.inputs["Roughness"].default_value = asp; b.inputs["Metallic"].default_value = met
    return m


OURO, COURO, JOIA, VELHO = range(4)


def volta(k, f=0.):
    return np.linspace(0, 2 * math.pi, k, endpoint=False) + f


def forja():
    """Ferramentas que somam peças a uma malha só: loft, girado, tubo, joia e pronto(nome)."""
    mats = [material("ouro", (.78, .47, .13), .22, 1), material("couro", (.03, .012, .009), .55, 0), material("joia", (.5, .5, .5), .06, .1), material("ouro_velho", (.27, .14, .04), .42, 1)]
    bm = bmesh.new(); uv = bm.loops.layers.uv.new("UVMap"); de = {}

    def loft(aneis, mat, liso=True, uvs=None, tampas=True):
        vs = [[bm.verts.new(p) for p in an] for an in aneis]; k = len(vs[0])
        if uvs:
            for an, us in zip(vs, uvs):
                for p, c in zip(an, us): de[p] = c
        fs = [bm.faces.new((x[i], x[(i + 1) % k], y[(i + 1) % k], y[i])) for x, y in zip(vs, vs[1:]) for i in range(k)]
        if tampas: fs += [bm.faces.new(vs[0][::-1]), bm.faces.new(vs[-1])]
        for f in fs: f.material_index = mat; f.smooth = liso

    def girado(perfil, mat, k=20, sx=1., c=(0, 0, 0), gomos=0, fundo=0.):
        loft([[(c[0] + r * (1 - fundo * abs(math.sin(t * gomos / 2))) * math.cos(t) * sx, c[1] + r * (1 - fundo * abs(math.sin(t * gomos / 2))) * math.sin(t), c[2] + z) for t in volta(k)] for r, z in perfil], mat)

    def tubo(pts, raios, mat, k=10, sx=1.):
        """Tubo ao longo de pontos no plano da guarda (y, z)."""
        aneis = []
        for i, (y, z) in enumerate(pts):
            a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; d = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
            ny, nz = -(b[1] - a[1]) / d, (b[0] - a[0]) / d
            aneis.append([(raios[i] * sx * math.cos(t), y + ny * raios[i] * math.sin(t), z + nz * raios[i] * math.sin(t)) for t in volta(k)])
        loft(aneis, mat)

    def joia(c, r, eixo, lados=8, alto=.6):
        """Pedra lapidada com engaste, virada para ±x."""
        girar = lambda a, b, h: (c[0] + eixo * h, c[1] + a, c[2] + b)
        loft([[girar(q * math.cos(t), q * math.sin(t), h) for t in volta(24)] for q, h in ((r * 1.42, -.004), (r * 1.42, r * .12), (r * 1.25, r * .34), (r * 1.02, r * .3))], OURO)
        loft([[girar(q * math.cos(t), q * math.sin(t), h) for t in volta(lados, f)] for q, h, f in ((r, 0, 0), (r, r * .22, 0), (r * .8, r * alto * .75, math.pi / lados), (r * .5, r * alto, 0))], JOIA, False)

    def pronto(nome):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        for f in bm.faces:
            for l in f.loops: l[uv].uv = de.get(l.vert, (0, 0))
        em = bpy.data.meshes.new(nome); bm.to_mesh(em); bm.free()
        for m in mats: em.materials.append(m)
        em.set_sharp_from_angle(angle=math.radians(32))
        o = bpy.data.objects.new(nome, em); bpy.context.scene.collection.objects.link(o)
        em.calc_loop_triangles(); print(nome.upper(), len(em.loop_triangles))
        return o
    return loft, girado, tubo, joia, pronto
