// Longyearbyen (Svalbard, 78° N), built from the real-town photos in ../VideoHub/films/longyearbyen/_dl (houses.jpg,
// houses2.jpg, hospital.jpg): painted wooden houses in rows on stilts (permafrost), vertical-panel walls in red / ochre /
// teal / blue / green with white trim, dark metal roofs carrying snow, a packed-snow road with ploughed banks, street
// lamps, the old coal-mine cable-car trestles crossing the valley, flat-topped snowy mountains behind (Platåberget,
// Hiorthfjellet). Windows glow at night (GLOW_MATS); lamp bulbs + point lights only at night (poseSet).
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri, Kit, GLOW_MATS } from "../../engine/build";
import { ctex, rep, rng } from "../../engine/paint";
import { untone } from "../../engine/shade";
import { NOCAST, at } from "../../engine/dress";
import { shotOf, CLOCK_AT } from "./story";
import { NOINK } from "../../engine/ink";
import { buildPlaces, Places, bearPath, AIRPORT } from "./places";
import { ASSETS } from "./assets";
import { buildSpace, poseSpace, SpaceRefs } from "./space";

const TAU = Math.PI * 2;
export const HOUSE_COLS = ["#b8433a", "#d9a441", "#3f8f8c", "#4f73b0", "#6f9a55", "#d97b5b", "#8c5aa0", "#c9473b"];
export const ROAD_W = 7.5;

// ---------- painted textures ----------
const snowTex = () => ctex("lySnow", 1024, 1024, (g, r) => {
  g.fillStyle = "#e8edf4"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { // soft drifts, hue-only variation (never darkened = mud)
    const x = r() * 1024, y = r() * 1024, rad = 30 + r() * 120;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); const c = r() < 0.5 ? "rgba(214,224,240,.35)" : "rgba(250,251,255,.45)";
    gr.addColorStop(0, c); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.7)" : "rgba(200,212,232,.35)"; g.fillRect(r() * 1024, r() * 1024, 2.5, 2.5); }
});
const roadTex = () => ctex("lyRoad", 512, 1024, (g, r) => {
  g.fillStyle = "#d6dce6"; g.fillRect(0, 0, 512, 1024);
  for (const cx of [130, 170, 340, 380]) { g.fillStyle = "rgba(150,160,182,.35)"; for (let y = 0; y < 1024; y += 4) g.fillRect(cx + Math.sin(y * 0.01 + cx) * 6, y, 22, 4); }
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.6 ? "rgba(255,255,255,.55)" : "rgba(170,180,200,.3)"; g.fillRect(r() * 512, r() * 1024, 3, 3); }
});
/** vertical-panel wall with white-framed windows (and a door), or its night glow mask (windows only) */
const wallTex = (key: string, col: string, wm: number, hm: number, floors: number, door: boolean, glow: boolean) => ctex(key + (glow ? "G" : ""), 512, Math.round(512 * hm / wm), (g, r) => {
  const W = 512, H = Math.round(512 * hm / wm), ppm = W / wm;
  if (!glow) {
    g.fillStyle = col; g.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 0.32 * ppm) { // vertical boards, each a slightly different shade, dark seams
      const v = (r() - 0.5) * 0.08; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(x, 0, 0.32 * ppm, H);
      g.fillStyle = "rgba(30,20,30,.28)"; g.fillRect(x, 0, 2, H);
    }
    const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, "rgba(255,255,255,.10)"); lg.addColorStop(1, "rgba(40,30,60,.10)"); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  } else { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); }
  if (hm < 2.2) return; // gable triangles: boards only
  const nWin = Math.max(1, Math.round(wm / 2.4)), fh = hm / floors;
  for (let fl = 0; fl < floors; fl++) for (let i = 0; i < nWin; i++) {
    const cx = (i + 0.5) / nWin * W, wy = H - (fl * fh + fh * 0.36) * ppm - 1.05 * ppm, ww = 0.95 * ppm, wh = 1.05 * ppm;
    if (door && fl === 0 && i === nWin - 1 && nWin > 1) { // the door, ground floor right
      if (!glow) { g.fillStyle = "#f4f1ea"; g.fillRect(cx - 0.55 * ppm, H - 2.15 * ppm, 1.1 * ppm, 2.15 * ppm); g.fillStyle = "#5b3e33"; g.fillRect(cx - 0.45 * ppm, H - 2.05 * ppm, 0.9 * ppm, 2.05 * ppm); g.fillStyle = "#d9c08a"; g.fillRect(cx + 0.25 * ppm, H - 1.1 * ppm, 6, 6); }
      continue;
    }
    if (glow) { g.fillStyle = r() < 0.75 ? "#fff" : "#000"; g.fillRect(cx - ww / 2, wy, ww, wh); continue; }
    g.fillStyle = "#f6f4ef"; g.fillRect(cx - ww / 2 - 9, wy - 9, ww + 18, wh + 18);
    const gl = g.createLinearGradient(0, wy, 0, wy + wh); gl.addColorStop(0, "#9fb8d4"); gl.addColorStop(1, "#6f8db3"); g.fillStyle = gl; g.fillRect(cx - ww / 2, wy, ww, wh);
    g.fillStyle = "#f6f4ef"; g.fillRect(cx - 3, wy, 6, wh); g.fillRect(cx - ww / 2, wy + wh * 0.45, ww, 6);
    g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(cx - ww / 2, wy); g.lineTo(cx - ww / 2 + ww * 0.4, wy); g.lineTo(cx - ww / 2, wy + wh * 0.5); g.fill();
  }
});
const roofTex = () => ctex("lyRoof", 512, 512, (g) => {
  g.fillStyle = "#454a57"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 32) { g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(x, 0, 6, 512); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x + 6, 0, 2, 512); }
});
const snowCapTex = () => ctex("lySnowCap", 512, 512, (g, r) => {
  g.fillStyle = "#f3f6fa"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) { g.fillStyle = "rgba(205,215,235,.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 6 + r() * 10, 0, 0, TAU); g.fill(); }
});

