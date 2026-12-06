// Thief bell v2 (out/bell/PLAN_v2.md, approved 2026-11-17): ONE building the camera travels through, built from the real
// 1880s refs (out/bell/realrefs/SOURCES.md). Metres, y up, floor y 0, the street is +z.
//   SALOON  x -4..4, z 5..-16, a 7 m two-storey room: the long bar on the left (counter front x -2.0, z 1.5..-13.2) with a
//           carved back bar (4 arched mirror bays, columns, cornice, bottle pyramids, register, antlers), towel rings + brass
//           foot rail + spittoons; an upper gallery on 3 sides + grand stairs (saloon.ts); two oil chandeliers; poker
//           tables, a faro table, a piano, a pot-belly stove; swing doors + arched windows on the dusk street.
//   BACK HALL  behind the back wall (z -16..-19.8, x -4.6..4.8, 3.6 m): reached through the opening behind the bar's end
//           (a 3.2 m archway, x -2.0..1.2); painted plank walls, sconces, WANTED posters. The bathroom door is in its back wall (x -1.75..-0.95),
//           the sheriff's stool right of it, the PAT-DOWN WALL = the back wall to the right of the stool.
//   BATHROOM  x -4.6..-0.6, z -19.8..-24.6, 3.2 m: the washstand on the right wall with the crank box at its near end (just
//           inside the door), basin + pitcher, an oval mirror, a kerosene lamp, a tin tub, the privy bench, a small window.
// Light (evening): warm lamp pools (point lights) over a cool blue window key (the "nightin" preset, plug.ts), dark edges.
import * as THREE from "three";
import { ragProp } from "./props3d";
import { Batch, V, lam, boxGeo, Kit } from "../../engine/build";
import { tx, crankBox, stool, lantern, spittoon, barrel, glass, bottle, tin, pokerChips, M, canvasTex, moneySack, add, std, iron, brass, glassM, RB } from "./props3d";
import { washstand, basinPitcher, tinTub, privy, plankDoor, antlers, chandelier, piano, stove, register, towelRing, frame } from "./room3d";
import { wipeAt, boxHop, spotOn, P, POKER_T, POKER_CHAIRS, CARD_T, CARD_CHAIRS, BARREL_T, DRINK_T, DRINK_CHAIRS, doorOpen, crankAt, polishAt, haspAt, lockAt, picAt, PIC, STG, STG_BOX, lidAt, bellAt, stageCrank, boltAt, sipAt, SIT_PULL, chaseRobber, ph, RAG_DIP, ragAt } from "./story";
import { SU } from "../../engine/act";
import { MATS, buildSaloon2, GY } from "./saloon";
import { posterMesh, Bill, paintingDraw, signDraw } from "./paper";
import { buildFx, poseFx, Fx } from "./fx3d";
import { buildOffice, buildCuffs, poseCuffs, poseOffice, Cuffs } from "./office";

export type BellSet = { door: THREE.Object3D; boxClean: THREE.Object3D; boxDirty: THREE.Object3D; stool: THREE.Object3D; front: THREE.Object3D[]; lights: THREE.PointLight[]; fx: Fx; pic: THREE.Object3D; glassSide: THREE.Object3D;
  boxShow: THREE.Object3D; beam: THREE.Mesh; spot: THREE.SpotLight; handGlass: THREE.Group; chaseSack: THREE.Object3D; lightI: number[]; vig: THREE.Mesh; office: { door: THREE.Object3D; key: THREE.Object3D }; cuffs: Cuffs };

export const ROOM = { S: { x0: -4, x1: 4, z0: -16, z1: 5, h: 7 }, H: { x0: -4.6, x1: 4.8, z0: -19.8, z1: -16, h: 3.6 }, B: { x0: -5.6, x1: -0.6, z0: -25.4, z1: -19.8, h: 3.2 }, // #143 "more spacious": 5 x 5.6 m
  OPEN: [-2.0, 1.2] as [number, number], DOOR: [-1.75, -0.95] as [number, number], BAL: { x: 1.6, y: 3.4 } };
const keep = (o: THREE.Object3D, name = "bellKeep") => { o.name = name; o.traverse((c) => { c.frustumCulled = false; }); return o; };
const putIn = (R: THREE.Object3D, o: THREE.Object3D, x: number, y: number, z: number, yaw = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = yaw; o.scale.setScalar(s); R.add(o); return o; };

/** a round saloon table + 3 chairs */
const table = (b: Batch, x: number, z: number, seed: number, felt = false, angles?: number[]) => { // angles: the chairs' own bearings (rad), else 3 from seed
  const top = felt ? lam("tblFelt", () => ({ color: "#2f6a4a" })) : lam("tblTop", () => ({ map: tx("cherry_diff", 0.6), color: "#d9a070" })), wood = lam("tblWood", () => ({ map: tx("darkwood_diff", 0.5), color: "#b98a5e" }));
  b.add(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 28).translate(x, 0.76, z), top);
  b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 28, 1, true).translate(x, 0.74, z), wood);
  b.add(new THREE.CylinderGeometry(0.06, 0.09, 0.7, 10).translate(x, 0.35, z), wood);
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2 + seed; b.add(new THREE.BoxGeometry(0.46, 0.05, 0.08).rotateY(a).translate(x + 0.2 * Math.cos(a), 0.03, z - 0.2 * Math.sin(a)), wood); }
  for (let k = 0; k < (angles?.length ?? 3); k++) {
    const a = angles ? angles[k] : seed * 2 + (k * 2 * Math.PI) / 3, cx = x + 0.92 * Math.cos(a), cz = z + 0.92 * Math.sin(a), yaw = -a + Math.PI / 2;
    const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, 0, cz), g = (geo: THREE.BufferGeometry) => b.add(geo.applyMatrix4(m), wood);
    g(new THREE.BoxGeometry(0.42, 0.05, 0.42).translate(0, 0.46, 0));
    for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) g(new THREE.CylinderGeometry(0.022, 0.026, 0.46, 6).translate(lx, 0.23, lz));
    for (const lx of [-0.17, 0.17]) g(new THREE.BoxGeometry(0.04, 0.5, 0.04).translate(lx, 0.72, 0.19));
    g(new THREE.BoxGeometry(0.42, 0.12, 0.03).translate(0, 0.92, 0.19));
  }
};
/** a printed bill (paper.ts: aged, torn, engraved portrait, small print) nailed to a wall, facing (nx, nz) */
const poster = (R: THREE.Object3D, key: string, x: number, y: number, z: number, nx: number, nz: number, bill: Bill, w = 0.5) => {
  const m = posterMesh(key, w, bill); m.position.set(x, y, z); m.rotation.y = Math.atan2(nx, nz); R.add(m);
};

