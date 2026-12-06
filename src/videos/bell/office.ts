// Thief bell R10 (note #194, 2026-11-17 night): the sheriff's office (a place of its own far off, x 27..33, z -43.5..-37) with
// the cell + its barred door, and the real 3D handcuffs (two steel bracelets that snap shut + a chain hanging under gravity).
// Built once from set.ts buildSet, posed every frame from set.ts poseSet (deterministic: the chain is re-integrated from its
// start frame, so the live preview and a render agree).
import * as THREE from "three";
import { Batch, V, lam, boxGeo } from "../../engine/build";
import { add, M, std, iron, brass, revolver, lantern, bottle, glass, stool, canvasTex, glassM, tx } from "./props3d";
import { posterMesh } from "./paper";
import { OFFICE, SH_OFF, CUFF_L, CUFF_R, OFF_CUT, KEY_TURN, cellDoorAt, wristsAt, ph } from "./story";

type V3 = [number, number, number];
type Mats = { floorH: THREE.Material; ceil: THREE.Material; wain: THREE.Material; barTop: THREE.Material; barBody: THREE.Material; dark: THREE.Material; plaster: THREE.Material };
type Ctx = { R: THREE.Object3D; b: Batch; m: Mats; shell: (g: THREE.BufferGeometry, m: THREE.Material) => THREE.Mesh; lamp: (x: number, y: number, z: number, col: string, I: number, d: number) => THREE.PointLight;
  putIn: (R: THREE.Object3D, o: THREE.Object3D, x: number, y: number, z: number, yaw?: number, s?: number) => THREE.Object3D; keep: (o: THREE.Object3D, name?: string) => THREE.Object3D };

const BAR_R = 0.017, BAR_DX = 0.13, BAR_H = 2.3;

