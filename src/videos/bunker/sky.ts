// bunker world, part 3: the sky (PLAN ## Places "sky"): the US atomic bomb (Fat Man shape, real size 3.25 m x 1.52 m, the
// chalked "JAPAN" crossed out and "HITLER" under it), the B-29 with its bay open (row 2), the air burst (flash, fireball, shock
// ring), and the full-frame covers: the binocular circles (row 2) and the white flash that joins rows 19 -> 20.
// Real refs: Fat Man at Tinian (crew signatures + chalk messages on its nose and flank), B-29 "Bockscar". The bomb and the B-29
// are placeholders for Blender (`ph_fatman`, `ph_b29`): true size and pivots.
import * as THREE from "three";
import { std, canvas, ctx2tex, sm, MAT } from "../rocket/wkit";
import { NOINK } from "../../engine/ink";

/** Fat Man (PLAN v2: plain, olive drab, a white star roundel, no writing): the egg body 1.52 m across, the boxed tail; origin =
 *  its centre, nose toward +x */
export const fatMan = () => {
  const g = new THREE.Group(); g.name = "ph_fatman";
  const skin = sm("bkFatMan2", () => new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.2, map: ctx2tex(canvas(1024, 512, (c, r) => {
    c.fillStyle = "#5a6038"; c.fillRect(0, 0, 1024, 512); for (let i = 0; i < 500; i++) { c.fillStyle = r() < 0.5 ? "rgba(30,30,16,0.1)" : "rgba(200,200,160,0.1)"; c.fillRect(r() * 1024, r() * 512, 3 + r() * 14, 2 + r() * 4); }
    c.strokeStyle = "#2a2a1c"; c.lineWidth = 8; for (const x of [300, 700]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke(); }
    for (const cx of [256, 768]) { c.fillStyle = "#1e2a5a"; c.beginPath(); c.arc(cx, 256, 70, 0, 7); c.fill(); c.fillStyle = "#f4f2ea"; c.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 24 : 60; c.lineTo(cx + Math.cos(a) * rr, 256 + Math.sin(a) * rr); } c.closePath(); c.fill(); } }, 71)) }));
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.76, 32, 20).scale(1.35, 1, 1), skin); body.name = "ph_fatman"; g.add(body);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, 1.4).translate(-1.4, 0, 0), sm("bkFatTail2", () => new THREE.MeshStandardMaterial({ color: "#4a5030", roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide })));
  tail.name = "ph_fatman"; g.add(tail);
  for (let k = 0; k < 4; k++) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 1.3).translate(-1.4, 0, 0), MAT.steel()); v.rotation.x = (k * Math.PI) / 4; v.name = "ph_fatman"; g.add(v); }
  g.traverse((o) => { o.castShadow = true; });
  return g;
};
/** r7 (row 7 hero): Fat Man by its shape: a round egg body with a blunt nose, a bolted seam band, tapering into the square
 *  box-fin shroud with its cross struts (lab only; the toy + the falling bomb keep fatMan). Nose +x, centre at the body's widest. */
export const fatManHero = () => {
  const g = fatMan(); g.children.slice().forEach((c) => g.remove(c));
  const skin = sm("bkFatHero", () => new THREE.MeshLambertMaterial({ color: "#b9c07e" })), dark = sm("bkFatHeroTail", () => new THREE.MeshLambertMaterial({ color: "#8a9060", side: THREE.DoubleSide }));
  const prof: [number, number][] = [[0.001, 1.05], [0.22, 1.0], [0.42, 0.9], [0.62, 0.68], [0.73, 0.38], [0.765, 0.0], [0.74, -0.35], [0.64, -0.62], [0.5, -0.82], [0.36, -0.95], [0.001, -0.97]];
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40).rotateZ(-Math.PI / 2), skin); body.name = "ph_fatman"; g.add(body);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.765, 0.03, 8, 48).rotateY(Math.PI / 2), dark); band.name = "ph_fatman"; g.add(band);
  for (const [w, h, y, z] of [[0.66, 0.03, 0.66, 0], [0.66, 0.03, -0.66, 0], [0.66, 1.32, 0, 0.66], [0.66, 1.32, 0, -0.66]] as number[][]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, z ? h : 0.03, z ? 0.03 : 1.32).translate(-1.38, y, z), dark); p.name = "ph_fatman"; g.add(p); }
  for (let k = 0; k < 2; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.025, 1.86).translate(-1.38, 0, 0), dark); s.rotation.x = Math.PI / 4 + (k * Math.PI) / 2; s.name = "ph_fatman"; g.add(s); }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.2, 0.3, 20).rotateZ(Math.PI / 2).translate(-1.0, 0, 0), dark); neck.name = "ph_fatman"; g.add(neck);
  g.traverse((o) => { o.castShadow = true; });
  return g;
};
/** the cartoon globe for row 2 ("instead of Japan"): Earth from high up, continents in flat colour, Germany + Japan marked,
 *  the bomb's white trail drawn on along its path; a starry backdrop round it. Radius 6 m. lon/lat -> the sphere's own UV frame */
