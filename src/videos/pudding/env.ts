// Pudding environment assets (user-supplied 2026-11-10, Poly Haven): grass_medium_01 clumps (USD) scattered over the
// lawns per view (ground-level views only), and the kloofendal partly-cloudy HDRI (EXR) as the day sky dome. Golden/night keep the gradient sky.
import * as THREE from "three";
import { staticFile } from "remotion";
import { USDLoader } from "three/examples/jsm/loaders/USDLoader.js";
import { EXRLoader } from "three/examples/jsm/loaders/EXRLoader.js";
import { NOINK } from "../../engine/ink";
import { twoTone } from "../../engine/shade";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { PHOTO, PropKind, DYN, PC_SPOTS, concrete } from "./town";

/** sunAz = the sun's angle in the dome shader's frame (atan(z, x) before yaw), sunEl in radians, sunCol = the sun's
 *  hue (luminance 1), lo = the upper sky box-averaged to LO_W x LO_H rgb (row 0 = horizon, last row = zenith) */
export type SkyStats = { horizon: THREE.Color; upper: THREE.Color; sunAz: number; sunEl: number; sunCol: THREE.Color; sunE: THREE.Color; lo: Float32Array };
const LO_W = 128, LO_H = 32;
export type Env = { clumps: THREE.BufferGeometry[]; grassMat: THREE.Material; sky: THREE.DataTexture; skyStats: SkyStats; sedan: THREE.Group; carTex: THREE.Texture; tree: THREE.Group; treeFar: THREE.Group; props: Record<PropKind, THREE.Group>; extra: Record<"a340" | "airport" | "tower" | "phone" | "desk" | "mailbox" | "pc", THREE.Group> };

/** a photo ground map recoloured onto the painted palette: the photo's luminance detail carries `base` (the old canvas
 *  painter's fill), with `keep` of the photo's own hue mixed back in. Repeat = texture tiles per UV unit of town.ts. */
const photoGround = async (file: string, base: string, keep: number, repeat: number) => {
  const img = await new THREE.ImageLoader().loadAsync(staticFile("pudding/env/textures/" + file));
  const S = 2048, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d", { willReadFrequently: true })!; g.drawImage(img, 0, 0, S, S);
  const d = g.getImageData(0, 0, S, S), p = d.data;
  const bs = new THREE.Color(base).convertLinearToSRGB(), B = [bs.r * 255, bs.g * 255, bs.b * 255]; // canvas pixels are sRGB
  let mean = 0; for (let i = 0; i < p.length; i += 4) mean += p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114;
  mean /= p.length / 4;
  for (let i = 0; i < p.length; i += 4) {
    const l = 1 + 0.55 * ((p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114) / mean - 1); // r8: detail x0.55 (refs grit 58 vs ours 72)
    for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, (1 - keep) * B[c] * l + keep * p[i + c] * ((B[0] * 0.299 + B[1] * 0.587 + B[2] * 0.114) / mean));
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
  return t;
};

/** loads the grass USD (geometry only: its own materials point at EXR maps we don't ship) + its diffuse/alpha + the sky,
 *  the photo grounds (into town.ts PHOTO, read when the town builds) and the new parked sedan */
export const loadEnv = async (): Promise<Env> => {
  const tl = new THREE.TextureLoader();
  const gl = (u: string) => new GLTFLoader().loadAsync(staticFile(u)).then((r) => r.scene);
  const [usd, diff, alpha, sky, asphalt, tiles, lawn, sedan, tree, treeFar, truck, car2, trolley, bin, mbox, cbox, carTex, a340, airport, tower, phone, desk, mailbox, pc] = await Promise.all([
    new USDLoader().loadAsync(staticFile("pudding/env/grass_medium_01_2k.usdc")),
    tl.loadAsync(staticFile("pudding/env/textures/grass_medium_01_diff_2k.jpg")),
    tl.loadAsync(staticFile("pudding/env/textures/grass_medium_01_alpha_2k.png")),
    new EXRLoader().setDataType(THREE.FloatType).loadAsync(staticFile("pudding/env/sky_2k.exr")),
    photoGround("asphalt_01_diff_2k.jpg", "#5a6072", 0.1, 1), // town asphalt UV = 4 m (r14: blue-slate body, refs pave blue-violet, lots read sat .11; r11: cool slate; r8 #746a70 read rose-brown, hue 0, under the blue sky)
    photoGround("large_floor_tiles_02_diff_2k.jpg", "#e8e6dc", 0.1, 0.83), // r11: near-neutral pale (#e2d8c4 read cream-yellow, hue 40 sat .23) // concrete UV = 1.5 m -> ~0.6 m tiles
    photoGround("leafy_grass_diff_2k.jpg", "#4f8a45", 0.08, 3), // r16 (audit 6: aerial lawns read lime): was #5a9a40 // r8b: #6cb43e x the day sat boost read neon lime // lawn UV = 6 m -> 2 m per photo
    gl("pudding/env/sedan_new.glb"),
    gl("pudding/env/tree/tree.gltf"), gl("pudding/env/tree_far/tree.gltf"), // scripts/tree_lite.mjs output (near / far LOD)
    gl("pudding/env/props/truck/scene.gltf"), gl("pudding/env/props/car2/scene.gltf"), // scripts/prep_props.py output
    gl("pudding/env/props/trolley/scene.gltf"), gl("pudding/env/props/bin/scene.gltf"), gl("pudding/env/props/mailbox2/scene.gltf"), gl("pudding/env/props/cbox/scene.gltf"), // r15 user packs (CC-BY: yevheniia, Andrew.Mischenko)
    tl.loadAsync(staticFile("pudding/env/sedan_paint.png")), // scripts/car_paint.py
    ...["a340", "airport", "tower", "phone", "desk", "mailbox", "pc"].map((n) => gl(`pudding/env/props/${n}/scene.gltf`)), // r5 user packs
  ]);
  carTex.flipY = false; carTex.colorSpace = THREE.SRGBColorSpace; carTex.anisotropy = 8; // glTF UV convention
  Object.assign(PHOTO, { asphalt, tiles, lawn, tree: true });
  usd.updateMatrixWorld(true);
  const clumps: THREE.BufferGeometry[] = [];
  usd.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const tris = (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3;
    if (tris < 200 || tris > 1600) return; // the mid clumps: single blades read as litter, the 2-6k clumps cost too much
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
    g.computeBoundingBox(); const bb = g.boundingBox!;
    g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); // sit on its own root
    // ground normals: blades shade like the lawn under them (no purple back faces breaking the lawn into dark tufts)
    const n = g.attributes.normal as THREE.BufferAttribute; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
    clumps.push(g);
  });
  if (!clumps.length) throw new Error("grass USD: no clump meshes in range");
  diff.colorSpace = THREE.SRGBColorSpace; diff.anisotropy = 8;
  // the photo diffuse averages sRGB (36,36,18); this linear gain maps that mean onto the painted lawn (grassHD #679f45)
  const grassMat = twoTone(new THREE.MeshLambertMaterial({ map: diff, alphaMap: alpha, alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color().setRGB(7.0, 10.3, 6.2) }) /* s4 r4: blades less neon */); // r16c (verifier 2: still neon, teal in shade): warmer, darker; r16b (verifier: neon blades): was 6.2/15/7.9
  grassMat.userData.wind = { amp: 0.05, h: 0.5, flutter: 0.3 }; // r15 atmos.ts applyWind: blade tips sway (local units, clump ~0.5 tall)
  sky.mapping = THREE.EquirectangularReflectionMapping;
  return { clumps, grassMat, sky, skyStats: skyStats(sky), sedan, carTex, tree, treeFar, props: { truck, car2, trolley, bin, sedan, mbox, cbox }, extra: { a340, airport, tower, phone, desk, mailbox, pc } };
};