export const buildOffice = (C: Ctx) => {
  const { R, b, m, shell, lamp, putIn, keep } = C, O = OFFICE, T = 1.3, ironM = iron();
  const wallX = (x0: number, x1: number, z: number, y0: number, y1: number, mm: THREE.Material) => shell(boxGeo(V(x0, y0, z - 0.06), V(x1, y1, z + 0.06), T), mm);
  const wallZ = (z0: number, z1: number, x: number, y0: number, y1: number, mm: THREE.Material) => shell(boxGeo(V(x - 0.06, y0, z0), V(x + 0.06, y1, z1), T), mm);
  const plankM = lam("offPlank", () => ({ map: tx("stair_planks_diff", 1), color: "#d8b48c" }));
  // shell: plank floor + ceiling with beams, rough plank walls over a dark wainscot, the window in the right wall (the sun's way in)
  shell(boxGeo(V(O.x0, -0.02, O.z0), V(O.x1, 0, O.z1), T), m.floorH);
  shell(new THREE.PlaneGeometry(O.x1 - O.x0, O.z1 - O.z0).rotateX(Math.PI / 2).translate((O.x0 + O.x1) / 2, O.h, (O.z0 + O.z1) / 2), m.ceil);
  for (let z = O.z0 + 1.2; z < O.z1; z += 1.6) shell(boxGeo(V(O.x0, O.h - 0.22, z - 0.1), V(O.x1, O.h, z + 0.1), T, true), m.dark);
  wallX(O.x0, O.x1, O.z0, 0, O.h, plankM); wallX(O.x0, O.x1, O.z1, 0, O.h, plankM); wallZ(O.z0, O.z1, O.x0, 0, O.h, plankM);
  const WZ: [number, number] = [-40.9, -39.6], WY: [number, number] = [1.0, 2.25];
  wallZ(O.z0, WZ[0], O.x1, 0, O.h, plankM); wallZ(WZ[1], O.z1, O.x1, 0, O.h, plankM); wallZ(WZ[0], WZ[1], O.x1, 0, WY[0], plankM); wallZ(WZ[0], WZ[1], O.x1, WY[1], O.h, plankM);
  for (const [a, c] of [[[O.x0 + 0.06, 0, O.z0 + 0.06], [O.x1 - 0.06, 0.95, O.z0 + 0.1]], [[O.x0 + 0.06, 0, O.z0 + 0.06], [O.x0 + 0.1, 0.95, O.z1 - 0.06]]] as [V3, V3][]) b.add(boxGeo(V(...a), V(...c), T), m.wain);
  // the window: frame, muntins, panes, a painted dusty street + sky beyond
  for (const [y0, y1, z0, z1] of [[WY[0] - 0.06, WY[0], WZ[0] - 0.06, WZ[1] + 0.06], [WY[1], WY[1] + 0.06, WZ[0] - 0.06, WZ[1] + 0.06], [WY[0], WY[1], WZ[0] - 0.06, WZ[0]], [WY[0], WY[1], WZ[1], WZ[1] + 0.06], [WY[0], WY[1], -40.27, -40.23], [1.6, 1.64, WZ[0], WZ[1]]] as number[][])
    b.add(boxGeo(V(O.x1 - 0.09, y0, z0), V(O.x1 - 0.03, y1, z1), 0.5), m.dark);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(WZ[1] - WZ[0], WY[1] - WY[0]).rotateY(-Math.PI / 2).translate(O.x1 - 0.06, (WY[0] + WY[1]) / 2, (WZ[0] + WZ[1]) / 2), glassM()); R.add(keep(pane));
  const view = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 3).rotateY(-Math.PI / 2).translate(O.x1 + 1.8, 1.7, (WZ[0] + WZ[1]) / 2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 340, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, "#7fa6d6"); sky.addColorStop(1, "#e8d6b8"); g.fillStyle = sky; g.fillRect(0, 0, 512, 340);
    g.fillStyle = "#c79a6a"; g.beginPath(); g.moveTo(0, 190); g.lineTo(90, 150); g.lineTo(150, 150); g.lineTo(200, 185); g.lineTo(512, 175); g.lineTo(512, 340); g.lineTo(0, 340); g.fill(); // a mesa
    g.fillStyle = "#d9b98c"; g.fillRect(0, 230, 512, 110); // the street dust
    g.fillStyle = "#9a6a44"; g.fillRect(250, 120, 180, 120); g.fillStyle = "#7a4e30"; g.fillRect(250, 112, 180, 12); g.fillStyle = "#3a2a24"; for (const x of [276, 330, 384]) g.fillRect(x, 160, 28, 46); // a false-front store across the street
    g.fillStyle = "#f2e2c0"; g.font = "bold 22px Georgia"; g.textAlign = "center"; g.fillText("GENERAL STORE", 340, 142); }) })); view.material.fog = false; R.add(keep(view));
  // the cell: bars on z barZ (x0..cellX1) with the door gap, bars down its right side (x cellX1), flat iron bands, a header
  const bars = (x0: number, x1: number, z: number, along: "x" | "z", z0 = 0, z1 = 0) => {
    const n = Math.round(((along === "x" ? x1 - x0 : z1 - z0)) / BAR_DX);
    for (let k = 0; k <= n; k++) { const u = k / n, p: V3 = along === "x" ? [x0 + (x1 - x0) * u, BAR_H / 2, z] : [x0, BAR_H / 2, z0 + (z1 - z0) * u]; add(R, new THREE.CylinderGeometry(BAR_R, BAR_R, BAR_H, 8).translate(...p), ironM, [0, 0, 0], [0, 0, 0], 0.0012); }
    for (const y of [0.12, 1.15, 2.2]) add(R, along === "x" ? new THREE.BoxGeometry(x1 - x0 + 0.04, 0.05, 0.03).translate((x0 + x1) / 2, y, z) : new THREE.BoxGeometry(0.03, 0.05, z1 - z0 + 0.04).translate(x0, y, (z0 + z1) / 2), ironM, [0, 0, 0], [0, 0, 0], 0.0012);
  };
  bars(O.x0 + 0.08, O.doorX[0] - 0.04, O.barZ, "x"); bars(O.doorX[1] + 0.04, O.cellX1, O.barZ, "x"); bars(O.cellX1, O.cellX1, 0, "z", O.z0 + 0.08, O.barZ);
  add(R, new THREE.BoxGeometry(O.cellX1 - O.x0, 0.12, 0.08).translate((O.x0 + O.cellX1) / 2, BAR_H + 0.05, O.barZ), ironM, [0, 0, 0], [0, 0, 0], 0.0012);
  for (const x of [O.doorX[0] - 0.03, O.doorX[1] + 0.03]) add(R, new THREE.BoxGeometry(0.06, BAR_H, 0.06).translate(x, BAR_H / 2, O.barZ), ironM, [0, 0, 0], [0, 0, 0], 0.0012); // the door posts
  // the door: its own bars + bands, the lock box with a big iron key in it, hung on two hinges at doorX[0]
  const door = new THREE.Group(); door.name = "cellDoor"; door.position.set(O.doorX[0], 0, O.barZ); R.add(keep(door, "bellKeep"));
  const W = O.doorX[1] - O.doorX[0] - 0.05;
  for (let k = 0; k <= 6; k++) add(door, new THREE.CylinderGeometry(BAR_R, BAR_R, BAR_H - 0.1, 8).translate(0.04 + (W - 0.06) * (k / 6), BAR_H / 2, 0), ironM, [0, 0, 0], [0, 0, 0], 0.0012);
  for (const y of [0.15, 1.15, 2.15]) add(door, new THREE.BoxGeometry(W, 0.05, 0.035).translate(W / 2, y, 0), ironM, [0, 0, 0], [0, 0, 0], 0.0012);
  add(door, new THREE.BoxGeometry(0.13, 0.2, 0.07).translate(W - 0.07, 1.05, 0.02), ironM, [0, 0, 0], [0, 0, 0], 0.0012);
  for (const y of [0.4, 1.9]) add(door, new THREE.CylinderGeometry(0.03, 0.03, 0.12, 10).translate(0, y, 0), ironM, [0, 0, 0], [0, 0, 0], 0.0012);
  const key = new THREE.Group(); key.name = "cellKey"; key.position.set(W - 0.07, 1.05, 0.06); door.add(key);
  add(key, new THREE.CylinderGeometry(0.008, 0.008, 0.09, 8).rotateX(Math.PI / 2).translate(0, 0, 0.045), ironM, [0, 0, 0], [0, 0, 0], 0.0008);
  add(key, new THREE.TorusGeometry(0.03, 0.008, 8, 18).translate(0, 0, 0.1), ironM, [0, 0, 0], [0, 0, 0], 0.0008);
  add(key, new THREE.TorusGeometry(0.05, 0.004, 6, 22).rotateY(Math.PI / 2).translate(0, -0.05, 0.12), brass(), [0, 0, 0], [0, 0, 0], 0.0006); // the ring
  // inside the cell: a plank cot on iron legs with a grey blanket, a tin bucket
  b.add(boxGeo(V(O.x0 + 0.1, 0.42, O.z0 + 0.08), V(O.doorX[1] + 0.3, 0.48, O.z0 + 0.72), 0.6), plankM);
  b.add(boxGeo(V(O.x0 + 0.2, 0.48, O.z0 + 0.1), V(O.doorX[1] + 0.2, 0.53, O.z0 + 0.7), 0.6), lam("offBlanket", () => ({ color: "#7a7c86" })));
  for (const x of [O.x0 + 0.15, O.doorX[1] + 0.25]) for (const z of [O.z0 + 0.12, O.z0 + 0.68]) b.add(boxGeo(V(x - 0.02, 0, z - 0.02), V(x + 0.02, 0.42, z + 0.02), 0.5), m.dark);
  add(R, new THREE.CylinderGeometry(0.15, 0.12, 0.3, 18, 1, true).translate(29.7, 0.15, O.z0 + 0.35), M("bucket", () => std({ color: "#9aa0a8", metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide })));
  // the sheriff's corner: a desk (papers, a lamp, his bottle + glass, a coffee pot), his stool, the gun rack, posters, a key hook
  const DX: [number, number] = [31.35, 32.65], DZ: [number, number] = [-40.95, -40.2];
  b.add(boxGeo(V(DX[0], 0.74, DZ[0]), V(DX[1], 0.79, DZ[1]), 0.8), m.barTop);
  b.add(boxGeo(V(DX[0] + 0.05, 0, DZ[0] + 0.05), V(DX[0] + 0.45, 0.74, DZ[1] - 0.05), 0.8), m.barBody); b.add(boxGeo(V(DX[1] - 0.45, 0, DZ[0] + 0.05), V(DX[1] - 0.05, 0.74, DZ[1] - 0.05), 0.8), m.barBody);
  for (const y of [0.25, 0.5]) b.add(boxGeo(V(DX[0] + 0.1, y, DZ[1] - 0.06), V(DX[0] + 0.4, y + 0.18, DZ[1] - 0.04), 0.5), m.dark); // drawer fronts
  for (let k = 0; k < 4; k++) add(R, new THREE.PlaneGeometry(0.21, 0.28).rotateX(-Math.PI / 2).rotateY(0.3 * k - 0.4).translate(32.05 + 0.08 * k, 0.792 + 0.001 * k, -40.6 + 0.04 * k), M("offPaper", () => std({ color: "#efe4c8", roughness: 0.9 })), [0, 0, 0], [0, 0, 0], 0);
  putIn(R, keep(lantern()), 32.4, 0.79, -40.75, 0, 1.0); lamp(32.4, 1.05, -40.7, "#ffd8a4", 2.2, 3.4);
  putIn(R, keep(bottle()), 31.55, 0.79, -40.75); putIn(R, keep(glass()), 31.7, 0.79, -40.5);
  putIn(R, keep(stool()), SH_OFF[0], 0, SH_OFF[2] - 0.09);
  const rack = new THREE.Group(); R.add(keep(rack)); b.add(boxGeo(V(31.3, 1.45, O.z0 + 0.06), V(32.7, 1.55, O.z0 + 0.12), 0.5), m.dark);
  for (const [x, a] of [[31.6, -0.2], [32.2, 0.2]] as [number, number][]) { const g = revolver(true); g.position.set(x, 1.68, O.z0 + 0.12); g.rotation.set(0, 0, Math.PI / 2 + a); rack.add(g); }
  for (const [k, x, lines] of [["offW1", 30.75, [["big", "WANTED"], ["sub", "FOR ROBBERY"], ["photos", ""], ["name", "BLACK JACK REYES"], ["huge", "$300 REWARD"], ["sign", "W. B. CASEY, Sheriff."]]], ["offW2", 32.0, [["huge", "$100 REWARD!"], ["ital", "for the arrest of"], ["name", "THE DURANGO KID,"], ["body", "who held up the Butte stage on the 2d inst. Age about 19; slight; a gold tooth; wears a white hat."], ["sign", "W. B. CASEY,"], ["title", "Sheriff, Red Butte."]]]] as [string, number, [string, string][]][]) {
    const mesh = posterMesh(k, 0.5, { lines: lines as never, photos: k === "offW1" ? ["mustache"] : undefined, seed: k === "offW1" ? 71 : 83 }); mesh.position.set(x, 2.25, O.z0 + 0.08); R.add(mesh); }
  b.add(boxGeo(V(29.55, 1.6, O.barZ + 0.1), V(29.6, 1.66, O.barZ + 0.16), 0.3), m.dark); // the key hook on the cell's corner post
  // light: a ceiling lantern over the middle + the desk lamp (above); the sun comes in through the window (story.ts SUN_AT office)
  putIn(R, keep(lantern()), 29.8, 2.55, -40.0, 0, 1.3); add(R, new THREE.CylinderGeometry(0.006, 0.006, 0.7, 5).translate(29.8, 2.98, -40.0), m.dark, [0, 0, 0], [0, 0, 0], 0);
  lamp(29.8, 2.45, -40.0, "#ffdaa8", 2.0, 5.0); lamp(28.5, 1.8, -42.6, "#ffd2a0", 0.6, 2.6); // a faint glow in the cell
  return { door, key };
};

