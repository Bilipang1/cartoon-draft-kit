// The user's own models + skies for the Ghost Army world (from `textures and Models/`), loaded once before the engine
// builds the set (Bridge.tsx waits on loadAssets()). Licences: Sherman scan CC-BY-4.0 (credit Renafox in the description);
// the M3 halftrack is CC-BY-NC-4.0 = not usable in the monetised channel (CORE §8), so it is not loaded.
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { USDLoader } from "three/examples/jsm/loaders/USDLoader.js";
import { twoTone } from "../../engine/shade";
import { loadFabrics } from "./people";

export type Part = { geo: THREE.BufferGeometry; tex: "bark" | "foliage" | "leaves" | "other" };
export const ASSETS: {
  sherman?: THREE.BufferGeometry; shermanTex?: THREE.Texture;
  nature: Record<string, Part[]>; natureTex: Record<string, THREE.Texture>;
  /** Poly Haven tree_small_02 (CC0), thinned offline by scripts/prep_tree.mjs: trunk, branches, leaves with their own maps */
  tree02: { geo: THREE.BufferGeometry; map: THREE.Texture | null; leaves: boolean }[];
  sky: Record<"day" | "golden", THREE.Texture | undefined>;
  /** Poly Haven grass_medium_01 clumps (geometry, ground normals) + their material; leafy_grass recoloured = the lawn map */
  clumps: THREE.BufferGeometry[]; grassMat?: THREE.Material; lawn?: THREE.Texture;
  /** v4 hand props (CC-BY, CREDITS.md): long axis along +z, centred, real length; toon (Lambert) materials */
  props: Partial<Record<"mp40" | "mp3008" | "beer" | "mg34" | "pzfaust" | "tiger" | "boat", THREE.Group>>;
} = { props: {}, nature: {}, natureTex: {}, tree02: [], clumps: [], sky: { day: undefined, golden: undefined } };

/** a photo ground recoloured onto a painted base (Pudding r8 recipe): photo luminance detail x base, `keep` of its own hue */
const photoGround = async (url: string, base: string, keep: number) => {
  const img = await new THREE.ImageLoader().loadAsync(staticFile(url));
  const S = 2048, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d", { willReadFrequently: true })!; g.drawImage(img, 0, 0, S, S);
  const d = g.getImageData(0, 0, S, S), p = d.data, bs = new THREE.Color(base).convertLinearToSRGB(), B = [bs.r * 255, bs.g * 255, bs.b * 255];
  let mean = 0; for (let i = 0; i < p.length; i += 4) mean += p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114; mean /= p.length / 4;
  for (let i = 0; i < p.length; i += 4) { const l = 1 + 0.55 * ((p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114) / mean - 1);
    for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, (1 - keep) * B[c] * l + keep * p[i + c] * ((B[0] * 0.299 + B[1] * 0.587 + B[2] * 0.114) / mean)); }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};

const tex = (url: string, srgb = true) => new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(url), (t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; ok(t); }, undefined, bad));

/** the scan sits yawed ~45 deg with its root flipped: centre it, stand it on y 0, turn its long axis onto +x (PCA in xz) */
const normalizeTank = (g: THREE.BufferGeometry) => {
  g.computeBoundingBox(); const b = g.boundingBox!, p = g.attributes.position as THREE.BufferAttribute;
  let cx = 0, cz = 0; for (let i = 0; i < p.count; i++) { cx += p.getX(i); cz += p.getZ(i); } cx /= p.count; cz /= p.count;
  let sxx = 0, szz = 0, sxz = 0; for (let i = 0; i < p.count; i++) { const x = p.getX(i) - cx, z = p.getZ(i) - cz; sxx += x * x; szz += z * z; sxz += x * z; }
  const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz);
  g.translate(-cx, -b.min.y, -cz); g.rotateY(ang);
  g.computeBoundingBox(); const c = g.boundingBox!; g.translate(-(c.min.x + c.max.x) / 2, 0, -(c.min.z + c.max.z) / 2);
  // geometry only (toon material): weld the scan's split vertices so the normals come out smooth, not per-chunk noise
  g.deleteAttribute("uv"); g.deleteAttribute("normal"); const w = mergeVertices(g, 0.012);
  g.copy(w); g.computeVertexNormals(); g.computeBoundingBox();
  // the scan's surface noise (dents, holes) blotches the two-tone light: relax the normals over their neighbours
  { const n = g.attributes.normal as THREE.BufferAttribute, ix = g.index!.array, N = n.count, nb: number[][] = Array.from({ length: N }, () => []);
    for (let i = 0; i < ix.length; i += 3) for (let k = 0; k < 3; k++) { const a = ix[i + k], c = ix[i + (k + 1) % 3]; nb[a].push(c); nb[c].push(a); }
    let cur = Float32Array.from(n.array as Float32Array);
    for (let it = 0; it < 16; it++) { const nx = new Float32Array(cur.length);
      for (let v = 0; v < N; v++) { let x = cur[v * 3], y = cur[v * 3 + 1], z = cur[v * 3 + 2]; for (const u of nb[v]) { x += cur[u * 3]; y += cur[u * 3 + 1]; z += cur[u * 3 + 2]; }
        const L = Math.hypot(x, y, z) || 1; nx[v * 3] = x / L; nx[v * 3 + 1] = y / L; nx[v * 3 + 2] = z / L; }
      cur = nx; }
    n.array.set(cur); n.needsUpdate = true; }
  console.log("[ghost] sherman size", g.boundingBox!.getSize(new THREE.Vector3()).toArray().map((v) => v.toFixed(2)).join(" x "));
  return g;
};