export const GLOBE_R = 6;
export const lonLat = (lon: number, lat: number, r = GLOBE_R): THREE.Vector3 => { const ph = ((lon + 180) / 360) * Math.PI * 2, th = ((90 - lat) / 180) * Math.PI;
  return new THREE.Vector3(-r * Math.cos(ph) * Math.sin(th), r * Math.cos(th), r * Math.sin(ph) * Math.sin(th)); };
const LAND: [number, number][][] = [
  [[-168, 66], [-160, 70], [-140, 70], [-125, 72], [-100, 73], [-80, 73], [-65, 60], [-55, 52], [-66, 45], [-76, 38], [-81, 31], [-81, 25], [-90, 29], [-97, 26], [-97, 20], [-87, 21], [-83, 9], [-80, 8], [-92, 14], [-105, 20], [-112, 29], [-117, 33], [-124, 40], [-124, 48], [-135, 58], [-150, 60], [-165, 60]],
  [[-55, 82], [-30, 83], [-20, 75], [-40, 65], [-50, 62], [-58, 75]],
  [[-80, 10], [-60, 10], [-35, -6], [-40, -22], [-58, -38], [-68, -55], [-75, -45], [-71, -18], [-81, -5]],
  [[-10, 36], [-9, 43], [-1, 46], [-5, 48], [0, 50], [8, 54], [5, 58], [10, 63], [20, 70], [30, 71], [45, 68], [60, 70], [80, 73], [100, 77], [120, 73], [140, 72], [160, 70], [180, 66], [180, 62], [170, 60], [160, 58], [155, 50], [142, 46], [135, 43], [129, 35], [122, 30], [121, 24], [110, 20], [106, 10], [100, 13], [98, 8], [103, 1], [98, 5], [92, 22], [80, 15], [77, 8], [72, 20], [66, 25], [57, 25], [50, 30], [48, 29], [55, 22], [52, 15], [43, 12], [35, 28], [34, 31], [28, 37], [26, 40], [20, 40], [15, 38], [12, 44], [8, 44], [3, 42], [-5, 36]],
  [[-17, 21], [-10, 30], [10, 37], [32, 31], [43, 12], [51, 12], [40, -5], [40, -15], [33, -25], [20, -35], [15, -28], [12, -6], [8, 4], [-8, 5], [-17, 14]],
  [[130, 31], [132, 34], [136, 35], [140, 36], [141, 41], [142, 45], [145, 44], [141, 40], [140, 35], [135, 33], [131, 31]],
  [[115, -35], [114, -22], [130, -12], [142, -11], [153, -27], [150, -37], [140, -38]],
  [[-6, 50], [1, 51], [2, 53], [-3, 58], [-6, 57]],
];
const LAND_COL = ["#7aaa4a", "#e8eef0", "#6a9a3a", "#8ab456", "#c8aa6a", "#8ab456", "#c8a060", "#8ab456"];
export const globe = () => {
  const g = new THREE.Group(); g.name = "bkGlobe";
  const W = 2048, H = 1024, X = (lon: number) => ((lon + 180) / 360) * W, Yp = (lat: number) => ((90 - lat) / 180) * H;
  const tex = ctx2tex(canvas(W, H, (c) => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#5aa8e0"); gr.addColorStop(0.5, "#2a78c8"); gr.addColorStop(1, "#5aa8e0"); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(255,255,255,0.12)"; c.lineWidth = 2; for (let lo = -180; lo <= 180; lo += 30) { c.beginPath(); c.moveTo(X(lo), 0); c.lineTo(X(lo), H); c.stroke(); } for (let la = -60; la <= 60; la += 30) { c.beginPath(); c.moveTo(0, Yp(la)); c.lineTo(W, Yp(la)); c.stroke(); }
    LAND.forEach((poly, i) => { c.fillStyle = LAND_COL[i]; c.beginPath(); poly.forEach(([lo, la], k) => (k ? c.lineTo(X(lo), Yp(la)) : c.moveTo(X(lo), Yp(la)))); c.closePath(); c.fill(); c.strokeStyle = "#2a3a20"; c.lineWidth = 3; c.stroke(); });
    c.fillStyle = "#f4f4f8"; c.fillRect(0, 0, W, Yp(78)); c.fillRect(0, Yp(-70), W, H - Yp(-70)); // ice caps
    const marks: [number, number, string][] = [[13.4, 52.5, "#c8222a"], [138, 36, "#f4f2ea"]];
    for (const [lo, la, col] of marks) { c.fillStyle = col; c.beginPath(); c.arc(X(lo), Yp(la), 11, 0, 7); c.fill(); c.strokeStyle = "#1e1418"; c.lineWidth = 3; c.stroke(); } }, 3));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_R, 64, 40), new THREE.MeshLambertMaterial({ map: tex })); ball.name = "bkGlobeBall"; g.add(ball);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_R * 1.04, 48, 30), new THREE.MeshBasicMaterial({ color: "#9fd4ff", transparent: true, opacity: 0.18, side: THREE.BackSide, depthWrite: false })); halo.name = "bkGlobeHaloGlow"; g.add(halo);
  const back = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: ctx2tex(canvas(1024, 512, (c, r) => {
    c.fillStyle = "#0a0e24"; c.fillRect(0, 0, 1024, 512); for (let i = 0; i < 900; i++) { c.fillStyle = "rgba(255,255,255," + (0.3 + r() * 0.7).toFixed(2) + ")"; c.fillRect(r() * 1024, r() * 512, r() < 0.1 ? 2 : 1, r() < 0.1 ? 2 : 1); } }, 9)) }));
  back.name = "bkSpaceSky"; g.add(back);
  // the bomb's path: from the US west coast west across the Pacific toward Japan, then the swing away over Asia to Germany
  const way: [number, number][] = [[-120, 36], [-150, 40], [180, 42], [158, 41], [148, 44], [140, 52], [125, 60], [100, 63], [70, 62], [42, 57], [13.4, 52.5]];
  const pts: THREE.Vector3[] = []; for (let i = 0; i + 1 < way.length; i++) { const a = lonLat(way[i][0], way[i][1], 1).normalize(), b = lonLat(way[i + 1][0], way[i + 1][1], 1).normalize();
    for (let k = 0; k < 12; k++) pts.push(a.clone().lerp(b, k / 12).normalize().multiplyScalar(GLOBE_R * 1.03)); }
  pts.push(lonLat(13.4, 52.5, GLOBE_R * 1.03));
  const RAD = 8, SEG = pts.length * 3, curve = new THREE.CatmullRomCurve3(pts);
  const trail = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, 0.07, RAD, false), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }));
  trail.name = "bkTrail"; g.add(trail);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.4), toneMapped: false, fog: false })); head.name = "bkTrailHeadGlow"; g.add(head);
  const total = SEG * RAD * 6;
  /** draw the trail to fraction u of the path (0..1), the bomb's bright head at its tip */
  const setTrail = (u: number) => { const k = Math.max(0, Math.min(1, u)); trail.geometry.setDrawRange(0, Math.floor((k * total) / (RAD * 6)) * RAD * 6); head.position.copy(curve.getPointAt(Math.max(0.001, k))); };
  return { g, setTrail };
};
/** the mushroom cloud standing in the sky band of the top master (row 28): placed far behind the garden (PLAN v2 World 7) */
export const mushroom = (hot = false) => {
  const g = new THREE.Group(); g.name = "bkMushroom";
  // fix burst r1 (rows 34-36): hot = fire colour (orange stem + belly, cream cap), no fog, so it reads on the pale day sky
  // a billowing cauliflower cloud: ~70 lumpy puffs, light grey-cream on top, brown-grey below, a fire glow inside the roll and the stem
  const top = new THREE.MeshLambertMaterial({ color: "#efe6da", emissive: "#4a3428", emissiveIntensity: 0.15 });
  const mid = new THREE.MeshLambertMaterial({ color: "#b49a86", emissive: "#3a2418", emissiveIntensity: 0.2 });
  const dark = new THREE.MeshLambertMaterial({ color: "#6e5a50", emissive: "#2a1810", emissiveIntensity: 0.2 });
  const fire = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.7, 0.25), toneMapped: false });
  if (hot) { top.color.set("#f7e2bc"); top.emissive.set("#ffb45a"); top.emissiveIntensity = 0.3; mid.color.set("#ec7a2e"); mid.emissive.set("#ff6a14"); mid.emissiveIntensity = 0.55;
    dark.color.set("#a8461f"); dark.emissive.set("#ff4a0c"); dark.emissiveIntensity = 0.4; for (const m of [top, mid, dark, fire]) { m.fog = false; m.transparent = true; } }
  g.userData.setOpacity = (o: number) => { for (const m of [top, mid, dark, fire]) { m.opacity = o; m.depthWrite = o > 0.99; } };
  let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const puff = (m: THREE.Material, x: number, y: number, z: number, r: number, name = "bkCloudSmoke") => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), m); o.position.set(x, y, z); o.scale.set(1, 0.85 + 0.2 * rnd(), 1); o.name = name; g.add(o); };
  // the cap: a ring of big puffs (the roll), a dome over it, a darker belly under it with fire showing through
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + rnd() * 0.2, R = 19 + 3 * rnd(); puff(i % 3 ? top : mid, Math.cos(a) * R, 48 + 4 * rnd(), Math.sin(a) * R, 8 + 3 * rnd()); }
  for (let i = 0; i < 14; i++) { const a = rnd() * Math.PI * 2, R = 12 * rnd(); puff(top, Math.cos(a) * R, 56 + 6 * rnd(), Math.sin(a) * R, 9 + 4 * rnd()); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, R = 15 + 3 * rnd(); puff(dark, Math.cos(a) * R, 42 + 2 * rnd(), Math.sin(a) * R, 6 + 2 * rnd()); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, R = 9; puff(fire, Math.cos(a) * R, 43, Math.sin(a) * R, 4.5, "bkCloudGlow"); }
  // the stem: a twisting column of puffs, fire-lit low down, a skirt ring half way up
  for (let k = 0; k < 16; k++) { const y = 4 + k * 2.6, w = 6.5 - 0.15 * k; for (let i = 0; i < 3; i++) { const a = k * 1.3 + (i * Math.PI * 2) / 3; puff(k < 4 ? dark : mid, Math.cos(a) * w * 0.4, y, Math.sin(a) * w * 0.4, w); } }
  for (let i = 0; i < 4; i++) puff(fire, (rnd() - 0.5) * 3, 6 + i * 4, 3, 2.5, "bkCloudGlow");
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; puff(mid, Math.cos(a) * 11, 26, Math.sin(a) * 11, 3.5); }
  // the base surge: a wide low dust ring
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, R = 16 + 4 * rnd(); puff(dark, Math.cos(a) * R, 3, Math.sin(a) * R, 5 + 2 * rnd()); }
  return g;
};
/** hook A's little mushroom on the board (r2 notes: "a pile of brown lumps that pops in"): fewer, bigger, smoother puffs, no ink
 *  (NOINK), a warm cream-to-grey cap, a fire-lit stem and base; the mats glow hot at first and cool (set.ts heat). Same units as
 *  mushroom() (about 62 tall). Plus the hit's flash and the fireball that swells and rises before the cloud takes over */
