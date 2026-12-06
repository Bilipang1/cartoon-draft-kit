// V-2 ride, section 2 ("British and American bombers are flattening his cities"): the bombers as real 3D props in the
// short's prop style (inverted-hull plum ink, painted canvas skins). Toy-chunky proportions (the reference shorts draw
// their planes fat and short, the pilot visible in the cockpit), real layouts from 1943-45 photos:
// - Boeing B-17G Flying Fortress (USAAF): olive-drab top / neutral-grey belly, glazed nose, stepped cockpit, top turret,
//   ball turret, the tall curved fin with its long dorsal fillet, 4 radials, the white star in a blue disc with bars.
// - Avro Lancaster (RAF Bomber Command): dark green / dark earth disruptive top, black sides + belly, nose turret bubble,
//   mid-upper turret, twin oval fins on the tailplane tips, 4 Merlins, type B roundels on top, C1 on the fuselage.
// Local frame: nose toward +z, up +y, span along x; metres. Moving parts: userData.props (spin about z), userData.doors
// (bomb-bay door pivots), userData.seat (the pilot's seat point), userData.bay (where bombs leave the bay).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { P3 } from "./props3d";

type V3 = [number, number, number];
type P2 = [number, number];
export type BomberKind = "b17" | "lanc";
const { add, ext, cyl, M, std, canvasTex } = P3;

/** a lathe skin painted round its circumference: u 0/1 = belly, 0.5 = spine (LatheGeometry after rotateX(+90deg)) */
const skinTex = (kind: BomberKind) => canvasTex(1024, 512, (g) => {
  const W = 1024, H = 512;
  if (kind === "b17") { g.fillStyle = "#9ea39a"; g.fillRect(0, 0, W, H); g.fillStyle = "#5f6a3c"; g.fillRect(W * 0.2, 0, W * 0.6, H); // OD over the top 60 %
    g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(W * 0.2, 0, W * 0.6, H * 0.04); }
  else { g.fillStyle = "#1c1c22"; g.fillRect(0, 0, W, H); const top = (x: number) => W * 0.3 + x * W * 0.4; // black, the disruptive camouflage on the top 40 %
    g.fillStyle = "#3f4a30"; g.fillRect(top(0), 0, W * 0.4, H); g.fillStyle = "#6a5236";
    for (let k = 0; k < 6; k++) { const y = (k / 6) * H; g.beginPath(); g.moveTo(top(0.1), y); g.lineTo(top(0.6), y + 30); g.lineTo(top(0.45), y + 70); g.lineTo(top(0), y + 55); g.closePath(); g.fill(); } }
  g.strokeStyle = "rgba(20,16,20,0.28)"; g.lineWidth = 2; // panel seams + rivet rows
  for (let y = 24; y < H; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let x = 0; x < W; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  g.fillStyle = "rgba(20,16,20,0.22)"; for (let y = 34; y < H; y += 46) for (let x = 6; x < W; x += 14) g.fillRect(x, y, 2, 2);
});
const wingTex = (kind: BomberKind) => canvasTex(512, 512, (g) => {
  g.fillStyle = kind === "b17" ? "#5f6a3c" : "#3f4a30"; g.fillRect(0, 0, 512, 512);
  if (kind === "lanc") { g.fillStyle = "#6a5236"; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(k * 110, 0); g.lineTo(k * 110 + 90, 0); g.lineTo(k * 110 + 30, 512); g.lineTo(k * 110 - 40, 512); g.closePath(); g.fill(); } }
  g.strokeStyle = "rgba(20,16,20,0.3)"; g.lineWidth = 2; for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y < 512; y += 96) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
});
const insignia = (kind: "star" | "roundelB" | "roundelC1") => canvasTex(512, 256, (g) => {
  g.clearRect(0, 0, 512, 256); const c = (r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(256, 128, r, 0, Math.PI * 2); g.fill(); };
  if (kind === "star") { g.fillStyle = "#1e3a7a"; g.fillRect(60, 92, 392, 72); g.fillStyle = "#f4f2ea"; g.fillRect(70, 100, 372, 56); c(112, "#1e3a7a"); c(100, "#f4f2ea"); c(96, "#1e3a7a");
    g.fillStyle = "#f4f2ea"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 36 : 92; g.lineTo(256 + r * Math.cos(a), 128 + r * Math.sin(a)); } g.closePath(); g.fill(); }
  else if (kind === "roundelB") { c(110, "#1e2e6a"); c(48, "#a8282a"); }
  else { c(118, "#e8c040"); c(108, "#1e2e6a"); c(72, "#f4f2ea"); c(44, "#a8282a"); }
});
const GLASS = () => M("bmGlass", () => std({ color: "#a8d0e0", metalness: 0.3, roughness: 0.05, transparent: true, opacity: 0.45 }));
const FRAME = () => M("bmFrame", () => std({ color: "#3a3a34", roughness: 0.6 }));
const METAL = () => M("bmMetal", () => std({ color: "#8a8c88", metalness: 0.7, roughness: 0.35 }));
const BLACK = () => M("bmBlack", () => std({ color: "#1e1e22", roughness: 0.5, metalness: 0.4 }));
const decal = (g: THREE.Object3D, kind: "star" | "roundelB" | "roundelC1", w: number, pos: V3, rot: V3) => {
  const m = M("bmDecal" + kind, () => new THREE.MeshStandardMaterial({ map: insignia(kind), transparent: true, alphaTest: 0.3, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
  const d = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), m); d.position.set(...pos); d.rotation.set(...rot); g.add(d);
};
/** a planform (x across, z forward) extruded into a thick rounded slab lying in x-z */
/** extruded shapes carry UVs in metres: scale them so a painted skin spans ~6 m */
const uvK = (geo: THREE.BufferGeometry, k = 1 / 6) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k); return geo; };
const slab = (pts: P2[], thick: number, bevel: number) => uvK(ext(pts.map(([x, z]) => [x, -z] as P2), thick, bevel)).rotateX(-Math.PI / 2);