/** a hand prop: centre it, turn its longest axis onto +z, scale it to `len` metres, Lambert materials keeping the colour maps */
const handProp = (root: THREE.Object3D, len: number, ground = false) => {
  root.updateMatrixWorld(true);
  const g = new THREE.Group(), box = new THREE.Box3();
  root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return;
    const geo = m.geometry.clone().applyMatrix4(m.matrixWorld), src = m.material as THREE.MeshStandardMaterial;
    const mat = new THREE.MeshLambertMaterial({ map: src.map ?? null, color: src.map ? 0xffffff : src.color, transparent: src.transparent, opacity: src.opacity });
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; g.add(mesh); geo.computeBoundingBox(); box.union(geo.boundingBox!); });
  const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3()), k = len / Math.max(sz.x, sz.y, sz.z);
  const rot = sz.x >= sz.y && sz.x >= sz.z ? new THREE.Matrix4().makeRotationY(-Math.PI / 2) : sz.y >= sz.z ? new THREE.Matrix4().makeRotationX(Math.PI / 2) : new THREE.Matrix4();
  g.children.forEach((m) => (m as THREE.Mesh).geometry.translate(-c.x, -c.y, -c.z).scale(k, k, k).applyMatrix4(rot));
  if (ground) { const b2 = new THREE.Box3(); g.children.forEach((m) => { const q = (m as THREE.Mesh).geometry; q.computeBoundingBox(); b2.union(q.boundingBox!); }); g.children.forEach((m) => (m as THREE.Mesh).geometry.translate(0, -b2.min.y, 0)); } // vehicles stand on y 0
  return g;
};