// ---------------- the cuffs: two bracelets (a C-ring + a swinging arm that snaps shut) + a 7-link chain ----------------
const LINKS = 7, SEG = 0.016, RING = 0.05;
export const buildCuffs = (R: THREE.Object3D) => {
  const steel = M("cuffSteel", () => std({ color: "#c6ccd4", metalness: 0.85, roughness: 0.28 }));
  const g = new THREE.Group(); g.name = "bellKeep"; R.add(g); g.traverse((c) => { c.frustumCulled = false; });
  const bracelet = () => { const b = new THREE.Group(); add(b, new THREE.TorusGeometry(RING, 0.011, 8, 28, Math.PI * 1.3).rotateZ(Math.PI * 0.35), steel, [0, 0, 0], [0, 0, 0], 0.0012);
    add(b, new THREE.BoxGeometry(0.03, 0.024, 0.026).translate(RING, 0, 0), steel, [0, 0, 0], [0, 0, 0], 0.0012); // the lock block (chain side)
    const arm = new THREE.Group(); arm.name = "arm"; arm.position.set(RING * Math.cos(Math.PI * 1.65), RING * Math.sin(Math.PI * 1.65), 0); b.add(arm);
    add(arm, new THREE.TorusGeometry(RING, 0.009, 8, 20, Math.PI * 0.72).rotateZ(-Math.PI * 0.35 + Math.PI * 1.65).translate(-RING * Math.cos(Math.PI * 1.65), -RING * Math.sin(Math.PI * 1.65), 0), steel, [0, 0, 0], [0, 0, 0], 0.0012);
    g.add(b); return b; };
  const L = bracelet(), Rb = bracelet();
  const links = Array.from({ length: LINKS }, () => { const k = new THREE.Group(); add(k, new THREE.TorusGeometry(0.011, 0.0035, 6, 14), steel, [0, 0, 0], [0, 0, 0], 0.0006); g.add(k); return k; });
  g.traverse((c) => { c.frustumCulled = false; });
  return { g, L, R: Rb, links };
};
export type Cuffs = ReturnType<typeof buildCuffs>;