export const bomber = (kind: BomberKind) => {
  const g = new THREE.Group(); g.name = kind; const b17 = kind === "b17";
  const skin = M("bmSkin" + kind, () => std({ map: skinTex(kind), roughness: 0.55, metalness: 0.25 }));
  const wingM = M("bmWing" + kind, () => std({ map: wingTex(kind), roughness: 0.6, metalness: 0.2 }));
  // ---- fuselage (a fat lathe), the glazed nose, the cockpit
  const prof: P2[] = b17 ? [[0.01, -9.0], [0.36, -8.8], [0.62, -7.6], [0.98, -5.4], [1.22, -3.0], [1.32, 0], [1.33, 3.6], [1.3, 6.0], [1.2, 7.3]]
    : [[0.01, -8.6], [0.4, -8.4], [0.7, -7.0], [0.98, -4.5], [1.12, -1.5], [1.15, 3.0], [1.1, 6.0], [0.98, 7.2]];
  add(g, new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), 40).rotateX(Math.PI / 2), skin, [0, 0, 0], [0, 0, 0], 0.05);
  const nose: P2[] = b17 ? [[1.2, 7.3], [1.12, 8.0], [0.85, 8.6], [0.45, 8.95], [0.01, 9.05]] : [[0.98, 7.2], [0.9, 7.9], [0.62, 8.4], [0.01, 8.7]];
  add(g, new THREE.LatheGeometry(nose.map(([r, z]) => new THREE.Vector2(r, z)), 28).rotateX(Math.PI / 2), GLASS(), [0, 0, 0], [0, 0, 0], 0.03);
  for (const [z, r] of b17 ? [[7.9, 1.13], [8.5, 0.9]] : [[7.8, 0.92]]) add(g, new THREE.TorusGeometry(r, 0.045, 6, 28), FRAME(), [0, 0, z], [0, 0, 0], 0);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; add(g, new THREE.BoxGeometry(0.06, 0.06, 1.5), FRAME(), [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 8.2], [0, 0, a], 0); }
  // the cockpit greenhouse on top, the pilot seat inside it (left seat), its frames
  const ck: V3 = b17 ? [0, 1.25, 5.8] : [0, 1.12, 5.2];
  add(g, new RoundedBoxGeometry(1.7, 0.85, 1.9, 3, 0.3), GLASS(), ck, [0, 0, 0], 0.03);
  for (const x of [-0.85, 0.85]) for (const z of [-0.6, 0.15, 0.85]) add(g, new THREE.BoxGeometry(0.05, 0.85, 0.06), FRAME(), [x, ck[1], ck[2] + z], [0, 0, 0], 0);
  add(g, new THREE.BoxGeometry(1.75, 0.06, 0.06), FRAME(), [0, ck[1] + 0.4, ck[2] + 0.9], [0, 0, 0], 0);
  g.userData.seat = [0.36, ck[1] - 0.72, ck[2] - 0.1] as V3; // +x local = the plane's left (nose +z): the pilot's seat
  // ---- turrets + guns
  const turret = (pos: V3, r: number, glass: boolean, guns: number, gunDir: V3) => { const t = new THREE.Group(); t.position.set(...pos); g.add(t);
    add(t, new THREE.SphereGeometry(r, 20, 14, 0, Math.PI * 2, 0, glass ? Math.PI / 2 : Math.PI), glass ? GLASS() : METAL(), [0, 0, 0], [0, 0, 0], 0.025);
    for (let k = 0; k < guns; k++) add(t, cyl(0.04, 1.2, 8).rotateX(Math.PI / 2), BLACK(), [(k - (guns - 1) / 2) * 0.18 + gunDir[0], gunDir[1], gunDir[2] + 0.6], [0, 0, 0], 0.012); return t; };
  if (b17) { turret([0, 1.28, 3.9], 0.55, true, 2, [0, 0.15, 0.1]); turret([0, -1.25, -1.6], 0.6, false, 2, [0, -0.1, 0.2]); turret([0, 0.2, -8.85], 0.38, true, 2, [0, 0, -1.6]); }
  else { turret([0, 1.12, -1.2], 0.55, true, 2, [0, 0.12, 0]); turret([0, 0.05, 8.75], 0.5, true, 2, [0, 0, 0.2]); turret([0, 0.1, -8.4], 0.42, true, 4, [0, 0, -1.6]); }
  // ---- wings: two thick rounded halves with a little dihedral, at the low-mid fuselage
  const span = b17 ? 12.2 : 13.2, wy = b17 ? -0.38 : -0.1;
  const half: P2[] = b17 ? [[0.9, 3.3], [span - 1.2, 1.0], [span - 0.3, 0.6], [span, -0.1], [span - 0.4, -0.85], [span - 1.4, -1.0], [0.9, -2.5]]
    : [[0.9, 2.6], [span - 1.0, 1.6], [span - 0.2, 1.1], [span, 0.2], [span - 0.4, -0.7], [span - 1.6, -0.9], [0.9, -2.2]];
  for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(0, wy, 0); w.rotation.z = s * 0.06; g.add(w);
    add(w, slab(half.map(([x, z]) => [s * x, z] as P2), 0.36, 0.12), wingM, [0, 0, 0], [0, 0, 0], 0.045);
    if (b17) decal(w, "star", 3.2, [s * 8.2, 0.25, -0.1], [-Math.PI / 2, 0, 0]); else decal(w, "roundelB", 3.6, [s * 8.6, 0.25, 0.3], [-Math.PI / 2, 0, 0]); }
  // ---- engines: 4 nacelles, cowling rings, spinners, 3-blade props + a blur disc (both spin about z)
  const props: THREE.Object3D[] = [];
  for (const x of b17 ? [-7.0, -3.4, 3.4, 7.0] : [-7.4, -3.6, 3.6, 7.4]) { const y = wy + (Math.abs(x) > 5 ? 0.42 : 0.2) * 0.4;
    add(g, new THREE.LatheGeometry((b17 ? [[0.3, -2.4], [0.55, -1.0], [0.66, 1.0], [0.68, 3.3]] : [[0.25, -2.6], [0.5, -1.2], [0.58, 1.0], [0.42, 3.6]]).map(([r, z]) => new THREE.Vector2(r, z)), 20).rotateX(Math.PI / 2), skin, [x, y, 0], [0, 0, 0], 0.035);
    if (b17) add(g, new THREE.TorusGeometry(0.66, 0.1, 8, 24), BLACK(), [x, y, 3.3], [0, 0, 0], 0.02);
    add(g, new THREE.ConeGeometry(0.28, 0.6, 16).rotateX(Math.PI / 2), BLACK(), [x, y, b17 ? 3.55 : 3.85], [0, 0, 0], 0.015);
    const pr = new THREE.Group(); pr.position.set(x, y, b17 ? 3.45 : 3.75); g.add(pr); props.push(pr);
    for (let k = 0; k < 3; k++) { const bl = new THREE.Group(); bl.rotation.z = (k / 3) * Math.PI * 2; pr.add(bl);
      add(bl, new RoundedBoxGeometry(0.26, 1.9, 0.06, 2, 0.03).translate(0, 1.0, 0), BLACK(), [0, 0, 0], [0, 0.25, 0], 0.012);
      add(bl, new THREE.BoxGeometry(0.27, 0.2, 0.065).translate(0, 1.85, 0), M("bmTip", () => std({ color: "#e8c040", roughness: 0.5 })), [0, 0, 0], [0, 0.25, 0], 0); }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.0, 32), M("bmBlur", () => new THREE.MeshBasicMaterial({ color: "#2a2a2e", transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })));
    disc.position.set(x, y, (b17 ? 3.45 : 3.75) + 0.05); g.add(disc); }
  g.userData.props = props;
  // ---- tail: the tailplane, the fin(s)
  const st: P2[] = b17 ? [[0.3, -6.4], [5.0, -7.8], [5.4, -8.5], [5.0, -9.0], [0.3, -9.1]] : [[0.3, -6.6], [5.0, -7.4], [5.2, -8.4], [0.3, -8.8]];
  for (const s of [-1, 1]) add(g, slab(st.map(([x, z]) => [s * x, z] as P2), 0.22, 0.07), wingM, [0, b17 ? 0.25 : 0.35, 0], [0, 0, 0], 0.03);
  const fin = (pts: P2[], x: number) => add(g, uvK(ext(pts, 0.26, 0.07)).rotateY(-Math.PI / 2), wingM, [x, 0, 0], [0, 0, 0], 0.035); // pts: (z, y)
  if (b17) { fin([[-3.6, 1.0], [-6.9, 4.5], [-8.1, 5.0], [-8.9, 4.7], [-9.25, 3.8], [-9.1, 1.0]], 0); decal(g, "star", 2.6, [-1.34, 0.15, -4.6], [0, -Math.PI / 2, 0]); decal(g, "star", 2.6, [1.34, 0.15, -4.6], [0, Math.PI / 2, 0]); }
  else { for (const s of [-1, 1]) fin([[-7.0, -1.0], [-6.8, 1.2], [-7.2, 2.2], [-8.0, 2.4], [-8.7, 1.8], [-8.8, -0.8], [-8.2, -1.2]], s * 5.25);
    decal(g, "roundelC1", 2.4, [-1.16, 0.1, -3.2], [0, -Math.PI / 2, 0]); decal(g, "roundelC1", 2.4, [1.16, 0.1, -3.2], [0, Math.PI / 2, 0]); }
  // ---- the bomb bay: a dark well under the belly + two doors on hinges along the fuselage
  const bayZ = b17 ? 0.6 : 0.0, bayL = b17 ? 3.4 : 5.0, by = b17 ? -1.2 : -1.02;
  add(g, new THREE.BoxGeometry(1.1, 0.5, bayL), BLACK(), [0, by + 0.28, bayZ], [0, 0, 0], 0);
  const doors: THREE.Object3D[] = [];
  for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(s * 0.6, by, bayZ); g.add(pv); doors.push(pv);
    add(pv, new THREE.BoxGeometry(0.62, 0.06, bayL), skin, [-s * 0.31, 0, 0], [0, 0, 0], 0.015); }
  g.userData.doors = doors; g.userData.bay = [0, by - 0.3, bayZ] as V3; g.userData.side = s0(doors);
  return g;
};
const s0 = (d: THREE.Object3D[]) => d.map((o) => Math.sign(o.position.x));
/** spin the props (rad/frame ~1.3: the blades smear behind the blur disc) and swing the bay doors open (0..1) */
export const poseBomber = (g: THREE.Object3D, f: number, doors: number) => {
  (g.userData.props as THREE.Object3D[]).forEach((p, i) => { p.rotation.z = f * 1.27 + i * 0.7; });
  (g.userData.doors as THREE.Object3D[]).forEach((d) => { d.rotation.z = -Math.sign(d.position.x) * 1.35 * doors; });
};
/** a 500-lb general-purpose bomb: olive body, a yellow nose band, a box tail (local nose +z) */
export const bomb = () => {
  const g = new THREE.Group();
  add(g, new THREE.LatheGeometry([[0.01, -0.85], [0.12, -0.7], [0.21, -0.25], [0.22, 0.3], [0.17, 0.62], [0.06, 0.8], [0.01, 0.82]].map(([r, z]) => new THREE.Vector2(r, z)), 16).rotateX(Math.PI / 2),
    M("bmBomb", () => std({ color: "#4e5a36", roughness: 0.55, metalness: 0.3 })), [0, 0, 0], [0, 0, 0], 0.02);
  add(g, new THREE.TorusGeometry(0.2, 0.025, 6, 16), M("bmBand", () => std({ color: "#e8c040", roughness: 0.5 })), [0, 0, 0.45], [0, 0, 0], 0);
  for (let k = 0; k < 4; k++) add(g, new THREE.BoxGeometry(0.02, 0.36, 0.34), M("bmBomb", () => std({ color: "#4e5a36" })), [0, 0, -0.78], [0, 0, (k * Math.PI) / 2 + Math.PI / 4], 0.01);
  return g;
};

