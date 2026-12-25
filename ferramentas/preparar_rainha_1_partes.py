import sys, math, heapq, time, bpy, bmesh, numpy as np
T = time.time()
P = sys.argv[sys.argv.index("--") + 1]
o = bpy.data.objects["alta"]
bm = bmesh.new(); bm.from_mesh(o.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
bm.to_mesh(o.data); bm.free()
me = o.data
n = len(me.vertices)
co = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3).astype(float)
no = np.empty(n * 3, np.float32); me.vertices.foreach_get("normal", no); no = no.reshape(-1, 3).astype(float)
e = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", e); e = e.reshape(-1, 2)
# cor de cada ponto
uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2)
lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", lv)
im = next(n.image for n in me.materials[0].node_tree.nodes if n.type == "TEX_IMAGE" and n.image.size[0] == 4096 and any(l.to_socket.name == "Base Color" for x in n.outputs for l in x.links) or n.type == "TEX_IMAGE" and n.image.name == "Image_0")
W, H = im.size
px = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(H, W, 4)
cv = np.zeros((n, 3)); cv[lv] = px[(uv[:, 1] * H).astype(int).clip(0, H - 1), (uv[:, 0] * W).astype(int).clip(0, W - 1), :3]
print("LIDO", round(time.time() - T, 1), im.name)
d = co[e[:, 1]] - co[e[:, 0]]; L = np.linalg.norm(d, axis=1) + 1e-9
conc = np.maximum(0, -((no[e[:, 1]] - no[e[:, 0]]) * d).sum(1) / L)
# Entre partes, a fronteira prefere os vincos.
custo = L * (1 + 60 * conc) + 0.02 * np.maximum(0, conc - 0.12)
S = 0.002116
def frente(px_, py): return (0, (px_ - 322) * S, 0.0153 + (460 - py) * S)
def lado(px_, py): return (90, (px_ - 966) * S, 0.0153 + (460 - py) * S)
def tras(px_, py): return (180, (px_ - 1610) * S, 0.0153 + (460 - py) * S)
def outro(px_, py): return (270, (px_ - 2254) * S, 0.0153 + (460 - py) * S)
NOMES = ["coroa", "capuz", "manto", "vestido", "pele"]
SEM = {
 "capuz": [frente(310, 120), frente(290, 165), frente(345, 165), tras(1610, 130), lado(900, 130), outro(2330, 130)],
 "manto": [frente(300, 205), frente(300, 188), frente(243, 235), frente(405, 262), frente(90, 700), frente(570, 740), frente(195, 520), frente(450, 480), tras(1610, 230), tras(1610, 400), tras(1610, 600), tras(1520, 500), tras(1710, 520), tras(1400, 720), tras(1820, 720), lado(930, 300), lado(930, 480), outro(2310, 300), outro(2300, 480), outro(2330, 268), frente(215, 262), frente(450, 340)],
 "vestido": [frente(280, 265), frente(345, 260), frente(310, 330), frente(300, 480), frente(370, 560), frente(260, 640), frente(400, 700), frente(330, 420), frente(262, 330), frente(362, 330)],
 "pele": [frente(322, 240), frente(232, 220), frente(180, 330), frente(140, 385), frente(385, 230), frente(440, 260), frente(420, 320), frente(312, 870), frente(305, 760), frente(462, 200), lado(935, 225), outro(2335, 225)],
}
SEM["manto"] += [(0,-.183,.587),(0,.091,.567),(0,-.06,.522),(0,-.264,.216),(0,.122,.308),(0,.183,.247),
 (180,-.061,.518),(180,-.122,.32),(180,.1676,.518),(180,.137,.366),(180,.183,.579),(180,.122,.579),(180,.152,.213),(270,.174,.244),(270,.183,.152),
 (-45,-.04,.562),(-45,-.081,.48),(-45,-.071,.287),(45,.091,.247)]