export const hookCloud = () => {
  const g = new THREE.Group(); g.name = "bkMiniCloud";
  const cap = new THREE.MeshLambertMaterial({ color: "#f2e6d2", emissive: "#ffb24a", emissiveIntensity: 0.15 });
  const shade = new THREE.MeshLambertMaterial({ color: "#c2b8ae", emissive: "#ff9a38", emissiveIntensity: 0.25 });
  const stem = new THREE.MeshLambertMaterial({ color: "#d8a072", emissive: "#ff6a1a", emissiveIntensity: 0.6 });
  const fire = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 0.85, 0.3), toneMapped: false });
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const puff = (m: THREE.Material, x: number, y: number, z: number, r: number) => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), m); o.position.set(x, y, z); o.scale.set(1, 0.8 + 0.15 * rnd(), 1); o.name = "bkMiniCloud"; o.layers.set(NOINK); g.add(o); };
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3 * rnd(); puff(i % 2 ? cap : shade, Math.cos(a) * 15, 47 + 3 * rnd(), Math.sin(a) * 15, 11 + 2 * rnd()); } // the roll
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; puff(cap, Math.cos(a) * 6, 56 + 2 * rnd(), Math.sin(a) * 6, 13); } // the dome
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.5; puff(stem, Math.cos(a) * 10, 40, Math.sin(a) * 10, 8); } // the fire-lit belly
  for (let k = 0; k < 5; k++) puff(stem, 0.8 * Math.sin(k * 1.7), 7 + k * 7, 0.8 * Math.cos(k * 1.7), 7 - 0.4 * k); // the stem
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; puff(shade, Math.cos(a) * 10, 4, Math.sin(a) * 10, 6 + rnd()); } // the base surge
  for (const [y, r] of [[3, 8], [12, 5.5], [24, 5], [38, 6.5]]) puff(fire, 0, y, 3.5, r); // the glow showing at the base, inside the stem, under the cap
  g.userData.mats = { cap, shade, stem };
  const tex = (stops: [number, string][]) => ctx2tex(canvas(256, 256, (c) => { const gr = c.createRadialGradient(128, 128, 4, 128, 128, 128); for (const [s, col] of stops) gr.addColorStop(s, col); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); }));
  const ball = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex([[0, "rgba(255,246,200,1)"], [0.3, "rgba(255,196,80,1)"], [0.62, "rgba(240,110,30,0.95)"], [0.85, "rgba(150,60,30,0.6)"], [1, "rgba(90,40,30,0)"]]), transparent: true, depthWrite: false, toneMapped: false }));
  ball.name = "bkMiniCloudGlow"; ball.layers.set(NOINK);
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex([[0, "rgba(255,255,240,1)"], [0.25, "rgba(255,236,170,0.9)"], [0.6, "rgba(255,160,60,0.35)"], [1, "rgba(255,120,40,0)"]]), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  flash.name = "bkMiniFlashGlow"; flash.layers.set(NOINK); flash.renderOrder = 5;
  return { g, ball, flash };
};
/** the B-29 (43 m span, 30 m long, 2.9 m fuselage): a tapered round fuselage, the glazed bubble nose with its frames, tapered
 *  wings with 4 cowled engines and spinning 4-blade props, the tall rounded fin, panel lines, US star-and-bar insignia, the bomb
 *  bay doors hanging open. Nose toward +z, origin at the wing root */
