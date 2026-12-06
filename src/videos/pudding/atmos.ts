// Pudding r16 atmosphere (user 2026-11-10: "add volumetric environmentals and elements and light and physics and stars").
// Stars + moon, volumetric lamp cones + bulb halos, low night mist, dust motes / pollen / moths, falling leaves with a
// flutter model, wind sway on the trees and lawn blades. Every motion is a pure function of the frame (Remotion renders
// frames in any order), so the "physics" is closed-form: terminal-velocity fall + pendulum flutter, gust-driven sway.
// All of it sits on the NOINK layer (no Laplacian ink on soft light or specks).
import * as THREE from "three";
import { NOINK } from "../../engine/ink";
import { twoTone } from "../../engine/shade";

type V3 = [number, number, number];
const FPS = 30, VIEW_F = 30;
const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const noink = <T extends THREE.Object3D>(o: T) => { o.layers.set(NOINK); o.frustumCulled = false; return o; };

// ---------------- wind (trees + grass) ----------------
export const WIND_T = { value: 0 };
const WIND = new THREE.Vector3(1, 0, 0.35).normalize();
type Wind = { amp: number; h: number; flutter: number };
/** chains a world-space sway onto every material tagged `userData.wind` (env.ts: leaves, bark, grass). Bend ~ height^2
 *  (a cantilever), driven by a slow travelling gust + a per-instance phase; leaves add a fast flutter. The displacement
 *  is built in world metres and mapped back through the instance matrix (uniform scale). Shadow depth does not sway
 *  (shortcut: amplitudes are 5-12 cm; give the meshes a customDepthMaterial if a close-up shows the mismatch). */