/** HDRI sky dome (NOINK, follows the lens like makeSky): exposure, saturation and yaw tunable per view */
export const makeHdrSky = (tex: THREE.Texture) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, expo: { value: 1.0 }, sat: { value: 1.5 }, yaw: { value: 0 }, below: { value: new THREE.Color() } }, // r8: sat 1.5, refs skies are a clean saturated blue
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform sampler2D map; uniform float expo, sat, yaw; uniform vec3 below; varying vec3 vP;
      void main(){ vec3 d = normalize(vP); float c = cos(yaw), s = sin(yaw); d.xz = mat2(c, -s, s, c) * d.xz;
        vec2 uv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5);
        vec3 col = texture2D(map, uv).rgb * expo; float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = max(mix(vec3(l), col, sat), 0.0);
        gl_FragColor = vec4(mix(below, col, smoothstep(-0.02, 0.03, d.y)), 1.0); }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1100, 64, 32), mat);
  m.renderOrder = -1; m.frustumCulled = false; m.layers.set(NOINK); return m;
};

// ---------------- grass scatter ----------------
const MASK = 1024, CAP = 24000, STEP = 0.13;
const hash = (x: number, z: number, k: number) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };

/** top-down lawn mask around (cx, cz): r = 1 where the highest surface below 1 m is a lawn material, g = its height */
const lawnMask = (gl: THREE.WebGLRenderer, root: THREE.Object3D, cx: number, cz: number, R: number) => {
  const rt = new THREE.WebGLRenderTarget(MASK, MASK, { type: THREE.FloatType, depthBuffer: true });
  const cam = new THREE.OrthographicCamera(-R, R, R, -R, 0, 2);
  cam.position.set(cx, 1.0, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, -10, cz); cam.updateMatrixWorld();
  const vs = "varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }";
  const lawn = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: vs, fragmentShader: "varying float vY; void main(){ gl_FragColor = vec4(1.0, vY, 0.0, 1.0); }" });
  const other = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: vs, fragmentShader: "void main(){ gl_FragColor = vec4(0.0); }" });
  const saved: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.layers.mask === 1 << NOINK) return; // sky + cards never block the lawn
    saved.push([m, m.material]);
    m.material = (m.material as THREE.Material).userData?.lawn ? lawn : other;
  });
  const vis = root.children.filter((c) => c.layers.mask === 1 << NOINK && c.visible); vis.forEach((c) => (c.visible = false));
  cam.layers.enableAll();
  const prevRt = gl.getRenderTarget(), clr = gl.getClearColor(new THREE.Color()), ca = gl.getClearAlpha();
  gl.setRenderTarget(rt); gl.setClearColor(0x000000, 0); gl.clear(); gl.render(root, cam);
  const px = new Float32Array(MASK * MASK * 4); gl.readRenderTargetPixels(rt, 0, 0, MASK, MASK, px);
  gl.setRenderTarget(prevRt); gl.setClearColor(clr, ca);
  for (const [m, mat] of saved) m.material = mat;
  vis.forEach((c) => (c.visible = true));
  rt.dispose(); lawn.dispose(); other.dispose();
  // world (x, z) -> lawn height or null; readPixels row 0 is the image bottom = +z (up vector is -z)
  return (x: number, z: number) => {
    const i = Math.floor(((x - cx + R) / (2 * R)) * MASK), j = Math.floor(((cz + R - z) / (2 * R)) * MASK);
    if (i < 0 || j < 0 || i >= MASK || j >= MASK) return null;
    const o = (j * MASK + i) * 4;
    return px[o] > 0.5 ? px[o + 1] : null;
  };
};