export const b29 = () => {
  const g = new THREE.Group(); g.name = "ph_b29";
  const skinTex = ctx2tex(canvas(1024, 512, (c, r) => { c.fillStyle = "#c9ccd0"; c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 60; i++) { c.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.10)" : "rgba(90,96,104,0.10)"; c.fillRect(r() * 1024, r() * 512, 40 + r() * 160, 20 + r() * 60); }
    c.strokeStyle = "rgba(70,74,80,0.55)"; c.lineWidth = 2; for (let x = 0; x < 1024; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke(); } for (let y = 0; y < 512; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); }
    c.fillStyle = "rgba(60,64,70,0.5)"; for (let x = 0; x < 1024; x += 16) for (let y = 0; y < 512; y += 48) c.fillRect(x, y - 1, 2, 2); }, 29));
  const al = sm("bkB29Skin", () => new THREE.MeshStandardMaterial({ map: skinTex, metalness: 0.3, roughness: 0.34, emissive: "#8a9098", emissiveIntensity: 0.45 })); // r4: bright natural-metal skin, readable from below in shade // r3: low metalness (no env map: 0.75 rendered it a dark silhouette)
  const dark = sm("bkB29Dark", () => new THREE.MeshStandardMaterial({ color: "#2a2c30", metalness: 0.5, roughness: 0.5 }));
  const glass = sm("bkB29Glass", () => new THREE.MeshStandardMaterial({ map: ctx2tex(canvas(512, 256, (c) => { c.fillStyle = "#3c5068"; c.fillRect(0, 0, 512, 256); const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(220,235,255,0.55)"); gr.addColorStop(0.5, "rgba(220,235,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 512, 256);
    c.strokeStyle = "#b8bcc2"; c.lineWidth = 6; for (let x = 0; x < 512; x += 42) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke(); } for (let y = 0; y < 256; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); } }, 31)), metalness: 0.2, roughness: 0.15, emissive: "#5a7896", emissiveIntensity: 0.6 })); // hook A: lit from inside so the glazed nose reads from below (no env map: 0.6 rendered it black)
  const add = (geo: THREE.BufferGeometry, m: THREE.Material = al) => { const o = new THREE.Mesh(geo, m); o.name = "ph_b29"; o.castShadow = true; g.add(o); return o; };
  // fuselage: a lathe along z (nose cone glazed, long round body, tapering tail)
  const prof: [number, number][] = [[0.0, -15.2], [0.35, -14.8], [0.75, -13.2], [1.05, -10.5], [1.35, -6], [1.45, -2], [1.45, 8], [1.42, 10.5]];
  add(new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), 32).rotateX(Math.PI / 2));
  add(new THREE.SphereGeometry(1.42, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 3.3 / 1.42, 1).rotateX(Math.PI / 2).translate(0, 0, 10.5), glass);
  for (const z of [-4, 3]) add(new THREE.SphereGeometry(0.45, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 1.38, z), glass); // the gun blisters on top
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.4, 12, 8).scale(0.5, 1, 1).translate(s * 1.38, 0.3, -7.5), glass); // the waist blisters
  // the wings: tapered, thin, set low on the body; tip rounded
  const w = new THREE.Shape(); w.moveTo(0, 2.9); w.lineTo(21.0, 0.9); w.quadraticCurveTo(21.7, 0.5, 21.4, -0.3); w.lineTo(0, -3.4); w.lineTo(-21.4, -0.3); w.quadraticCurveTo(-21.7, 0.5, -21.0, 0.9); w.closePath();
  add(new THREE.ExtrudeGeometry(w, { depth: 0.38, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2 }).rotateX(Math.PI / 2).translate(0, -0.6, 1.2));
  // four engines: nacelle + dark cowl ring + spinner + 4 blades + a blurred disc
  const props: THREE.Object3D[] = [];
  for (const x of [-12.3, -5.8, 5.8, 12.3]) { add(new THREE.CylinderGeometry(0.62, 0.5, 6.2, 18).rotateX(Math.PI / 2).translate(x, -0.45, 2.6)); add(new THREE.CylinderGeometry(0.78, 0.72, 1.1, 20, 1, true).rotateX(Math.PI / 2).translate(x, -0.3, 5.7), dark);
    const pr = new THREE.Group(); pr.position.set(x, -0.3, 6.4); g.add(pr); props.push(pr);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 14).rotateX(Math.PI / 2), al); sp.name = "ph_b29"; pr.add(sp);
    for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 2.4, 6).translate(0, 1.25, 0), sm("bkB29Blade", () => new THREE.MeshStandardMaterial({ color: "#2a2c30", roughness: 0.5, transparent: true, opacity: 0.45, depthWrite: false }))); b.rotation.z = (k * Math.PI) / 2; b.name = "ph_b29"; pr.add(b); } // tapered blades
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.5, 28), new THREE.MeshBasicMaterial({ color: "#9aa0aa", transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })); disc.name = "bkPropDiscGlow"; pr.add(disc); }
  g.userData.props = props;
  // the tail: tailplane + the tall rounded fin with its rudder line
  const tp = new THREE.Shape(); tp.moveTo(0, 1.2); tp.lineTo(7.2, 0.2); tp.quadraticCurveTo(7.6, -0.3, 7.0, -0.9); tp.lineTo(0, -1.6); tp.lineTo(-7.0, -0.9); tp.quadraticCurveTo(-7.6, -0.3, -7.2, 0.2); tp.closePath();
  add(new THREE.ExtrudeGeometry(tp, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1 }).rotateX(Math.PI / 2).translate(0, 0.35, -12.6));
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(5.6, 0); fin.lineTo(4.2, 5.4); fin.quadraticCurveTo(3.4, 7.0, 1.6, 6.6); fin.lineTo(0.2, 1.2); fin.closePath();
  add(new THREE.ExtrudeGeometry(fin, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1 }).translate(0, 0, -0.12).rotateY(Math.PI / 2).translate(0, 0.9, -9.2));
  // US star-and-bar insignia: top of the left wing, both fuselage sides
  const star = sm("bkB29Star", () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: ctx2tex(canvas(512, 256, (c) => {
    c.fillStyle = "#1e2a5a"; c.fillRect(40, 92, 432, 72); c.fillStyle = "#f4f2ea"; c.fillRect(52, 102, 408, 52); c.beginPath(); c.arc(256, 128, 112, 0, 7); c.fillStyle = "#1e2a5a"; c.fill();
    c.fillStyle = "#f4f2ea"; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 40 : 100; c.lineTo(256 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); } c.closePath(); c.fill(); }, 33)) }));
  { const m = add(new THREE.PlaneGeometry(4.4, 2.2).rotateX(-Math.PI / 2).translate(-13, -0.45, 1.3), star); m.name = "bkB29Decal";
    for (const s of [-1, 1]) { const d = add(new THREE.PlaneGeometry(4, 2).rotateY(s * Math.PI / 2).translate(s * 1.4, 0.1, -6.5), star); d.name = "bkB29Decal"; } }
  // hook A: the bomb bay `bkBayDoors`: a dark opening in the belly (wing root, 4.6 m long) and two doors hinged along its long
  // edges; door(a): a = 0.32 closed (along the belly), 1.82 hanging open and splayed out (set.ts swings them, 0-20)
  const bay = new THREE.Group(); bay.name = "bkBayDoors"; g.add(bay);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.6).rotateX(Math.PI / 2).translate(0, -1.4, 1.0), sm("bkB29Bay", () => new THREE.MeshStandardMaterial({ color: "#1a1a20", roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })));
  hole.name = "bkBayDoors"; bay.add(hole);
  const doors: THREE.Object3D[] = [];
  for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(s * 0.95, -1.12, 1.0); pv.userData.s = s; bay.add(pv);
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.05, 4.6).translate(-s * 0.485, 0, 0), al); d.name = "bkBayDoors"; d.castShadow = true; pv.add(d); doors.push(pv); }
  g.userData.doors = doors;
  return g;
};
/** the air burst: a white-hot core, the orange fireball, the shock ring racing out */
export const burst = () => {
  const g = new THREE.Group(); g.name = "bkBurst";
  const tex = ctx2tex(canvas(256, 256, (c) => { const gr = c.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(0.4, "rgba(255,170,80,0.5)"); gr.addColorStop(1, "rgba(255,90,20,0)"); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); }));
  // the fireball: boiling orange-red lumps round a yellow-white heart, a dark sooty rim
  const fireTex = ctx2tex(canvas(512, 512, (c) => { let sd = 5; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    const blob = (x: number, y: number, r: number, a: string, b: string) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, a); gr.addColorStop(1, b); c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    for (let i = 0; i < 40; i++) { const a = rnd() * 7, d = 150 + 60 * rnd(); blob(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 50 + 30 * rnd(), "rgba(120,40,20,0.9)", "rgba(60,20,10,0)"); }
    for (let i = 0; i < 60; i++) { const a = rnd() * 7, d = 170 * Math.sqrt(rnd()); blob(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 50 + 40 * rnd(), "rgba(255,110,30,1)", "rgba(220,60,10,0)"); }
    for (let i = 0; i < 30; i++) { const a = rnd() * 7, d = 90 * Math.sqrt(rnd()); blob(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 50 + 30 * rnd(), "rgba(255,210,90,1)", "rgba(255,150,40,0)"); }
    blob(256, 256, 110, "rgba(255,255,235,1)", "rgba(255,230,150,0)"); }));
  const ball = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: new THREE.Color(1.5, 1.3, 1.15), transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  ball.name = "bkBurstGlow"; ball.layers.set(NOINK); g.add(ball);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(0.9, 0.7, 0.5), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
  halo.name = "bkBurstHalo"; halo.layers.set(NOINK); g.add(halo); halo.renderOrder = -1;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.3, 1.4), toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
  ring.name = "bkShockRing"; g.add(ring);
  // section 1420-1899 (row 34): the shock ring as a flat white band facing the lens, spreading out across the sky (set.ts faces it)
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.25, 1.3), toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  ring2.name = "bkShockRing"; ring2.layers.set(NOINK); g.add(ring2);
  return { g, ball, halo, ring, ring2 };
};

