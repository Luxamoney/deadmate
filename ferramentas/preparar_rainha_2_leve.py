"""blender -b partes.blend -P leve.py -- pasta : malha leve com texturas refeitas a partir da original"""
import sys, time, bpy, numpy as np
T = time.time()
P = sys.argv[sys.argv.index("--") + 1]
TRI, LADO = 46000, 2048
alta = bpy.data.objects["alta"]
me = alta.data
partes = np.empty(len(me.vertices), np.int32); me.attributes["parte"].data.foreach_get("value", partes)
# Pele que vazou para a barra: abaixo do quadril só é perna o que está junto do osso.
co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
def ate(a, b):
    a, b = np.array(a), np.array(b); t = np.clip(((co - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
    return np.linalg.norm(co - (a + t[:, None] * (b - a)), axis=1)
D, E = (-.085, -.15, -.42), (.045, -.05, -.42)
perna = np.minimum.reduce([ate((-.105, -.13, 0), D) - .03, ate(D, (-.03, -.125, -.835)), ate((-.03, -.125, -.835), (-.025, -.17, -.9)), ate((.04, -.12, 0), E) - .03, ate(E, (.028, .13, -.82)), ate((.028, .13, -.82), (.035, .09, -.9))])
partes[(partes == 4) & (co[:, 2] < 0) & ((perna > .054) | (co[:, 2] > -.5))] = 3
partes[(partes == 4) & (co[:, 1] > .02) & (co[:, 2] > 0)] = 2
# Tecidos viram cores-marca: verde é o vestido, azul é o manto, magenta é o véu. O jogo troca pela cor do time.
me.attributes["parte"].data.foreach_set("value", partes)
# As pernas usam meias da cor do manto: se aparecerem entre as dobras, combinam com elas.
pintura = np.where((partes == 4) & (co[:, 2] < 0), 2, partes)
marca = np.array([[1, 1, 1, 1], [1, .02, 1, 1], [.02, .02, 1, 1], [.02, 1, .02, 1], [1, .86, .78, 1]], np.float32)
c = me.color_attributes.new("marca", "FLOAT_COLOR", "POINT"); c.data.foreach_set("color", marca[pintura].ravel())
c = me.color_attributes.new("tecido", "FLOAT_COLOR", "POINT")
c.data.foreach_set("color", np.repeat(((pintura >= 1) & (pintura <= 3)).astype(np.float32)[:, None], 4, 1).ravel())

leve = alta.copy(); leve.data = me.copy(); leve.name = "rainha"
bpy.context.scene.collection.objects.link(leve)
bpy.ops.object.select_all(action="DESELECT"); leve.select_set(True); bpy.context.view_layer.objects.active = leve
while leve.data.uv_layers: leve.data.uv_layers.remove(leve.data.uv_layers[0])
leve.data.calc_loop_triangles()
m = leve.modifiers.new("d", "DECIMATE"); m.ratio = TRI / len(leve.data.loop_triangles)

bpy.ops.object.modifier_apply(modifier="d")

leve.data.calc_loop_triangles(); print("TRI", len(leve.data.loop_triangles), round(time.time() - T, 1))
bpy.ops.object.shade_smooth()
leve.data.uv_layers.new(name="UVMap")
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=1.22, island_margin=0.0015, area_weight=0.3)
bpy.ops.object.mode_set(mode="OBJECT")
print("UV", round(time.time() - T, 1))

orig = bpy.data.materials["Material_0"]
me.materials[0] = orig
nt = orig.node_tree; nos, elos = nt.nodes, nt.links
bsdf = next(n for n in nos if n.type == "BSDF_PRINCIPLED"); saida = next(n for n in nos if n.type == "OUTPUT_MATERIAL")
origem = lambda e: bsdf.inputs[e].links[0].from_socket
cor, aspero, metal = origem("Base Color"), origem("Roughness"), origem("Metallic")
emi = nos.new("ShaderNodeEmission")
bw = nos.new("ShaderNodeRGBToBW"); elos.new(cor, bw.inputs[0])
claro = nos.new("ShaderNodeMath"); claro.operation = "MULTIPLY"; claro.inputs[1].default_value = 2.1; elos.new(bw.outputs[0], claro.inputs[0])
cinza = nos.new("ShaderNodeCombineColor"); [elos.new(claro.outputs[0], cinza.inputs[i]) for i in range(3)]
viva = nos.new("ShaderNodeVectorMath"); viva.operation = "SCALE"; viva.inputs[3].default_value = 1.5; elos.new(cor, viva.inputs[0])
tec = nos.new("ShaderNodeVertexColor"); tec.layer_name = "tecido"
mar = nos.new("ShaderNodeVertexColor"); mar.layer_name = "marca"
mis = nos.new("ShaderNodeMix"); mis.data_type = "RGBA"
elos.new(tec.outputs[0], mis.inputs[0]); elos.new(viva.outputs[0], mis.inputs[6]); elos.new(cinza.outputs[0], mis.inputs[7])
mul = nos.new("ShaderNodeMix"); mul.data_type = "RGBA"; mul.blend_type = "MULTIPLY"; mul.inputs[0].default_value = 1
elos.new(mis.outputs[2], mul.inputs[6]); elos.new(mar.outputs[0], mul.inputs[7])
orm = nos.new("ShaderNodeCombineColor"); elos.new(aspero, orm.inputs[1]); elos.new(metal, orm.inputs[2])

mat = bpy.data.materials.new("rainha"); mat.use_nodes = True
leve.data.materials.clear(); leve.data.materials.append(mat)
alvo = mat.node_tree.nodes.new("ShaderNodeTexImage"); mat.node_tree.nodes.active = alvo
s = bpy.context.scene
s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.use_denoising = False
s.world = bpy.data.worlds.new("w"); s.world.light_settings.distance = 0.12
bpy.ops.object.select_all(action="DESELECT"); alta.select_set(True); leve.select_set(True); bpy.context.view_layer.objects.active = leve
def assar(nome, tipo, lado, srgb, amostras):
    im = bpy.data.images.new(nome, lado, lado); im.colorspace_settings.name = "sRGB" if srgb else "Non-Color"
    alvo.image = im; s.cycles.samples = amostras
    bpy.ops.object.bake(type=tipo, use_selected_to_active=True, cage_extrusion=0.004, max_ray_distance=0.02, margin=6, normal_space="TANGENT")
    im.filepath_raw = f"{P}/{nome}.png"; im.file_format = "PNG"; im.save()
    print("ASSADO", nome, round(time.time() - T, 1), flush=True)
assar("rainha_normal", "NORMAL", LADO, False, 1)
elos.new(emi.outputs[0], saida.inputs["Surface"])
elos.new(mul.outputs[2], emi.inputs[0]); assar("rainha_cor", "EMIT", LADO, True, 2)
elos.new(orm.outputs[0], emi.inputs[0]); assar("rainha_orm", "EMIT", 1024, False, 1)
elos.new(bsdf.outputs[0], saida.inputs["Surface"]); assar("rainha_ao", "AO", 1024, False, 24)
bpy.data.objects.remove(alta)
bpy.data.orphans_purge(do_recursive=True)
bpy.ops.wm.save_as_mainfile(filepath=P + "/leve.blend")
print("FIM", round(time.time() - T, 1))