let P: Promise<void> | null = null;
export const loadAssets = () => (P ??= (async () => {
  const gl = new GLTFLoader(), fbx = new FBXLoader();
  const [tank, tTex, sDay, sGold, bark, fol, lea, , t02, usd, gDiff, gAlpha, lawn] = await Promise.all([
    gl.loadAsync(staticFile("ghost/sherman/sherman.glb")), tex("ghost/sherman/tex.jpg"),
    tex("ghost/sky/sky_09_2k.jpg"), tex("ghost/sky/sky_15_2k.jpg"),
    tex("ghost/nature/bark1.jpg"), tex("ghost/nature/F1_Foliage_Map1.png"), tex("ghost/nature/F1_Leaves_Map1.png"), loadFabrics(), gl.loadAsync(staticFile("ghost/tree02/tree02.glb")),
    new USDLoader().loadAsync(staticFile("ghost/env/grass_medium_01_2k.usdc")), tex("ghost/env/grass_medium_01_diff_2k.jpg"), tex("ghost/env/grass_medium_01_alpha_2k.png", false),
    photoGround("ghost/env/leafy_grass_diff_2k.jpg", "#5f7a3c", 0.1)]);
  ASSETS.lawn = lawn;
  const [mp40, mp3008, beer, mg34, pzfaust, tiger, boat] = await Promise.all(["mp40", "mp3008", "beer", "mg34", "pzfaust", "tiger", "boat"].map((n) => gl.loadAsync(staticFile(`ghost/models/${n}/scene.gltf`))));
  ASSETS.props = { mp40: handProp(mp40.scene, 0.83), mp3008: handProp(mp3008.scene, 0.8), beer: handProp(beer.scene, 0.24), mg34: handProp(mg34.scene, 1.22),
    pzfaust: handProp(pzfaust.scene, 1.0), tiger: handProp(tiger.scene, 8.45, true), boat: handProp(boat.scene, 4.4, true) }; // real lengths (Tiger I 8.45 m with gun; a small Rhine fishing boat)
  usd.updateMatrixWorld(true);
  usd.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return;
    const tris = (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; if (tris < 200 || tris > 1600) return; // mid clumps (Pudding)
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld); g.computeBoundingBox(); const bb = g.boundingBox!;
    g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    const n = g.attributes.normal as THREE.BufferAttribute; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); // ground normals: blades shade like the lawn
    ASSETS.clumps.push(g); });
  ASSETS.grassMat = twoTone(new THREE.MeshLambertMaterial({ map: gDiff, alphaMap: gAlpha, alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color().setRGB(7.4, 8.6, 4.4) })); // olive, not lime (verifier r2)
  t02.scene.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return;
    const mat = m.material as THREE.MeshStandardMaterial, leaves = /leaves/.test(mat.name), geo = m.geometry.clone(); geo.computeVertexNormals();
    if (leaves) { geo.computeBoundingBox(); const bb = geo.boundingBox!, c = bb.getCenter(new THREE.Vector3()), p = geo.attributes.position as THREE.BufferAttribute, n = geo.attributes.normal as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i) - c.x, p.getY(i) - c.y, p.getZ(i) - c.z).normalize(); n.setXYZ(i, v.x, v.y * 0.7 + 0.3, v.z); } n.needsUpdate = true; } // a round crown in the toon light
    ASSETS.tree02.push({ geo, map: mat.map, leaves }); });
  tank.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !ASSETS.sherman) ASSETS.sherman = normalizeTank(m.geometry.clone()); });
  tTex.flipY = false; ASSETS.shermanTex = tTex; // glTF uv convention
  for (const s of [sDay, sGold]) s.mapping = THREE.EquirectangularReflectionMapping;
  ASSETS.sky = { day: sDay, golden: sGold };
  for (const t of [bark, fol, lea]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  ASSETS.natureTex = { bark, foliage: fol, leaves: lea };
  for (const n of ["F1_BushHigh", "F1_BushMid", "F1_BushLow", "F1_Tree1", "F1_Tree2", "F1_Tree3", "F1_Tree4"]) {
    const root = await fbx.loadAsync(staticFile(`ghost/nature/${n}.fbx`)), parts: Part[] = [];
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material], g = m.geometry.clone().applyMatrix4(m.matrixWorld);
      const kind = (name: string): Part["tex"] => /bark|trunk|wood|branch/i.test(name) ? "bark" : "leaves"; // leaves: the pack's white leaf mask, tinted green in the set
      if (mats.length === 1 || !g.groups.length) parts.push({ geo: g, tex: kind(mats[0].name) });
      else for (const gr of g.groups) { const s = g.clone(); s.setDrawRange(0, Infinity); const idx = s.index; if (!idx) continue;
        s.setIndex(Array.from(idx.array).slice(gr.start, gr.start + gr.count)); s.clearGroups(); parts.push({ geo: s, tex: kind(mats[gr.materialIndex ?? 0].name) }); }
      console.log("[ghost] nature", n, m.name, mats.map((x) => x.name).join(","));
    });
    // FBX units are cm: scale to metres, stand on y 0
    const box = new THREE.Box3(); parts.forEach((q) => { q.geo.computeBoundingBox(); box.union(q.geo.boundingBox!); });
    const k = box.max.y - box.min.y > 30 ? 0.01 : 1;
    parts.forEach((q) => { q.geo.translate(0, -box.min.y, 0); q.geo.scale(k, k, k); q.geo.computeVertexNormals(); });
    // leaves: normals from the crown centre (a soft round crown in the toon light, not a speckle of lit / shaded cards)
    const cy = 0.62 * (box.max.y - box.min.y) * k;
    for (const q of parts) if (q.tex === "leaves") { const p = q.geo.attributes.position as THREE.BufferAttribute, nrm = q.geo.attributes.normal as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i) - cy, p.getZ(i)).normalize(); nrm.setXYZ(i, v.x, v.y * 0.7 + 0.3, v.z); } nrm.needsUpdate = true; }
    console.log("[ghost] nature size", n, ((box.max.x - box.min.x) * k).toFixed(2), ((box.max.y - box.min.y) * k).toFixed(2), ((box.max.z - box.min.z) * k).toFixed(2));
    ASSETS.nature[n] = parts;
  }
})());