const glowMat = (key: string, make: () => THREE.MeshLambertMaterialParameters, mask: THREE.Texture) => {
  const m = lam(key, make);
  if (!m.emissiveMap) { m.emissiveMap = mask; m.emissive.set("#ffc95a"); m.emissiveIntensity = 0; m.needsUpdate = true; GLOW_MATS.add(m); }
  return m;
};
const M = {
  stilt: () => lam("lyStilt", () => ({ color: "#4a3d36" })),
  trim: () => lam("lyTrim", () => ({ color: "#f3f1ea" })),
  roof: () => lam("lyRoofM", () => ({ map: roofTex(), side: THREE.DoubleSide })),
  cap: () => lam("lySnowCapM", () => ({ map: snowCapTex(), side: THREE.DoubleSide })),
  // ground snow: the Poly Haven snow_02 photo (uv = metres here, one tile ~4.5 m); the painted drifts if it failed to load
  snow: () => lam("lySnowM", () => ({ map: ASSETS.snow ? (() => { const t = ASSETS.snow!.clone(); t.repeat.set(0.22, 0.22); t.needsUpdate = true; return t; })() : rep(snowTex(), 40, 40) })),
  bank: () => lam("lyBank", () => ({ map: rep(snowTex(), 2, 1) })),
  road: () => lam("lyRoadM", () => ({ map: rep(roadTex(), 1, 30) })), // painted ruts (the asphalt_snow photo read as dirt)
  pole: () => lam("lyPole", () => ({ color: "#3d4250" })),
  wood: () => lam("lyTrestle", () => ({ color: "#6a5546" })),
};