export type GrassView = { pos: [number, number, number]; look: [number, number, number]; fov: number };
/** one InstancedMesh per clump; per view a world-anchored jittered grid inside the lens wedge, thinned with distance
 *  (far clumps scaled up so the cover stays even). `show(i)` swaps in view i's instances; null = no grass (interiors). */
export const buildGrass = (gl: THREE.WebGLRenderer, root: THREE.Object3D, env: Env, views: (GrassView | null)[]) => {
  const meshes = env.clumps.map((g) => {
    const m = new THREE.InstancedMesh(g, env.grassMat, CAP);
    m.count = 0; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.layers.set(NOINK); // blades: no ink noise
    root.add(m); return m;
  });
  root.updateMatrixWorld(true);
  const perView = views.map((v) => {
    if (!v) return null;
    const [px, py, pz] = v.pos, R = 30;
    if (py > 10) return null; // aerials: blades are sub-pixel noise up there, the painted lawn reads better
    const at = lawnMask(gl, root, px, pz, R);
    const fw = new THREE.Vector2(v.look[0] - px, v.look[2] - pz).normalize();
    const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(v.fov / 2)) * (1080 / 1920)) + THREE.MathUtils.degToRad(18);
    const cand: { x: number; y: number; z: number; p: number }[] = [];
    let sum = 0;
    for (let ix = Math.floor((px - R) / STEP); ix <= (px + R) / STEP; ix++) for (let iz = Math.floor((pz - R) / STEP); iz <= (pz + R) / STEP; iz++) {
      const x = (ix + hash(ix, iz, 1)) * STEP, z = (iz + hash(ix, iz, 2)) * STEP, dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
      if (d > R || d < 0.6 || (dx * fw.x + dz * fw.y) / d < Math.cos(half)) continue;
      const y = at(x, z);
      if (y === null) continue;
      const p = Math.min(1, Math.pow(5 / Math.hypot(d, py), 2)); // full cover inside ~5 m of the lens
      cand.push({ x, y, z, p }); sum += p;
    }
    const k = Math.min(1, CAP / Math.max(sum, 1)), out: THREE.Matrix4[][] = meshes.map(() => []);
    const q = new THREE.Quaternion(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    for (const c of cand) {
      const kp = c.p * k, h = hash(c.x, c.z, 3);
      if (h > kp) continue;
      const vi = Math.floor(hash(c.x, c.z, 4) * meshes.length);
      if (out[vi].length >= CAP) continue;
      const sc = (0.8 + 0.5 * hash(c.x, c.z, 5)) * Math.min(4, 1 / Math.sqrt(kp));
      q.setFromAxisAngle(up, hash(c.x, c.z, 6) * Math.PI * 2); s.set(sc, 0.55 * (0.85 + 0.3 * hash(c.x, c.z, 7)), sc); // mowed suburban lawn: height never grows with the far spread
      out[vi].push(new THREE.Matrix4().compose(new THREE.Vector3(c.x, c.y - 0.01, c.z), q, s));
    }
    return out;
  });
  let cur = -2;
  return {
    counts: perView.map((o) => (o ? o.reduce((a, l) => a + l.length, 0) : 0)),
    show(i: number) {
      if (i === cur) return; cur = i;
      const o = perView[i];
      meshes.forEach((m, j) => {
        const l = o ? o[j] : [];
        l.forEach((mx, n) => m.setMatrixAt(n, mx)); m.count = l.length; m.instanceMatrix.needsUpdate = true;
      });
    },
  };
};

// ---------------- photo trees ----------------
const TREE_H = 4.53; // tree_small_02 height (m)
/** the user's tree (tree_lite.mjs, ~100k tris) instanced at town.ts PHOTO_TREES: two-tone bark, leaves on NOINK
 *  (77k small leaves under the Laplacian ink read as black noise), every part casts a shadow */
export const buildTrees = (root: THREE.Object3D, env: Env, at: { x: number; y: number; z: number; h: number; seed: number }[], lenses: [number, number, number][]) => {
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  // near LOD (203k tris) within 70 m of any tour lens, far LOD (39k: 2-tri leaves, half of them) beyond
  const near = (t: { x: number; z: number }) => lenses.some(([x, , z]) => Math.hypot(x - t.x, z - t.z) < 70);
  for (const [src, list] of [[env.tree, at.filter(near)], [env.treeFar, at.filter((t) => !near(t))]] as const) {
    if (list.length) instTree(root, src, list.map((t) => { const s = t.h / TREE_H; q.setFromAxisAngle(up, hash(t.seed, 0, 8) * Math.PI * 2); return new THREE.Matrix4().compose(new THREE.Vector3(t.x, t.y - 0.03, t.z), q, new THREE.Vector3(s, s * (0.9 + 0.2 * hash(t.seed, 0, 9)), s)); }));
  }
};
const treeMats = new Map<string, THREE.Material>();
const instTree = (root: THREE.Object3D, tree: THREE.Group, mx: THREE.Matrix4[]) => {
  tree.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const src = m.material as THREE.MeshStandardMaterial, leaves = src.name === "leaves";
    src.map!.colorSpace = THREE.SRGBColorSpace; src.map!.anisotropy = 8;
    // leaves: linear gain maps the photo leaf mean sRGB (97,113,56) onto the painted crown green #5d9a3c
    const mat = treeMats.get(src.name) ?? twoTone(new THREE.MeshLambertMaterial({ map: src.map, side: THREE.DoubleSide, color: leaves ? new THREE.Color().setRGB(0.91, 1.95, 1.15) : "#ffffff" }));
    treeMats.set(src.name, mat); mat.userData.wind = leaves ? { amp: 0.12, h: TREE_H, flutter: 0.25 } : { amp: 0.06, h: TREE_H, flutter: 0 }; // r15 atmos.ts applyWind: crown sways, trunk bends at the top only
    const im = new THREE.InstancedMesh(m.geometry, mat, Math.max(1, mx.length));
    mx.forEach((x, i) => im.setMatrixAt(i, x)); im.count = mx.length;
    im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
    if (leaves) im.layers.set(NOINK);
    root.add(im);
  });
};

