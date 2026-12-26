"""Troca as texturas de um .glb pronto sem tocar na malha nem nos ossos."""
import io
import json
import struct

import numpy as np
from PIL import Image


class Glb:
    def __init__(self, caminho):
        b = open(caminho, "rb").read()
        n = struct.unpack("<I", b[12:16])[0]
        self.json = json.loads(b[20:20 + n])
        bruto = b[28 + n:]
        self.partes = []
        for v in self.json["bufferViews"]:
            de = v.get("byteOffset", 0)
            self.partes.append(bruto[de:de + v["byteLength"]])

    def imagem(self, i):
        return Image.open(io.BytesIO(self.partes[self.json["images"][i]["bufferView"]]))

    def acessor(self, i):
        a = self.json["accessors"][i]
        tipo = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]
        n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}[a["type"]]
        v = np.frombuffer(self.partes[a["bufferView"]], tipo, a["count"] * n, a.get("byteOffset", 0))
        return v.reshape(a["count"], n)

    def material(self, nome):
        return next(m for m in self.json["materials"] if m.get("name") == nome)

    def guardar(self, imagem, nome, qualidade):
        """Põe a imagem no arquivo e devolve o número da textura."""
        fluxo = io.BytesIO()
        imagem.save(fluxo, "WEBP", quality=qualidade, method=6)
        for i, img in enumerate(self.json["images"]):
            if img.get("name") == nome:
                self.partes[img["bufferView"]] = fluxo.getvalue()
                return next(k for k, t in enumerate(self.json["textures"]) if self.fonte(t) == i)
        self.partes.append(fluxo.getvalue())
        self.json["bufferViews"].append({"buffer": 0})
        self.json["images"].append({"bufferView": len(self.partes) - 1, "mimeType": "image/webp", "name": nome})
        modelo = dict(self.json["textures"][0])
        modelo.pop("source", None)
        modelo["extensions"] = {"EXT_texture_webp": {"source": len(self.json["images"]) - 1}}
        self.json["textures"].append(modelo)
        return len(self.json["textures"]) - 1

    @staticmethod
    def fonte(textura):
        return textura.get("extensions", {}).get("EXT_texture_webp", textura).get("source")

    def salvar(self, caminho):
        corpo = b""
        for v, p in zip(self.json["bufferViews"], self.partes):
            corpo += b"\0" * (-len(corpo) % 4)
            v["byteOffset"], v["byteLength"] = len(corpo), len(p)
            corpo += p
        corpo += b"\0" * (-len(corpo) % 4)
        self.json["buffers"] = [{"byteLength": len(corpo)}]
        texto = json.dumps(self.json, separators=(",", ":")).encode()
        texto += b" " * (-len(texto) % 4)
        with open(caminho, "wb") as f:
            f.write(struct.pack("<4sII", b"glTF", 2, 28 + len(texto) + len(corpo)))
            f.write(struct.pack("<I4s", len(texto), b"JSON") + texto + struct.pack("<I4s", len(corpo), b"BIN\0") + corpo)