/** one Longyearbyen house. Gable faces local +z (the street), on 0.9 m stilts. w across, d deep, h wall height. */
export const lyHouse = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, h: number, ci: number, floors: number) => {
  const col = HOUSE_COLS[ci % HOUSE_COLS.length], S = 0.9, m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
  const hw = w / 2, hd = d / 2, rh = w * 0.36, o = 0.45;
  const kF = `lyF${ci % HOUSE_COLS.length}_${w.toFixed(1)}_${h}_${floors}`, kS = `lyS${ci % HOUSE_COLS.length}_${d.toFixed(1)}_${h}_${floors}`;
  const front = glowMat(kF, () => ({ map: wallTex(kF, col, w, h, floors, true, false) }), wallTex(kF, col, w, h, floors, true, true));
  const side = glowMat(kS, () => ({ map: wallTex(kS, col, d, h, floors, false, false) }), wallTex(kS, col, d, h, floors, false, true));
  const gable = lam("lyGab" + (ci % HOUSE_COLS.length), () => ({ map: wallTex("lyGabT" + (ci % HOUSE_COLS.length), col, 6, 2, 1, false, false) }));
  // stilts: a grid of dark posts (permafrost: houses never touch the ground)
  for (let ix = 0; ix <= 3; ix++) for (let iz = 0; iz <= 3; iz++) {
    const px = -hw + 0.2 + ix * (w - 0.4) / 3, pz = -hd + 0.2 + iz * (d - 0.4) / 3;
    b.add(boxGeo(V(px - 0.09, 0, pz - 0.09), V(px + 0.09, S - 0.18, pz + 0.09)), M.stilt(), m);
  }
  b.add(boxGeo(V(-hw - 0.05, S - 0.18, -hd - 0.05), V(hw + 0.05, S, hd + 0.05), 0, true), M.stilt(), m); // floor beam
  const y0 = S, y1 = S + h;
  b.add(quad(V(-hw, y0, hd), V(hw, y0, hd), V(hw, y1, hd), V(-hw, y1, hd)), front, m);
  b.add(quad(V(hw, y0, -hd), V(-hw, y0, -hd), V(-hw, y1, -hd), V(hw, y1, -hd)), side, m);
  b.add(quad(V(-hw, y0, -hd), V(-hw, y0, hd), V(-hw, y1, hd), V(-hw, y1, -hd)), side, m);
  b.add(quad(V(hw, y0, hd), V(hw, y0, -hd), V(hw, y1, -hd), V(hw, y1, hd)), side, m);
  b.add(tri(V(-hw, y1, hd), V(hw, y1, hd), V(0, y1 + rh, hd)), gable, m);
  b.add(tri(V(hw, y1, -hd), V(-hw, y1, -hd), V(0, y1 + rh, -hd)), gable, m);
  // roof slopes (ridge along local z), overhanging; a snow layer 6 cm above each (never coplanar tops)
  for (const s of [-1, 1]) {
    const ex = s * (hw + o), ey = y1 - o * 0.72, ry = y1 + rh;
    const a0 = V(ex, ey, hd + o), a1 = V(ex, ey, -hd - o), b1 = V(0, ry, -hd - o), b0 = V(0, ry, hd + o);
    b.add(s < 0 ? quad(a1, a0, b0, b1, 2, 2) : quad(a0, a1, b1, b0, 2, 2), M.roof(), m);
    const c0 = V(ex - s * 0.05, ey + 0.06, hd + o - 0.1), c1 = V(ex - s * 0.05, ey + 0.06, -hd - o + 0.1), d1 = V(0, ry + 0.06, -hd - o + 0.1), d0 = V(0, ry + 0.06, hd + o - 0.1);
    b.add(s < 0 ? quad(c1, c0, d0, d1) : quad(c0, c1, d1, d0), M.cap(), m);
    // white fascia board along the gable edge
    const dx = 0 - ex, dy = ry - ey, L = Math.hypot(dx, dy);
    b.add(new THREE.BoxGeometry(L, 0.22, 0.12), M.trim(), m.clone().multiply(new THREE.Matrix4().compose(V(ex / 2, (ey + ry) / 2, hd + o + 0.06), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.atan2(dy, dx)), V(1, 1, 1))));
  }
  // white trim: corner boards and a sill band
  for (const [cx, cz] of [[-hw, hd], [hw, hd], [-hw, -hd], [hw, -hd]]) b.add(boxGeo(V(cx - 0.1, y0, cz - 0.1), V(cx + 0.1, y1, cz + 0.1)), M.trim(), m);
  b.add(boxGeo(V(-hw - 0.06, y0 - 0.02, hd), V(hw + 0.06, y0 + 0.14, hd + 0.08)), M.trim(), m);
  // entrance landing + steps under the door (ground floor right)
  const nWin = Math.max(1, Math.round(w / 2.4)), dxp = -hw + (nWin - 0.5) / nWin * w;
  b.add(boxGeo(V(dxp - 0.7, S - 0.12, hd), V(dxp + 0.7, S, hd + 1.1)), M.stilt(), m);
  for (let i = 0; i < 3; i++) b.add(boxGeo(V(dxp - 0.6, 0, hd + 1.1 + i * 0.3), V(dxp + 0.6, (S - 0.12) * ((3 - i) / 4), hd + 1.4 + i * 0.3)), M.stilt(), m);
};

