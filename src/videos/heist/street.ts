// SET 2 — Power Street, downtown Los Santos (script lines 6, 9-11: the truck at the other end of the tunnel, the cave-in, the
// cops, the drive-off). Refs (realrefs/SOURCES.md "World refs"): the game's Union Depository (17 Power St, Pillbox Hill): a
// polygonal grey-granite tower with deep vertical piers, a 3-storey recessed glass entrance under a red sign band, wide granite
// steps across a plaza with box-hedge planters and a low monument sign, an underground loading dock; downtown LA street
// furniture (Washingtonia palms, cobra-head lamps, mast-arm signals, zebras, hydrants, news boxes, a bus bench).
// Across the street (our story): a fenced construction lot where the crew's tunnel starts: a timber-lined shaft under an
// A-frame hoist, spoil heaps from three nights of digging, timber stacks, a site office, a dumpster, Big Smoke's truck.
// Local metres: Power St runs along x (z = 0 its middle), the depository north (-z), the lot south (+z). The tunnel + vault
// (under.ts) sit right under this set. Cops (DYN group "hsCops") and the night lamps are toggled in poseStreet.
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { rng } from "../../engine/paint";
import { pbr, put, box, rod, lump, at, std, sm, glow, beam, MAT, canvas, ctx2tex } from "../rocket/wkit";
import { mpos, mrot, HM, palm, streetLamp, trafficSignal, hydrant, newsBoxes, busBench, trashCan, chainFence, cone, dumpster, lanePaint, zebra, tower, signFace } from "./hkit";
import { truck, trailer, copCar, sedan, armoredVan, TRUCK } from "./vehicles";
import { TRUCK0 } from "./moves";
import { FILM } from "./story";

export const ROAD = 7.5, WALK = 12;
/** the construction lot + the tunnel shaft (under.ts digs from here) */
export const LOT = { x0: -20, x1: 20, z0: 12.3, z1: 46 };
export const SHAFT = { x: -9, z: 22, w: 2.4 };
/** the vault under the depository (under.ts), so the plaza knows where not to put anything deep */
export const TOWER = { cx: 0, cz: -50, w: 34, d: 30, podium: 1.2 };
export type StreetRefs = { night: THREE.Object3D[]; lamps: THREE.PointLight[]; cops: THREE.Group; bars: THREE.Mesh[]; truck: THREE.Group; trailer: THREE.Group };

/** ground in rectangles so the shaft stays open; y = top */
const slab = (b: Batch, m: THREE.Material, x0: number, z0: number, x1: number, z1: number, y = 0, t = 0.3) => box(b, m, x0, y - t, z0, x1, y, z1);
const slabHole = (b: Batch, m: THREE.Material, x0: number, z0: number, x1: number, z1: number, hx0: number, hz0: number, hx1: number, hz1: number, y = 0) => {
  slab(b, m, x0, z0, x1, hz0, y); slab(b, m, x0, hz1, x1, z1, y); slab(b, m, x0, hz0, hx0, hz1, y); slab(b, m, hx1, hz0, x1, hz1, y);
};

