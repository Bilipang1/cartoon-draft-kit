"""Copy Sketchfab glTF packs into public/ for the toon engine: keep geometry + base colour only.
usage: python scripts/prep_props.py <src_dir_with_scene.gltf> <dst_dir> [max_px=1024]
Normal / metallic-roughness / emissive / occlusion refs are dropped from the materials (the two-tone shading ignores
them and some are 15-18 MB PNGs), base colour maps are resized to max_px (JPEG unless the PNG has real alpha)."""
import json, os, shutil, sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
max_px = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
os.makedirs(dst, exist_ok=True)
j = json.load(open(os.path.join(src, "scene.gltf"), encoding="utf8"))
keep = set()
for m in j.get("materials", []):
    sg = m.get("extensions", {}).pop("KHR_materials_pbrSpecularGlossiness", None)
    if sg:  # three dropped spec-gloss (r147): its diffuse becomes the base colour
        pbr = m.setdefault("pbrMetallicRoughness", {})
        if "diffuseTexture" in sg: pbr["baseColorTexture"] = sg["diffuseTexture"]
        if "diffuseFactor" in sg: pbr["baseColorFactor"] = sg["diffuseFactor"]
        pbr["metallicFactor"] = 0
    m.pop("extensions", None)  # transmission / clearcoat / sheen maps: the toon shading reads none of them
    for k in ("normalTexture", "occlusionTexture", "emissiveTexture"):
        m.pop(k, None)
    pbr = m.get("pbrMetallicRoughness", {})
    pbr.pop("metallicRoughnessTexture", None)
    if "baseColorTexture" in pbr:
        keep.add(j["textures"][pbr["baseColorTexture"]["index"]]["source"])
for i in keep:
    img = j["images"][i]
    im = Image.open(os.path.join(src, img["uri"]))
    alpha = im.mode in ("RGBA", "LA") and im.getchannel("A").getextrema()[0] < 250
    im.thumbnail((max_px, max_px))
    name = os.path.splitext(os.path.basename(img["uri"]))[0] + (".png" if alpha else ".jpg")
    os.makedirs(os.path.join(dst, "textures"), exist_ok=True)
    (im if alpha else im.convert("RGB")).save(os.path.join(dst, "textures", name), quality=90)
    img["uri"] = "textures/" + name
    img.pop("mimeType", None)
for b in j["buffers"]:
    shutil.copyfile(os.path.join(src, b["uri"]), os.path.join(dst, b["uri"]))
if "extensionsUsed" in j: j["extensionsUsed"] = [e for e in j["extensionsUsed"] if e != "KHR_materials_pbrSpecularGlossiness"]
if "extensionsRequired" in j: j["extensionsRequired"] = [e for e in j["extensionsRequired"] if e != "KHR_materials_pbrSpecularGlossiness"]
json.dump(j, open(os.path.join(dst, "scene.gltf"), "w", encoding="utf8"))
print(dst, "maps kept:", len(keep))
