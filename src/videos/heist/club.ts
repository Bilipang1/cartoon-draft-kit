// SET 1 — the hideout (script lines 1-5: the crew teams up, the one-word-a-minute lookout, Big Smoke's two plans on the board,
// Hitler rips them up). Ref (realrefs/SOURCES.md "World refs"): in The Big Score the crew meets in the strip club's backroom
// (Trevor's office: a couch, a desk + computer, boxes of black tees). Ours is our own club ("VELVET LOUNGE", no game logo):
// a back office with wine carpet, dark wood wainscot under plum plaster, the big rolling heist board (props3d, plans A + B
// pinned) on the back wall, a poker table under two pendant lamps, a brown leather couch, a desk with a CRT + money counter,
// a CCTV monitor shelf, liquor crates + kegs, a safe, tee boxes, posters, a dartboard, a ceiling fan, the door to the club
// with its porthole glowing pink + a pink neon sign. Local metres: floor y = 0, the board on the back wall (-z), door on +x.
import * as THREE from "three";
import { Batch } from "../../engine/build";
import { rng } from "../../engine/paint";
import { put, box, rod, lump, at, std, sm, glow, MAT, canvas, ctx2tex, pbr } from "../rocket/wkit";
import { mpos, mrot, HM, signFace, neon } from "./hkit";
import { heistBoard, plan, BOARD_PLANS, PLAN_ON_BOARD, BOARD_FLOOR, chickenBucket } from "./props3d";
import { BOARD_X, KICK, SLAM, SMOKE, SMOKE_FWD, SIDE_TABLE, CLOCK, ss, DIG, DIG_R, digD, digOpen, DIG_BITE, DIG_H, DIG_C, HEAP_H, HEAP_C } from "./moves";
/** note #11: the club's right wall (behind the crew): two windows onto the night street + heist gear on the floor (cast.ts SOLIDS) */
export const WINDOWS_Z: [number, number][] = [[-1.65, -0.45], [0.85, 1.85]];
export const DUFFELS: [number, number, number][] = [[4.95, -2.7, 0.3], [4.6, -3.25, -0.4]];
export const FLOOR_LAMP: [number, number] = [5.05, -3.85];

const WALNUT = () => pbr("hsWalnut", "ph_brown_planks_05", 1.0, "#9a8a7c");
/** the poker table's centre (film 2026-11-18: moved from (0.4, 1.0) to the right front, out of the lens line to the crew's
 *  row in front of the board) and the board's x (moved -0.3 -> -1.0 so the vault photo hangs over the gap between Hawking + CJ) */
export const TABLE: [number, number] = [-1.9, 1.5];
export const ROOM = { x0: -5.5, x1: 5.5, z0: -4.2, z1: 4.6, h: 3.4 };
export type ClubRefs = { lid: THREE.Mesh; pit: THREE.Mesh; pitFloor: THREE.Mesh; rim: THREE.Mesh; heaps: THREE.Mesh[]; fan: THREE.Object3D; board: THREE.Group; neon: THREE.Object3D[]; door: THREE.Group; tip: THREE.Group; chair: THREE.Group; minute: THREE.Object3D; pin: THREE.Object3D };