// ---------------- glb props (user r2: truck, car, trolley, bin; Sketchfab packs via scripts/prep_props.py) ----------------
/** size + clean-up per kind: native units vary (cm, 1/100 m), so each is fitted to a real dimension.
 *  drop = materials that are not the object (car_scene ships a chest, wall lanterns and a shadow plane). */
const FIT: Record<PropKind, { len?: number; h?: number; drop?: RegExp; yaw?: number; opaque?: boolean }> = {
  truck: { len: 6.6 }, // day-cab tractor
  car2: { len: 4.5, drop: /chest|shadow|lantern/ },
  sedan: { len: 4.8 },
  trolley: { h: 1.02 },
  bin: { h: 1.05 }, // residential wheelie bin
  mbox: { h: 1.15, drop: /spiderweb/, opaque: true, yaw: -Math.PI / 2 }, /* model long axis = x: -PI/2 points it at the street (+x end -> +z) */ // curb mailbox on its post: cobweb card dropped, its material is flagged BLEND (ghost), door turned to the street
  cbox: { h: 0.42 }, // a moving / produce carton
};
const propMats = new Map<THREE.Material, THREE.Material>();
let sedanM: THREE.Material | null = null;
const sedanMat = (tex: THREE.Texture) => (sedanM ??= carPaintMat(tex, "#ffffff"));
const opaqueMats = new Map<THREE.Material, THREE.Material>();
const toonMat = (m: THREE.MeshStandardMaterial, opaque = false) => {
  const cache = opaque ? opaqueMats : propMats;
  let t = cache.get(m);
  if (!t) {
    if (m.map) { m.map.colorSpace = THREE.SRGBColorSpace; m.map.anisotropy = 8; }
    const glassy = !opaque && (m.transparent || /glass|window/i.test(m.name));
    t = twoTone(new THREE.MeshPhongMaterial({ map: m.map, color: m.color, specular: "#4a4a52", shininess: m.roughness < 0.4 ? 60 : 20,
      transparent: glassy, opacity: glassy ? Math.min(m.opacity, 0.55) : 1, depthWrite: !glassy, side: m.side }));
    cache.set(m, t);
  }
  return t;
};
/** opaque: ignore the pack's alpha (the airport kit's one atlas is flagged BLEND: every building read as ghost glass) */
type Fit = { len?: number; h?: number; k?: number; drop?: RegExp; yaw?: number; opaque?: boolean };
/** the meshes of src (minus `drop` materials) baked to src space, and the matrix that fits them: bottom-centre at the
 *  origin, scaled so the longest horizontal side = len, or the height = h, or by k */
const fitParts = (src: THREE.Object3D, fit: Fit, matFor: (m: THREE.MeshStandardMaterial) => THREE.Material) => {
  let top: THREE.Object3D = src; while (top.parent) top = top.parent; top.updateMatrixWorld(true);
  // world space of the loaded scene (its Z-up root fix included); a kit sub-node keeps its showcase offset, which the bbox fit removes
  const parts: { g: THREE.BufferGeometry; m: THREE.Material }[] = [], bb = new THREE.Box3();
  src.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
    if (fit.drop?.test(mat.name) || fit.drop?.test(m.name)) return; // material or (sanitised) node name
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld); g.computeBoundingBox(); bb.union(g.boundingBox!);
    parts.push({ g, m: matFor(mat) });
  });
  const sz = bb.getSize(new THREE.Vector3()), k = fit.k ?? (fit.len ? fit.len / Math.max(sz.x, sz.z) : fit.h! / sz.y);
  const norm = new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeTranslation(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2));
  return { parts, norm };
};
/** one fitted static copy of src (hero props: the desk phones, the A340, the airport pieces); src may be a sub-node */
export const fittedCopy = (src: THREE.Object3D, fit: Fit) => {
  const { parts, norm } = fitParts(src, fit, (m) => toonMat(m, fit.opaque)), g = new THREE.Group();
  for (const { g: geo, m } of parts) {
    const o = new THREE.Mesh(geo.applyMatrix4(norm), m), glassy = (m as THREE.MeshPhongMaterial).transparent;
    o.castShadow = !glassy; o.receiveShadow = true; if (glassy) o.layers.set(NOINK); g.add(o);
  }
  if (fit.yaw) g.rotation.y = fit.yaw;
  const outer = new THREE.Group(); outer.add(g); return outer; // outer = free for the placement transform
};
/** one InstancedMesh per (prop part) for every placement of each kind; parts baked into a fitted prop space
 *  (bottom-centre at the origin) so the placement matrix is just ground position + yaw */