// ---------- terrain + backdrop ----------
const MTN_MATS: THREE.MeshBasicMaterial[] = [];
const mountains = (root: THREE.Object3D) => {
  // flat-topped Svalbard plateaus (Platåberget, Hiorthfjellet): level snow tops, steep flanks striped by dark rock
  // gullies; painted backdrop (no fog, untoned), farther = paler; dimmed for the polar night in poseSet
  const g = new THREE.Group(); g.name = "lyMountains"; MTN_MATS.length = 0;
  const LAY: [number, number, number, string, string][] = [[430, 38, 34, "#e3e9f2", "#5f6a85"], [620, 62, 44, "#e9eef5", "#8c97b3"]];
  LAY.forEach(([R, top, foot, cSnow, cRock], li) => {
    const r = rng(77 + li * 13), n = 320, pos: number[] = [], col: number[] = [], idx: number[] = [];
    const cS = untone(cSnow), cR = untone(cRock), cF = untone("#eef2f8"), tmp = new THREE.Color();
    const plats = Array.from({ length: 7 + li * 3 }, () => [-1.7 + r() * 3.4, 0.07 + r() * 0.12, 0.65 + r() * 0.45]);
    for (let i = 0; i <= n; i++) {
      const th = -1.75 + (3.5 * i) / n, x = R * Math.sin(th), z = -60 - R * Math.cos(th);
      let h = foot * 0.25;
      for (const [c, w, k] of plats) { const u = Math.abs(th - c) / w; h = Math.max(h, top * k * (u < 1 ? 1 - 0.04 * Math.sin(th * 140) : Math.max(0, 1 - (u - 1) * 0.55))); }
      const gully = Math.max(0, Math.sin(th * 61 + li * 4)) ** 3, rock = 0.15 + 0.7 * gully;
      tmp.copy(cS).lerp(cR, rock);
      for (const [y, c] of [[-30, cF], [h * 0.22, cF], [h * 0.55, tmp], [h * 0.9, tmp.clone().lerp(cS, 0.5)], [h, cS]] as [number, THREE.Color][]) { pos.push(x, y, z); col.push(c.r, c.g, c.b); }
      if (i < n) { const a = i * 5, b = a + 5; for (let k = 0; k < 4; k++) idx.push(a + k, b + k, a + k + 1, a + k + 1, b + k, b + k + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }); MTN_MATS.push(mat);
    g.add(new THREE.Mesh(geo, mat));
  });
  root.add(g);
};
/** the old coal-mine cable-car trestle (Longyearbyen's landmark): a tall timber A-frame tower, cross-beamed */
const trestle = (b: Batch, x: number, z: number, h: number, yaw: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), W = M.wood();
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.3, h, 0.3).translate(0, h / 2, 0), W, m.clone().multiply(new THREE.Matrix4().makeTranslation(s * 1.6, 0, 0)).multiply(new THREE.Matrix4().makeRotationZ(s * 0.1)));
  for (let k = 1; k <= 4; k++) { const y = (h * k) / 5, half = 1.6 - 0.1 * y; b.add(new THREE.BoxGeometry(half * 2 + 0.3, 0.18, 0.18).translate(0, y, 0), W, m); }
  b.add(new THREE.BoxGeometry(4.4, 0.35, 0.5).translate(0, h, 0), W, m);
};


// ---------- polar-night sky: stars + the aurora (additive curtains, animated by t, never inked) ----------
const AUR_VS = `uniform float uT; varying vec2 vUv; varying float vH;
void main(){ vUv = uv; vec3 p = position;
  float w = sin(uv.x * 9.0 + uT * 0.35) * 18.0 + sin(uv.x * 23.0 - uT * 0.6) * 6.0;
  p.z += w * (0.4 + uv.y); p.x += sin(uv.x * 5.0 + uT * 0.2) * 10.0 * uv.y;
  vH = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const AUR_FS = `uniform float uT; uniform float uA; uniform vec3 uC1; uniform vec3 uC2; varying vec2 vUv; varying float vH;