/** a puffy cumulus clump (the references' clouds: rounded white heaps, flat-ish bottoms, no ink): merged spheres, matte,
 *  lit by the scene (the shade side goes the grade's violet). size = its width in metres. Put it on the NOINK layer. */
export const cumulus = (seed: number, size: number) => {
  let s = seed; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const parts: THREE.BufferGeometry[] = [];
  const n = 9 + Math.floor(r() * 6);
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = r() ** 0.7 * 0.42, rad = (0.16 + r() * 0.17) * (1 - d * 0.6);
    const x = Math.cos(a) * d, z = Math.sin(a) * d * 0.6, y = rad * 0.55 + (0.42 - d) * 0.35 * r();
    parts.push(new THREE.SphereGeometry(rad, 18, 12).scale(1, 0.85, 1).translate(x, y, z).toNonIndexed()); }
  const pos: number[] = [], nor: number[] = [];
  for (const p of parts) { pos.push(...(p.attributes.position.array as Float32Array)); nor.push(...(p.attributes.normal.array as Float32Array)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  const flat = geo.attributes.position; for (let i = 0; i < flat.count; i++) if (flat.getY(i) < 0.02) flat.setY(i, 0.02 + (flat.getY(i) - 0.02) * 0.25); // flat-ish base
  geo.scale(size, size, size);
  const m = new THREE.Mesh(geo, M("bmCloud", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, metalness: 0, emissive: "#b8c4e0", emissiveIntensity: 0.18 })));
  m.name = "cumulus"; return m;
};