export const applyWind = (root: THREE.Object3D) => {
  const done = new Set<THREE.Material>(), f = (x: number) => x.toFixed(4);
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | undefined, w = m?.userData?.wind as Wind | undefined;
    if (!m || !w || done.has(m) || m.userData.windDone) return; // shared cached material: wrap once
    done.add(m); m.userData.windDone = true;
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r);
      sh.uniforms.uWindT = WIND_T;
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uWindT;").replace("#include <begin_vertex>", `#include <begin_vertex>
{
#ifdef USE_INSTANCING
  mat3 IM = mat3(instanceMatrix); vec3 io = instanceMatrix[3].xyz;
#else
  mat3 IM = mat3(1.0); vec3 io = vec3(0.0);
#endif
  vec3 wd = vec3(${f(WIND.x)}, 0.0, ${f(WIND.z)});
  float ph = dot(io.xz, vec2(0.37, 0.23));
  float gust = 0.55 + 0.3 * sin(uWindT * 0.45 - dot(io.xz, wd.xz) * 0.06) + 0.15 * sin(uWindT * 1.3 + io.x * 0.11);
  float bend = pow(clamp(position.y / ${f(w.h)}, 0.0, 1.2), 2.0);
  vec3 dw = wd * (${f(w.amp)} * bend * (gust + 0.35 * sin(uWindT * 1.7 + ph)));
  dw += ${f(w.amp * w.flutter)} * bend * vec3(sin(uWindT * 7.0 + position.x * 9.0 + ph), 0.5 * sin(uWindT * 8.3 + position.z * 7.0), sin(uWindT * 6.1 + position.y * 8.0 + ph));
  transformed += transpose(IM) * dw / max(dot(IM[0], IM[0]), 1e-6);
}`);
    };
    m.customProgramCacheKey = () => key() + "_wind";
    m.needsUpdate = true;
  });
};

// ---------------- stars + moon ----------------
const makeStars = () => {
  const N = 3200, pos = new Float32Array(N * 3), a = new Float32Array(N * 4);
  // a tilted great circle for a faint milky band (35 % of the stars within ~8 deg of it)
  const bn = new THREE.Vector3(0.35, 0.55, 0.76).normalize(), bu = new THREE.Vector3(1, 0, 0).cross(bn).normalize(), bv = bn.clone().cross(bu);
  const d = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    if (hash(i, 9) < 0.35) {
      const th = hash(i, 1) * Math.PI * 2, off = (hash(i, 2) + hash(i, 3) + hash(i, 4) - 1.5) * 0.18;
      d.copy(bu).multiplyScalar(Math.cos(th)).addScaledVector(bv, Math.sin(th)).addScaledVector(bn, off).normalize();
      if (d.y < 0) d.negate();
    } else {
      const y = hash(i, 1), ph = hash(i, 2) * Math.PI * 2, r = Math.sqrt(1 - y * y); d.set(r * Math.cos(ph), y, r * Math.sin(ph));
    }
    d.multiplyScalar(1000).toArray(pos, i * 3);
    const mag = Math.pow(hash(i, 5), 9); // a few bright ones, many faint
    a.set([2.0 + 5.0 * mag, hash(i, 6) * 6.283, 1.5 + 4 * hash(i, 7), hash(i, 8)], i * 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aStar", new THREE.BufferAttribute(a, 4));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `attribute vec4 aStar; uniform float uT, uPx; varying float vA; varying float vW;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = aStar.x * uPx;
        float tw = 0.7 + 0.3 * sin(uT * aStar.z + aStar.y) * sin(uT * aStar.z * 0.37 + aStar.y * 2.1); // scintillation
        vA = tw * smoothstep(0.02, 0.22, normalize(position).y) * (0.45 + 0.55 * smoothstep(1.4, 4.0, aStar.x)); vW = aStar.w; }`,
    fragmentShader: `varying float vA; varying float vW;
      void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float c = exp(-d * d * 5.0) + 0.6 * exp(-d * d * 40.0);
        vec3 col = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.86, 0.66), step(0.8, vW)); gl_FragColor = vec4(col * c * vA * 2.2, 1.0); }`,
  });
  const p = noink(new THREE.Points(g, mat)); p.renderOrder = 0; return p;
};
const makeMoon = () => {
  const disc = canvasTex(256, 256, (g) => {
    const r = g.createRadialGradient(118, 112, 10, 128, 128, 100); r.addColorStop(0, "#fffbea"); r.addColorStop(0.8, "#efe8d0"); r.addColorStop(1, "#d8d0b6");
    g.fillStyle = r; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.fill();
    for (const [x, y, s] of [[100, 96, 22], [150, 140, 16], [120, 160, 12], [160, 92, 10], [86, 140, 9]]) { g.fillStyle = "rgba(170,160,140,.35)"; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
  });
  const halo = canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(200,215,255,.55)"); r.addColorStop(0.3, "rgba(150,170,240,.18)"); r.addColorStop(1, "rgba(120,140,220,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const grp = new THREE.Group();
  const d = noink(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: disc, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(1.25, 1.22, 1.12) })));
  const h = noink(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })));
  d.scale.setScalar(46); h.scale.setScalar(260); h.position.z = -1; grp.add(h, d); return noink(grp);
};

// ---------------- volumetric lamp cones, bulb halos, ground mist ----------------
const coneMat = (col: string, k: number) => new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uCol: { value: new THREE.Color(col) }, uK: { value: k } },
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  vertexShader: `varying vec3 vW; varying vec3 vN; varying float vV;
    void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = uv.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform float uT, uK; uniform vec3 uCol; varying vec3 vW; varying vec3 vN; varying float vV;
    float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
    void main(){ vec3 V = normalize(cameraPosition - vW);
      float edge = pow(abs(dot(normalize(vN), V)), 1.6);                 // thick through the middle, soft at the rim
      float ax = (0.3 + 0.7 * vV * vV) * smoothstep(0.0, 0.18, vV);     // brightest at the bulb, no hard line on the ground
      float dust = 0.7 + 0.6 * n3(vW * 1.3 + vec3(uT * 0.12, -uT * 0.08, uT * 0.1)); // drifting motes in the beam
      gl_FragColor = vec4(uCol * edge * ax * dust * uK, 1.0); }`,
});
const haloTex = () => canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,240,210,1)"); r.addColorStop(0.15, "rgba(255,210,150,.55)"); r.addColorStop(0.5, "rgba(255,180,110,.12)"); r.addColorStop(1, "rgba(255,170,100,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const mistTex = () => {
  const t = canvasTex(512, 512, (g) => {
    g.fillStyle = "rgba(0,0,0,0)"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { // soft blobs, wrapped so the texture tiles
      const x = hash(i, 1) * 512, y = hash(i, 2) * 512, s = 40 + 90 * hash(i, 3), a = 0.05 + 0.08 * hash(i, 4);
      for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { const r = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); r.addColorStop(0, `rgba(255,255,255,${a})`); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(x + ox - s, y + oy - s, s * 2, s * 2); }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t;
};

// ---------------- specks: dust, pollen, moths ----------------
const MAXS = 900;
const makeSpecks = () => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAXS * 3), 3));
  g.setAttribute("aCol", new THREE.BufferAttribute(new Float32Array(MAXS * 4), 4)); // rgb * alpha, size (m)
  const mat = new THREE.ShaderMaterial({
    uniforms: { uPx: { value: 960 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `attribute vec4 aCol; uniform float uPx; varying vec3 vC;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        float px = aCol.w * projectionMatrix[1][1] * uPx / max(-mv.z, 0.05); gl_PointSize = max(px, 1.6);
        vC = aCol.rgb * min(1.0, px / 1.6); }`, // sub-pixel specks dim instead of shrinking below 1.6 px
    fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vC * exp(-d * d * 4.0), 1.0); }`,
  });
  return noink(new THREE.Points(g, mat));
};