export const buildProps = (root: THREE.Object3D, env: Env, at: { kind: PropKind; x: number; y: number; z: number; yaw: number }[]) => {
  const counts: Record<string, number> = {};
  for (const kind of Object.keys(FIT) as PropKind[]) {
    const list = at.filter((p) => p.kind === kind);
    counts[kind] = list.length;
    if (!list.length) continue;
    const fit = FIT[kind], { parts, norm } = fitParts(env.props[kind], fit, (m) => (kind === "sedan" ? sedanMat(env.carTex) : toonMat(m, fit.opaque)));
    const mx = list.map((p) => new THREE.Matrix4().makeRotationY(p.yaw + (fit.yaw ?? 0)).setPosition(p.x, p.y, p.z).multiply(norm));
    for (const { g, m } of parts) {
      const im = new THREE.InstancedMesh(g, m, mx.length);
      mx.forEach((x, i) => im.setMatrixAt(i, x));
      if (kind === "sedan") list.forEach((p, i) => im.setColorAt(i, new THREE.Color(PAINTS[1 + (Math.abs(Math.round(p.x * 7 + p.z * 3)) % (PAINTS.length - 1))])));
      im.castShadow = !(m as THREE.MeshPhongMaterial).transparent; im.receiveShadow = true; im.frustumCulled = false;
      if ((m as THREE.MeshPhongMaterial).transparent) im.layers.set(NOINK);
      root.add(im);
    }
  }
  return counts;
};

// ---------------- ground macro variation ----------------
/** photo grounds tile every 2-4 m and read as wallpaper from the aerials: a world-space two-octave value noise
 *  (23 m + 7 m) breaks the repeat (+-12 % value), and on the lawns adds drier yellow-green patches. Chained after
 *  twoTone's own onBeforeCompile; vWPos is twoTone's world-position varying. */
export const applyMacro = (root: THREE.Object3D) => {
  const done = new Set<THREE.Material>();
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined;
    if (!m || done.has(m) || !m.map) return;
    const src = m.map.source; // r16b: by image, so the airport's tiled clones of the lawn get the macro too
    const kind = src === PHOTO.lawn?.source ? 1 : src === PHOTO.asphalt?.source ? 2 : src === PHOTO.tiles?.source ? 3 : 0;
    if (!kind || m.userData.macroDone) return; // shared cached material: wrap once (a 2nd world build doubled the macro)
    done.add(m); m.userData.macroDone = true;
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      sh.fragmentShader = sh.fragmentShader
        .replace("void main() {", `float mhash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mhash(i), mhash(i + vec2(1, 0)), f.x), mix(mhash(i + vec2(0, 1)), mhash(i + vec2(1, 1)), f.x), f.y); }
void main() {`)
        .replace("#include <map_fragment>", `#include <map_fragment>
  { float n = 0.65 * mnoise(vWPos.xz / 23.0) + 0.35 * mnoise(vWPos.xz / 7.0 + 17.0);
    diffuseColor.rgb *= mix(0.88, 1.12, n);
    ${kind === 1 ? `diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.12, 1.04, 0.7), smoothstep(0.55, 0.8, mnoise(vWPos.xz / 13.0 + 41.0)) * 0.6);
    diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.68); // r16b (verifier: neon lawn) 20 % desaturated; s4 r4 (user: colours) 32 %
    { float far = smoothstep(120.0, 500.0, distance(vWPos.xz, cameraPosition.xz)), fld = mnoise(floor(vWPos.xz / 70.0) * 1.7 + 3.0); // r16b: farm fields past the town (the aerials showed one flat green slab)
      vec3 crop = fld < 0.33 ? vec3(0.86, 0.74, 0.46) : fld < 0.6 ? vec3(0.62, 0.78, 0.42) : vec3(0.82, 0.88, 0.6);
      diffuseColor.rgb = mix(diffuseColor.rgb, crop * dot(diffuseColor.rgb, vec3(0.6)) * 1.3, far * 0.7 * step(0.0, abs(fract(vWPos.x / 70.0) - 0.5) - 0.01) * step(0.0, abs(fract(vWPos.z / 70.0) - 0.5) - 0.01)); }` : ""} }`);
    };
    m.customProgramCacheKey = () => key() + "_macro" + kind;
    m.needsUpdate = true;
  });
};