SEM["vestido"] += [(45,-.076,.43)]
SEM["pele"] += [(0,.081,.527),(0,-.02,.485),(270,.1626,.535),(270,.152,.485),(-45,-.02,.267),(0,-.17,.548),(180,.335,.2285),(-45,-.01,.552),(45,-.071,.511),(-45,.02,.52)]
SEM["vestido"] += [(0,-.091,.5),(0,-.1,.49),(0,-.061,.496)]
SEM["manto"] += [(135,-.081,.452),(270,.193,.348),(135,-.112,.5235),(-45,.04,.2976),(45,-.03,.348)]
SEM["capuz"] += [(180,.091,.6425),(180,.05,.65)]
rot = np.full(n, -1, np.int8); dist = [math.inf] * n; fila = []
ouro = (cv[:, 0] - cv[:, 2]) / np.maximum(cv[:, 0], .01) > 0.45
coroa = ((co[:, 2] > 0.835) & ouro) | (co[:, 2] > 0.868)
for i in np.nonzero(coroa)[0]: rot[i] = 0; dist[i] = 0
for nome, ls in SEM.items():
    k = NOMES.index(nome)
    for g, u, z in ls:
        r = math.radians(g)
        cam = np.array([math.sin(r), -math.cos(r)]); lat = np.array([math.cos(r), math.sin(r)])
        perto = np.nonzero((np.abs(co[:, :2] @ lat - u) < 0.006) & (np.abs(co[:, 2] - z) < 0.006))[0]
        i = perto[np.argmax(co[perto, :2] @ cam)] if len(perto) else -1
        if i < 0: print("SEM PONTO", nome, g, u, z); continue
        rot[i] = k; dist[i] = 0; heapq.heappush(fila, (0.0, int(i)))
ordem = np.argsort(np.concatenate([e[:, 0], e[:, 1]]), kind="stable")
viz = np.concatenate([e[:, 1], e[:, 0]])[ordem].tolist(); cc = np.concatenate([custo, custo])[ordem].tolist()
ini = np.concatenate([[0], np.cumsum(np.bincount(e.ravel(), minlength=n))]).tolist()
r = rot.tolist()
while fila:
    c, i = heapq.heappop(fila)
    if c > dist[i]: continue
    for q in range(ini[i], ini[i + 1]):
        j = viz[q]; x = c + cc[q]
        if x < dist[j]: dist[j] = x; r[j] = r[i]; heapq.heappush(fila, (x, j))
rot = np.array(r, np.int8)
um = np.eye(5, dtype=np.float32)[rot]; grau = np.bincount(e.ravel(), minlength=n)[:, None]
for _ in range(45):
    soma = np.stack([np.bincount(e[:, 0], um[e[:, 1], k], n) + np.bincount(e[:, 1], um[e[:, 0], k], n) for k in range(5)], 1)
    um = (0.4 * um + 0.6 * soma / grau).astype(np.float32)
rot = um.argmax(1).astype(np.int8)
print("PARTES", dict(zip(NOMES, np.bincount(rot.clip(0), minlength=5))), round(time.time() - T, 1))
at = me.attributes.new("parte", "INT", "POINT"); at.data.foreach_set("value", rot.astype(np.int32))
cores = np.array([[.9, .7, .1, 1], [.9, .9, .85, 1], [.2, .3, .9, 1], [.1, .7, .3, 1], [.95, .5, .4, 1]], np.float32)
ca = me.color_attributes.new("ver", "BYTE_COLOR", "POINT"); ca.data.foreach_set("color", cores[rot.clip(0)].ravel())
orig = me.materials[0]
m = bpy.data.materials.new("ver"); m.use_nodes = True
nt = m.node_tree; a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "ver"
nt.links.new(a.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"])
orig.use_fake_user = True
me.materials[0] = m
np.savez(P + "/partes.npz", co=co, no=no, rot=rot, cv=cv)
bpy.ops.wm.save_as_mainfile(filepath=P + "/partes.blend", compress=False)
print("FIM", round(time.time() - T, 1))