// ---------------- falling leaves ----------------
const MAXL = 160;
const makeLeaves = () => {
  const tex = canvasTex(64, 64, (g) => { g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(32, 2); g.bezierCurveTo(58, 18, 54, 46, 32, 62); g.bezierCurveTo(10, 46, 6, 18, 32, 2); g.fill(); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 6); g.lineTo(32, 60); g.stroke(); });
  const mat = twoTone(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }));
  const m = noink(new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.16) /* a big cottonwood/sycamore leaf, readable at 10-20 m */, mat, MAXL));
  m.castShadow = true; m.count = 0;
  for (let i = 0; i < MAXL; i++) m.setColorAt(i, new THREE.Color("#ffffff"));
  return m;
};
const LEAF_DAY = ["#6f9a3a", "#86a63c", "#5d8a34", "#c8b048", "#b87a30"], LEAF_GOLD = ["#c8902e", "#d8a840", "#b8622a", "#8a9a3a", "#e0b84a"];

export type AtmosView = { light: string; sky: string; pos: V3; look: V3; garage?: number };
export type Tree = { x: number; y: number; z: number; h: number; seed: number };
export const buildAtmos = (root: THREE.Object3D, nightLights: THREE.Light[], trees: Tree[]) => {
  const stars = makeStars(), moon = makeMoon(), specks = makeSpecks(), leaves = makeLeaves();
  root.add(stars, moon, specks, leaves);
  root.updateMatrixWorld(true);
  // night practicals: street lamps (k >= 2.5) get a beam to the ground; every light >= 1.5 gets a halo; small ones get moths
  const lamps = nightLights.map((l) => ({ p: l.getWorldPosition(new THREE.Vector3()), k: l.userData.k as number, col: "#" + (l as THREE.PointLight).color.getHexString() }));
  const cones: THREE.Mesh[] = [], halos: { s: THREE.Sprite; p: THREE.Vector3; r: number }[] = [], hTex = haloTex();
  for (const L of lamps) {
    if (L.k >= 2.5) {
      const h = L.p.y - 0.05, c = noink(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 3.4, h, 40, 1, true), coneMat(L.col, 0.16)));
      c.position.set(L.p.x, h / 2, L.p.z); c.visible = false; root.add(c); cones.push(c);
    }
    if (L.k >= 0.6) {
      const s = noink(new THREE.Sprite(new THREE.SpriteMaterial({ map: hTex, color: new THREE.Color(L.col).lerp(new THREE.Color("#ffffff"), 0.55), /* r16b: the raw bulb hue read as a red ball */ blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })));
      const r = L.k >= 2.5 ? 1.8 : L.k >= 1.5 ? 1.2 : 0.8; s.scale.setScalar(r); s.visible = false; root.add(s); halos.push({ s, p: L.p, r });
    }
  }
  const mTex = mistTex(), mists = [0.12, 0.42, 0.85].map((y, i) => {
    const t = mTex.clone(); t.repeat.set(3 + i, 3 + i); t.needsUpdate = true;
    const m = noink(new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(0.32, 0.36, 0.6).multiplyScalar([0.9, 0.6, 0.35][i]) /* r16b: x3 washed the night ground white */, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true })));
    m.userData.y = y; m.visible = false; root.add(m); return m;
  });
  const sp = specks.geometry.attributes.position as THREE.BufferAttribute, sc = specks.geometry.attributes.aCol as THREE.BufferAttribute;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3(), C = new THREE.Color();
  let leafView = -1, leafSet: { t: Tree; i: number }[] = [];

  return {
    update(f: number, vi: number, v: AtmosView, cam: THREE.PerspectiveCamera, keyDir: THREE.Vector3, pxH: number) {
      const T = f / FPS, tl = (f - vi * VIEW_F) / FPS; // global seconds; seconds into this view (0..1)
      WIND_T.value = T;
      const night = v.light === "night", inside = v.light === "interior" || v.light === "nightin", outDay = v.light === "day" || v.light === "golden";
      // stars + moon: the night sky only; the moon sits where the night key comes from
      stars.visible = moon.visible = v.sky === "night";
      stars.position.copy(cam.position); const su = (stars.material as THREE.ShaderMaterial).uniforms; su.uT.value = T; su.uPx.value = pxH / 1920;
      moon.position.copy(cam.position).addScaledVector(keyDir, 950); moon.lookAt(cam.position);
      // beams, halos, mist
      for (const c of cones) { c.visible = night; (c.material as THREE.ShaderMaterial).uniforms.uT.value = T; }
      for (const h of halos) { h.s.visible = night || v.light === "nightin"; h.s.position.copy(h.p).addScaledVector(P.copy(cam.position).sub(h.p).normalize(), 0.45); h.s.scale.setScalar(h.r * (1 + 0.03 * Math.sin(T * 9 + h.p.x))); }
      mists.forEach((m, i) => {
        m.visible = night && cam.position.y < 10; m.position.set(v.look[0], m.userData.y, v.look[2]);
        const map = (m.material as THREE.MeshBasicMaterial).map!; map.offset.set(WIND.x * T * (0.006 + 0.004 * i), WIND.z * T * (0.006 + 0.004 * i) + i * 0.3);
      });
      // specks (pixel size scales with the render height)
      (specks.material as THREE.ShaderMaterial).uniforms.uPx.value = pxH / 2;
      let n = 0;
      const put = (x: number, y: number, z: number, r: number, g: number, b: number, a: number, size: number) => { if (n >= MAXS) return; sp.setXYZ(n, x, y, z); sc.setXYZW(n, r * a, g * a, b * a, size); n++; };
      const [lx, ly, lz] = v.look, [px, py, pz] = v.pos, cx = lx + (px - lx) * 0.4, cz = lz + (pz - lz) * 0.4, half = Math.min(6, Math.max(1.6, Math.hypot(px - lx, pz - lz) * 0.35));
      const floor = Math.min(ly, py) - 1.4;
      if (inside || (night && v.garage)) {
        // dust motes: Brownian-ish wander (incommensurate sines) + slow Stokes settling (~1 cm/s); flakes glint as they turn
        for (let i = 0; i < 520; i++) {
          const bx = hash(i, 11), by = hash(i, 12), bz = hash(i, 13), w = 0.25 + 0.5 * hash(i, 14);
          const x = (((bx + 0.03 * Math.sin(T * 0.6 * w + i) + 0.004 * T) % 1) + 1) % 1, y = (((by + 0.02 * Math.sin(T * 0.5 * w + i * 2.1) - 0.0035 * T) % 1) + 1) % 1, z = (((bz + 0.03 * Math.sin(T * 0.7 * w + i * 3.7)) % 1) + 1) % 1;
          const glint = 0.35 + 1.4 * Math.pow(Math.max(0, Math.sin(T * (2 + 3 * hash(i, 15)) + i)), 8);
          const warm = night ? [1.0, 0.78, 0.5] : [1.0, 0.96, 0.88];
          put(cx + (x - 0.5) * 2 * half, floor + 0.3 + y * 2.6, cz + (z - 0.5) * 2 * half, warm[0], warm[1], warm[2], 0.32 * glint, 0.006 + 0.006 * hash(i, 16));
        }
      } else if (outDay && cam.position.y < 10) {
        // pollen / seed fluff riding the wind, sinking slowly, lit by the sun
        for (let i = 0; i < 140; i++) {
          const H = half * 2.2, x = (((hash(i, 21) + (WIND.x * 0.35 * T) / (2 * H) + 0.02 * Math.sin(T * 1.1 + i)) % 1) + 1) % 1, z = (((hash(i, 23) + (WIND.z * 0.35 * T) / (2 * H)) % 1) + 1) % 1;
          const y = (((hash(i, 22) - 0.01 * T + 0.03 * Math.sin(T * 0.9 + i * 1.7)) % 1) + 1) % 1;
          put(cx + (x - 0.5) * 2 * H, floor + 0.4 + y * 5, cz + (z - 0.5) * 2 * H, 1.0, 0.97, 0.86, v.light === "golden" ? 0.55 : 0.4, 0.012 + 0.01 * hash(i, 24));
        }
      }
      if (night) {
        // moths round the lamps: each on a noisy orbit (radius 0.3-0.9 m), darting in and out of the bulb
        lamps.forEach((L, j) => {
          if (L.k < 0.6 || L.p.distanceTo(cam.position) > 45) return;
          const nm = L.k >= 2.5 ? 7 : 4;
          for (let i = 0; i < nm; i++) {
            const s = j * 31 + i, w = 2.2 + 2.5 * hash(s, 1), r = 0.3 + 0.6 * hash(s, 2) * (0.75 + 0.25 * Math.sin(T * 3.1 + s));
            const a = T * w + hash(s, 3) * 6.28, y = L.p.y - 0.35 + 0.3 * Math.sin(T * (1.7 + hash(s, 4)) + s) + 0.05 * Math.sin(T * 23 + s);
            put(L.p.x + r * Math.cos(a), y, L.p.z + r * Math.sin(a * 0.93), 1.0, 0.85, 0.6, 0.9, 0.02);
          }
        });
      }
      sp.needsUpdate = sc.needsUpdate = true; specks.geometry.setDrawRange(0, n); specks.visible = n > 0;
      // falling leaves from the crowns near the lens (day / golden, ground level)
      if (outDay && cam.position.y < 10) {
        if (leafView !== vi) {
          leafView = vi;
          const fw = new THREE.Vector2(lx - px, lz - pz).normalize();
          const near = trees.filter((t) => { const dx = t.x - px, dz = t.z - pz, d = Math.hypot(dx, dz); return d < 40 && d > 2 && (dx * fw.x + dz * fw.y) / d > 0.2; }).sort((a, b) => Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz)).slice(0, 10);
          leafSet = near.flatMap((t) => Array.from({ length: Math.floor(MAXL / Math.max(near.length, 1)) }, (_, i) => ({ t, i: t.seed * 97 + i })));
        }
        const pal = v.light === "golden" ? LEAF_GOLD : LEAF_DAY;
        leafSet.forEach(({ t, i }, k) => {
          // start in the crown; terminal fall speed vt (0.6-1.1 m/s, a leaf's), drift with the wind, a pendulum flutter
          // across axis u (period 2-2.6 s), the glide dipping at each swing end and the leaf banking with its swing
          const ang = hash(i, 1) * 6.283, rr = t.h * 0.32 * Math.sqrt(hash(i, 2)), y0 = t.y + t.h * (0.5 + 0.38 * hash(i, 3));
          const vt = 0.6 + 0.5 * hash(i, 4), wv = 0.3 + 0.5 * hash(i, 5), A = 0.25 + 0.35 * hash(i, 6), om = 2.4 + 0.8 * hash(i, 7), ph = hash(i, 8) * 6.283;
          const tau = hash(i, 9) * ((y0 - t.y) / vt + 1.5) + tl; // phase picked so no leaf restarts inside a 1 s view
          const ux = Math.cos(ang * 3), uz = Math.sin(ang * 3), sw = A * Math.sin(om * tau + ph);
          let y = y0 - vt * tau - 0.12 * A * Math.cos(2 * (om * tau + ph)), landed = false;
          if (y < t.y + 0.01) { y = t.y + 0.01; landed = true; }
          const tt = landed ? (y0 - t.y) / vt : tau; // on the ground: frozen where it landed
          P.set(t.x + rr * Math.cos(ang) + WIND.x * wv * tt + ux * (landed ? A * Math.sin(om * tt + ph) : sw), y, t.z + rr * Math.sin(ang) + WIND.z * wv * tt + uz * (landed ? A * Math.sin(om * tt + ph) : sw));
          if (Math.hypot(P.x - px, P.z - pz) < (landed ? 4 : 3)) { M4.makeScale(0, 0, 0); leaves.setMatrixAt(k, M4); return; } // r16b (verifier): a leaf at the lens (landed or passing) reads as a sticker
          if (landed) E.set(-Math.PI / 2, 0, hash(i, 10) * 6.283, "YXZ");
          else E.set(0.9 * Math.cos(om * tau + ph) - 0.6, Math.atan2(ux, uz) + 0.4 * tau, (hash(i, 11) < 0.25 ? 4 * tau : 0.5 * Math.sin(om * tau)), "YXZ");
          Q.setFromEuler(E); M4.compose(P, Q, S); leaves.setMatrixAt(k, M4);
          leaves.setColorAt(k, C.set(pal[Math.floor(hash(i, 12) * pal.length)]));
        });
        leaves.count = leafSet.length; leaves.instanceMatrix.needsUpdate = true; if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
      } else leaves.count = 0;
      leaves.visible = leaves.count > 0;
    },
  };
};