// ---------------- sky stats (lighting that agrees with the HDRI) ----------------
/** mean linear colour of the HDRI's horizon band (0-5 deg) and upper sky (20-70 deg), rows weighted by cos(el) */
const skyStats = (t: THREE.DataTexture): SkyStats => {
  const { data, width: W, height: H } = t.image as { data: Float32Array; width: number; height: number };
  const band = (e0: number, e1: number) => {
    const c = [0, 0, 0]; let wsum = 0;
    for (let r = 0; r < H; r++) {
      const el = ((r + 0.5) / H - 0.5) * 180; // row 0 = nadir (shader: v = asin(y)/pi + 0.5)
      if (el < e0 || el > e1) continue;
      const w = Math.cos((el * Math.PI) / 180);
      for (let x = 0; x < W; x += 4) { const o = (r * W + x) * 4; c[0] += data[o] * w; c[1] += data[o + 1] * w; c[2] += data[o + 2] * w; wsum += w; }
    }
    return new THREE.Color(c[0] / wsum, c[1] / wsum, c[2] / wsum);
  };
  // the sun = the brightest texel above the horizon (row -> elevation as above, column -> the shader's u)
  let best = -1, bx = 0, by = 0;
  for (let r = H >> 1; r < H; r++) for (let x = 0; x < W; x++) { const o = (r * W + x) * 4, s = data[o] + data[o + 1] + data[o + 2]; if (s > best) { best = s; bx = x; by = r; } }
  // the sun's hue: mean of the texels within 5 % of the peak (a clipped core alone reads white)
  // the sun core = the texels within 5 % of the peak: their mean = the sun's hue, their sum = its irradiance (sunE, on
  // a surface facing it); they stay out of `lo`, since the sun is the key light and must not light the shade fill too
  const sc = [0, 0, 0], sunE = new THREE.Color(0, 0, 0), core = new Set<number>(); let n = 0;
  for (let r = Math.max(H >> 1, by - 20); r < Math.min(H, by + 21); r++) for (let x = bx - 20; x <= bx + 20; x++) {
    const i = r * W + ((x + W) % W), o = i * 4; if (data[o] + data[o + 1] + data[o + 2] < 0.05 * best) continue;
    const dO = (2 * Math.PI / W) * (Math.PI / H) * Math.cos(((r + 0.5) / H - 0.5) * Math.PI);
    sc[0] += data[o]; sc[1] += data[o + 1]; sc[2] += data[o + 2]; n++; core.add(i);
    sunE.r += data[o] * dO; sunE.g += data[o + 1] * dO; sunE.b += data[o + 2] * dO;
  }
  const sunCol = new THREE.Color(sc[0] / n, sc[1] / n, sc[2] / n); sunCol.multiplyScalar(1 / (0.2126 * sunCol.r + 0.7152 * sunCol.g + 0.0722 * sunCol.b));
  // the upper hemisphere box-averaged, sun core left out
  const lo = new Float32Array(LO_W * LO_H * 3), fx = W / LO_W, fy = (H >> 1) / LO_H;
  for (let r = H >> 1; r < H; r++) for (let x = 0; x < W; x++) {
    if (core.has(r * W + x)) continue;
    const o = (r * W + x) * 4, q = (Math.floor((r - (H >> 1)) / fy) * LO_W + Math.floor(x / fx)) * 3;
    lo[q] += data[o] / (fx * fy); lo[q + 1] += data[o + 1] / (fx * fy); lo[q + 2] += data[o + 2] / (fx * fy);
  }
  return { horizon: band(0, 5), upper: band(20, 70), sunAz: ((bx + 0.5) / W - 0.5) * 2 * Math.PI, sunEl: ((by + 0.5) / H - 0.5) * Math.PI, sunCol, sunE, lo };
};

/** the light the sky dome (as drawn: turned by yaw, x expo, saturated by sat) and a sunlit ground (albedo x the light
 *  that reaches it from above) throw on a surface facing each world axis (+X -X +Y -Y +Z -Z): cosine-weighted irradiance
 *  over the whole sphere, so a wall gets half sky, half ground, and the -Y face is pure ground bounce */
export type SkySample = (el: number, phi: number) => number[];
/** the HDRI dome as drawn (turned by yaw, x expo, saturated by sat) as a SkySample, + its sun on a level surface */
export const photoSky = (S: SkyStats, yaw: number, expo: number, sat: number): { sky: SkySample; sunUp: number[] } => ({
  sky: (el, phi) => {
    const r = Math.min(LO_H - 1, Math.floor((el / (Math.PI / 2)) * LO_H)), x = (((Math.floor(((phi - yaw) / (2 * Math.PI) + 0.5) * LO_W)) % LO_W) + LO_W) % LO_W;
    const q = (r * LO_W + x) * 3, c = [S.lo[q] * expo, S.lo[q + 1] * expo, S.lo[q + 2] * expo], l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    return c.map((k) => Math.max(0, l + (k - l) * sat)); // texture angle + yaw = world angle
  },
  sunUp: [S.sunE.r, S.sunE.g, S.sunE.b].map((k) => k * Math.sin(S.sunEl) * expo),
});
/** the light a sky (any SkySample: the photo dome or the painted gradient) and a sunlit ground (albedo x the light
 *  that reaches it from above: sky + sunUp) throw on a surface facing each world axis (+X -X +Y -Y +Z -Z):
 *  cosine-weighted irradiance over the whole sphere, so a wall gets half sky, half ground, and -Y is pure bounce */
export const skyCube = (sky: SkySample, sunUp: number[], groundAlb: THREE.Color) => {
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], E = dirs.map(() => [0, 0, 0]);
  const samples: { d: number[]; L: number[]; w: number }[] = [];
  const dA = (2 * Math.PI / LO_W) * (Math.PI / 2 / LO_H);
  for (let r = 0; r < LO_H; r++) {
    const el = ((r + 0.5) / LO_H) * Math.PI / 2, ce = Math.cos(el), se = Math.sin(el);
    for (let x = 0; x < LO_W; x++) {
      const phi = ((x + 0.5) / LO_W - 0.5) * 2 * Math.PI;
      samples.push({ d: [ce * Math.cos(phi), se, ce * Math.sin(phi)], L: sky(el, phi), w: ce * dA });
    }
  }
  // the ground below the horizon: an even field lit by the sky above it (irradiance on +Y) and the sun, times its albedo
  const up = [0, 0, 0];
  for (const s of samples) { const k = s.d[1] * s.w / Math.PI; up[0] += s.L[0] * k; up[1] += s.L[1] * k; up[2] += s.L[2] * k; }
  const G = [(up[0] + sunUp[0]) * groundAlb.r, (up[1] + sunUp[1]) * groundAlb.g, (up[2] + sunUp[2]) * groundAlb.b];
  dirs.forEach((n, i) => {
    for (const s of samples) {
      const k = (n[0] * s.d[0] + n[1] * s.d[1] + n[2] * s.d[2]) * s.w / Math.PI;
      if (k > 0) { E[i][0] += s.L[0] * k; E[i][1] += s.L[1] * k; E[i][2] += s.L[2] * k; }
    }
    const gk = n[1] < 0 ? 1 : n[1] === 0 ? 0.5 : 0; // share of an even lower hemisphere a face sees: down 1, wall 1/2, up 0
    E[i][0] += G[0] * gk; E[i][1] += G[1] * gk; E[i][2] += G[2] * gk;
  });
  return E.map(([r, g, b]) => new THREE.Vector3(r, g, b));
};