export const buildClub = (R: THREE.Group): ClubRefs => {
  const b = new Batch(), r = rng(2013), { x0, x1, z0, z1, h } = ROOM;
  const wall = HM.plaster("#6a8a86"), wains = WALNUT(), carpet = HM.carpet("#9a3a3a"), ceil = HM.plaster("#cfc6b4");
  // ---- shell: carpet, ceiling, 4 walls (plum plaster over a dark wood wainscot + chair rail), skirting
  // note #24: the floor slab leaves a square round the dig hole (DIG); a carpet square with a round hole fills it, a carpet lid
  // covers the hole until the digging opens it (poseClub), an earth pit goes down under it
  { const [hx, hz] = DIG, R = DIG_R;
    box(b, carpet, x0 - 0.3, -0.3, z0 - 0.3, hx - R, 0, z1 + 0.3); box(b, carpet, hx + R, -0.3, z0 - 0.3, x1 + 0.3, 0, z1 + 0.3);
    box(b, carpet, hx - R, -0.3, z0 - 0.3, hx + R, 0, hz - R); box(b, carpet, hx - R, -0.3, hz + R, hx + R, 0, z1 + 0.3);
    const sq = new THREE.Shape([new THREE.Vector2(-R, -R), new THREE.Vector2(R, -R), new THREE.Vector2(R, R), new THREE.Vector2(-R, R)]); sq.holes.push(new THREE.Path().absarc(0, 0, R - 0.02, 0, Math.PI * 2, true));
    put(b, new THREE.ShapeGeometry(sq, 40).rotateX(-Math.PI / 2).translate(hx, 0, hz), carpet); }
  box(b, ceil, x0 - 0.3, h, z0 - 0.3, x1 + 0.3, h + 0.3, z1 + 0.3);
  const walls: [number, number, number, number][] = [[x0 - 0.3, z0 - 0.3, x1 + 0.3, z0], [x0 - 0.3, z1, x1 + 0.3, z1 + 0.3], [x0 - 0.3, z0, x0, z1], [x1, z0, x1 + 0.3, z1]];
  for (const [a, c, d, e] of walls) { const door = a === x1; // the club door on +x: a 1.0 x 2.2 m opening at z = 2.6
    if (door) { box(b, wall, a, 0, c, d, h, 2.1); box(b, wall, a, 0, 3.1, d, h, e); box(b, wall, a, 2.2, 2.1, d, h, 3.1); }
    else box(b, wall, a, 0, c, d, h, e); }
  for (const [a, c, d, e] of [[x0, z0, x1, z0 + 0.04], [x0, z1 - 0.04, x1, z1], [x0, z0, x0 + 0.04, z1], [x1 - 0.04, z0, x1, 2.1], [x1 - 0.04, 3.1, x1, z1]]) { box(b, wains, a, 0, c, d, 1.0, e); }
  for (const [a, c, d, e] of [[x0, z0, x1, z0 + 0.07], [x0, z1 - 0.07, x1, z1], [x0, z0, x0 + 0.07, z1], [x1 - 0.07, z0, x1, 2.1], [x1 - 0.07, 3.1, x1, z1]]) box(b, WALNUT(), a, 1.0, c, d, 1.06, e);
  for (const [a, c, d, e] of [[x0, z0, x1, z0 + 0.05], [x0, z0, x0 + 0.05, z1]]) box(b, HM.paint("#c8a878"), a, h - 0.12, c, d, h, e); // cornice
  // the club door (ajar) with a round porthole: pink club light behind, a light spill on the carpet
  { const d = new THREE.Group(); d.position.set(x1 - 0.02, 0, 2.1); d.rotation.y = -0.45; R.add(d); var doorRef = d; const dm = std("hsClubDoor", { color: "#3a2a30", roughness: 0.5 });
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.18, 0.98).translate(0, 1.09, 0.49), dm); p.castShadow = true; d.add(p);
    const port = new THREE.Mesh(new THREE.CircleGeometry(0.18, 20), glow("hsPort", "#ff5ac8", 2.2)); port.position.set(-0.03, 1.55, 0.49); port.rotation.y = -Math.PI / 2; d.add(port);
    d.add(mpos(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), MAT.chrome()), -0.06, 1.05, 0.88));
    const club = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), sm("hsClubBeyond", () => new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(1.6), map: ctx2tex(canvas(256, 512, (c) => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5a1a6a"); gr.addColorStop(0.6, "#ff4ab8"); gr.addColorStop(1, "#3a1030"); c.fillStyle = gr; c.fillRect(0, 0, 256, 512); c.fillStyle = "rgba(255,220,255,0.6)"; for (let k = 0; k < 7; k++) c.fillRect(20 + k * 34, 40 + (k % 3) * 20, 8, 8); })) })));
    club.position.set(x1 + 0.28, 1.1, 2.6); club.rotation.y = -Math.PI / 2; R.add(club);
    const L = new THREE.PointLight("#ff4ab8", 1.6, 5, 1.6); L.position.set(x1 - 0.4, 1.8, 2.6); R.add(L); }
  // ---- the heist board on the back wall (props3d, plans A + B pinned): the hero of lines 4-5
  const board = heistBoard(false); for (const k of ["A", "B"] as const) { const s = plan(k); s.scale.setScalar(PLAN_ON_BOARD); s.position.set(BOARD_PLANS[k][0], BOARD_PLANS[k][1], 0.035); s.name = "hsPlan" + k; board.add(s); }
  board.position.set(BOARD_X, BOARD_FLOOR, z0 + 0.75); board.name = "hsBoard"; board.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); R.add(board);
  // ---- the poker table (green felt, chips, cards, bottles, an ashtray) + 4 chairs, two pendant lamps over it
  { const [TX, TZ] = TABLE, M = at(TX, 0, TZ), felt = HM.paint("#2a6a3e"), rim = WALNUT();
    put(b, new THREE.CylinderGeometry(0.95, 0.95, 0.06, 40).translate(0, 0.78, 0), felt, M); put(b, new THREE.TorusGeometry(0.97, 0.06, 8, 40).rotateX(Math.PI / 2).translate(0, 0.79, 0), rim, M);
    put(b, new THREE.CylinderGeometry(0.12, 0.2, 0.75, 14).translate(0, 0.375, 0), rim, M); put(b, new THREE.CylinderGeometry(0.5, 0.55, 0.06, 20).translate(0, 0.03, 0), rim, M);
    const chip = ["#d8322a", "#1a3a8a", "#f2f0ea", "#1a1a1e"]; for (let k = 0; k < 9; k++) { const a = r() * 6.28, rr = 0.3 + r() * 0.45; for (let j = 0; j < 2 + Math.floor(r() * 5); j++) put(b, new THREE.CylinderGeometry(0.02, 0.02, 0.008, 12).translate(Math.cos(a) * rr, 0.815 + j * 0.009, Math.sin(a) * rr), HM.paint(chip[k % 4]), M); }
    for (let k = 0; k < 6; k++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.063, 0.088).rotateX(-Math.PI / 2), sm("hsCard", () => new THREE.MeshLambertMaterial({ color: "#f8f6f0" }))); q.position.set(TX + (r() - 0.5) * 1.1, 0.812, TZ + (r() - 0.5) * 1.1); q.rotation.y = r() * 6; R.add(q); }
    for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.4; const bt = new THREE.Group(); const gm = std("hsBottle", { color: "#3a6a2a", roughness: 0.15, metalness: 0.2 }); bt.add(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 12).translate(0, 0.08, 0), gm)); bt.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.03, 0.08, 10).translate(0, 0.2, 0), gm));
      bt.position.set(TX + Math.cos(a) * 0.6, 0.81, TZ + Math.sin(a) * 0.6); bt.traverse((o) => { o.castShadow = true; }); R.add(bt); }
    put(b, new THREE.CylinderGeometry(0.08, 0.07, 0.03, 16).translate(0.15, 0.825, -0.15), HM.paint("#8a8a90"), M);
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + 2.3, cx = TX + Math.cos(a) * 1.35, cz = TZ + Math.sin(a) * 1.35, cm = at(cx, 0, cz, -a + Math.PI / 2);
      put(b, new THREE.BoxGeometry(0.46, 0.06, 0.46).translate(0, 0.48, 0), WALNUT(), cm); put(b, new THREE.BoxGeometry(0.46, 0.55, 0.05).translate(0, 0.78, -0.21), WALNUT(), cm);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(b, new THREE.BoxGeometry(0.04, 0.46, 0.04).translate(sx * 0.2, 0.23, sz * 0.2), WALNUT(), cm); }
    for (const dx of [-0.35, 0.35]) { rod(b, MAT.black(), [TX + dx, h, TZ], [TX + dx, 2.2, TZ], 0.008, 4); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 20, 1, true).translate(0, -0.1, 0), std("hsShade", { color: "#2a5a3a", roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide })); sh.position.set(TX + dx, 2.2, TZ); R.add(sh);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), glow("hsPendant", "#ffe0a8", 3)); bulb.position.set(TX + dx, 2.04, TZ); R.add(bulb); }
    const L = new THREE.PointLight("#ffd29a", 9, 9, 1.2); L.position.set(TX, 1.9, TZ); R.add(L); const L3 = new THREE.PointLight("#ffe2b8", 5, 8, 1.3); L3.position.set(-0.3, 2.6, -2.2); R.add(L3); }
  // ---- the couch (brown leather, tufted), a coffee table with pizza boxes + cans
  { const M = at(x0 + 0.55, 0, 2.4, Math.PI / 2), lea = std("hsLeather", { color: "#6a3a26", roughness: 0.45, metalness: 0.05 });
    const c = new THREE.Group(); const add = (g: THREE.BufferGeometry) => { const m = new THREE.Mesh(g, lea); m.castShadow = m.receiveShadow = true; c.add(m); };
    add(new THREE.BoxGeometry(2.3, 0.42, 0.9).translate(0, 0.21, 0)); for (const k of [-0.75, 0, 0.75]) add(new THREE.BoxGeometry(0.72, 0.16, 0.78).translate(k, 0.5, 0.04)); add(new THREE.BoxGeometry(2.3, 0.55, 0.22).translate(0, 0.68, -0.36)); for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.2, 0.62, 0.9).translate(s * 1.15, 0.31, 0));
    c.applyMatrix4(M); R.add(c);
    box(b, WALNUT(), x0 + 1.35, 0.4, 1.7, x0 + 2.15, 0.45, 3.1); for (const [sx, sz] of [[1.4, 1.75], [2.1, 1.75], [1.4, 3.05], [2.1, 3.05]]) box(b, WALNUT(), x0 + sx - 0.03, 0, sz - 0.03, x0 + sx + 0.03, 0.4, sz + 0.03);
    for (let k = 0; k < 2; k++) put(b, new THREE.BoxGeometry(0.4, 0.05, 0.4).translate(0, 0.475 + k * 0.05, 0), HM.paint("#e8dcc0"), at(x0 + 1.75, 0, 2.1 + k * 0.05, k * 0.3)); }
  // ---- the desk (left back corner): CRT monitor, keyboard, a money counter, a lamp, papers, a phone; an office chair
  { const M = at(x0 + 1.3, 0, z0 + 1.5, Math.PI / 2), dw = WALNUT();
    put(b, new THREE.BoxGeometry(1.8, 0.06, 0.85).translate(0, 0.76, 0), dw, M); for (const s of [-1, 1]) put(b, new THREE.BoxGeometry(0.5, 0.74, 0.8).translate(s * 0.62, 0.37, 0), dw, M);
    put(b, new THREE.BoxGeometry(0.48, 0.42, 0.45).translate(-0.3, 1.0, -0.1), HM.paint("#d8d2c4"), M); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.28), glow("hsCrt", "#5ac8ff", 0.9)); scr.applyMatrix4(M.clone().multiply(at(-0.3, 1.02, 0.126))); R.add(scr);
    put(b, new THREE.BoxGeometry(0.45, 0.03, 0.16).translate(-0.3, 0.8, 0.25), HM.paint("#c8c2b4"), M); put(b, new THREE.BoxGeometry(0.3, 0.2, 0.28).translate(0.45, 0.89, 0), HM.paint("#4a4e58"), M);
    for (let k = 0; k < 4; k++) put(b, new THREE.BoxGeometry(0.16, 0.012, 0.07).translate(0.45 + (r() - 0.5) * 0.3, 0.8 + k * 0.012, 0.25), HM.paint("#8ab07a"), M); // cash bricks
    rod(b, MAT.black(), new THREE.Vector3(0.75, 0.79, -0.25).applyMatrix4(M).toArray() as [number, number, number], new THREE.Vector3(0.75, 1.2, -0.15).applyMatrix4(M).toArray() as [number, number, number], 0.012, 6);
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.14, 16, 1, true), std("hsDeskLamp", { color: "#2a6a3e", roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide })); lamp.applyMatrix4(M.clone().multiply(at(0.75, 1.2, -0.05, 0, 0.6))); R.add(lamp);
    const L = new THREE.PointLight("#ffd8a0", 2.5, 4, 1.5); L.position.copy(new THREE.Vector3(0.7, 1.05, 0.05).applyMatrix4(M)); R.add(L);
    const ch = at(x0 + 2.05, 0, z0 + 1.4, -Math.PI / 2); put(b, new THREE.BoxGeometry(0.5, 0.1, 0.5).translate(0, 0.5, 0), HM.paint("#2a2a30"), ch); put(b, new THREE.BoxGeometry(0.5, 0.65, 0.08).translate(0, 0.9, -0.24), HM.paint("#2a2a30"), ch);
    put(b, new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8).translate(0, 0.25, 0), MAT.steel(), ch); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.28; put(b, new THREE.BoxGeometry(0.3, 0.03, 0.04).translate(0.15, 0.06, 0), MAT.black(), ch.clone().multiply(at(0, 0, 0, a))); } }
  // ---- right wall: CCTV monitors on a shelf (pink club floor on them), liquor crates + kegs, a safe, tee boxes, a fridge
  { const sh = WALNUT(); box(b, sh, x1 - 0.5, 1.6, z0 + 0.3, x1, 1.65, z0 + 2.2);
    for (let k = 0; k < 3; k++) { box(b, HM.paint("#2a2a30"), x1 - 0.48, 1.65, z0 + 0.4 + k * 0.6, x1 - 0.08, 2.05, z0 + 0.9 + k * 0.6); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.34), sm("hsCctvScr" + k, () => new THREE.MeshBasicMaterial({ toneMapped: false, map: ctx2tex(canvas(128, 96, (c, rr) => { c.fillStyle = ["#5a2a6a", "#3a2a5a", "#6a2a5a"][k]; c.fillRect(0, 0, 128, 96); c.fillStyle = "#ff8ad8"; for (let i = 0; i < 6; i++) c.fillRect(rr() * 120, 50 + rr() * 30, 6, 16); c.fillStyle = "rgba(255,255,255,0.12)"; for (let y = 0; y < 96; y += 3) c.fillRect(0, y, 128, 1); c.fillStyle = "#fff"; c.font = "10px monospace"; c.fillText("CAM " + (k + 1), 4, 12); }, k)) })));
      m.position.set(x1 - 0.5 - 0.005, 1.85, z0 + 0.65 + k * 0.6); m.rotation.y = -Math.PI / 2; R.add(m); }
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3 - (k === 2 ? 1 : 0); j++) { const cx = x1 - 0.42, cz = 3.5 + j * 0.0 + k * 0, M = at(cx - j * 0.02, k * 0.33, cz + 0.4 + j * 0.0, 0);
      put(b, new THREE.BoxGeometry(0.62, 0.32, 0.42).translate(0, 0.16, -0.3 + j * 0.0), MAT.crate(), M.clone().multiply(at(0, 0, j * 0.44 - 0.4))); }
    for (const [kx, kz] of [[x1 - 1.4, z1 - 0.5], [x1 - 2.05, z1 - 0.45]]) { const kg = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.6, 22), std("hsKeg", { color: "#c8ccd0", metalness: 0.85, roughness: 0.25 })); kg.position.set(kx, 0.3, kz); kg.castShadow = true; R.add(kg); }
    box(b, HM.paint("#3a3e48"), x1 - 0.75, 0, -0.9, x1 - 0.02, 0.95, -0.2); box(b, MAT.chrome(), x1 - 0.78, 0.45, -0.7, x1 - 0.75, 0.6, -0.4); // safe + handle
    for (let k = 0; k < 4; k++) { const tb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), sm("hsTeeBox", () => new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(256, 160, (c) => { c.fillStyle = "#c8a878"; c.fillRect(0, 0, 256, 160); c.fillStyle = "#2a1e14"; c.font = "bold 34px Arial"; c.textAlign = "center"; c.fillText("BLACK TEES", 128, 70); c.font = "24px Arial"; c.fillText("XL  x 50", 128, 110); })) })));
      tb.position.set(x1 - 0.3, 0.15 + (k % 2) * 0.3, -1.4 - Math.floor(k / 2) * 0.45); tb.rotation.y = -Math.PI / 2; tb.castShadow = tb.receiveShadow = true; R.add(tb); }
    box(b, HM.paint("#e8e6e0"), x0 + 0.05, 0, z1 - 0.75, x0 + 0.75, 1.5, z1 - 0.05); box(b, MAT.chrome(), x0 + 0.76, 0.9, z1 - 0.65, x0 + 0.79, 1.3, z1 - 0.6); } // fridge (front-left corner)
  // ---- walls: posters, a dartboard, the pink neon "Velvet" sign, a clock; a ceiling fan (turns); two wall sconces
  const poster = (key: string, x: number, y: number, z: number, yaw: number, w: number, hh: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), signFace(key, w, hh, draw, 512)); p.position.set(x, y, z); p.rotation.y = yaw; R.add(p); };
  poster("fight", x0 + 0.02, 1.9, -0.6, Math.PI / 2, 0.7, 1.0, (c, W, H) => { c.fillStyle = "#e8d8b0"; c.fillRect(0, 0, W, H); c.fillStyle = "#c4262a"; c.font = `bold ${W * 0.16}px Impact, Arial`; c.textAlign = "center"; c.fillText("FIGHT", W / 2, H * 0.2); c.fillText("NIGHT", W / 2, H * 0.34); c.fillStyle = "#1a1a1e"; c.beginPath(); c.arc(W * 0.32, H * 0.6, W * 0.14, 0, 7); c.arc(W * 0.68, H * 0.6, W * 0.14, 0, 7); c.fill(); c.font = `bold ${W * 0.08}px Arial`; c.fillText("LOS SANTOS ARENA", W / 2, H * 0.9); });
  poster("car", x0 + 0.02, 1.9, 0.6, Math.PI / 2, 1.0, 0.7, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#ff9a3a"); gr.addColorStop(1, "#6a2a8a"); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = "#1a1a24"; c.fillRect(W * 0.15, H * 0.55, W * 0.7, H * 0.15); c.beginPath(); c.moveTo(W * 0.3, H * 0.55); c.lineTo(W * 0.4, H * 0.42); c.lineTo(W * 0.62, H * 0.42); c.lineTo(W * 0.72, H * 0.55); c.fill(); c.beginPath(); c.arc(W * 0.3, H * 0.72, H * 0.07, 0, 7); c.arc(W * 0.7, H * 0.72, H * 0.07, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = `bold ${H * 0.12}px Arial`; c.textAlign = "center"; c.fillText("VICE SUNSET", W / 2, H * 0.2); });
  poster("calendar", 2.3, 1.7, z0 + 0.02, 0, 0.45, 0.6, (c, W, H) => { c.fillStyle = "#f6f2e8"; c.fillRect(0, 0, W, H); c.fillStyle = "#c4262a"; c.fillRect(0, 0, W, H * 0.22); c.fillStyle = "#fff"; c.font = `bold ${H * 0.12}px Arial`; c.textAlign = "center"; c.fillText("NOVEMBER", W / 2, H * 0.15); c.fillStyle = "#555"; for (let i = 0; i < 30; i++) c.fillRect(W * 0.08 + (i % 7) * W * 0.12, H * 0.3 + Math.floor(i / 7) * H * 0.13, W * 0.08, H * 0.08); c.strokeStyle = "#c4262a"; c.lineWidth = 4; c.beginPath(); c.arc(W * 0.08 + 4 * W * 0.12 + W * 0.04, H * 0.3 + 2 * H * 0.13 + H * 0.04, W * 0.07, 0, 7); c.stroke(); });
  { const d = new THREE.Mesh(new THREE.CircleGeometry(0.23, 40), sm("hsDart", () => new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(256, 256, (c) => { const cols = ["#1a1a1e", "#f0e6c8"]; for (let k = 0; k < 20; k++) { c.fillStyle = cols[k % 2]; c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 126, (k / 20) * 6.283, ((k + 1) / 20) * 6.283); c.fill(); } for (const [rr, col] of [[100, "#c4262a"], [92, ""], [60, "#2a8a3a"], [52, ""], [14, "#2a8a3a"], [7, "#c4262a"]] as [number, string][]) { if (!col) continue; c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.arc(128, 128, rr, 0, 7); c.stroke(); } })) })));
    d.position.set(-3.6, 1.75, z0 + 0.02); R.add(d); }
  const nn = neon(R, "Velvet", "#ff4ab8", 2.9, 2.55, z0 + 0.05, 0, 0.42); const L2 = new THREE.PointLight("#ff4ab8", 1.0, 3.5, 1.8); L2.position.set(2.9, 2.5, z0 + 0.5); R.add(L2);
  { const fan = new THREE.Group(); fan.position.set(0.4, h - 0.45, -1.0); R.add(fan); rod(b, MAT.black(), [0.4, h, -1.0], [0.4, h - 0.4, -1.0], 0.02, 6); fan.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.14, 14), std("hsFanBody", { color: "#5a4a3a", metalness: 0.5, roughness: 0.4 }))));
    for (let k = 0; k < 4; k++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.015, 0.14).translate(0.42, 0, 0), WALNUT()); bl.rotation.y = (k / 4) * Math.PI * 2; bl.castShadow = true; fan.add(bl); } fan.name = "hsFan";
    var fanRef: THREE.Object3D = fan; }
  for (const zz of [-1.8, 2.0]) { box(b, MAT.chrome(), x0 + 0.02, 2.25, zz - 0.06, x0 + 0.1, 2.35, zz + 0.06); const sc = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), glow("hsSconce", "#ffd8a0", 1.8)); sc.position.set(x0 + 0.15, 2.4, zz); R.add(sc); }
  // a beer crate + empties by the couch, a jacket on a coat hook by the door, a pizza box on the floor
  for (let k = 0; k < 5; k++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 10), std("hsEmpty", { color: "#6a4a1a", roughness: 0.2 })); bt.position.set(x0 + 1.0 + r() * 0.5, 0.11, 3.7 + r() * 0.4); if (k > 2) { bt.rotation.z = Math.PI / 2; bt.position.y = 0.035; } bt.castShadow = true; R.add(bt); }
  { const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7).rotateX(-Math.PI / 2), sm("hsRug", () => new THREE.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: -2, map: ctx2tex(canvas(512, 336, (c, rr) => { c.fillStyle = "#2a4a6a"; c.fillRect(0, 0, 512, 336); c.strokeStyle = "#e0b84a"; c.lineWidth = 14; c.strokeRect(20, 20, 472, 296); c.strokeStyle = "#c4463a"; c.lineWidth = 8; c.strokeRect(48, 48, 416, 240);
      c.fillStyle = "#e0b84a"; c.beginPath(); c.moveTo(256, 100); c.lineTo(330, 168); c.lineTo(256, 236); c.lineTo(182, 168); c.closePath(); c.fill(); for (let i = 0; i < 2500; i++) { c.fillStyle = "rgba(0,0,0," + (rr() * 0.15).toFixed(3) + ")"; c.fillRect(rr() * 512, rr() * 336, 2, 2); } })) })));
    rug.position.set(1.4, 0.005, 2.0); rug.rotation.y = 0.2; rug.scale.setScalar(1.25); rug.receiveShadow = true; R.add(rug);
    const pts = [[x1 - 0.1, 0.02, 3.4], [3.6, 0.02, 3.6], [2.6, 0.02, 4.2], [1.0, 0.02, 4.4], [x0 + 1.2, 0.02, 4.4]].map(([a, c, d]) => new THREE.Vector3(a, c, d));
    put(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 5), HM.paint("#1a1a1e"), undefined, true);
    for (let k = 0; k < 3; k++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10), std("hsEmpty2", { color: "#3a6a2a", roughness: 0.15 })); bt.position.set(2.6 + k * 0.25, k === 1 ? 0.035 : 0.12, 2.4 + k * 0.1); if (k === 1) bt.rotation.z = Math.PI / 2; bt.castShadow = true; R.add(bt); } }
  // ---- film scene 1 (moves.ts): Big Smoke's side table + chicken bucket, his own chair (tips back on the laugh, pivot = the
  // back legs' feet), a wall clock beside Hawking (the minute hand steps one notch per typed letter), a push pin that pops off
  // the vault photo on the slam
  { const [tx, tz] = SIDE_TABLE, top = WALNUT(); put(b, new THREE.CylinderGeometry(0.38, 0.38, 0.05, 28).translate(0, 0.7, 0), top, at(tx, 0, tz));
    put(b, new THREE.CylinderGeometry(0.05, 0.07, 0.68, 12).translate(0, 0.34, 0), MAT.black(), at(tx, 0, tz)); put(b, new THREE.CylinderGeometry(0.26, 0.28, 0.04, 20).translate(0, 0.02, 0), MAT.black(), at(tx, 0, tz));
    const bk = chickenBucket(); bk.position.set(tx - 0.05, 0.725, tz + 0.05); R.add(bk);
    for (let k = 0; k < 3; k++) { const nap = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16).rotateX(-Math.PI / 2), sm("hsNapkin", () => new THREE.MeshLambertMaterial({ color: "#f4f0e6" }))); nap.position.set(tx + 0.18 - k * 0.05, 0.727 + k * 0.002, tz - 0.16 + k * 0.03); nap.rotation.y = k; R.add(nap); } }
  const tipG = new THREE.Group(), chG = new THREE.Group(); { const [sx, sz] = SMOKE, yaw = Math.atan2(SMOKE_FWD[0], SMOKE_FWD[1]), ch = chG; ch.position.set(sx, 0, sz); ch.rotation.y = yaw; R.add(ch);
    tipG.position.set(0, 0, -0.24); ch.add(tipG); const w = WALNUT(), add = (g: THREE.BufferGeometry) => { const m = new THREE.Mesh(g, w); m.castShadow = m.receiveShadow = true; tipG.add(m); };
    add(new THREE.BoxGeometry(0.52, 0.06, 0.5).translate(0, 0.47, 0.24)); add(new THREE.BoxGeometry(0.52, 0.5, 0.05).translate(0, 0.78, 0.0));
    for (const [lx, lz] of [[-0.23, 0.02], [0.23, 0.02], [-0.23, 0.46], [0.23, 0.46]]) add(new THREE.BoxGeometry(0.045, 0.45, 0.045).translate(lx, 0.225, lz)); tipG.name = "hsSmokeChair"; }
  let minute: THREE.Object3D; { const c = new THREE.Group(); c.position.set(...CLOCK); c.rotation.y = -Math.PI / 2; c.scale.setScalar(1.5); R.add(c); c.name = "hsClock";
    c.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 36).rotateX(Math.PI / 2), std("hsClockRim", { color: "#2a2228", roughness: 0.4, metalness: 0.3 })));
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.175, 40), sm("hsClockFace", () => new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(256, 256, (g) => { g.fillStyle = "#f6f0e2"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#1a1418"; g.font = "bold 30px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; for (let h = 1; h <= 12; h++) { const a = (h / 12) * 6.283; g.fillText(String(h), 128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); } for (let m = 0; m < 60; m++) { const a = (m / 60) * 6.283; g.fillRect(128 + Math.sin(a) * 118 - 1.5, 128 - Math.cos(a) * 118 - 1.5, 3, 3); } })) })));
    face.position.z = 0.021; c.add(face); const hr = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.09, 0.006).translate(0, 0.045, 0), MAT.black()); hr.position.z = 0.026; hr.rotation.z = -2.2; c.add(hr);
    minute = new THREE.Group(); minute.position.z = 0.03; minute.add(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.15, 0.006).translate(0, 0.075, 0), std("hsClockMin", { color: "#c4262a", roughness: 0.4 }))); c.add(minute); }
  { const F = new THREE.PointLight("#ffe2c0", 7, 8, 1.3); F.position.set(3.4, 2.7, 0.2); R.add(F); } // warm fill over the crew's side of the room (faces read)
  // ---- note #11: two windows in the right wall behind the crew: walnut frames + sill, venetian blinds tilted half open, the
  // night street outside (towers, lit windows, a pink + a blue neon sign, a street lamp) and a cool blue spill on the wall
  { const night = sm("hsClubNight", () => new THREE.MeshBasicMaterial({ map: ctx2tex(canvas(512, 512, (c, rr) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#1a2250"); g.addColorStop(1, "#3a3a7a"); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
      for (let k = 0; k < 6; k++) { const x = k * 90 - 20, w = 70 + rr() * 30, top = 60 + rr() * 200; c.fillStyle = "#14182e"; c.fillRect(x, top, w, 512 - top); for (let y = top + 12; y < 500; y += 22) for (let xx = x + 8; xx < x + w - 10; xx += 16) if (rr() < 0.5) { c.fillStyle = rr() < 0.7 ? "#f2c860" : "#8ac8ff"; c.fillRect(xx, y, 9, 11); } }
      c.font = "bold 46px Arial"; c.shadowBlur = 18; c.shadowColor = "#ff4ab8"; c.fillStyle = "#ff8ad8"; c.fillText("LIQUOR", 40, 330); c.shadowColor = "#4ab8ff"; c.fillStyle = "#9ad8ff"; c.fillText("MOTEL", 300, 250);
      c.shadowBlur = 0; c.fillStyle = "#ffe0a0"; c.beginPath(); c.arc(220, 380, 14, 0, 7); c.fill(); c.fillStyle = "#2a2a3a"; c.fillRect(216, 390, 8, 122); }, 4242)), color: new THREE.Color(0.9, 0.9, 0.9) }));
    const slat = std("hsBlind", { color: "#e8e2d4", roughness: 0.6 });
    for (const [za, zb] of WINDOWS_Z) { const zc = (za + zb) / 2, wd = zb - za, y0 = 1.2, y1 = 2.45;
      const q = new THREE.Mesh(new THREE.PlaneGeometry(wd, y1 - y0), night); q.position.set(x1 - 0.01, (y0 + y1) / 2, zc); q.rotation.y = -Math.PI / 2; R.add(q);
      box(b, WALNUT(), x1 - 0.12, y0 - 0.08, za - 0.08, x1, y0, zb + 0.08); box(b, WALNUT(), x1 - 0.06, y1, za - 0.08, x1, y1 + 0.08, zb + 0.08); // sill + head
      box(b, WALNUT(), x1 - 0.06, y0, za - 0.08, x1, y1, za); box(b, WALNUT(), x1 - 0.06, y0, zb, x1, y1, zb + 0.08); box(b, WALNUT(), x1 - 0.06, y0, zc - 0.025, x1, y1, zc + 0.025); // jambs + the mullion
      for (let y = y0 + 0.36; y < y1 - 0.02; y += 0.055) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.045, wd - 0.04), slat); m.position.set(x1 - 0.09, y, zc); m.rotation.z = 0.7; m.castShadow = true; R.add(m); } // blinds: the lower part pulled up
      box(b, slat, x1 - 0.11, y0 + 0.3, za - 0.02, x1 - 0.07, y0 + 0.34, zb + 0.02); rod(b, slat, [x1 - 0.1, y1 - 0.05, zb - 0.1], [x1 - 0.1, y0 + 0.5, zb - 0.1], 0.004, 4);
      const L = new THREE.PointLight("#6a8aff", 1.6, 3.2, 1.6); L.position.set(x1 - 0.4, 1.9, zc); R.add(L); }
    // heist gear on the floor under the CCTV shelf: two black duffel bags (one open, cash bricks showing), a floor lamp in the corner
    for (const [dx, dz, yaw] of DUFFELS) { const M = at(dx, 0, dz, yaw); put(b, new THREE.CylinderGeometry(0.2, 0.2, 0.7, 18).rotateZ(Math.PI / 2).scale(1, 0.9, 1).translate(0, 0.18, 0), std("hsDuffel", { color: "#1e1e24", roughness: 0.7 }), M);
      put(b, new THREE.TorusGeometry(0.16, 0.02, 6, 16, Math.PI).translate(0, 0.36, 0), std("hsDuffel", { color: "#1e1e24", roughness: 0.7 }), M);
      for (let k = 0; k < 3; k++) put(b, new THREE.BoxGeometry(0.16, 0.05, 0.07).translate(-0.15 + k * 0.15, 0.37, 0.03), HM.paint("#8ab07a"), M); }
    { const [lx, lz] = FLOOR_LAMP; put(b, new THREE.CylinderGeometry(0.16, 0.18, 0.03, 20).translate(0, 0.015, 0), MAT.black(), at(lx, 0, lz)); rod(b, MAT.black(), [lx, 0, lz], [lx, 1.55, lz], 0.015, 6);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.3, 20, 1, true), std("hsLampShade", { color: "#e8d4a8", roughness: 0.6, side: THREE.DoubleSide })); sh.position.set(lx, 1.6, lz); R.add(sh);
      const L = new THREE.PointLight("#ffd8a0", 2.2, 4, 1.5); L.position.set(lx, 1.55, lz); R.add(L); } }
  const pin = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.03, 8).rotateX(-Math.PI / 2), std("hsPin", { color: "#e02a2a", roughness: 0.3 })); pin.name = "hsPopPin"; board.add(pin); pin.visible = false;
  // ---- note #24: the dig: an earth pit (open cylinder, both sides so its near wall hides what is behind it), a floor that drops as
  // they dig, the carpet lid (a ring whose inner edge grows), a torn dark fringe on the cut edge, two dirt heaps that grow per toss
  let pitRef: THREE.Mesh | null = null;
  const earth = std("hsDigEarth", { color: "#6e4c30", roughness: 1 }), [dx, dz] = DIG;
  { const w = new THREE.Mesh(new THREE.CylinderGeometry(DIG_R - 0.02, DIG_R - 0.12, 2.6, 40, 6, true).translate(0, -1.3, 0), std("hsDigWall", { color: "#7a5636", roughness: 1, side: THREE.DoubleSide }));
    const p = w.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.04 * Math.sin(a * 7 + y * 3) + 0.03 * Math.sin(a * 13 - y * 5); if (y < -0.01) { p.setX(i, x * k); p.setZ(i, z * k); } }
    w.geometry.computeVertexNormals(); w.position.set(dx, 0, dz); w.receiveShadow = true; w.name = "hsDigPit"; R.add(w); pitRef = w; }
  const pitFloor = new THREE.Mesh(new THREE.CircleGeometry(DIG_R - 0.05, 32).rotateX(-Math.PI / 2), earth); pitFloor.position.set(dx, -0.02, dz); pitFloor.receiveShadow = true; R.add(pitFloor);
  const lid = new THREE.Mesh(new THREE.BufferGeometry(), carpet); lid.position.set(dx, 0.004, dz); lid.receiveShadow = true; lid.name = "hsDigLid"; R.add(lid);
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.15, 40).rotateX(-Math.PI / 2), std("hsDigFringe", { color: "#3a1c1c", roughness: 1 })); rim.position.set(dx, 0.006, dz); R.add(rim);
  const heaps = [HEAP_H, HEAP_C].map(([x, z], i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 0.85), earth);
    const q = m.geometry.attributes.position; for (let j = 0; j < q.count; j++) { const yy = q.getY(j); if (yy > 0.02) q.setY(j, yy * (1 + 0.18 * Math.sin(j * 1.7 + i))); } m.geometry.computeVertexNormals();
    m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; m.name = "hsDigHeap" + i; R.add(m); return m; });
  b.build(R);
  return { lid, pit: pitRef!, pitFloor, rim, heaps, fan: fanRef!, board, neon: [nn], door: doorRef!, tip: tipG, chair: chG, minute: minute!, pin };
};
export const poseClub = (C: ClubRefs, f: number, tip = 0, minuteN = 0, smokeYaw?: number) => {
  if (smokeYaw !== undefined) C.chair.rotation.y = smokeYaw;
  C.fan.rotation.y = f * 0.09;
  // note #24: the hole opens under the blades and deepens; the heaps grow per toss (16 f strokes, the throw lands ~24 f after DIG_*)
  { const r0 = f < DIG_H ? 0 : digOpen(f), [dx, dz] = DIG; if (C.lid.userData.r !== r0) { C.lid.userData.r = r0; C.lid.geometry.dispose();
      const g = new THREE.RingGeometry(Math.max(0.0001, r0), DIG_R + 0.005, 48, 1).rotateX(-Math.PI / 2), uv = g.attributes.uv, ps = g.attributes.position;
      for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i) + dx, ps.getZ(i) + dz); C.lid.geometry = g; }
    C.rim.visible = r0 > 0.01; if (C.rim.visible) C.rim.scale.setScalar(r0 / 0.13);
    // note #36: the pit is only as wide as the cut so far (a small first bite, not a ready-made hole), never a flat disc at floor level
    C.pit.visible = C.pitFloor.visible = r0 > 0.01; const kw = Math.max(0.05, r0 / (DIG_R - 0.02)); C.pit.scale.set(kw, 1, kw); C.pitFloor.scale.set(kw, 1, kw);
    C.pitFloor.position.y = -0.02 - Math.max(digD(f), 0.14 * ss(f, DIG_BITE, DIG_BITE + 6));
    const n = (f0: number) => (f < f0 + 24 ? 0 : Math.floor((f - f0 - 24) / 16) + 1);
    C.heaps.forEach((h, i) => { const k = Math.min(1, n(i ? DIG_C : DIG_H) / 9); h.visible = k > 0; h.scale.set(0.35 + 0.75 * k, 0.25 + 0.95 * k, 0.35 + 0.75 * k); }); }
  // the kick: shut until KICK, flung open into the room, bangs near the wall, bounces back a little
  { const g = f - KICK, open = g < 0 ? 0 : -2.75 * ss(f, KICK, KICK + 3) + 0.3 * ss(f, KICK + 3, KICK + 7) - 0.1 * ss(f, KICK + 7, KICK + 13); C.door.rotation.y = g < 0 ? 0 : open; }
  // the slam on the board: a jolt back + a wobble on its casters, the pin pops off the photo and falls
  { const g = f - SLAM, k = g < 0 ? 0 : Math.exp(-g / 6) * Math.cos(g * 0.9); C.board.position.z = (C.board.userData.z0 ??= C.board.position.z) - 0.035 * k; C.board.rotation.x = 0.02 * k;
    C.pin.visible = g >= 0 && g < 40; if (C.pin.visible) { const t = g / 30; C.pin.position.set(0.86 + 0.15 * t, 0.62 + 0.9 * t - 4.9 * t * t, 0.06 + 0.5 * t); C.pin.rotation.set(g * 0.7, g * 0.4, 0); } }
  C.tip.rotation.x = -tip;
  C.minute.rotation.z = -(10 + minuteN) * (Math.PI / 30);
};