/** the chain's points (LINKS + 1, from the left bracelet's block to the right one's), integrated from the take's start frame
 *  every call (cheap): verlet, gravity, damping, fixed-length links; an end is pinned while its bracelet is held / on a wrist */
const chainAt = (start: number, f: number, ends: (g: number) => [V3, V3 | null]): V3[] => {
  const [a0, b00] = ends(start), b0 = b00 ?? [a0[0], a0[1] - SEG * LINKS, a0[2]];
  let p = Array.from({ length: LINKS + 1 }, (_, i): V3 => { const u = i / LINKS; return [a0[0] + (b0[0] - a0[0]) * u, a0[1] + (b0[1] - a0[1]) * u - 0.03 * Math.sin(Math.PI * u), a0[2] + (b0[2] - a0[2]) * u]; });
  let q = p.map((x) => [...x] as V3);
  const sub = 4, dt = 1 / 30 / sub;
  for (let g = start; g < f; g++) for (let k = 0; k < sub; k++) {
    const [a, b] = ends(g + (k + 1) / sub);
    const n = p.map((P, i): V3 => [P[0] + (P[0] - q[i][0]) * 0.985, P[1] + (P[1] - q[i][1]) * 0.985 - 9.8 * dt * dt, P[2] + (P[2] - q[i][2]) * 0.985]);
    q = p; p = n;
    for (let it = 0; it < 14; it++) {
      p[0] = [...a]; if (b) p[LINKS] = [...b];
      for (let i = 0; i < LINKS; i++) { const P = p[i], Q = p[i + 1], d: V3 = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]], l = Math.hypot(...d) || 1e-6, e = (l - SEG) / l;
        const wa = i === 0 ? 0 : 0.5, wb = i + 1 === LINKS && b ? 0 : 0.5, sw = wa + wb || 1;
        for (let c = 0; c < 3; c++) { P[c] += d[c] * e * (wa / sw); Q[c] -= d[c] * e * (wb / sw); } }
    }
    p[0] = [...a]; if (b) p[LINKS] = [...b];
  }
  return p;
};
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** cuffs on the robber: 18 (hall) from 1846 (open, in the deputy's hand), snapped on CUFF_L / CUFF_R; 19 (office) on his wrists */
export const poseCuffs = (X: Cuffs, id: number, f: number, cam: THREE.PerspectiveCamera) => {
  X.g.visible = (id === 18 && f >= 1856) || id === 19;
  if (!X.g.visible) return;
  const camP: V3 = [cam.position.x, cam.position.y, cam.position.z];
  const nudge = (p: V3): V3 => { const d = sub3(camP, p), l = Math.hypot(...d) || 1; return [p[0] + (d[0] / l) * 0.03, p[1] + (d[1] / l) * 0.03, p[2] + (d[2] / l) * 0.03]; }; // in front of the hand cards
  const centres = (g: number): [V3, V3 | null] => {
    const [wl, wr] = wristsAt(g); const dep: V3 = [2.05, 1.0, -18.95];
    const l = id === 18 && g < CUFF_L ? lerp3(dep, wl, ph(g, 1856, CUFF_L)) : wl;
    const r = id === 18 && g < CUFF_R - 3 ? null : id === 18 && g < CUFF_R ? lerp3([wl[0] + 0.02, wl[1] - 0.12, wl[2]], wr, (g - (CUFF_R - 3)) / 3) : wr;
    return [nudge(l), r ? nudge(r) : null];
  };
  const blockOf = (c: V3, other: V3): V3 => { const d = sub3(other, c), l = Math.hypot(...d) || 1; return [c[0] + (d[0] / l) * RING, c[1] + (d[1] / l) * RING, c[2] + (d[2] / l) * RING]; };
  const ends = (g: number): [V3, V3 | null] => { const [l, r] = centres(g), other = r ?? [l[0] + 0.1, l[1] - 0.1, l[2]]; return [blockOf(l, other), r ? blockOf(r, l) : null]; };
  const start = id === 18 ? 1856 : OFF_CUT, pts = chainAt(start, f, ends), [cl, cr0] = centres(f);
  const lastP = pts[LINKS], prevP = pts[LINKS - 1], d = sub3(lastP, prevP), dl = Math.hypot(...d) || 1, cr: V3 = cr0 ?? [lastP[0] + (d[0] / dl) * RING, lastP[1] + (d[1] / dl) * RING, lastP[2] + (d[2] / dl) * RING]; // a free bracelet hangs off the chain's end
  for (const [b, c, snap] of [[X.L, cl, CUFF_L], [X.R, cr, CUFF_R]] as [THREE.Group, V3, number][]) {
    b.position.set(...c); b.lookAt(cam.position); b.rotateY(0.85); b.rotateZ(c === cl ? 0.3 : -0.3);
    const arm = b.getObjectByName("arm"); if (arm) arm.rotation.z = id === 19 || f >= snap + 2 ? 0 : f >= snap ? -1.6 * (1 - (f - snap) / 2) : -1.6; // swings shut on the click
  }
  X.links.forEach((k, i) => { const a = pts[i], c = pts[i + 1], m: V3 = lerp3(a, c, 0.5); k.position.set(...m); k.lookAt(c[0], c[1], c[2]); k.rotateY(Math.PI / 2); k.rotateX(i % 2 ? Math.PI / 2 : 0); });
};

/** the cell door + key (KEY_TURN: a quarter turn) */
export const poseOffice = (S: { door: THREE.Object3D; key: THREE.Object3D }, f: number) => {
  S.door.rotation.y = cellDoorAt(f);
  S.key.rotation.z = -Math.PI / 2 * ph(f, KEY_TURN[0], KEY_TURN[1]) + 0.12 * Math.sin(Math.max(0, f - KEY_TURN[1]) * 0.5) * Math.exp(-Math.max(0, f - KEY_TURN[1]) / 8);
};