// ---------------- car paint (user r3: "refine the car model") ----------------
/** period paint colours for the AI sedan (hero = index 0, the red it shipped with, cleaned) */
export const PAINTS = ["#c4482f", "#e6dcc2", "#7fa2c4", "#3d5c4a", "#7a2c2c", "#d6c49a", "#f0eee8", "#2c3c5c", "#a6aab2", "#c8963e"];
/** the sedan atlas cleaned by scripts/car_paint.py: flat paint (alpha = paint mask) times uPaint, or times the
 *  instance colour on InstancedMesh copies; glass already one deep blue-grey; chrome, tyres and lenses as shipped */
/** s4 r3 (user: "no raytracing and lighting on the cars", "cars are super dull"): every car reflects a sky dome by fresnel (a bright
 *  skyline strip near the horizon, the street below); the takes set it per light (CAR_ENV is shared by all car materials) */
// moved to the shared engine 2026-11-12 (src/engine/surface.ts)
export { CAR_ENV, carEnv, carPaintMat, reflectify } from "../../engine/surface";
import { CAR_ENV, carPaintMat } from "../../engine/surface";

// ---------------- r5 user packs: phones, desk set, drop box, A340, airport ----------------
/** the terminal modules' floor height (kit metres), read off the interior test still */
const TERMINAL_FLOOR = 0.3;
/** a node of a kit scene by its glTF name (GLTFLoader sanitises names: "07.Modulo1" -> "07Modulo1") */
const kitNode = (src: THREE.Object3D, name: string) => {
  const n = src.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name));
  if (!n) throw new Error("airport kit: no node " + name);
  return n;
};
/** fills the DYN slots town.ts left for the user's glbs. Facing (yaw) per pack was read off a test still:
 *  the phone's keypad, the A340's nose, the desk set's chair side. */
export const fillSlots = (env: Env) => {
  const E = env.extra, put = (slot: THREE.Group | null, o: THREE.Object3D) => { if (slot) slot.add(o); };
  put(DYN.phoneMgr, fittedCopy(E.phone, { k: 1 })); put(DYN.phoneSales, fittedCopy(E.phone, { k: 1 }));
  put(DYN.deskSet, fittedCopy(E.desk, { k: 0.001 })); // millimetres; the whole set (desk, chair, lamp, books, photos), chair on +z
  put(DYN.dropBox, fittedCopy(E.mailbox, { h: 1.32 }));
  if (DYN.deskSet?.parent) for (const [x, y, z, yaw] of PC_SPOTS) { const pc = fittedCopy(E.pc, { h: 0.47, opaque: true, drop: /^Material$|BezierCurve/ }); /* r16b verifier: the pack ships its own desk slab ("Material") + cables hanging below it; tower ~0.33 m, monitor ~0.66 m wide */ pc.position.set(x, y, z); pc.rotation.y = yaw; DYN.deskSet.parent.add(pc); } // r16b (user): the user's Gaming Desktop PC on the desks where the beige box computers stood // the blue collection box the label envelopes go into
  put(DYN.plane, fittedCopy(E.a340, { len: 63.7 })); // A340-300
  if (DYN.airport) buildAirport(DYN.airport, env);
};
/** the airport (local metres, origin = town.ts AIRPORT; x east, z south): a three-piece runway along x on the north,
 *  an asphalt apron, two terminal modules facing the apron, a jet bridge out to the user's A340 at the gate, the user's
 *  tower, the kit hangar, two kit jets on stands, a bus, baggage trucks, ULD containers, stairs, a fire truck, all on
 *  a big lawn. Kit pieces are real metres (k 1). */