void main(){
  float rays = 0.55 + 0.45 * sin(vUv.x * 260.0 + sin(vUv.x * 31.0 + uT) * 4.0);
  rays *= 0.7 + 0.3 * sin(vUv.x * 57.0 - uT * 1.3);
  float foot = smoothstep(0.0, 0.08, vH), fade = pow(1.0 - vH, 1.6);
  float ends = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
  vec3 c = mix(uC1, uC2, smoothstep(0.35, 1.0, vH));
  gl_FragColor = vec4(c * rays * foot * fade * ends * uA, 1.0); }`;
export const AURORA_MATS: THREE.ShaderMaterial[] = [];
const auroraCurtain = (root: THREE.Object3D, z0: number, x0: number, x1: number, y0: number, hgt: number, bend: number, c1: string, c2: string, a: number) => {
  const N = 160, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = x0 + (x1 - x0) * u, z = z0 + bend * Math.sin(u * Math.PI * 1.3);
    pos.push(x, y0, z, x, y0 + hgt, z); uv.push(u, 0, u, 1);
    if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({ vertexShader: AUR_VS, fragmentShader: AUR_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false,
    uniforms: { uT: { value: 0 }, uA: { value: a }, uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) } } });
  AURORA_MATS.push(mat);
  const m = new THREE.Mesh(geo, mat); m.layers.set(NOINK); m.frustumCulled = false; m.renderOrder = -1; root.add(m);
};
const nightSky = (root: THREE.Object3D) => {
  const g = new THREE.Group(); g.name = "lySky"; AURORA_MATS.length = 0;
  const r = rng(5), pos: number[] = [];
  for (let i = 0; i < 1400; i++) { const th = r() * TAU, el = 0.08 + Math.pow(r(), 0.7) * 1.4, R = 900; pos.push(R * Math.cos(el) * Math.sin(th), R * Math.sin(el), R * Math.cos(el) * Math.cos(th)); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#eef2ff", size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false }));
  stars.layers.set(NOINK); stars.frustumCulled = false; g.add(stars);
  auroraCurtain(g, -330, -420, 380, 90, 210, 70, "#6dffb8", "#8b6dff", 1.1);
  auroraCurtain(g, -470, -260, 520, 120, 260, -90, "#3fe6b0", "#c06dff", 0.75);
  auroraCurtain(g, -250, -520, 120, 70, 150, 40, "#9cffcf", "#5fd6ff", 0.6);
  root.add(g); return g;
};

// ---------- street dressing on the kid's walk (Longyearbyen has more snowmobiles than people) ----------
/** a parked snowmobile, nose to local +z: body, cowl, windshield, seat, handlebar, two skis, the track */
const snowmobile = (b: Batch, x: number, z: number, yaw: number, col: string) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), body = lam("lySm" + col, () => ({ color: col })), dark = lam("lySmD", () => ({ color: "#23262e" })), ski = lam("lySki", () => ({ color: "#3a3f4c" }));
  b.add(boxGeo(V(-0.42, 0.18, -1.1), V(0.42, 0.62, 0.55)), body, m);
  b.add(new THREE.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.85, 0.7, 1.1).translate(0, 0.45, 0.55), body, m);
  b.add(boxGeo(V(-0.32, 0.62, 0.15), V(0.32, 1.0, 0.2)), lam("lySmGlass", () => ({ color: "#9fb8d4" })), m);
  b.add(boxGeo(V(-0.3, 0.62, -1.0), V(0.3, 0.78, -0.1)), dark, m);
  b.add(boxGeo(V(-0.45, 0.85, 0.0), V(0.45, 0.9, 0.05)), dark, m);
  for (const s of [-1, 1]) { b.add(boxGeo(V(s * 0.42 - 0.07, 0.0, 0.3), V(s * 0.42 + 0.07, 0.05, 1.5)), ski, m); b.add(boxGeo(V(s * 0.42 - 0.03, 0.05, 0.75), V(s * 0.42 + 0.03, 0.3, 0.85)), ski, m); }
  b.add(boxGeo(V(-0.32, 0.0, -1.15), V(0.32, 0.22, -0.2)), dark, m);
};
/** a short wooden fence run along local x */
const fence = (b: Batch, x: number, z: number, yaw: number, n: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), w = lam("lyFence", () => ({ color: "#6a5546" }));
  for (let i = 0; i <= n; i++) b.add(boxGeo(V(i * 1.2 - 0.05, 0, -0.05), V(i * 1.2 + 0.05, 1.0, 0.05)), w, m);
  for (const y of [0.45, 0.85]) b.add(boxGeo(V(0, y, -0.03), V(n * 1.2, y + 0.08, 0.03)), w, m);
};
const streetDressing = (b: Batch) => {
  const hx = ROAD_W / 2;
  // parked along the left kerb where the kid's lens sees them (portrait frames are narrow), a couple more on the right further up
  snowmobile(b, -hx + 1.2, -4.5, 0.25, "#d8433b"); snowmobile(b, -hx + 1.3, -8.0, 0.15, "#2f5e9e"); snowmobile(b, -hx + 1.2, -12, 0.3, "#e2ae45");
  snowmobile(b, hx - 0.6, -15, Math.PI + 0.1, "#3f8f5a"); snowmobile(b, hx - 0.6, -21, Math.PI - 0.2, "#8c5aa0");
  fence(b, -hx - 1.4, 9, Math.PI / 2, 5); fence(b, hx + 1.4, 3, Math.PI / 2, 6);
};

// ---------- story props: the street clock, the town sign, the school ----------
export const CLOCK = { x: -5.2, z: 14, h: 4.2, r: 0.62 };
export const SIGN = { x: 5.2, z: 11.5 };
export const SCHOOL = { x: 16.0, z: 22 }; // front gable at x 7
const clockTex = () => ctex("lyClockFace", 512, 512, (g) => {
  g.fillStyle = "#fbf8ef"; g.beginPath(); g.arc(256, 256, 250, 0, TAU); g.fill();
  g.lineWidth = 22; g.strokeStyle = "#20252f"; g.beginPath(); g.arc(256, 256, 238, 0, TAU); g.stroke();
  g.fillStyle = "#20252f"; g.font = "bold 64px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6; g.fillText(String(i), 256 + Math.sin(a) * 172, 256 - Math.cos(a) * 172); }
  for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30, big = i % 5 === 0; g.lineWidth = big ? 8 : 3; g.beginPath(); g.moveTo(256 + Math.sin(a) * 214, 256 - Math.cos(a) * 214); g.lineTo(256 + Math.sin(a) * (big ? 196 : 205), 256 - Math.cos(a) * (big ? 196 : 205)); g.stroke(); }
});
const signTex = (key: string, txt: string, sub: string, bg: string, fg: string) => ctex(key, 1024, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 256); g.lineWidth = 14; g.strokeStyle = fg; g.strokeRect(18, 18, 988, 220);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 118px Arial"; g.fillText(txt, 512, sub ? 112 : 128);
  if (sub) { g.font = "600 46px Arial"; g.fillText(sub, 512, 196); }
});
export type ClockRefs = { hour: THREE.Object3D; min: THREE.Object3D };
const streetClock = (R: THREE.Object3D, b: Batch): ClockRefs => {
  const { x, z, h, r } = CLOCK;
  b.add(new THREE.CylinderGeometry(0.1, 0.13, h, 10).translate(0, h / 2, 0), M.pole(), at(x, 0, z));
  b.add(new THREE.CylinderGeometry(r + 0.08, r + 0.08, 0.26, 32).rotateX(Math.PI / 2), lam("lyClockCase", () => ({ color: "#2b3140" })), at(x, h + r * 0.85, z));
  const g = new THREE.Group(); g.position.set(x, h + r * 0.85, z); R.add(g);
  const face = new THREE.MeshBasicMaterial({ map: clockTex() });
  for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), face); m.position.z = s * 0.135; if (s < 0) m.rotation.y = Math.PI; g.add(m); }
  const hand = (len: number, w: number) => { const o = new THREE.Group(); for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.02).translate(0, len / 2 - 0.06, 0), new THREE.MeshBasicMaterial({ color: "#1c1f26" })); m.position.z = s * 0.15; o.add(m); } g.add(o); return o; };
  return { hour: hand(r * 0.55, 0.07), min: hand(r * 0.8, 0.045) };
};
const townSign = (b: Batch) => {
  const { x, z } = SIGN, wood = M.stilt();
  for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.18, 2.9, 0.18).translate(s * 2.0, 1.45, 0), wood, at(x, 0, z));
  b.add(new THREE.BoxGeometry(4.6, 1.2, 0.12).translate(0, 2.35, -0.08), wood, at(x, 0, z));
  const face = new THREE.MeshBasicMaterial({ map: signTex("lySignT", "LONGYEARBYEN", "78° N · SVALBARD", "#f6f4ee", "#1f3f7a") });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), face); m.position.set(x, 2.35, z + 0.0); return m;
};
const school = (R: THREE.Object3D, b: Batch) => {
  const { x, z } = SCHOOL;
  lyHouse(b, x, z, -Math.PI / 2, 9.5, 18, 6.2, 1, 2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), new THREE.MeshBasicMaterial({ map: signTex("lySkole", "SKOLE", "", "#1f3f7a", "#f6f4ee") }));
  m.position.set(x - 9.06, 5.6, z); m.rotation.y = -Math.PI / 2; R.add(m);
};

/** the polar bear: a drawn 2D card (CORE: animals are 2D), plum ink, cream fur shaded blue underneath; billboarded */
const bearTex = () => ctex("lyBearCard", 1024, 512, (g) => {
  g.clearRect(0, 0, 1024, 512); g.save(); g.translate(540, 470); g.scale(1.08, 1.08);
  g.fillStyle = "#f6f1e3"; g.strokeStyle = "#241726"; g.lineWidth = 9; g.lineJoin = "round"; bearPath(g); g.fill(); g.stroke();
  g.save(); bearPath(g); g.clip(); const gr = g.createLinearGradient(0, -330, 0, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.55, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(150,165,205,.45)"); g.fillStyle = gr; g.fillRect(-500, -400, 1000, 420);
  g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 16; g.beginPath(); g.moveTo(-170, -285); g.bezierCurveTo(-60, -322, 120, -332, 300, -290); g.stroke(); g.restore();
  g.fillStyle = "#1b1b22"; g.beginPath(); g.ellipse(-452, -150, 15, 11, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(-404, -180, 8, 0, TAU); g.fill();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(-401, -183, 2.6, 0, TAU); g.fill();
  g.fillStyle = "#e9e2cf"; g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.arc(-372, -212, 15, 0, TAU); g.fill(); g.stroke();
  g.restore();
});
export const BEAR = { x: -6.5, z: 66 };

/** a soft lamp-light cone: additive, brightest at the bulb, fading to the snow (the volumetric look of the refs' night lamps) */
const CONE_MAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false,
  vertexShader: "varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = position.y; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
  fragmentShader: "varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float k = clamp(1.0 + vY / 5.8, 0.0, 1.0); float rim = pow(abs(dot(vN, vV)), 1.5); gl_FragColor = vec4(vec3(1.0, 0.78, 0.45) * 0.16 * k * k * rim, 1.0); }" });
/** the day sky: a Poly Haven pure-sky HDRI (no ground in the photo) on a dome, day shots only */
const skyDome = (R: THREE.Object3D) => {
  if (!ASSETS.sky) { console.error("lyb: no sky HDRI"); return null; }
  const m = new THREE.Mesh(new THREE.SphereGeometry(880, 48, 24), new THREE.MeshBasicMaterial({ map: ASSETS.sky, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: true }));
  m.layers.set(NOINK); m.renderOrder = -0.8; m.frustumCulled = false; m.rotation.y = 1.2 + Math.PI; R.add(m); return m; // renderOrder: after the engine sky (-1, no depth write) so the photo sky shows
};
export type LySet = { night: THREE.Group; sky: THREE.Group; clock: ClockRefs; places: Places; bear: THREE.Mesh; mtn: THREE.Object3D; root: THREE.Object3D; dome: THREE.Mesh | null; space: SpaceRefs };
const SPACE_PLACES = ["space", "tilt", "flight"];
export const buildSet = (R: THREE.Object3D, _kit: Kit): LySet => {
  const b = new Batch(), r = rng(31);
  // ground + road + ploughed banks
  { // the island: an irregular snow shore round the town, the dark Arctic sea beyond (shot 6 reads it from the sky)
    const sh = new THREE.Shape(), rr = rng(11);
    for (let i = 0; i <= 72; i++) { const a = (i / 72) * TAU, R0 = 430 + 60 * Math.sin(a * 3 + 1) + 40 * Math.sin(a * 7) + rr() * 18; const px = R0 * Math.cos(a), pz = -60 + R0 * 0.85 * Math.sin(a); i ? sh.lineTo(px, -pz) : sh.moveTo(px, -pz); }
    b.add(new THREE.ShapeGeometry(sh, 4).rotateX(-Math.PI / 2), M.snow());
    b.add(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2).translate(0, -0.6, 0), lam("lySea", () => ({ color: "#2b4f7e" })));
  }
  b.add(new THREE.PlaneGeometry(ROAD_W, 300).rotateX(-Math.PI / 2).translate(0, 0.03, -110), M.road());
  for (const s of [-1, 1]) for (let z = 6; z > -250; z -= 3.2) {
    const g = new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2).scale(1.3 + r() * 0.4, 0.35 + r() * 0.25, 1.9 + r() * 0.6);
    b.add(g, M.bank(), at(s * (ROAD_W / 2 + 0.9 + r() * 0.3), 0, z, r() * 0.4));
  }
  // two rows of houses facing the road (gables to the street), mixed one + two floors
  let ci = 0;
  for (const s of [-1, 1]) for (let i = 0, z = -4; i < 14; i++) {
    const floors = (i + (s > 0 ? 1 : 0)) % 3 === 0 ? 1 : 2, w = 6.2 + r() * 1.6, d = 9 + r() * 3, h = floors === 1 ? 3.0 : 5.6;
    lyHouse(b, s * (ROAD_W / 2 + 4.2 + w * 0.5 + r() * 0.8), z - d / 2, s < 0 ? Math.PI / 2 : -Math.PI / 2, w, d, h, ci++, floors);
    z -= d + 3.5 + r() * 2.5;
  }
  // a back row further out (depth: the town climbs the valley side)
  for (const s of [-1, 1]) for (let i = 0, z = -8; i < 10; i++) {
    const w = 6.5, d = 10;
    lyHouse(b, s * (ROAD_W / 2 + 22 + r() * 4), z - d / 2, s < 0 ? Math.PI / 2 : -Math.PI / 2, w, d, 5.6, ci++ + 3, 2);
    z -= d + 5 + r() * 4;
  }
  // cable-car trestles marching up the valley
  for (let i = 0; i < 5; i++) trestle(b, -26 + i * 14, -150 - i * 22, 14 + (i % 2) * 3, 0.5);
  // street lamps, alternating sides; bulbs + lights only in the polar night
  const night = new THREE.Group(); night.name = "lyNight";
  const nb = new Batch(), bulb = new THREE.MeshBasicMaterial({ color: "#ffe6a8", toneMapped: false });
  for (let i = 0, z = -2; i < 16; i++, z -= 14) {
    const x = (i % 2 ? 1 : -1) * (ROAD_W / 2 + 0.6), hx = x - Math.sign(x) * 1.1;
    NOCAST.add(new THREE.CylinderGeometry(0.07, 0.09, 6.2, 8).translate(0, 3.1, 0), M.pole(), at(x, 0, z));
    NOCAST.add(new THREE.BoxGeometry(1.2, 0.1, 0.1).translate(-Math.sign(x) * 0.55, 6.15, 0), M.pole(), at(x, 0, z));
    b.add(new THREE.CylinderGeometry(0.28, 0.12, 0.22, 10), lam("lyLampHead", () => ({ color: "#2f333d" })), at(hx, 6.05, z));
    nb.add(new THREE.SphereGeometry(0.16, 10, 8), bulb, at(hx, 5.9, z));
    { const cone = new THREE.Mesh(new THREE.ConeGeometry(2.3, 5.8, 24, 1, true).translate(0, -2.9, 0), CONE_MAT); cone.position.set(hx, 5.9, z); cone.layers.set(NOINK); cone.renderOrder = 2; night.add(cone); }
    const l = new THREE.PointLight(new THREE.Color(1, 0.72, 0.38), 1.1, 11, 1.8); l.position.set(hx, 5.6, z); night.add(l);
  }
  const clock = streetClock(R, b); R.add(townSign(b)); school(R, b); streetDressing(b);
  const places = buildPlaces(R, b);
  const bear = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.0).translate(0, 1.0, 0), new THREE.MeshLambertMaterial({ map: bearTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  bear.position.set(BEAR.x, 0, BEAR.z); bear.layers.set(NOINK); R.add(bear);
  b.build(R); nb.build(night); NOCAST.build(R); R.add(night);
  mountains(R);
  const skyG = nightSky(R);
  return { night, sky: skyG, clock, places, bear, mtn: R.getObjectByName("lyMountains")!, root: R, dome: skyDome(R), space: buildSpace(R) };
};
export const poseSet = (S: LySet, id: number, _f: number, t: number, cam: THREE.PerspectiveCamera) => {
  const place = shotOf(id).place;
  const inSpace = SPACE_PLACES.includes(place);
  poseSpace(S.space, place, (_f - shotOf(id).a) / 30);
  if (place === "island" || inSpace) { let sc: THREE.Object3D = S.root; while (sc.parent) sc = sc.parent; const fg = (sc as THREE.Scene).fog as THREE.Fog | null; if (fg) { fg.near = inSpace ? 1e5 : 1500; fg.far = inSpace ? 2e5 : 6000; } }
  if (S.dome) { S.dome.visible = shotOf(id).light === "day" && !inSpace; S.dome.position.copy(cam.position); }
  S.mtn.visible = !["island", "india", "globe", ...SPACE_PLACES].includes(place);
  S.bear.visible = place === "bear"; S.bear.rotation.y = Math.atan2(cam.position.x - BEAR.x, cam.position.z - BEAR.z); S.bear.position.y = 0.02 * Math.sin(t * 3);
  S.places.globe.spin.rotation.y = t * 0.8;
  { const u = Math.max(0, (_f - (shotOf(id).a + 20)) / 70), go = place === "plane" ? u * u : 0; S.places.plane.position.set(AIRPORT.x + 30 - go * 120, 1.9 + Math.max(0, go - 0.45) * 40, AIRPORT.z - 20 - go * 20); S.places.plane.rotation.z = place === "plane" ? Math.min(0.18, Math.max(0, go - 0.4) * 0.6) : 0; S.places.plane.rotation.y = place === "plane" ? Math.PI : Math.PI * 0.1; }
  const L = shotOf(id).light, night = L === "night" || L === "nightin"; S.night.visible = night;
  const hrs = CLOCK_AT(id, _f); S.clock.hour.rotation.z = -((hrs % 12) / 12) * TAU; S.clock.min.rotation.z = -(hrs % 1) * TAU;
  S.sky.visible = night && !inSpace; for (const m of AURORA_MATS) m.uniforms.uT.value = t;
  for (const m of MTN_MATS) m.color.setRGB(night ? 0.13 : 1, night ? 0.15 : 1, night ? 0.27 : 1);
};
