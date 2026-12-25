"""Manoplas de ouro, com os dedos fechados no cabo da espada. Usadas pelos scripts que preparam o rei. Medidas em metros."""
import math, numpy as np
from forja import OURO, COURO, VELHO, forja, volta

un = lambda v: np.array(v, float) / np.linalg.norm(v)


def fazer_manoplas(maos):
    """`maos[lado]`: punho, centro do cabo, direção da lâmina, da palma e dos dedos. O lado esquerdo fica em +x."""
    loft, girado, tubo, joia, pronto = forja()

    def capsula(a, b, ra, rb, mat, eixo, achatar=1., passos=3):
        """Gomo entre dois pontos, com pontas redondas. `eixo` é a direção da largura."""
        a, b = np.array(a), np.array(b); d = un(b - a); w = un(eixo - d * (d @ eixo)); v_ = np.cross(d, w); an = []
        for t in np.linspace(-math.pi / 2, 0, passos): an.append((a + d * ra * math.sin(t), ra * max(.12, math.cos(t))))
        for t in np.linspace(0, math.pi / 2, passos): an.append((b + d * rb * math.sin(t), rb * max(.12, math.cos(t))))
        loft([[tuple(c_ + w * r * math.cos(q_) + v_ * r * achatar * math.sin(q_)) for q_ in volta(8)] for c_, r in an], mat)

    def lamina(a, b, fora, eixo, larg_, alto_, mat=OURO):
        """Chapa curva sobre um gomo, do lado de fora."""
        a, b = np.array(a), np.array(b); d = un(b - a); w = un(eixo - d * (d @ eixo)); f = un(fora - d * (d @ fora) - w * (w @ fora)); secoes = []
        for t, g in ((0, .92), (.12, 1.04), (.5, 1), (.88, 1.04), (1, .92)):
            c_ = a + (b - a) * t
            ext = [c_ + (w * math.sin(q_) * larg_ + f * math.cos(q_) * alto_) * g for q_ in np.linspace(-1.75, 1.75, 7)]
            secoes.append([tuple(v) for v in ext] + [tuple(c_ + (w * math.sin(q_) * larg_ + f * math.cos(q_) * alto_) * g * .84) for q_ in np.linspace(1.75, -1.75, 7)])
        loft(secoes, mat)

    for Pn, G, L, palma, d in maos.values():
        costas = -palma
        pt = lambda a, b, c_=0.: G + d * a + costas * b + L * c_
        # Punho e costas da mão.
        capsula(Pn - d * .03, pt(-.045, .012), .034, .034, COURO, L, .82)
        capsula(pt(-.055, .012, -.022), pt(-.008, .021, -.026), .02, .019, COURO, L, .85); capsula(pt(-.055, .012, .022), pt(-.008, .021, .026), .02, .019, COURO, L, .85)
        capsula(pt(-.05, .012), pt(-.006, .021), .023, .021, COURO, L, .85)
        # Punho largo da manopla, que cobre a emenda com o braço.
        w_ = np.cross(d, L); anel = lambda a, r: [tuple(Pn + d * a + L * r * math.cos(t) + w_ * r * .92 * math.sin(t)) for t in volta(24)]
        loft([anel(a, r) for a, r in ((.03, .036), (.0, .038), (-.05, .05), (-.085, .060), (-.090, .063), (-.092, .060), (-.085, .055), (-.05, .045), (.0, .034), (.03, .032))], OURO, tampas=False)
        for i, (a0, a1) in enumerate(((-.066, -.043), (-.049, -.024), (-.03, -.002))):
            lamina(pt(a0, .009 + i * .003), pt(a1, .012 + i * .004), costas, L, .049, .029 - i * .0005)
        for i in range(4):
            c_ = .033 - i * .0215; g = (1, 1.05, 1, .88)[i]
            n0, n1, n2, n3 = pt(.004, .031, c_), pt(.031 * g, .012, c_ * .98), pt(.026 * g, -.02, c_ * .97), pt(-.004, -.029 * g, c_ * .97)
            capsula(n0, n1, .0112 * g, .0105 * g, COURO, L); capsula(n1, n2, .0105 * g, .0098 * g, COURO, L); capsula(n2, n3, .0098 * g, .0085 * g, COURO, L)
            lamina(n0 + (n1 - n0) * .12, n1, d + costas * .9, L, .0122 * g, .0142 * g); lamina(n1 + (n2 - n1) * .1, n2, d - costas * .1, L, .0116 * g, .0134 * g); lamina(n2 + (n3 - n2) * .12, n3, -costas + d * .5, L, .0108 * g, .0122 * g)
            capsula(n0 + (costas - d * .2) * .004, n0 + (costas - d * .5) * .0125, .0095 * g, .004, VELHO, L)
        # Polegar por cima dos dedos.
        t0, t1, t2, t3 = pt(-.052, -.002, .036), pt(-.026, -.022, .05), pt(-.002, -.036, .038), pt(.014, -.041, .018)
        capsula(t0, t1, .0165, .0125, COURO, L); capsula(t1, t2, .012, .011, COURO, d); capsula(t2, t3, .0108, .009, COURO, d)
        lamina(t0 + (t1 - t0) * .25, t1, L - costas * .3, d, .0148, .0165); lamina(t1 + (t2 - t1) * .12, t2, L * .5 - costas, d, .013, .0142); lamina(t2 + (t3 - t2) * .12, t3, -costas + L * .2, d, .0118, .0128)
    man = pronto("manoplas")
    for l, s in (("l", 1), ("r", -1)):
        vg = man.vertex_groups.new(name=f"hand_{l}")
        vg.add([v.index for v in man.data.vertices if v.co.x * s > 0], 1, "REPLACE")
    return man