// ---- the full-frame covers (rocket covers.ts pattern): a mesh just in front of the lens, on the no-ink layer ----
export type CoverK = "white" | "night" | "fire" | "smoke" | "dust";
export type Cover = { m: THREE.Mesh; mat: THREE.MeshBasicMaterial; cv: HTMLCanvasElement; tex: THREE.CanvasTexture; key: string };
export const buildCover = (R: THREE.Object3D): Cover => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.renderOrder = 60; m.frustumCulled = false; m.layers.set(NOINK); m.visible = false; m.name = "bkCoverSky";
  R.add(m); return { m, mat, cv, tex, key: "" };
};
const drawCover = (g: CanvasRenderingContext2D, k: CoverK) => {
  g.clearRect(0, 0, 512, 512);
  if (k === "white") { g.fillStyle = "#fffdf4"; g.fillRect(0, 0, 512, 512); return; }
  if (k === "fire") { // row 13 > 14: the blast in the lens: a hot yellow heart, orange body, red rim + dark soot lumps (never white)
    const gr = g.createRadialGradient(256, 256, 10, 256, 256, 360); gr.addColorStop(0, "#ffd84a"); gr.addColorStop(0.3, "#ffa02e"); gr.addColorStop(0.65, "#f0601e"); gr.addColorStop(1, "#8a2a18");
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512); let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = 60 + 220 * r(), x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d; g.fillStyle = r() < 0.3 ? "rgba(90,40,30,0.55)" : r() < 0.6 ? "rgba(255,200,70,0.6)" : "rgba(230,90,30,0.6)"; g.beginPath(); g.arc(x, y, 14 + 40 * r(), 0, 7); g.fill(); }
    return; }
  if (k === "dust") { // fix bombfall r1 (rows 13 > 14): the blown-up earth in the lens: tan dust, darker clods, a warm glow low
    const gr = g.createRadialGradient(256, 330, 20, 256, 256, 380); gr.addColorStop(0, "#e0a050"); gr.addColorStop(0.4, "#a8784c"); gr.addColorStop(1, "#5e4636"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    let sd = 11; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 80; i++) { g.fillStyle = r() < 0.4 ? "rgba(70,50,40,0.5)" : r() < 0.7 ? "rgba(196,160,110,0.55)" : "rgba(140,100,70,0.5)"; g.beginPath(); g.arc(r() * 512, r() * 512, 10 + 50 * r(), 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(50,36,30,0.85)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + 8 * r(), 2 + 5 * r(), r() * 3, 0, 7); g.fill(); } return; }
  if (k === "night") { g.fillStyle = "#0a1030"; g.fillRect(0, 0, 512, 512); return; }
  if (k === "smoke") { // rows 17 > 18: inside the smoke column (dark lumpy smoke, a fire glow low)
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#2a2226"); gr.addColorStop(0.7, "#3e3034"); gr.addColorStop(1, "#6a3424"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? "rgba(70,60,64,0.6)" : "rgba(24,18,22,0.6)"; g.beginPath(); g.arc(r() * 512, r() * 512, 30 + 60 * r(), 0, 7); g.fill(); } return; }
  g.fillStyle = "#140e18"; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = "destination-out";
  g.save(); g.translate(0, 256); g.scale(1, 9 / 16); g.translate(0, -256); // the plane is 9:16: squash so the circles stay round
  for (const x of [256 - 118, 256 + 118]) { const gr = g.createRadialGradient(x, 256, 150, x, 256, 172); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, 256, 172, 0, 7); g.fill(); }
  g.restore(); g.globalCompositeOperation = "source-over";
};
export const poseCover = (c: Cover, k: CoverK | null, a: number, cam: THREE.Camera) => {
  c.m.visible = !!k && a > 0.01; if (!c.m.visible) return;
  if (c.key !== k) { drawCover(c.cv.getContext("2d")!, k!); c.tex.needsUpdate = true; c.key = k!; }
  // the frame's own corners (the lens is level with a vertical lens shift, world.ts): unproject them, 2x the near plane
  const pc = cam as THREE.PerspectiveCamera; pc.updateMatrixWorld(); pc.projectionMatrixInverse.copy(pc.projectionMatrix).invert();
  const at = (x: number, y: number) => new THREE.Vector3(x, y, -1).unproject(pc).sub(pc.position).multiplyScalar(2).add(pc.position);
  const c00 = at(-1, -1), c10 = at(1, -1), c01 = at(-1, 1), mid = at(0, 0);
  c.m.position.copy(mid); c.m.quaternion.copy(pc.quaternion); c.m.scale.set(c00.distanceTo(c10) * 1.15, c00.distanceTo(c01) * 1.15, 1);
  c.mat.opacity = Math.min(1, a);
};
/** fix burst r1 (row 35): grass tufts on the lawn in front of the ground lens that flatten as the shock wave passes (set.ts bends
 *  them; a blade's base is its pivot). shortcut: one patch round the row 34-36 lens only, other shots never show it */
