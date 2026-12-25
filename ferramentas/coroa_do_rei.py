"""Coroa do rei. É executado por preparar_rei_2_ossos.py.

Sozinho, para ver o resultado: blender -b --factory-startup -P coroa_do_rei.py -- coroa.blend
"""
import math, os, sys, bpy, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forja import OURO, JOIA, VELHO, forja, volta


def cruz(loft, c, u, w, n, raio, grosso, mat):
    """Cruz pátea, como a do rei do xadrez. `u` e `w` são os eixos dela e `n` é a frente."""
    u, w, n, c = (np.array(x, float) for x in (u, w, n, c))
    for g in range(4):
        a = math.pi / 2 * g; d, l = u * math.cos(a) + w * math.sin(a), -u * math.sin(a) + w * math.cos(a)
        cantos = [(0, .16), (.55, .2), (1, .52), (.9, 0), (1, -.52), (.55, -.2), (0, -.16)]
        anel = lambda e, f: [tuple(c + d * raio * r * f + l * raio * q * f + n * e) for r, q in cantos]
        loft([anel(-grosso, .93), anel(-grosso * .6, 1), anel(grosso * .6, 1), anel(grosso, .93)], mat, False)


def fazer_coroa(aro, alto=.052):
    """`aro`: pontos em volta do elmo, em metros, com o centro na origem. Pontas em cruz e em flor, como a peça do rei."""
    loft, girado, tubo, joia, pronto = forja()
    aro = np.asarray(aro, float); k = len(aro); fora = aro / np.linalg.norm(aro, axis=1)[:, None]
    def faixa(perfil, mat): loft([[(*(p + d * r), z) for p, d in zip(aro, fora)] for r, z in perfil], mat, tampas=False)
    def anel(perfil, mat):
        vs = perfil + [perfil[0]]
        faixa(vs, mat)
    anel([(0, 0), (.006, 0), (.0085, .006), (.0065, .011), (.0075, .03), (.0105, .036), (.0085, .042), (.002, .042)], OURO)
    anel([(.0075, .0125), (.0095, .0145), (.0095, .0165), (.0075, .0185)], VELHO)
    anel([(.0078, .0265), (.0098, .0275), (.0098, .0295), (.0078, .0305)], VELHO)
    n = 12
    for i in range(n):
        j = int(round(i * k / n)) % k; d = np.array((*fora[j], 0)); l = np.array((-d[1], d[0], 0)); b = np.array((*(aro[j] + fora[j] * .006), .04)); cima = np.array((*(fora[j] * .22), 1))
        if i % 3 == 0:
            loft([[tuple(b + cima * h + l * x * q + d * y * q * .6) for x, y in ((1, 0), (0, 1), (-1, 0), (0, -1))] for h, q in ((-.004, .013), (.012, .006), (.02, .0045))], OURO)
            cruz(loft, b + cima * .036, l, cima / np.linalg.norm(cima), d, .021, .0035, OURO)
        else:
            q = [(1, 0), (.7, .7), (0, 1), (-.7, .7), (-1, 0), (-.7, -.7), (0, -1), (.7, -.7)]
            loft([[tuple(b + cima * h + l * x * r + d * y * r * .55) for x, y in q] for h, r in ((-.004, .014), (.008, .0085), (.015, .005), (.021, .0068), (.027, .0045), (.031, .0008))], OURO)
        # Pedras na faixa, uma por ponta: disco lapidado virado para fora.
        c = np.array((*(aro[j] + fora[j] * .008), .0225)); m_ = OURO, JOIA; w = np.array((0, 0, 1.))
        for r, h0, h1, mat in ((.0075, 0, .002, OURO), (.0055, .002, .0055, JOIA)):
            loft([[tuple(c + d * h + (l * math.cos(t) * 1.25 + w * math.sin(t)) * r * g) for t in volta(10)] for h, g in ((h0 - .002, 1), (h0 + (h1 - h0) * .5, 1), (h1, .6))], mat, False)
    return pronto('coroa_do_rei')


if __name__ == "__main__" and "--" in sys.argv and sys.argv[-1].endswith(".blend"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    t = volta(72); o = fazer_coroa(np.stack([.09 * np.cos(t), .125 * np.sin(t)], -1))
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1])