export const buildSet = (R: THREE.Object3D, _kit: Kit): BellSet => {
  const b = new Batch(), lights: THREE.PointLight[] = [];
  const shell = (geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(geo, mat); m.name = "bellKeep"; m.receiveShadow = true; m.castShadow = true; R.add(m); return m; }; // cast: the sun only gets in through the windows + doors // named: the lens flies through these rooms, the engine must not hide a wall near its path
  const lamp = (x: number, y: number, z: number, col: string, I: number, d: number) => { const L = new THREE.PointLight(col, I, d, 2); L.position.set(x, y, z); R.add(L); lights.push(L); return L; };

  // ---- materials (textures tiled per metre through boxGeo's tile)
  const m = MATS(); // pass 2: the user's new Poly Haven sets, a different surface per room (saloon.ts)
  const wallM = m.paper, paintM = m.hall, plasterM = m.plaster, wainM = m.wain, ceilM = m.ceil, beamM = m.dark, darkM = m.dark, cherryM = m.barTop, barBodyM = m.barBody;
  const mirrorM = M("mirror", () => new THREE.MeshStandardMaterial({ color: "#a8b4bc", metalness: 0.9, roughness: 0.12 }));
  const T = 1.3; // texture tile (m)

  // ---- floors + ceilings (one per room)
  const slab = (x0: number, x1: number, z0: number, z1: number, y: number, m: THREE.Material, down = false) =>
    shell(boxGeo(V(x0, y - 0.02, z0), V(x1, y, z1), T, down), m);
  const { S, H, B } = ROOM;
  slab(S.x0, S.x1, S.z0, S.z1, 0, m.floorS); slab(H.x0, H.x1, H.z0, H.z1, 0, m.floorH); slab(B.x0, B.x1, B.z0, B.z1, 0, m.floorB);
  shell(new THREE.PlaneGeometry(S.x1 - S.x0, S.z1 - S.z0).rotateX(Math.PI / 2).translate(0, S.h, (S.z0 + S.z1) / 2), ceilM);
  shell(new THREE.PlaneGeometry(H.x1 - H.x0, H.z1 - H.z0).rotateX(Math.PI / 2).translate((H.x0 + H.x1) / 2, H.h, (H.z0 + H.z1) / 2), ceilM);
  shell(new THREE.PlaneGeometry(B.x1 - B.x0, B.z1 - B.z0).rotateX(Math.PI / 2).translate((B.x0 + B.x1) / 2, B.h, (B.z0 + B.z1) / 2), ceilM);
  for (let z = S.z0 + 1.5; z < S.z1; z += 3) shell(boxGeo(V(S.x0, S.h - 0.28, z - 0.12), V(S.x1, S.h, z + 0.12), T, true), beamM);

  // ---- walls: a wall piece is a thin box along x or z; holes are made by listing the solid spans
  const wallX = (x0: number, x1: number, z: number, y0: number, y1: number, m: THREE.Material) => shell(boxGeo(V(x0, y0, z - 0.06), V(x1, y1, z + 0.06), T), m);
  const wallZ = (z0: number, z1: number, x: number, y0: number, y1: number, m: THREE.Material) => shell(boxGeo(V(x - 0.06, y0, z0), V(x + 0.06, y1, z1), T), m);
  const wain = (a: [number, number, number], c: [number, number, number]) => { b.add(boxGeo(V(...a), V(...c), T), wainM); };
  // saloon: left wall, right wall, back wall (opening behind the bar), front wall (swing doors + 2 arched windows)
  wallZ(S.z0, S.z1, S.x0, 0, S.h, wallM); wallZ(S.z0, S.z1, S.x1, 0, S.h, wallM);
  wallX(S.x0, ROOM.OPEN[0], S.z0, 0, S.h, wallM); wallX(ROOM.OPEN[1], S.x1, S.z0, 0, S.h, wallM); wallX(ROOM.OPEN[0], ROOM.OPEN[1], S.z0, 2.4, S.h, wallM);
  wain([S.x0 + 0.06, 0, S.z0], [S.x0 + 0.1, 1.05, S.z1]); wain([S.x1 - 0.1, 0, S.z0], [S.x1 - 0.06, 1.05, S.z1]);
  wain([ROOM.OPEN[1], 0, S.z0 + 0.06], [S.x1, 1.05, S.z0 + 0.1]);
  // back hall walls (painted planks) + its opening into the saloon is the saloon back wall's hole
  wallZ(H.z0, H.z1, H.x0, 0, H.h, paintM);
  // the hall's right wall has a window (z -19.45..-18.25, y .95..2.55): the low evening sun lays a shaft across the pat-down wall
  wallZ(H.z0, -19.45, H.x1, 0, H.h, paintM); wallZ(-18.25, H.z1, H.x1, 0, H.h, paintM); wallZ(-19.45, -18.25, H.x1, 0, 0.95, paintM); wallZ(-19.45, -18.25, H.x1, 2.55, H.h, paintM);
  { const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8).rotateY(-Math.PI / 2).translate(H.x1 + 0.4, 1.75, -18.85), new THREE.MeshBasicMaterial({ color: "#ffc88c" })); sky.name = "bellKeep"; R.add(sky); } // sunset glow outside
  for (const yy of [0.95, 2.55]) b.add(boxGeo(V(H.x1 - 0.1, yy - 0.04, -19.5), V(H.x1 + 0.02, yy + 0.04, -18.2), T), darkM); // sill + head
  for (const zz of [-19.45, -18.25, -18.85]) b.add(boxGeo(V(H.x1 - 0.08, 0.95, zz - (zz === -18.85 ? 0.02 : 0.04)), V(H.x1 + 0.02, 2.55, zz + (zz === -18.85 ? 0.02 : 0.04))), darkM); // jambs + mullion
  b.add(boxGeo(V(H.x1 - 0.08, 1.73, -19.45), V(H.x1 + 0.02, 1.77, -18.25)), darkM); // transom bar
  wallX(H.x0, ROOM.OPEN[0], H.z1 - 0.12, 0, H.h, paintM); wallX(ROOM.OPEN[1], H.x1, H.z1 - 0.12, 0, H.h, paintM); wallX(ROOM.OPEN[0], ROOM.OPEN[1], H.z1 - 0.12, 2.4, H.h, paintM);
  // the bathroom's own walls (the hall's back wall is its front wall: the door hole is cut below)
  wallZ(B.z0, B.z1, B.x0 - 0.01, 0, B.h, plasterM); wallZ(B.z0, B.z1, B.x1, 0, B.h, plasterM); wallX(B.x0, H.x0, B.z1, 0, B.h, plasterM); // its front wall where it reaches past the hall wallX(B.x0, -3.95, B.z0, 0, B.h, plasterM); wallX(-3.25, B.x1, B.z0, 0, B.h, plasterM);
  wallX(-3.95, -3.25, B.z0, 0, 1.4, plasterM); wallX(-3.95, -3.25, B.z0, 2.1, B.h, plasterM); // the small window (x -3.95..-3.25, y 1.4..2.1)
  shell(new THREE.PlaneGeometry(0.7, 0.7).translate(-3.6, 1.75, B.z0 - 0.08), new THREE.MeshBasicMaterial({ color: "#f2b27e" })); // sunset sky outside
  for (const yy of [1.4, 2.1]) b.add(boxGeo(V(-4.0, yy - 0.04, B.z0 + 0.02), V(-3.2, yy + 0.04, B.z0 + 0.1), T), darkM);
  b.add(boxGeo(V(-3.62, 1.4, B.z0 + 0.03), V(-3.58, 2.1, B.z0 + 0.07)), darkM); b.add(boxGeo(V(-3.95, 1.73, B.z0 + 0.03), V(-3.25, 1.77, B.z0 + 0.07)), darkM); // muntins
  // the hall's back wall has the bathroom door hole (DOOR x, 2.1 m): rebuild that wall in 3 pieces
  // ---- the bar: counter (cherry top, raised panels, towel rings, brass foot rail), the back bar (mirrors, columns, cornice)
  const BZ0 = -13.2, BZ1 = 1.5;
  b.add(boxGeo(V(-2.7, 0, BZ0), V(-2.0, 1.02, BZ1), T), barBodyM);
  b.add(boxGeo(V(-2.78, 1.02, BZ0 - 0.08), V(-1.9, 1.09, BZ1 + 0.08), T), cherryM);
  for (let z = BZ0 + 0.15; z < BZ1 - 0.6; z += 1.0) { b.add(boxGeo(V(-2.0, 0.16, z), V(-1.97, 0.88, z + 0.82), T), cherryM); b.add(boxGeo(V(-1.97, 0.22, z + 0.06), V(-1.955, 0.82, z + 0.76), T), darkM); }
  b.add(boxGeo(V(-2.02, 0, BZ0), V(-1.94, 0.14, BZ1), T), darkM); // kick plate
  const railM = M("rail", () => new THREE.MeshStandardMaterial({ color: "#e0b04e", metalness: 0.9, roughness: 0.28 }));
  shell(new THREE.CylinderGeometry(0.028, 0.028, BZ1 - BZ0, 12).rotateX(Math.PI / 2).translate(-1.78, 0.18, (BZ0 + BZ1) / 2), railM);
  for (let z = BZ0 + 0.6; z < BZ1; z += 2.0) shell(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8).rotateZ(Math.PI / 2).translate(-1.88, 0.18, z), railM);
  for (let z = BZ0 + 1.0; z < BZ1; z += 1.6) putIn(R, keep(towelRing()), -1.94, 0.98, z, Math.PI / 2);
  for (let z = BZ0 + 1.6; z < BZ1; z += 3.6) putIn(R, keep(spittoon()), -1.45, 0, z);
  // back bar along the left wall
  b.add(boxGeo(V(S.x0, 0, BZ0 + 0.2), V(-3.45, 1.0, BZ1 - 0.2), T), darkM);
  b.add(boxGeo(V(S.x0, 1.0, BZ0 + 0.15), V(-3.4, 1.05, BZ1 - 0.15), T), cherryM);
  const bays = 4, bw = (BZ1 - BZ0 - 0.6) / bays;
  for (let k = 0; k < bays; k++) {
    const zc = BZ0 + 0.3 + bw * (k + 0.5), mw = bw - 0.42, mh = 1.6;
    const sh = new THREE.Shape(); sh.moveTo(-mw / 2, 0); sh.lineTo(mw / 2, 0); sh.lineTo(mw / 2, mh - mw / 2); sh.absarc(0, mh - mw / 2, mw / 2, 0, Math.PI, false); sh.closePath();
    shell(new THREE.ShapeGeometry(sh, 24).rotateY(Math.PI / 2).translate(S.x0 + 0.1, 1.25, zc), mirrorM);
    b.add(boxGeo(V(S.x0 + 0.06, 1.12, zc - mw / 2 - 0.08), V(S.x0 + 0.14, 1.25, zc + mw / 2 + 0.08), T), cherryM); // mirror sill
    for (const [t0, t1] of [[1.5, 1.53], [1.95, 1.98]]) b.add(boxGeo(V(S.x0 + 0.1, t0, zc - mw / 2), V(-3.62, t1, zc + mw / 2), T), cherryM); // glass shelves
    for (let i = 0; i < 7; i++) putIn(R, bottle(), -3.72, 1.05 + 0.26 + (i % 2 ? 0.48 : 0) + (i > 3 ? 0.45 : 0) - 0.22, zc - mw / 2 + 0.2 + ((i * 0.37) % (mw - 0.3)), i * 0.8, 0.9);
    for (let i = 0; i < 5; i++) putIn(R, bottle(), -3.6, 1.05 + 0.26, zc - 0.5 + i * 0.25, i, 0.95); // the pyramid's base row on the counter
  }
  for (let k = 0; k <= bays; k++) { const zc = BZ0 + 0.3 + bw * k; // columns + capitals
    b.add(new THREE.CylinderGeometry(0.08, 0.09, 2.2, 16).translate(-3.82, 2.15, zc), cherryM); b.add(boxGeo(V(-3.98, 3.22, zc - 0.13), V(-3.66, 3.36, zc + 0.13), T), darkM); }
  b.add(boxGeo(V(S.x0, 3.36, BZ0 + 0.1), V(-3.55, 3.56, BZ1 - 0.1), T), darkM); b.add(boxGeo(V(S.x0, 3.56, BZ0), V(-3.48, 3.72, BZ1), T), cherryM); // cornice + crown
  for (const z of [-5.2, -9.8]) putIn(R, keep(antlers(1.0)), S.x0 + 0.06, GY + 1.7, z, Math.PI / 2); // upstairs, between the windows
  putIn(R, keep(register()), -3.68, 1.05, -2.0, Math.PI / 2);
  for (let i = 0; i < 6; i++) putIn(R, keep(glass()), -2.35, 1.09, -12.6 + i * 1.3, i); // the bar's back end in A4a's near foreground
  // ---- the floor: poker + faro tables, the piano, the stove, pictures, posters
  table(b, 0.4, -2.0, 0.3, true); table(b, POKER_T[0], POKER_T[2], 1.1, true, POKER_CHAIRS); table(b, CARD_T[0], CARD_T[2], 2.2, true, CARD_CHAIRS); // the card table by the archway: the Gambler + Shorty's two chairs // POKER_T: the drunk's bottle lands on it table(b, 1.2, 2.4, 0.7);
  putIn(R, pokerChips(), 0.4, 0.79, -2.0); putIn(R, pokerChips(), CARD_T[0] + 0.1, 0.79, CARD_T[2] + 0.1, 1); putIn(R, pokerChips(), POKER_T[0] - 0.1, 0.79, POKER_T[2] + 0.1, 2);
  table(b, DRINK_T[0], DRINK_T[2], 0.5, false, DRINK_CHAIRS); for (const [dx, dz] of [[-0.2, 0.15], [-0.15, -0.2], [0.1, 0.0]]) putIn(R, keep(glass()), DRINK_T[0] + dx, 0.79, DRINK_T[2] + dz); putIn(R, keep(bottle()), DRINK_T[0] + 0.1, 0.79 + 0.26, DRINK_T[2] + 0.2, 1, 0.9);
  for (const [dx, dz] of [[-0.3, 0.2], [0.25, 0.3]]) putIn(R, keep(glass()), POKER_T[0] + dx, 0.79, POKER_T[2] + dz);
  // Hank + Doc's barrel by the archway: a standing table with their glasses + a bottle
  putIn(R, keep(barrel()), BARREL_T[0], 0, BARREL_T[2], 0.7); for (const [dx, dz] of [[-0.12, 0.05], [0.13, -0.04]]) putIn(R, keep(glass()), BARREL_T[0] + dx, P.SIDE_TOP, BARREL_T[2] + dz);
  putIn(R, keep(bottle()), BARREL_T[0] + 0.02, P.SIDE_TOP, BARREL_T[2] - 0.12, 0.4, 0.9);
  for (const [x, z] of [[0.6, -2.3], [1.5, -8.8]]) putIn(R, glass(), x, 0.79, z);
  putIn(R, keep(piano()), S.x0 + 0.05, 0, 3.7, Math.PI / 2); // front-left (the stairs took the right front)
  putIn(R, keep(stove(S.h - 1.2)), 2.9, 0, -5.0);
  for (const [x, z] of [[3.5, -10.0], [-1.2, 3.9]]) putIn(R, barrel(), x, 0, z, x);
  putIn(R, keep(frame("lady", 0.9, 0.6, paintingDraw("lady"), true)), S.x1 - 0.08, 2.3, -6.0, -Math.PI / 2);
  poster(R, "posterS1", S.x1 - 0.07, 2.0, -12.0, -1, 0, { lines: [["big", "WANTED"], ["sub", "DEAD OR ALIVE"], ["photos", ""], ["name", "\"SNAKE-EYE\" McCOY"], ["body", "For the robbery of the Overland stage near Dry Fork and the shooting of its driver. Age about 35; height 5 ft. 10 in.; dark hair; has lost his left eye and wears a patch; a scar on the right cheek; speaks soft and cheats at cards."], ["huge", "$200 REWARD"], ["sign", "W. B. CASEY,"], ["title", "Sheriff, Red Butte."]], photos: ["patch"], seed: 11 });
  poster(R, "posterS2", 3.2, 2.0, S.z0 + 0.13, 0, 1, { lines: [["big", "HORSE THIEVES"], ["sub", "WANTED!"], ["nameS", "Ezra Pike,"], ["body", "Age about 28; height 5 ft. 8 in.; full beard, light hair; wore a buckskin coat and a grey hat."], ["nameS", "Jim Tully,"], ["body", "Age about 22; small and slight; smooth face; wore a red flannel shirt and high boots."], ["ital", "Stole a sorrel mare and a bay gelding from the livery on Main Street. Arrest the above parties and notify"], ["sign", "W. B. CASEY,"], ["title", "Sheriff."], ["date", "Red Butte, April 9th, 1881."]], seed: 23 });
  // ---- the back hall: posters (the BANK ROBBER one beside the stool), sconces, a crate stack, hooks with hats
  poster(R, "posterRob", 0.5, 1.85, H.z0 + 0.08, 0, 1, { lines: [["huge", "$500 REWARD!"], ["sub", "BANK ROBBERY!"], ["ital", "The above reward will be paid for the arrest and delivery to the Sheriff of"], ["name", "THE MASKED MAN"], ["body", "who on the night of the 14th inst. entered the vault of the PECOS BANK and carried off its money in a canvas sack. He wore a black mask and a slouch hat, and is believed to be still in town. Saloon keepers and liverymen will please take notice."], ["rule", ""], ["sign", "J. T. HOLLIS,"], ["title", "Cashier, Pecos Bank."], ["date", "Red Butte, June 15th, 1881."]], seed: 37 }, 0.56); // beside his head (A1c)
  poster(R, "posterH2", 2.2, 2.25, H.z1 - 0.2, 0, -1, { lines: [["huge", "$150 REWARD!"], ["ital", "will be paid for the arrest of"], ["photos", ""], ["name", "DUTCH HENRY VANCE,"], ["body", "who ran off forty head of cattle bearing the Bar-K brand. Age about 40; height 6 ft.; heavy mustache, sandy hair; rides a grey horse with a split ear."], ["sign", "BAR-K CATTLE CO."], ["date", "Red Butte, May 2d, 1881."]], photos: ["mustache"], seed: 51 });
  poster(R, "posterH3", H.x1 - 0.08, 1.9, -17.8, -1, 0, { lines: [["big", "NOTICE!"], ["sub", "ORDINANCE No. 9."], ["huge", "THE CARRYING OF"], ["name", "FIRE ARMS"], ["sub", "STRICTLY PROHIBITED"], ["body", "within the limits of this town. All persons arriving armed will leave their pistols, rifles and knives at the Sheriff's office, to be returned on leaving town. Any person violating this ordinance shall be fined not less than five nor more than twenty-five dollars."], ["ital", "By order of the Town Council."], ["sign", "W. B. CASEY, Sheriff."], ["date", "Red Butte, Jan. 1st, 1881."]], paper: "#ece0c0", seed: 64 }, 0.46);
  for (let i = 0; i < 3; i++) b.add(boxGeo(V(H.x1 - 0.9 + i * 0.05, i * 0.5, -17.2 - i * 0.04), V(H.x1 - 0.3 + i * 0.05, (i + 1) * 0.5 - 0.02, -16.6 - i * 0.04), 0.5), lam("crate", () => ({ map: tx("stair_planks_diff", 1), color: "#d9a874" })));
  // ---- the bathroom: the door (pivot on its hinge edge), washstand + crank box, basin + pitcher, mirror, lamp, tub, privy
  const D0 = ROOM.DOOR[0], D1 = ROOM.DOOR[1], DH = 2.1;
  wallX(H.x0, D0, H.z0, 0, H.h, paintM); wallX(D1, H.x1, H.z0, 0, H.h, paintM); wallX(D0, D1, H.z0, DH, H.h, paintM);
  b.add(boxGeo(V(D0 - 0.1, 0, H.z0 - 0.09), V(D0, DH + 0.1, H.z0 + 0.09), T), darkM); b.add(boxGeo(V(D1, 0, H.z0 - 0.09), V(D1 + 0.1, DH + 0.1, H.z0 + 0.09), T), darkM);
  b.add(boxGeo(V(D0 - 0.1, DH, H.z0 - 0.09), V(D1 + 0.1, DH + 0.12, H.z0 + 0.09), T), darkM); // frame
  const door = keep(plankDoor(D1 - D0, DH - 0.03, 0.6, [1.2, 1.75]), "bellDoor"); putIn(R, door, D0, 0.01, H.z0 - 0.02); // #202 the crack mid-plank
  { const bolt = new THREE.Group(); bolt.name = "bolt"; door.add(bolt); add(bolt, RB(0.16, 0.022, 0.018, 0.004), iron(), [0.68, 1.05, -0.05]); add(bolt, new THREE.SphereGeometry(0.014, 10, 8), brass(), [0.66, 1.075, -0.05]);
    add(door, RB(0.2, 0.05, 0.008, 0.003), iron(), [0.66, 1.05, -0.04]); add(door, RB(0.05, 0.08, 0.008, 0.003), iron(), [0.7, 1.16, -0.04]); add(door, RB(0.008, 0.024, 0.01, 0.002), darkM, [0.7, 1.16, -0.046], [0, 0, 0], 0); } // the bolt, its plate, the keyhole escutcheon
  b.add(boxGeo(V(D1 + 0.01, 1.02, H.z0 - 0.09), V(D1 + 0.05, 1.08, H.z0 - 0.07)), darkM); // the bolt's keeper on the jamb
  shell(new THREE.PlaneGeometry(0.86, 0.22).translate((D0 + D1) / 2, DH + 0.3, H.z0 + 0.1), new THREE.MeshLambertMaterial({ map: canvasTex(1024, 256, signDraw("BATHROOM", "#efe2c0", "#3a2418")) })); // #143 the sign at the entrance
  const ws = keep(washstand(1.1)); putIn(R, ws, B.x1 - 0.02, 0, -21.4, -Math.PI / 2); // back on the right wall, front toward -x
  const boxClean = keep(crankBox(false, 0)), boxDirty = keep(crankBox(true, 0));
  for (const bx of [boxClean, boxDirty]) putIn(R, bx, P.BOX[0], P.BOX[1], P.BOX[2], Math.PI); // the crank faces into the room (-x)
  putIn(R, keep(basinPitcher()), -3.7, 1.1, B.z0 + 0.3); // on the towel cabinet: off the washstand, so nothing stands between the lens and the padlock (#116)
  putIn(R, keep(frame("mirrorB", 0.36, 0.5, (c) => { const W = c.canvas.width, H = c.canvas.height, g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#c8ced2"); g.addColorStop(0.5, "#8a949c"); g.addColorStop(1, "#5a646c"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,0.28)"; c.beginPath(); c.moveTo(W * 0.15, 0); c.lineTo(W * 0.32, 0); c.lineTo(W * 0.12, H); c.lineTo(0, H); c.fill(); c.fillStyle = "rgba(255,255,255,0.15)"; c.fillRect(W * 0.42, 0, W * 0.05, H);
    const e = c.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, H * 0.7); e.addColorStop(0, "rgba(60,50,40,0)"); e.addColorStop(1, "rgba(60,50,40,0.6)"); c.fillStyle = e; c.fillRect(0, 0, W, H); // worn silvering at the edges
    for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(50,40,30,0.35)"; c.beginPath(); c.arc((i * 137) % W, ((i * 89) % 40) + (i % 2 ? H - 40 : 0), 2 + (i % 4), 0, 7); c.fill(); } })), B.x1 - 0.08, 1.6, -21.6, -Math.PI / 2);
  putIn(R, keep(lantern()), B.x1 - 0.2, 1.62, -20.45, 0, 1.4); b.add(boxGeo(V(B.x1 - 0.34, 1.56, -20.58), V(B.x1 - 0.06, 1.62, -20.32)), darkM); // on a wall shelf (#147: off the lock lens's line)
  putIn(R, keep(tinTub()), -2.7, 0, -24.4); b.add(boxGeo(V(-4.0, 0, B.z0 + 0.1), V(-3.4, 1.1, B.z0 + 0.5), T), darkM); // tub + a towel cabinet
  b.add(boxGeo(V(-5.3, 0.45, -24.9), V(-4.3, 0.5, -24.5), T), darkM); for (const x of [-5.2, -4.4]) b.add(boxGeo(V(x - 0.03, 0, -24.85), V(x + 0.03, 0.45, -24.55)), darkM); // a bench
  for (const z of [-23.0, -22.2]) b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8).rotateX(Math.PI / 2).translate(B.x0 + 0.1, 1.25, z), darkM); // towel pegs
  putIn(R, keep(privy(1.3)), B.x0 + 0.06, 0, -21.6, Math.PI / 2);
  b.add(boxGeo(V(B.x0 + 0.06, 1.7, -23.2), V(B.x0 + 0.3, 1.74, -22.4), T), darkM); // a shelf with a soap dish
  // ---- the sheriff's corner: stool, the barrel side table with the tin + rag + his glass + bottle
  const stoolO = putIn(R, keep(stool()), P.STOOL3D[0], 0, P.STOOL3D[2], 0, P.STOOL_K);
  putIn(R, keep(barrel()), P.SIDE[0], 0, P.SIDE[2], 0.4);
  const glassSide = putIn(R, keep(glass()), P.SIDE[0] - 0.12, P.SIDE_TOP, P.SIDE[2] + 0.05); // he picks it up on "ten years" (244)
  // the picture left of the bathroom door: shaken off its nail by the slam (#116), posed in poseSet (a group so it turns about its centre)
  const pic = putIn(R, keep(frame("hallPic", 0.44, 0.32, paintingDraw("hunt"), true)), PIC[0], PIC[1], PIC[2]);
  b.add(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 6).rotateX(Math.PI / 2).translate(PIC[0], PIC[1] + 0.2, H.z0 + 0.08), darkM); // its nail

  // ---- light: warm practicals (pools) + their glowing fixtures
  for (const z of [-3.0, -10.0]) { putIn(R, keep(chandelier(0.6)), 0, S.h - 2.2, z); lamp(0, S.h - 2.3, z, "#ffd6a0", 4.6, 10); }
  for (const z of [-0.5, -5.5, -10.5]) { putIn(R, keep(lantern()), -2.4, 2.75, z, 0, 1.4); lamp(-2.4, 2.7, z, "#ffdcae", 2.0, 4.6); } // over the bar
  lamp(-3.7, 1.5, -6.0, "#ffe0b4", 0.9, 3.5); // back-bar glow on the bottles
  lamp(2.9, 0.6, -4.6, "#ffb070", 1.2, 2.8); // the stove's mouth
  
  for (const x of [-0.6, 2.8]) { putIn(R, keep(lantern()), x, 2.35, H.z0 + 0.22, 0, 1.3); lamp(x, 2.35, H.z0 + 0.45, "#ffdaa8", 2.2, 4.2); } // hall sconces
  lamp(-2.2, 2.2, -16.6, "#ffdaa8", 1.2, 3.2); // the opening, hall side
  lamp(B.x1 - 0.9, 1.9, -20.6, "#ffdcae", 1.6, 4.0); /* #180 was 4.0 on the wall: the back wall glowed */ lamp(-1.7, 1.6, -21.3, "#ffe6c4", 1.6, 2.2); lamp(-2.8, 2.6, -22.6, "#ffe0b8", 1.2, 4.5); // + a soft fill on the box face // the bathroom's kerosene lamp
  lamp(-3.6, 1.8, B.z0 + 0.6, "#ffc890", 0.9, 3.2); // the window's sunset spill
  buildSaloon2({ R, b, shell, lamp, keep, putIn }, m, S, wallX, wallZ);
  // ---- the spotlight stage (#142): its own dark place: a black velvet drum round a plank floor disc, the box on a stool in one
  // hard beam from above (a SpotLight + a soft volumetric cone + motes); nothing else in the world can be seen from in here
  // #158 "doesn't match the refs": a theatre now: red velvet curtains hung in deep folds all round (lit by the spot, black in the
  // folds), a gold fringe, a polished plank stage, dust motes turning in the beam, the light banging on after the dissolve
  const velvet = M("velvet", () => new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, color: new THREE.Color(0.62, 0.6, 0.6), map: (() => { const t = canvasTex(1024, 512, (c) => {
    for (let x = 0; x < 1024; x++) { const u = x / 1024, fold = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 18) * (0.75 + 0.25 * Math.sin(u * 47)), l = 0.18 + 0.82 * fold ** 1.6;
      c.fillStyle = "rgb(" + Math.round(150 * l + 12) + "," + Math.round(22 * l + 6) + "," + Math.round(30 * l + 10) + ")"; c.fillRect(x, 0, 1, 512); }
    const sh = c.createLinearGradient(0, 0, 0, 512); sh.addColorStop(0, "rgba(10,2,4,0.55)"); sh.addColorStop(0.35, "rgba(10,2,4,0)"); c.fillStyle = sh; c.fillRect(0, 0, 1024, 512);
    c.fillStyle = "#c89a3a"; c.fillRect(0, 488, 1024, 10); for (let x = 0; x < 1024; x += 6) { c.fillStyle = x % 12 ? "#a87a26" : "#e0b450"; c.fillRect(x, 498, 3, 14); } }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; })() }));
  { const drum = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 7, 48, 1, false), velvet); drum.position.set(STG[0], 3.4, STG[2]); drum.name = "bellKeep"; drum.castShadow = true; R.add(drum);
    shell(new THREE.CylinderGeometry(5.9, 5.9, 0.04, 48).translate(STG[0], -0.02, STG[2]), m.floorS); }
  putIn(R, keep(stool()), STG_BOX[0], 0, STG_BOX[2], 0, 1.27);
  const boxShow = keep(crankBox(false, 0, true)); putIn(R, boxShow, STG_BOX[0], STG_BOX[1], STG_BOX[2], Math.PI);
  const spot = new THREE.SpotLight("#ffe6c0", 420, 9, 0.3, 0.55, 2); spot.position.set(STG_BOX[0] + 0.3, 5.2, STG_BOX[2] - 0.4); spot.target.position.set(STG_BOX[0], 0.9, STG_BOX[2]); spot.castShadow = true; R.add(spot); R.add(spot.target);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 1.25, 5.0, 40, 1, true), new THREE.MeshBasicMaterial({ color: "#ffe2b0", transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    alphaMap: canvasTex(16, 256, (c) => { const g2 = c.createLinearGradient(0, 0, 0, 256); g2.addColorStop(0, "#ffffff"); g2.addColorStop(0.8, "#7a7a7a"); g2.addColorStop(1, "#000000"); c.fillStyle = g2; c.fillRect(0, 0, 16, 256); }) }));
  beam.position.set(STG_BOX[0] + 0.15, 2.75, STG_BOX[2] - 0.2); beam.rotation.x = -0.08; beam.name = "bellKeep"; beam.castShadow = false; R.add(beam);
  const stgPool = shell(new THREE.CircleGeometry(1.1, 40).rotateX(-Math.PI / 2).translate(STG_BOX[0], 0.002, STG_BOX[2]), new THREE.MeshBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending,
    alphaMap: canvasTex(128, 128, (c) => { const g2 = c.createRadialGradient(64, 64, 4, 64, 64, 64); g2.addColorStop(0, "#ffffff"); g2.addColorStop(1, "#000000"); c.fillStyle = g2; c.fillRect(0, 0, 128, 128); }) })); stgPool.castShadow = false; stgPool.name = "stgPool"; // the pool on the floor
  { const N = 260, pos = new Float32Array(N * 3), r = (i: number) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); };
    for (let i = 0; i < N; i++) { const h = r(i), a = r(i + 400) * Math.PI * 2, rad = (0.15 + 1.0 * (1 - h)) * Math.sqrt(r(i + 800)); pos.set([STG_BOX[0] + 0.15 + rad * Math.cos(a), 0.2 + h * 4.6, STG_BOX[2] - 0.2 + rad * Math.sin(a)], i * 3); }
    const g3 = new THREE.BufferGeometry(); g3.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const motes = new THREE.Points(g3, new THREE.PointsMaterial({ color: "#fff0d0", size: 0.012, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); motes.name = "stgMotes"; motes.frustumCulled = false; R.add(motes); }
  // ---- the whisky glass in his hand (#100 #138): a real tumbler; the whisky is a pivot that keeps its surface near level as the
  // glass tips, drains as he drinks and sloshes when it stops
  const handGlass = new THREE.Group(); handGlass.name = "bellKeep"; handGlass.scale.setScalar(2.2); R.add(handGlass); // CORE §5: props drawn big (the cartoon head is ~0.6 m)
  add(handGlass, new THREE.LatheGeometry([[0, 0], [0.036, 0], [0.038, 0.004], [0.043, 0.088], [0.04, 0.088], [0.035, 0.014], [0, 0.014]].map(([x, y]) => new THREE.Vector2(x, y)), 32), glassM(), [0, 0, 0], [0, 0, 0], 0);
  // #152 "the liquid is going out of the glass": the whisky is the glass's inside section in the picture plane (the glass only
  // ever turns in that plane), cut by a WORLD-level surface at the height that keeps its volume: it can never leave the glass
  const liq = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: "#b8691f", transparent: true, opacity: 0.9, depthWrite: false })); liq.name = "liq"; liq.renderOrder = 2; handGlass.add(liq);
  const liqTop = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: "#f4c06a", transparent: true, opacity: 0.95, depthWrite: false })); liqTop.name = "liqTop"; liqTop.renderOrder = 3; handGlass.add(liqTop);
  // the glass read as nothing round a floating whisky "diamond" (#152): the tumbler is always square to the lens, so it gets a
  // drawn ink outline (the cast's plum), a faint glass fill and a white streak, all flat in its own plane
  { const tr = (w0: number, w1: number, y0: number, y1: number) => [new THREE.Vector2(-w0, y0), new THREE.Vector2(w0, y0), new THREE.Vector2(w1, y1), new THREE.Vector2(-w1, y1)];
    const ring = new THREE.Shape(tr(0.039, 0.046, -0.002, 0.09)); ring.holes.push(new THREE.Path(tr(0.034, 0.041, 0.012, 0.084)));
    const flat = (geo: THREE.BufferGeometry, col: string, op: number, ro: number, z: number) => { const me = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, toneMapped: false })); me.position.z = z; me.renderOrder = ro; handGlass.add(me); return me; };
    flat(new THREE.ShapeGeometry(new THREE.Shape(tr(0.036, 0.043, 0, 0.088))), "#dfeef4", 0.22, 1, -0.002); // the glass body
    flat(new THREE.ShapeGeometry(ring), "#efe8dc", 0.55, 4, 0.001); // its thick walls + base, catching the lamp
    const ol = new THREE.Shape(tr(0.045, 0.052, -0.007, 0.094)); ol.holes.push(new THREE.Path(tr(0.039, 0.046, -0.002, 0.09)));
    flat(new THREE.ShapeGeometry(ol), "#241726", 1, 5, 0.002); // the ink
    flat(new THREE.PlaneGeometry(0.006, 0.06).translate(-0.026, 0.05, 0), "#ffffff", 0.7, 6, 0.003); } // the streak
  // ---- the wipe (#160): a real crumpled cloth under his fist, riding the rag point (story.ts wipeAt)
  const handRag = putIn(R, keep(ragProp(true)), 0, -5, 0, 0, 1.05); handRag.name = "handRag";
  // ---- the bank sack the robber carries in the chase cutaway (20)
  const chaseSack = putIn(R, keep(moneySack()), 0, 0, 30, 0, 0.75);
  // ---- the stage's strong vignette (#142): a soft dark iris held in front of the lens (poseSet), clear centre, near-black corners
  const vig = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#0a0609", transparent: true, depthTest: false, depthWrite: false, fog: false,
    alphaMap: canvasTex(128, 128, (c) => { const g2 = c.createRadialGradient(64, 64, 0, 64, 64, 64); g2.addColorStop(0, "#000000"); g2.addColorStop(0.36, "#000000"); g2.addColorStop(0.72, "#dcdcdc"); g2.addColorStop(1, "#ffffff"); c.fillStyle = g2; c.fillRect(0, 0, 128, 128); }) }));
  vig.renderOrder = 999; vig.name = "bellKeep"; vig.castShadow = false; vig.frustumCulled = false; R.add(vig);
  // #157 the stage is BLACK through the dissolve into it (no ghost of the stool over the five), until the spotlight bangs on
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#050304", transparent: true, depthTest: false, depthWrite: false, fog: false }));
  cover.renderOrder = 1000; cover.name = "stgCover"; cover.frustumCulled = false; vig.add(cover); cover.scale.set(1.2, 1.2, 1);
  // ---- R10 (#194): the sheriff's office + cell (office.ts, far off at x 27..33, z -43.5..-37) and the 3D handcuffs
  const office = buildOffice({ R, b, m: { floorH: m.floorH, ceil: ceilM, wain: wainM, barTop: cherryM, barBody: barBodyM, dark: darkM, plaster: plasterM }, shell, lamp, putIn, keep });
  const cuffs = buildCuffs(R);
  b.build(R);
  // see-through glass, sky backdrops and lamp chimneys must not block the sun
  R.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh) { const mt = me.material as THREE.Material; if (mt.transparent || (mt as THREE.MeshBasicMaterial).isMeshBasicMaterial) me.castShadow = false; } });
  for (const L of lights) { L.intensity *= 2.4; L.distance *= 0.9; } // the practicals carry the room now: brighter, tighter pools (dark between them)
  const fx = buildFx(R);
  return { door, boxClean, boxDirty, stool: stoolO, front: [], lights, fx, pic, glassSide, boxShow, beam, spot, handGlass, chaseSack, lightI: lights.map((L) => L.intensity), vig, office, cuffs };
};