const buildAirport = (g: THREE.Group, env: Env) => {
  const kit = env.extra.airport, P2 = (name: string, x: number, z: number, yaw = 0, y = 0) => { const o = fittedCopy(kitNode(kit, name), { k: 1, drop: /COLLIDERS/, opaque: true }); o.position.set(x, y, z); o.rotation.y = yaw; g.add(o); return o; };
  const surf = (map: THREE.Texture | null, col: string, x0: number, z0: number, x1: number, z1: number, y: number, over = false) => {
    const mat = over ? new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
      : twoTone(new THREE.MeshLambertMaterial({ map, color: col }));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), mat);
    m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = !over; if (over) m.layers.set(NOINK); g.add(m); return m;
  };
  const tiled = (t: THREE.Texture | undefined, rx: number, rz: number) => { if (!t) return null; const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, rz); c.needsUpdate = true; return c; };
  /** a markings overlay (transparent canvas, NOINK, polygon offset) drawn in local metres over the rect */
  const marks = (x0: number, z0: number, x1: number, z1: number, y: number, ppm: number, draw: (c: CanvasRenderingContext2D, X: (x: number) => number, Z: (z: number) => number, px: number) => void) => {
    const W = Math.min(8192, Math.round((x1 - x0) * ppm)), H = Math.min(8192, Math.round((z1 - z0) * ppm)), px = W / (x1 - x0);
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c2 = cv.getContext("2d")!;
    draw(c2, (x) => (x - x0) * px, (z) => (z - z0) * (H / (z1 - z0)), px);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; surf(t, "#fff", x0, z0, x1, z1, y, true);
  };
  surf(tiled(PHOTO.lawn, 1400 / 6, 900 / 6), "#ffffff", -700, -450, 700, 450, -0.02); // the field
  // apron: pale concrete slabs, stand lead-in lines + stop bars + numbers, a taxilane, a service road
  surf(tiled(concrete(), 560 / 8, 235 / 8), "#e8e8ea", -260, -60, 300, 175, 0.02); // r16b (verifier: apron tile repeat): the painted pour, like every other outdoor slab // pale concrete slabs (the asphalt photo stayed dark)
  marks(-260, -60, 300, 104, 0.04, 6, (c, X, Z, px) => {
    c.strokeStyle = "#f2c23a"; c.lineWidth = 0.25 * px; c.fillStyle = "#f2c23a";
    for (const [sx, n] of [[-45, "4"], [60, "5"], [140, "6"]] as const) {
      c.beginPath(); c.moveTo(X(sx), Z(-55)); c.lineTo(X(sx), Z(78)); c.stroke(); c.fillRect(X(sx - 4), Z(78), 8 * px, 0.4 * px);
      c.font = `bold ${8 * px}px Arial`; c.textAlign = "center"; c.fillText(n, X(sx + 8), Z(70));
    }
    c.beginPath(); c.moveTo(X(-255), Z(-30)); c.lineTo(X(295), Z(-30)); c.stroke();
    c.strokeStyle = "#f6f4ee"; c.setLineDash([3 * px, 2 * px]); c.lineWidth = 0.15 * px;
    for (const z of [92, 100]) { c.beginPath(); c.moveTo(X(-255), Z(z)); c.lineTo(X(295), Z(z)); c.stroke(); }
  });
  // runway 09/27: 1400 x 46 m along x on the north: edge lines, centreline dashes, piano keys, aiming blocks, numbers
  surf(tiled(PHOTO.asphalt, 1400 / 8, 46 / 8), "#c8c8cc", -700, -173, 700, -127, 0.03);
  marks(-700, -173, 700, -127, 0.05, 4, (c, X, Z, px) => {
    c.fillStyle = "#f6f4ee";
    c.fillRect(X(-690), Z(-172), 1380 * px, 0.9 * px); c.fillRect(X(-690), Z(-128.9), 1380 * px, 0.9 * px);
    for (let x = -600; x < 600; x += 50) c.fillRect(X(x), Z(-150.45), 30 * px, 0.9 * px);
    for (const e of [-1, 1]) {
      const xe = e * 690;
      for (let k = 0; k < 8; k++) for (const s of [-1, 1]) c.fillRect(X(e < 0 ? xe + 6 : xe - 36), Z(-150 + s * (3 + k * 2.6)) - 0.9 * px, 30 * px, 1.8 * px);
      for (const s of [-1, 1]) c.fillRect(X(e < 0 ? -350 : 290), Z(-150 + s * 7) - 2.25 * px, 60 * px, 4.5 * px);
      c.save(); c.translate(X(e < 0 ? xe + 60 : xe - 60), Z(-150)); c.rotate(e < 0 ? Math.PI / 2 : -Math.PI / 2);
      c.font = `bold ${18 * px}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(e < 0 ? "09" : "27", 0, 0); c.restore();
    }
  });
  // two taxiways from the apron's north edge up to the runway, yellow centrelines + hold lines
  for (const tx of [-180, 220]) {
    surf(tiled(PHOTO.asphalt, 23 / 8, 67 / 8), "#c8c8cc", tx - 11.5, -127, tx + 11.5, -60, 0.025);
    marks(tx - 11.5, -127, tx + 11.5, -60, 0.045, 6, (c, X, Z, px) => { c.fillStyle = "#f2c23a"; c.fillRect(X(tx) - 0.12 * px, 0, 0.25 * px, 67 * px); c.fillRect(X(tx - 11.5), Z(-125), 23 * px, 0.3 * px); });
  }
  /* r17: the kit terminal modules (cut-away, see-through) are replaced by town.ts buildTerminal (TERM) */
  P2("06.Tunnel", -40, 90, Math.PI / 2); // the jet bridge from the terminal front (z 105) out to the A340 door
  const a = fittedCopy(env.extra.a340, { len: 63.7 }); a.position.set(-45, 0, 42); g.add(a);
  const tw = fittedCopy(env.extra.tower, { h: 48 }); tw.position.set(170, 0, 215); g.add(tw); // r6 still: at (95, 150) it walled off the gate view
  P2("04.Hangar", 190, 120);
  P2("18.2.Airplane", 60, 40); P2("18.1.Airplane", 140, 30); P2("03.AirplaneStairs", 46, 46, Math.PI / 2);
  P2("20.PassengerBus", -80, 72); P2("21.1.BaggageTruck", -18, 52, 0.3); P2("21.2.BaggageTruck", -12, 62, 0.3);
  for (let i = 0; i < 4; i++) P2(i % 2 ? "05.Container2" : "05.Container", -24, 28 + i * 4.4);
  P2("19.Firetruck", 165, 82, Math.PI / 2);
  /* r17: the kit interior pieces gave way to town.ts buildTerminal's ticketing hall; kit seats + bins stay along the glass */
  const Y = TERMINAL_FLOOR;
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) P2("10.Chairs", -60 + k * 1.6 + (r ? 70 : 0), 158, Math.PI, Y);
  for (const x of [-64, -36, 24]) P2("14.Trashcan", x, 160, 0, Y);
};