export const grassWave = (x0: number, x1: number, z0: number, z1: number, n: number) => {
  const geo = new THREE.ConeGeometry(0.03, 0.24, 3).translate(0, 0.12, 0);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: "#6aa23a" }), n); m.name = "bkGrassWave"; m.frustumCulled = false; m.layers.set(NOINK); // no ink: inked blades read as black speckle
  let sd = 3; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const P = Array.from({ length: n }, () => { const z = z0 + (z1 - z0) * rnd(); return [(x0 + x1) / 2 + (2 * rnd() - 1) * (0.4 + 0.32 * (z - z0)) * (x1 - x0) / 2 / 6, z, rnd() * 6.28, 0.7 + 0.6 * rnd()]; }); // a wedge opening from the lens
  const o = new THREE.Object3D();
  /** front = the wave's z (it travels -z, away from the burst); blades behind it lie flat toward -z, then spring half back */
  const set = (front: number, g: number) => { P.forEach(([x, z, a, h], i) => { const d = z - front, lay = d > 0 ? 1 : Math.max(0, 1 + d / 1.5);
      const k = d > 0 ? lay * (0.45 + 0.55 * Math.exp(-g / 18)) : lay; o.position.set(x, 0, z); o.rotation.set(-1.35 * k - 0.1 * Math.sin(a), a, 0, "XYZ"); o.scale.set(1, h, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true; };
  set(1e9, 0); return { m, set };
};