/** the whisky's section in the glass's own plane (x across, y up its axis; inside x +-0.034, y 0.015..0.084): the part below a
 *  surface that is level in the WORLD (the glass is turned by `tilt` in the picture plane) + `slosh`, at the height that holds
 *  `level` of the glass; and a thin bright band along that surface */
const whisky = (tilt: number, slosh: number, level: number) => {
  type Q = [number, number];
  const R: Q[] = [[-0.034, 0.015], [0.034, 0.015], [0.034, 0.084], [-0.034, 0.084]], a = tilt - slosh, ux = Math.sin(a), uy = Math.cos(a);
  /** keep the part of P where sg * (p . u - c) <= 0 */
  const clip = (P: Q[], c: number, sg = 1) => { const out: Q[] = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], dp = sg * (p[0] * ux + p[1] * uy - c), dq = sg * (q[0] * ux + q[1] * uy - c);
    if (dp <= 0) out.push(p); if (dp * dq < 0) { const k = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } } return out; };
  const area = (P: Q[]) => Math.abs(P.reduce((s2, p, i) => { const q = P[(i + 1) % P.length]; return s2 + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const ds = R.map((p) => p[0] * ux + p[1] * uy), A = area(R) * Math.max(0.01, Math.min(1, level));
  let lo = Math.min(...ds), hi = Math.max(...ds); for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (area(clip(R, mid)) < A) lo = mid; else hi = mid; }
  const c = (lo + hi) / 2, body = clip(R, c), band = clip(body, c - 0.004, -1);
  const geo = (P: Q[]) => new THREE.ShapeGeometry(new THREE.Shape((P.length > 2 ? P : [[0, 0], [1e-5, 0], [0, 1e-5]] as Q[]).map(([x, y]) => new THREE.Vector2(x, y))));
  return { body: geo(body), top: geo(band) };
};

export const poseSet = (S: BellSet, id: number, f: number, _t: number, cam: THREE.PerspectiveCamera) => {
  S.door.rotation.y = doorOpen(f); // + = swings into the bathroom (-z)
  const dirty = polishAt(f) > 0.5;
  S.boxClean.visible = !dirty; S.boxDirty.visible = dirty;
  const crank = crankAt(f);
  for (const bx of [S.boxClean, S.boxDirty]) bx.traverse((o) => { if (o.type === "Group" && o.parent === bx && o.children.some((c) => c.name === "knob")) o.rotation.x = crank; });
  // the hasp + padlock (story.ts haspAt / lockAt: the hasp drops under gravity, the lock rides his hand, clicks, swings)
  const th = haspAt(f), L = lockAt(f), lp = [-(L.p[0] - P.BOX[0]), L.p[1] - P.BOX[1], -(L.p[2] - P.BOX[2])]; // world -> box (turned pi)
  for (const bx of [S.boxClean, S.boxDirty]) for (const c of bx.children) {
    if (c.name === "hasp") c.rotation.x = th;
    if (c.name === "padlock") { c.position.set(lp[0], lp[1], lp[2]); c.rotation.set(L.out, L.tw, L.side); const body = c.getObjectByName("lockBody"); if (body) body.position.y = -0.016 * L.open; }
  }
  const pq = picAt(f); S.pic.position.set(...pq.p); S.pic.rotation.set(pq.rx, 0, pq.rz);
  S.glassSide.visible = f < 252; // then it is in his hand (the 3D glass below)
  // lamp flames flicker a little, each on its own (#136 "no dynamics"): +-6 %, never in step
  S.lights.forEach((L, i) => { L.intensity = S.lightI[i] * (1 + 0.035 * Math.sin(f * 0.53 + i * 2.1) + 0.025 * Math.sin(f * 1.37 + i * 0.7)); });
  // the bolt on the bathroom door's inside face
  { const bolt = S.door.getObjectByName("bolt"); if (bolt) bolt.position.x = 0.07 * boltAt(f); }
  // the stage box (#142): lid, bell rise + swing, the clapper lagging the swing, the self-turning handle; the beam pulses on the ring
  { const L = lidAt(f), bl = bellAt(f), lid = S.boxShow.getObjectByName("lid"), bell = S.boxShow.getObjectByName("bell"), cl = S.boxShow.getObjectByName("clapper");
    if (lid) lid.rotation.x = L; if (bell) { bell.position.y = 0.37 + bl.rise; bell.rotation.z = bl.swing; } if (cl) cl.rotation.z = -1.6 * bl.swing;
    S.boxShow.traverse((o) => { if (o.type === "Group" && o.parent === S.boxShow && o.children.some((c) => c.name === "knob")) o.rotation.x = stageCrank(f); });
    const ring = f >= 635 && f < 660 ? Math.exp(-(f - 635) / 8) : 0, on = spotOn(f); (S.beam.material as THREE.MeshBasicMaterial).opacity = (0.3 + 0.15 * ring) * on; S.spot.intensity = 420 * (1 + 0.5 * ring) * on;
    S.boxShow.position.y = STG_BOX[1] + boxHop(f);
    const cv = S.vig.getObjectByName("stgCover") as THREE.Mesh | undefined; if (cv) { const o = f < 515 ? 1 : f < 517 ? 1 - (f - 515) / 2 : 0; cv.visible = o > 0.01; (cv.material as THREE.MeshBasicMaterial).opacity = o; }
    const pool = S.beam.parent?.getObjectByName("stgPool") as THREE.Mesh | undefined; if (pool) (pool.material as THREE.MeshBasicMaterial).opacity = 0.22 * on;
    const motes = S.beam.parent?.getObjectByName("stgMotes") as THREE.Points | undefined; if (motes) { motes.visible = id === 21; motes.rotation.y = f * 0.004; motes.position.y = 0.06 * Math.sin(f * 0.02); (motes.material as THREE.PointsMaterial).opacity = 0.8 * Math.min(1, on); } }
  // the whisky glass in his hand (shot 5, before his POV): his card is at the stool, pulled SIT_PULL toward the lens; a card point
  // -> the world along the same homothety world.ts applies, then a hair nearer the lens so it sits in front of his fingers
  S.handGlass.visible = id === 5 && f < 362;
  if (S.handGlass.visible) {
    const s = sipAt(f), at = new THREE.Vector3(P.STOOL[0], 0, P.STOOL[2]), right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); right.y = 0; right.normalize();
    const w0 = at.clone().addScaledVector(right, (s.c[0] - 300) * SU).add(new THREE.Vector3(0, (975 - s.c[1]) * SU, 0));
    const D = cam.position.distanceTo(at), k = Math.max(0.2, (D - SIT_PULL) / D), w = cam.position.clone().add(w0.sub(cam.position).multiplyScalar(k));
    w.add(cam.position.clone().sub(w).normalize().multiplyScalar(0.06));
    S.handGlass.position.copy(w); S.handGlass.quaternion.copy(cam.quaternion); S.handGlass.rotateZ(s.tilt); S.handGlass.translateY(0.03); // tips in the picture plane, rim toward his mouth; his fingers show under its base
    const sec = whisky(s.tilt, s.slosh, s.level);
    (S.handGlass.getObjectByName("liq") as THREE.Mesh).geometry.dispose(); (S.handGlass.getObjectByName("liq") as THREE.Mesh).geometry = sec.body;
    (S.handGlass.getObjectByName("liqTop") as THREE.Mesh).geometry.dispose(); (S.handGlass.getObjectByName("liqTop") as THREE.Mesh).geometry = sec.top;
  }
  // the stage vignette: 0.3 m before the lens, centred on the PICTURE (the level lens is shifted: projection e[9]), 1.25x the frame
  S.vig.visible = id === 21;
  if (S.vig.visible) { const pc = cam as THREE.PerspectiveCamera, d = 0.3, hh = d * Math.tan(THREE.MathUtils.degToRad(pc.fov) / 2), e9 = pc.projectionMatrix.elements[9];
    S.vig.position.copy(pc.localToWorld(new THREE.Vector3(0, e9 * hh, -d))); S.vig.quaternion.copy(pc.quaternion); S.vig.scale.set(2 * hh * pc.aspect * 1.25, 2 * hh * 1.25, 1); }
  { const rag = S.chaseSack.parent?.getObjectByName("handRag"); if (rag) { const r8 = id === 15 && f < RAG_DIP + 3; rag.visible = (id === 7 && f >= 688 && f < 716) || r8;
      if (rag.visible && !r8) { const w = wipeAt(Math.min(f, 713)); rag.position.set(w[0], w[1] - 0.012, w[2]); rag.position.add(cam.position.clone().sub(rag.position).normalize().multiplyScalar(0.03)); rag.rotation.set(0.3 * Math.sin(f * 0.4), f * 0.62, 0.2 * Math.cos(f * 0.5)); }
      if (r8) { const w = ragAt(f); rag.position.set(w[0], w[1] - 0.012, w[2]); rag.position.add(cam.position.clone().sub(rag.position).normalize().multiplyScalar(0.03)); rag.rotation.set(0.3, 0.6 + 0.1 * Math.sin(f * 0.25), 0.15); } } } // R8: the clean rag in his fist until it goes into the polish
  // #167 the batwings: an idle draught sway; the lens flying out over them (18) kicks them into a damped swing on their springs
  for (const [nm, sg] of [["batwingL", 1], ["batwingR", -1]] as [string, number][]) { const g = S.chaseSack.parent?.getObjectByName(nm); if (!g) continue;
    const fp = 1972, kick = f >= fp ? 0.95 * Math.exp(-(f - fp) / 14) * Math.sin((f - fp) * 0.32 + 0.3) : 0;
    g.rotation.y = (sg > 0 ? 0 : Math.PI) + sg * (0.035 * Math.sin(f * 0.05 + sg) + kick); }
  // the robber's sack in the chase (20): in his trailing hand, swinging with his stride
  S.chaseSack.visible = id === 20;
  if (S.chaseSack.visible) { const r = chaseRobber(f), sw = Math.sin(f * 0.9); S.chaseSack.position.set(r[0] - 0.32, 0.52 + 0.04 * Math.abs(sw), r[2] - 0.12); S.chaseSack.rotation.set(0.2 * sw, f * 0.05, 0.35 + 0.25 * sw); }
  void ph;
  // the stool creaks under him as he plops down on "so fat" (190-218): one leg gives a little, the seat tips and settles
  S.stool.rotation.z = f >= 252 ? 0.025 : 0; S.stool.position.y = f >= 252 ? -0.012 : 0; // it gave a little under him (he sat down off screen, in the cutaway)
  poseOffice(S.office, f); poseCuffs(S.cuffs, id, f, cam);
  poseFx(S.fx, id, f, cam);
};