/** the depository: a chamfered (octagonal) granite tower on a podium, deep piers, the glass entrance portal, red band sign */
const depository = (R: THREE.Group, b: Batch) => {
  const { cx, cz, w, d, podium: P } = TOWER, g = HM.granite("#cfcac2"), gd = HM.granite("#a29e98"), glass = lam2("hsDepGlass", "#6e8494"), H = 130, ch = 6;
  // podium + plaza (granite paving), 6 steps across the front, side walls
  box(b, gd, -24, 0, -66, 24, P, -27.6); box(b, HM.tiles("#c8c4bc"), -24, P, -66, 24, P + 0.02, -27.6);
  for (let k = 0; k < 6; k++) box(b, g, -16, 0, -27.6 + (5 - k) * 0.42 - 0.42 * 0, 16, P * (k + 1) / 6, -27.6 + (6 - k) * 0.42);
  // the tower shaft: an octagon (corners chamfered by ch) built as 8 faces of piers + glass
  const pts: [number, number][] = [[-w / 2 + ch, -d / 2], [w / 2 - ch, -d / 2], [w / 2, -d / 2 + ch], [w / 2, d / 2 - ch], [w / 2 - ch, d / 2], [-w / 2 + ch, d / 2], [-w / 2, d / 2 - ch], [-w / 2, -d / 2 + ch]];
  { const sh = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); sh.closePath();
    put(b, new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(cx, P, cz), glass); }
  for (let i = 0; i < 8; i++) { const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % 8], L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 2.6)), nx = (bz - az) / L, nz = -(bx - ax) / L;
    for (let k = 0; k <= n; k++) { const t = k / n, x = cx + ax + (bx - ax) * t, z = cz + az + (bz - az) * t, yaw = Math.atan2(nx, nz);
      put(b, new THREE.BoxGeometry(0.7, H, 1.2).translate(0, H / 2, 0.45), g, at(x, P, z, yaw)); }
    for (let fl = 14; fl < H; fl += 4.2) { const yaw = Math.atan2(nx, nz); put(b, new THREE.BoxGeometry(L, 0.55, 0.5).translate(0, 0, 0.2), g, at(cx + (ax + bx) / 2, P + fl, cz + (az + bz) / 2, yaw)); } }
  // the base (3 storeys) as solid granite with the recessed entrance portal on the front face (z = cz + d/2)
  const fz = cz + d / 2;
  box(b, g, -w / 2 + ch, P, fz - 1, -6.5, P + 13.5, fz + 0.6); box(b, g, 6.5, P, fz - 1, w / 2 - ch, P + 13.5, fz + 0.6);
  box(b, g, -6.5, P + 11.5, fz - 1, 6.5, P + 13.5, fz + 0.6); // lintel
  box(b, glass, -6.5, P, fz - 3.6, 6.5, P + 11.5, fz - 3.4); box(b, gd, -6.5, P, fz - 3.6, -6.2, P + 11.5, fz + 0.6); box(b, gd, 6.2, P, fz - 3.6, 6.5, P + 11.5, fz + 0.6); box(b, gd, -6.5, P + 11.2, fz - 3.6, 6.5, P + 11.5, fz + 0.6);
  for (let k = -3; k <= 3; k++) box(b, MAT.steel(), k * 1.85 - 0.06, P, fz - 3.42, k * 1.85 + 0.06, P + 11.2, fz - 3.3); for (const y of [P + 3.2, P + 7.4]) box(b, MAT.steel(), -6.2, y, fz - 3.42, 6.2, y + 0.12, fz - 3.3);
  const lobby = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 11), sm("hsLobby", () => new THREE.MeshBasicMaterial({ toneMapped: true, map: ctx2tex(canvas(512, 512, (c) => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5a5048"); gr.addColorStop(1, "#c8b494"); c.fillStyle = gr; c.fillRect(0, 0, 512, 512); c.fillStyle = "#e8d8b8"; for (let k = 0; k < 4; k++) c.fillRect(40 + k * 120, 40, 60, 12); c.fillStyle = "#3a3236"; c.fillRect(160, 330, 190, 90); c.fillStyle = "#c82a2a"; c.fillRect(205, 250, 100, 40); })) })));
  lobby.position.set(0, P + 5.5, fz - 6); R.add(lobby); box(b, gd, -6.5, P, fz - 9, 6.5, P + 0.02, fz - 3.6); // lobby floor + backdrop
  // the red band sign over the portal: our own mark (a red bar with a white "U" key) + the name
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.3), signFace("depo", 11, 1.3, (c, W, H) => { c.fillStyle = "#b8b8bc"; c.fillRect(0, 0, W, H); c.fillStyle = "#c4262a"; c.fillRect(0, H * 0.18, W, H * 0.64);
    c.fillStyle = "#f4f2ee"; c.font = `bold ${H * 0.46}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("UNION  DEPOSITORY", W / 2 + H * 0.4, H / 2 + 2);
    c.fillStyle = "#f4f2ee"; c.fillRect(W * 0.08, H * 0.26, H * 0.48, H * 0.48); c.fillStyle = "#c4262a"; c.font = `bold ${H * 0.42}px Arial`; c.fillText("U", W * 0.08 + H * 0.24, H / 2 + 2); }));
  sign.position.set(0, P + 12.5, fz + 0.62); R.add(sign);
  // plaza: box-hedge planters (granite boxes + clipped hedge), the monument sign, bollards, flag poles
  const hedge = lam2("hsHedge", "#4a7a3e");
  for (const s of [-1, 1]) for (const [px, zz] of [[11, -31], [20.5, -42]]) { box(b, g, s * px - 3, P, zz - 2, s * px + 3, P + 0.8, zz + 2); put(b, lump(Math.round(zz * s), 2.8, 0.6, 1.8, 2, 0.12).translate(0, 0.3, 0), hedge, at(s * px, P + 0.8, zz)); }
  box(b, gd, -11, 0, -15.2, -3, 1.4, -14.2); const mon = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.1), signFace("monu", 7.6, 1.1, (c, W, H) => { c.fillStyle = "#8e8e96"; c.fillRect(0, 0, W, H); c.fillStyle = "#c4262a"; c.fillRect(W * 0.04, H * 0.2, H * 0.6, H * 0.6); c.fillStyle = "#f2f0ea"; c.font = `bold ${H * 0.36}px Arial`; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText("UNION DEPOSITORY", W * 0.04 + H * 0.8, H / 2 + 2); c.fillStyle = "#f2f0ea"; c.font = `bold ${H * 0.4}px Arial`; c.textAlign = "center"; c.fillText("U", W * 0.04 + H * 0.3, H / 2 + 2); }));
  mon.position.set(-7, 0.85, -14.18); R.add(mon);
  for (let k = -5; k <= 5; k++) if (Math.abs(k) > 1) rod(b, MAT.steel(), [k * 2.6, 0, -13.4], [k * 2.6, 0.9, -13.4], 0.12, 12);
  for (const s of [-1, 1]) { rod(b, MAT.steel(), [s * 18, P, -29], [s * 18, P + 14, -29], 0.08, 8); }
  // the loading-dock wing on the west: a 2-storey granite annex with a half-open roller shutter, dock bumpers, a sign
  // notes #20/#21 (2026-11-19): a REAL drive-in bay (x -33..-25, 3.4 m high, 12 m deep) so the gold van rolls inside; the old dark
  // panel sat exactly on the wall face (z -18) and z-fought with it = the flicker; the shutter is rolled up into a hood proud of the wall
  box(b, gd, -40, 0, -46, -33, 9, -18); box(b, gd, -25, 0, -46, -24, 9, -18); box(b, gd, -33, 3.4, -46, -25, 9, -18); box(b, gd, -33, 0, -46, -25, 3.4, -30);
  { const dk = lam2("hsDockDark", "#1c1a22"); box(b, dk, -33, 0, -30, -32.9, 3.4, -18.08); box(b, dk, -25.1, 0, -30, -25, 3.4, -18.08); box(b, dk, -33, 3.3, -30, -25, 3.4, -18.08); box(b, dk, -33, 0, -30, -25, 3.4, -29.9); box(b, dk, -33, 0, -30, -25, 0.03, -18.08); }
  box(b, std("hsShutter", { color: "#9aa0a8", metalness: 0.5, roughness: 0.45 }) as unknown as THREE.Material, -33.25, 3.4, -17.92, -24.75, 3.95, -17.5); // the hood over the rolled-up shutter
  { const hz = HM.paint("#f2b81e"); for (const x of [-33.2, -24.8]) box(b, hz, x - 0.12, 0, -17.95, x + 0.12, 3.4, -17.88); } // yellow guard posts at the bay edges
  for (const s of [-33.7, -24.5]) box(b, MAT.rubber(), s - 0.25, 0.6, -18.0, s + 0.25, 1.2, -17.6);
  const dock = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.8), signFace("dock", 6, 0.8, (c, W, H) => { c.fillStyle = "#c4262a"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `bold ${H * 0.55}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("LOADING DOCK  -  NO PARKING", W / 2, H / 2 + 2); }));
  dock.position.set(-29, 4.75, -17.95); R.add(dock);
  box(b, HM.concrete(), -40, 0, -18, -24, 0.02, -12); // dock apron
};
const lam2 = (_k: string, c: string) => HM.paint(c);

/** the construction lot: dirt with the shaft hole, fence + gate, hoist over the shaft, spoil heaps, timber, office, toilet */
const lot = (R: THREE.Group, b: Batch, r: () => number) => {
  const { x0, x1, z0, z1 } = LOT, S = SHAFT, dirt = pbr("hsLotDirt", "coast_sand_01", 3, "#c89a6e"), wood = MAT.wood();
  slabHole(b, dirt, x0, z0, x1, z1, S.x - S.w / 2, S.z - S.w / 2, S.x + S.w / 2, S.z + S.w / 2, 0.04);
  // the shaft collar: a timber frame round the hole, a hand rail on three sides, a ladder top, the A-frame hoist + winch + bucket
  for (const [a, c] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]] as [[number, number], [number, number]][]) beam(b, wood, [S.x + a[0] * (S.w / 2 + 0.12), 0.12, S.z + a[1] * (S.w / 2 + 0.12)], [S.x + c[0] * (S.w / 2 + 0.12), 0.12, S.z + c[1] * (S.w / 2 + 0.12)], 0.24, 0.24);
  // the A-frame hoist + rope + bucket: world tour only (film 2026-11-18: its legs crossed every lens on the cave-in; the script never uses it)
  if (!FILM) {
  for (const s of [-1, 1]) { beam(b, wood, [S.x - 1.6, 0, S.z + s * 1.5], [S.x, 3.8, S.z + s * 0.1], 0.16); beam(b, wood, [S.x + 1.6, 0, S.z + s * 1.5], [S.x, 3.8, S.z + s * 0.1], 0.16); }
  rod(b, wood, [S.x, 3.75, S.z - 1.6], [S.x, 3.75, S.z + 1.6], 0.09, 10); rod(b, lam2("hsRope", "#c8b48a"), [S.x, 3.7, S.z], [S.x, 1.1, S.z], 0.015, 5);
  put(b, new THREE.CylinderGeometry(0.28, 0.22, 0.45, 14, 1, true).translate(0, 0.9, 0), HM.rust("#7a6a5a"), at(S.x, 0, S.z));
  }
  for (const zz of [-0.5, 0.45]) box(b, lam2("hsWinch", "#4a5260"), S.x + 1.5, 0.04, S.z + zz, S.x + 2.1, 0.8, S.z + zz + 0.05); box(b, lam2("hsWinch", "#4a5260"), S.x + 1.5, 0.04, S.z - 0.5, S.x + 2.1, 0.12, S.z + 0.5); rod(b, lam2("hsWinchCrank", "#d8701e"), [S.x + 1.8, 0.6, S.z + 0.5], [S.x + 1.8, 0.6, S.z + 0.75], 0.03, 6); rod(b, MAT.steel(), [S.x + 1.8, 0.6, S.z - 0.6], [S.x + 1.8, 0.6, S.z + 0.6], 0.12, 12); // winch drum
  // spoil heaps (three nights of digging) beside the shaft, buckets, a shovel stuck in, a wheelbarrow, planks over the mud
  const spoil = pbr("hsSpoil", "aerial_mud_1", 2.2, "#b89070");
  for (const [hx, hz, rx, ry] of [[-15, 18, 3.4, 1.6], [-14, 26, 2.6, 1.2], [-4, 30, 2.2, 0.9], [-16, 33, 3.2, 1.9]]) put(b, lump(Math.round(hx * hz), rx, ry, rx * 0.85, 3, 0.18), spoil, at(hx, 0, hz));
  for (let k = 0; k < 5; k++) put(b, new THREE.CylinderGeometry(0.17, 0.14, 0.36, 12, 1, true).translate(0, 0.18, 0), lam2("hsBucket" + (k % 2), k % 2 ? "#e0732a" : "#e8e6e0"), at(-11 + r() * 4, 0.04, 16 + r() * 3));
  box(b, wood, -12, 0.04, 23, -6.2, 0.1, 23.4); box(b, wood, -12, 0.04, 23.6, -6.2, 0.1, 24.0);
  { const wb = new THREE.Group(); const m = std("hsBarrow", { color: "#2a7a3a", metalness: 0.3, roughness: 0.5 }); const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.32, 16, 1, true).scale(1, 1, 1.4), m); tray.position.y = 0.55; wb.add(tray);
    for (const s of [-1, 1]) wb.add(mpos(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 6).rotateX(Math.PI / 2 - 0.15), MAT.black()), s * 0.25, 0.45, -0.35));
    wb.add(mpos(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 16).rotateZ(Math.PI / 2), MAT.rubber()), 0, 0.18, 0.6)); wb.position.set(-12.5, 0.04, 21.5); wb.rotation.y = 0.7; wb.traverse((o) => { o.castShadow = true; }); R.add(wb); }
  // timber stacks (the tunnel's sets + lagging) on bearers
  for (let k = 0; k < 6; k++) for (let j = 0; j < 4 - (k % 2); j++) box(b, wood, -18.5 + j * 0.3, 0.1 + k * 0.16, 38, -18.25 + j * 0.3, 0.26 + k * 0.16, 42.2);
  for (let k = 0; k < 8; k++) box(b, wood, -14.5, 0.1 + k * 0.05, 39 + 0 * k, -10.5, 0.15 + k * 0.05, 40.5);
  // the site office (a portable cabin on blocks), a porta-potty, a generator, a light tower, cones, a dumpster
  { const M = at(12.5, 0.5, 39.5, Math.PI), off = HM.plaster("#e8e2d6");
    box(b, off, -5, 0, -1.6, 5, 2.7, 1.6, M); box(b, lam2("hsOffTrim", "#3a6a9a"), -5.05, 2.6, -1.65, 5.05, 2.85, 1.65, M); box(b, MAT.glass(), -3.5, 1.2, 1.6, -1.5, 2.1, 1.65, M); box(b, MAT.glass(), 1.5, 1.2, 1.6, 3.5, 2.1, 1.65, M);
    box(b, lam2("hsOffDoor", "#5a7a9a"), -0.5, 0, 1.6, 0.5, 2.1, 1.66, M); for (const s of [-4, 0, 4]) box(b, HM.concrete(), s - 0.3, -0.5, -1.2, s + 0.3, 0, 1.2, M);
    box(b, wood, -0.8, -0.5, 1.7, 0.8, -0.3, 2.6, M); box(b, wood, -0.8, -0.25, 1.7, 0.8, -0.05, 2.2, M); }
  { const M = at(16.5, 0.04, 27, -Math.PI / 2); box(b, lam2("hsPotty", "#2a6ac8"), -0.6, 0, -0.6, 0.6, 2.3, 0.6, M); box(b, lam2("hsPottyRoof", "#e8e8e4"), -0.65, 2.3, -0.65, 0.65, 2.45, 0.65, M); }
  box(b, lam2("hsGen", "#e0b030"), 6, 0.04, 30, 7.6, 1.1, 31); dumpster(b, 11, 21, 0.2);
  for (let k = 0; k < 6; k++) cone(b, 5.8 + k * 1.15, 12.95); /* note #35: off the rig's exit + Hawking's spot */
  for (const [px, pz, n] of [[-13.5, 15.2, 5], [-12.0, 15.4, 3], [8, 26, 4]]) for (let k = 0; k < n; k++) { const M = at(px, 0.04 + k * 0.15, pz, (k % 2) * 0.05); for (let j = 0; j < 5; j++) box(b, MAT.crate(), -0.6 + j * 0.27, 0, -0.5, -0.5 + j * 0.27, 0.03, 0.5, M); for (const zz of [-0.45, 0, 0.45]) box(b, MAT.crate(), -0.6, 0.03, zz - 0.05, 0.6, 0.13, zz + 0.05, M); }
  for (let k = 0; k < 14; k++) rod(b, HM.rust("#8a5a3a"), [8.5 + (k % 7) * 0.1, 0.1 + Math.floor(k / 7) * 0.08, 13.5], [8.5 + (k % 7) * 0.1, 0.1 + Math.floor(k / 7) * 0.08, 19.5], 0.016, 5); /* rebar bundle */
  for (let k = 0; k < 6; k++) rod(b, lam2("hsPipe", "#a8b0b8"), [-9 + (k % 3) * 0.42, 0.25 + Math.floor(k / 3) * 0.36, 40], [-3 + (k % 3) * 0.42, 0.25 + Math.floor(k / 3) * 0.36, 40], 0.18, 14); /* concrete pipes */
  { const M = at(4.6, 0.04, 34.5, -0.6), mx = lam2("hsMixer", "#e85a2a"), st2 = lam2("hsMixerFrame", "#3a3e46");
    const drum = new THREE.LatheGeometry([[0.0, -0.55], [0.38, -0.55], [0.55, -0.25], [0.55, 0.15], [0.32, 0.5], [0.22, 0.6], [0.24, 0.62]].map(([a, c]) => new THREE.Vector2(a, c)), 22).rotateZ(-0.9).translate(0, 1.15, 0);
    put(b, drum, mx, M); put(b, new THREE.TorusGeometry(0.56, 0.04, 6, 24).rotateX(Math.PI / 2).rotateZ(-0.9).translate(0, 1.15, 0), st2, M);
    for (const [ax, az] of [[-0.45, -0.4], [-0.45, 0.4], [0.35, 0]]) rod(b, st2, new THREE.Vector3(ax, 0.3, az).applyMatrix4(M).toArray() as [number, number, number], new THREE.Vector3(0, 1.05, 0).applyMatrix4(M).toArray() as [number, number, number], 0.035, 6);
    box(b, st2, -0.9, 0.28, -0.05, 0.9, 0.36, 0.05, M); box(b, st2, 0.9, 0.2, -0.04, 1.6, 0.26, 0.04, M); box(b, lam2("hsMixerMotor", "#2a2e36"), -0.75, 0.36, -0.25, -0.35, 0.7, 0.25, M);
    for (const s2 of [-1, 1]) put(b, new THREE.CylinderGeometry(0.25, 0.25, 0.14, 16).rotateX(Math.PI / 2).translate(-0.1, 0.25, s2 * 0.5), MAT.rubber(), M); }
  { const tm = sm("hsTyreTrack", () => new THREE.MeshLambertMaterial({ color: "#5a4030", transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    for (const s2 of [-1, 1]) { const pts = [[TRUCK0[0] + s2 * 0.95, 12.6], [TRUCK0[0] + s2 * 0.95, 18], [TRUCK0[0] + s2 * 0.95, 26.5]].map(([x, z]) => new THREE.Vector3(x, 0.06, z));
      const c = new THREE.CatmullRomCurve3(pts), q = new THREE.TubeGeometry(c, 60, 0.18, 3).scale(1, 0.05, 1).translate(0, 0.055, 0); const m = new THREE.Mesh(q, tm); R.add(m); } }
  for (let k = 0; k < 8; k++) put(b, lump(900 + k, 0.32, 0.12, 0.22, 1, 0.1), lam2("hsCementBag", "#d8ccb4"), at(-14.5 + (k % 4) * 0.5, 0.1 + Math.floor(k / 4) * 0.2, 29.5, (k % 3) * 0.2));
  // the fence along the sidewalk with a double gate (open), and round the other sides; a COMING SOON banner
  chainFence(R, b, [x0, z0], [-4.5, z0]); chainFence(R, b, [4.5, z0], [x1, z0]); chainFence(R, b, [x0, z1], [x0, z0]); chainFence(R, b, [x1, z0], [x1, z1]); chainFence(R, b, [x1, z1], [x0, z1]);
  for (const s of [-1, 1]) { const gate = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 2.3).translate(s * 2.15, 1.2, 0), sm("hsGateMesh", () => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: 0.3, map: ctx2tex(canvas(256, 256, (c) => { c.strokeStyle = "#b8bcc2"; c.lineWidth = 6; for (let i = -256; i < 512; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 256, 256); c.stroke(); c.beginPath(); c.moveTo(i + 256, 0); c.lineTo(i, 256); c.stroke(); } c.strokeRect(4, 4, 248, 248); })) })));
    gate.position.set(s * 4.5, 0, z0); gate.rotation.y = s * 1.25; R.add(gate); }
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.6), signFace("soon", 9, 1.6, (c, W, H) => { c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, W, H); c.fillStyle = "#1e3a6a"; c.font = `bold ${H * 0.36}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("COMING SOON", W / 2, H * 0.35); c.fillStyle = "#c4262a"; c.font = `bold ${H * 0.22}px Arial`; c.fillText("POWER STREET LOFTS  -  LUXURY LIVING", W / 2, H * 0.72); }));
  ban.position.set(-12, 1.4, z0 - 0.05); ban.rotation.y = Math.PI; R.add(ban);
};

export const buildStreet = (R: THREE.Group): StreetRefs => {
  const b = new Batch(), r = rng(1717);
  const refs: StreetRefs = { night: [], lamps: [], cops: new THREE.Group(), bars: [], truck: truck(), trailer: trailer("GOLD") };
  // ---- ground: roads, kerbs, sidewalks, the far ground (holes for the lot)
  const asph = HM.asphalt(), walk = HM.walk(), kerb = HM.kerb(), conc = HM.concrete();
  slab(b, asph, -260, -ROAD, 260, ROAD, 0.0); slab(b, asph, 33, -260, 47, -ROAD, 0.0); slab(b, asph, 33, ROAD, 47, 260, 0.0); // Power St + the cross street (Alta)
  for (const s of [-1, 1]) { slab(b, kerb, -260, s > 0 ? ROAD : -ROAD - 0.25, 33, s > 0 ? ROAD + 0.25 : -ROAD, 0.16); slab(b, kerb, 47, s > 0 ? ROAD : -ROAD - 0.25, 260, s > 0 ? ROAD + 0.25 : -ROAD, 0.16);
    slab(b, walk, -260, s > 0 ? ROAD + 0.25 : -WALK, 33, s > 0 ? WALK : -ROAD - 0.25, 0.15); slab(b, walk, 47, s > 0 ? ROAD + 0.25 : -WALK, 260, s > 0 ? WALK : -ROAD - 0.25, 0.15); }
  for (const s of [-1, 1]) for (const zz of [[-260, -WALK], [WALK, 260]] as [number, number][]) { slab(b, walk, s > 0 ? 47 : 28, zz[0], s > 0 ? 52 : 33, zz[1], 0.15); }
  slab(b, conc, -260, -260, 28, -WALK, -0.02); slab(b, conc, 52, -260, 260, -WALK, -0.02);
  slab(b, conc, -260, WALK, LOT.x0, 260, -0.02); slab(b, conc, LOT.x1, WALK, 28, 260, -0.02); slab(b, conc, LOT.x0, LOT.z1, LOT.x1, 260, -0.02); slab(b, conc, 52, WALK, 260, 260, -0.02);
  slab(b, walk, LOT.x0, WALK, LOT.x1, LOT.z0, 0.15); // the sidewalk in front of the lot
  // ---- paint: double yellow centre, white lane dashes, stop bars + zebras at Alta St
  lanePaint(R, -260, 33, [-0.12, 0.12], false, "#e8c23a", 0.12); lanePaint(R, 47, 260, [-0.12, 0.12], false, "#e8c23a", 0.12);
  lanePaint(R, -260, 33, [-3.7, 3.7], true, "#e8e6e0"); lanePaint(R, 47, 260, [-3.7, 3.7], true, "#e8e6e0");
  zebra(R, 30.5, -ROAD, ROAD); zebra(R, 49.5, -ROAD, ROAD);
  // ---- the depository + the lot
  depository(R, b); lot(R, b, r);
  // ---- neighbours: towers down the block both sides, low buildings behind the lot, a billboard
  ([[-60, -40, 30, 26, 95, 1], [-100, -38, 26, 22, 60, 2], [70, -40, 30, 28, 150, 3], [110, -42, 34, 30, 80, 4], [-150, -45, 40, 30, 120, 0], [160, -40, 30, 26, 70, 2],
    [-55, 34, 34, 40, 14, 0], [-100, 36, 36, 40, 22, 3], [72, 36, 34, 40, 18, 1], [118, 40, 40, 44, 11, 4], [-150, 40, 36, 40, 26, 2], [165, 40, 34, 40, 16, 0],
    [-70, -130, 50, 40, 210, 1], [90, -140, 40, 40, 160, 4]] as number[][]).forEach(([x, z, w, d, h, k]) => tower(b, x, z, w, d, h, k)); // south of the street stays low-rise (no shadow over the block)
  { const bh = HM.plaster("#c86a4a"); box(b, bh, -20, 0, 48, 20, 7, 66); for (let k = 0; k < 8; k++) box(b, MAT.glass(), -18 + k * 4.8, 3, 47.95, -15.5 + k * 4.8, 5.5, 48); } // a low red-plaster warehouse behind the lot
  { rod(b, lam2("hsBbPole", "#7a7e86"), [22, 0, 52], [22, 14, 52], 0.5, 14); box(b, MAT.black(), 15, 14, 51.6, 29, 20, 52.4);
    const bb = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 5.6), signFace("bill", 13.6, 5.6, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#ff6a2a"); gr.addColorStop(1, "#ffcf3a"); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = "#1a1a24"; c.font = `bold ${H * 0.3}px Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("CLUCKIN' GOOD", W / 2, H * 0.36); c.font = `bold ${H * 0.16}px Arial`; c.fillText("FRIED CHICKEN  -  OPEN 24 HRS", W / 2, H * 0.72); }));
    bb.position.set(22, 17, 51.55); bb.rotation.y = Math.PI; R.add(bb); }
  // ---- street furniture: palms + lamps both sides, signals at Alta, hydrants, news boxes, bench, bins, parked cars
  for (let x = -110; x <= 110; x += 12) { if (x > 26 && x < 54) continue; for (const s of [-1, 1]) { if (s < 0 && x - 2 > -35 && x - 2 < -23) continue; /* note #57: no palm in the dock bay's driveway (the gold van drove through it) */ if (s > 0 && x > LOT.x0 - 3 && x < LOT.x1 + 3 && Math.abs(x) < 6) continue; palm(R, b, x + (s > 0 ? 3 : -2), s * 10.4, 13 + ((x * 7 + s * 3) % 5 + 5) % 5, Math.abs(x * 3 + s)); } }
  for (let x = -100; x <= 100; x += 24) for (const s of [-1, 1]) { if (x > 22 && x < 56) continue; if (x + 8 === 4 && s > 0) continue; /* note #35: the cruiser + the cops run here */ const p = streetLamp(R, b, x + 8, s * (ROAD + 0.9), s > 0 ? Math.PI / 2 : -Math.PI / 2, refs.night);
    if (Math.abs(x + 8) < 50) { const L = new THREE.PointLight("#ffb06a", 0, 26, 1.6); L.position.copy(p); R.add(L); refs.lamps.push(L); } }
  trafficSignal(R, b, 31.5, ROAD + 1.0, Math.PI, 9); trafficSignal(R, b, 48.5, -ROAD - 1.0, 0, 9); trafficSignal(R, b, 48.5, ROAD + 1.0, -Math.PI / 2, 8, "green"); trafficSignal(R, b, 31.5, -ROAD - 1.0, Math.PI / 2, 8, "green");
  hydrant(b, -6.5, ROAD + 1.0); hydrant(b, 14, -ROAD - 1.0); newsBoxes(R, 24, WALK - 1.2, Math.PI); busBench(R, b, -26, WALK - 1.0, Math.PI, "LS TRANSIT  -  RIDE THE BUS"); trashCan(b, -23, WALK - 1.0); trashCan(b, 18, -ROAD - 1.4);
  [[-60, -5.6, 0, "#7a2a2a"], [-48, -5.6, 0, "#e0e0dc"], [-30, 5.6, Math.PI, "#2a3a5a"], [58, 5.6, Math.PI, "#5a6a4a"], [70, -5.6, 0, "#c8a040"], [-75, 5.6, Math.PI, "#3a3a40"]].forEach(([x, z, yaw, c]) => { const car = sedan(c as string); car.position.set(x as number, 0, z as number); car.rotation.y = (yaw as number) + Math.PI / 2; R.add(car); });
  { const v = armoredVan(); v.position.set(-20.6, 0, -13.5); /* 2026-11-19: off the vignette's pan (it filled the lens at -32.5) */ v.rotation.y = Math.PI; R.add(v); }
  // ---- Big Smoke's rig in the lot: nose to the gate (facing -z), the trailer behind it
  refs.truck.position.set(TRUCK0[0], 0.04, TRUCK0[1]); refs.truck.rotation.y = Math.PI; R.add(refs.truck);
  refs.trailer.position.set(3, 0.04, 22 - TRUCK.fifthZ); refs.trailer.rotation.y = Math.PI; R.add(refs.trailer);
  // ---- the cops (line 10): two cruisers stopped at the lot gate, lights on (DYN group, shown per shot)
  refs.cops.name = "hsCops"; for (const [x, z, yaw] of [[0.6, 5.0, 0.35], [5.2, 4.8, -0.3]]) { const c = copCar(true); c.name = "hsCopCar" + (x < 1 ? 0 : 1); c.position.set(x, 0, z); c.rotation.y = yaw + Math.PI / 2; refs.cops.add(c); c.traverse((o) => { if (o.name === "hsBarL" || o.name === "hsBarR") refs.bars.push(o as THREE.Mesh); }); }
  for (const s of [-1, 1]) { const L = new THREE.PointLight(s > 0 ? "#3a5aff" : "#ff2a3a", 0, 18, 1.5); L.position.set(s * 3, 2.4, 4); L.name = s > 0 ? "hsCopBlue" : "hsCopRed"; refs.cops.add(L); }
  for (const [fx, fz] of [[-1.5, 2.2], [1.2, 1.6], [4.0, 1.0], [10.5, 2.0], [13.5, 0.4]]) { const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8).rotateZ(Math.PI / 2), glow("hsFlare", "#ff3a2a", 3.5)); fl.position.set(fx, 0.04, fz); fl.rotation.y = fx; refs.cops.add(fl); }
  R.add(refs.cops);
  for (const [mx, mz] of [[9.0, 2.8], [6, -2.2], [-14, 3.1]]) { const mh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), sm("hsManhole", () => new THREE.MeshLambertMaterial({ color: "#7a7a80", polygonOffset: true, polygonOffsetFactor: -3 }))); mh.position.set(mx, 0.02, mz); mh.receiveShadow = true; R.add(mh); }
  for (let k = 0; k < 7; k++) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.5 + r() * 0.7, 14).rotateX(-Math.PI / 2).scale(1.6, 1, 1), sm("hsOil", () => new THREE.MeshLambertMaterial({ color: "#2a2a30", transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))); st.position.set(-30 + r() * 60, 0.015, -5 + r() * 10); R.add(st); }
  for (const [ox, oz] of [[9.5, -1.0], [14.5, 2.4], [11, 3.6]]) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.8, 14).rotateX(-Math.PI / 2).scale(1.7, 1, 1), sm("hsOil", () => new THREE.MeshLambertMaterial({ color: "#2a2a30", transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))); st.position.set(ox, 0.015, oz); R.add(st); }
  b.build(R);
  return refs;
};
/** night: lamps + lens glows on; the cops' bars flash (alternating ~3 Hz) */
export const poseStreet = (S: StreetRefs, f: number, night: boolean, cops: boolean) => {
  for (const o of S.night) o.visible = night; for (const L of S.lamps) L.intensity = night ? 7 : 0;
  S.cops.visible = cops; const ph = Math.floor(f / 5) % 2;
  for (const m of S.bars) m.visible = m.name === "hsBarL" ? ph === 0 : ph === 1;
  S.cops.traverse((o) => { const L = o as THREE.PointLight; if (L.isPointLight) L.intensity = cops ? ((L.name === "hsCopRed") === (ph === 0) ? 6 : 1) : 0; });
};
