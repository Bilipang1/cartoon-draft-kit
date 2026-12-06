// Scene 05 (storyboard s11-s14), f863-1123: "So the second the last gun starts coughing like it's about to die, the officer
// blows his whistle and his men charge the hill. But the partner hands the soldier the trigger and pees into the gun himself."
// s11: our gun close and low, the flashes stutter, two black puffs on "coughing", P slaps it. s12: O blows the whistle.
// s13: from the grass on our slope, his men run up at the lens. s14: framing A again: the two men swap places.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, framed, claim, body, headOf, union } from "../../_fast/shots";
import { put, gait } from "../../../engine/act";
import { A, mir, PUSH_L, PUSH_R, REST_L, REST_R, ONE_UP } from "../../../engine/arms";
import type { V3 } from "../../../engine/math";
import { NOINK } from "../../../engine/ink";
import type { World } from "../world";
import { SUN_S, MARK, seg, lerp, hop, h, fire, pee, hip, worldOf } from "../world";
import { G, P, O, F, M } from "../people";

const FLY = { l: A([-0.2, 0.45], [-0.05, 0.72], "fist"), r: mir(A([-0.2, 0.45], [-0.05, 0.72], "fist")) };
const GUNBOX = { c: [0, 1.32, -1.05] as V3, s: [0.3, 0.35, 1.4] as V3 };
/** note #363: G runs dry (f866-886), so the gun stutters and comes to LIFE: it stands up on two legs on "starts" (f893-901),
 *  eyes and a hand pop out, it coughs into its own fist on "coughing" (f910, 917, 926), and sags "like it's about to die" */
const firing = (f: number) => f < 888 || (f >= 894 && f < 898);
const COUGHS = [910, 917, 926];
const bump = (f: number, c: number, d = 6) => { const a = f - c; return a < 0 || a > d ? 0 : Math.sin((Math.PI * a) / d); };
const backOut = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
const ALIVE = 893;
const coughAt = (f: number) => COUGHS.reduce((a, c, k) => a + bump(f, c) * (k === 2 ? 1.5 : 1), 0);
/** how far the gun has stood up (m) and its barrel pitch (rad, + = muzzle up) */
const riseAt = (f: number) => 0.4 * backOut(seg(f, ALIVE, 901)) - 0.04 * coughAt(f) - 0.22 * seg(f, 934, 956);
const pitchAt = (f: number) => 0.1 * seg(f, ALIVE, 901) - 0.12 * coughAt(f) - 0.32 * seg(f, 934, 956);
const faceAt = (f: number): Face => (f >= 934 ? "dizzy" : COUGHS.some((c) => f >= c - 1 && f < c + 5) ? "cough" : "open");
type Face = "open" | "cough" | "dizzy";
const INK = "#241726", LIMB = "#22264f";
const faceTex = (kind: Face) => { // a cartoon face for the gun, drawn like the cast's (plum ink, white eyes)
  const c = document.createElement("canvas"); c.width = 320; c.height = 256; const x = c.getContext("2d")!;
  x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = INK; x.lineWidth = 12;
  for (const cx of [100, 220]) {
    if (kind === "open") {
      x.fillStyle = "#fffdf6"; x.beginPath(); x.ellipse(cx, 104, 50, 60, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      x.fillStyle = INK; x.beginPath(); x.arc(cx + (cx < 160 ? 10 : -10), 114, 17, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.moveTo(cx - 40, cx < 160 ? 26 : 34); x.lineTo(cx + 40, cx < 160 ? 34 : 26); x.stroke(); // worried brows
    } else { x.fillStyle = "#fffdf6"; x.beginPath(); x.ellipse(cx, 104, 46, 42, 0, 0, Math.PI * 2); x.fill(); } // white under the shut / X eyes so they read on the dark muzzle
    if (kind === "open") { /* drawn above */ } else if (kind === "cough") {
      const d = cx < 160 ? 1 : -1; x.beginPath(); x.moveTo(cx - 34 * d, 76); x.lineTo(cx + 26 * d, 104); x.lineTo(cx - 34 * d, 132); x.stroke(); // > <
    } else { for (const [a, b] of [[-1, 1], [1, 1]]) { x.beginPath(); x.moveTo(cx - 30 * a, 74); x.lineTo(cx + 30 * a, 134); x.stroke(); void b; } } // X X
  }
  if (kind === "cough") { x.fillStyle = "#5a1a2a"; x.beginPath(); x.ellipse(160, 210, 44, 34, 0, 0, Math.PI * 2); x.fill(); x.stroke(); }
  else if (kind === "dizzy") { x.beginPath(); x.moveTo(110, 208); for (let i = 0; i <= 6; i++) x.lineTo(110 + i * 17, 208 + (i % 2 ? 10 : -10)); x.stroke(); x.fillStyle = "#e86a7a"; x.beginPath(); x.ellipse(176, 226, 16, 20, 0, 0, Math.PI * 2); x.fill(); x.stroke(); }
  else { x.beginPath(); x.moveTo(132, 214); x.quadraticCurveTo(160, 200, 188, 214); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** a stick limb from a to b (unit-height cylinder stretched) */
const limb = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { V2.subVectors(b, a); const l = V2.length(); m.position.copy(a).addScaledVector(V2, 0.5); m.quaternion.setFromUnitVectors(UP, V2.normalize()); m.scale.set(1, Math.max(0.001, l), 1); };
/** the charge: rows of men 70 m down our slope running up at 5 m/s */
const RUNZ0 = -72, VRUN = 0.17;
const runD = (g: number) => VRUN * Math.max(0, g - 998);
/** s14: P stands and steps west of the gun, G hops down to the grips, P climbs onto the parapet on the west side */
const PWEST: V3 = [-0.6, 0, -0.25], PTOP: V3 = [-0.72, 1.1, -1.08];
const pAt = (f: number): V3 => f < 1050 ? MARK.P : f < 1062 ? hop(MARK.P, PWEST, 0.1, seg(f, 1050, 1062)) : f < 1066 ? PWEST : hop(PWEST, PTOP, 0.7, seg(f, 1066, 1080));
const gAt = (f: number): V3 => f < 1052 ? MARK.Gtop : hop(MARK.Gtop, MARK.P, 0.4, seg(f, 1052, 1066));
type Own = { whistle: THREE.Mesh; face: THREE.Mesh; faces: Record<Face, THREE.Texture>; arm: THREE.Mesh; fist: THREE.Mesh; legs: THREE.Mesh[]; feet: THREE.Mesh[] };

export const scene: Scene<World, Own> = {
  n: 5,
  shots: [
    { id: 11, a: 863, b: 959, light: "day", place: "gun", join: "dissolve" },
    { id: 12, a: 959, b: 998, light: "day", place: "germans", join: "cut" },
    { id: 13, a: 998, b: 1036, light: "day", place: "slope", sunW: SUN_S, join: "dissolve" },
    { id: 14, a: 1036, b: 1124, light: "day", place: "nest", join: "dissolve" },
  ],
  cams: {
    // §2 stillness before a jolt; the first sign of trouble is small and on the thing: push in to the muzzle on the puff
    11: take(
      framed("gun", union(union(GUNBOX, headOf([0, -0.4, -0.05])), { c: [0.62, 1.9, -1.1], s: [0.3, 0.4, 0.3] }), { az: -128, el: 14, k: 0.5, sides: true }, { az: -134, el: 12, k: 0.56, sides: true }, 863, 905), // G's hip in: his stream dies (note #363)
      // note #363: the gun stood up: frame all of it (legs to face), then push in on the coughs
      // front 3/4 (lens in front of the muzzle, off to the west): the gun faces us like a character; slow push on the coughs
      claim("alivegun", 905, 959, (f) => { const u = seg(f, 905, 959); return { pos: [lerp(-0.5, -0.38, u), lerp(2.0, 1.85, u), lerp(-4.1, -3.5, u)], look: [0.05, lerp(1.68, 1.55, u), -2.05], fov: 34, roll: 0 }; }, { c: [-0.05, 1.5, -1.55], s: [0.5, 0.8, 0.9] }, 0.2),
    ),
    // §4 a low lens makes a man a threat; §3 the cough and the whistle are an exchange (hard cut)
    12: take(framed("Owhistle", headOf(MARK.O), { az: 6, el: -6, k: 0.22 }, { az: 2, el: -6, k: 0.32 }, 959, 998, 0.15, { face: true })),
    // §4 a low lens makes the charge tower over the viewer, who stands where the hill is
    13: take(framed("charge", (f) => { const z = RUNZ0 + runD(f); return { c: [0, h(0, z) + 1, z - 1.5], s: [11, 2, 5] }; }, { az: 0, el: 4, k: 0.5, sides: true }, { az: 0, el: 2, k: 0.62, sides: true }, 998, 1036, 0.15)),
    // §2 the same framing comes back with one change: the two men have swapped places
    14: take(framed("swap", { c: [-0.05, 1.85, -0.6], s: [2.0, 2.2, 1.3] }, { az: -146, el: 18, k: 0.74 }, { az: -152, el: 14, k: 0.82 }, 1036, 1124)),
  },
  stage: (out, id, f, t, cam) => {
    if (id === 12) {
      put(out, cam, t, O, "O", 3, ...MARK.O, { expr: f > 984 ? "whistle" : "stern", swaps: [984 / 30], arms: f > 978 ? { l: REST_L, r: A([0.3, 0.2], [0.06, -0.24], "grab") } : { l: REST_L, r: REST_R } }, [0, 1]);
      put(out, cam, t, F, "F", 4, ...MARK.F, { expr: "nervous" }, [-1, 0.4]);
      return;
    }
    if (id === 13) {
      for (let i = 0; i < 8; i++) {
        const x = -5 + (i % 4) * 3.2 + 0.7 * Math.sin(i), z = RUNZ0 + runD(f) - 2.4 * Math.floor(i / 4) - 0.6 * Math.sin(i * 1.3);
        put(out, cam, t, M(i), "M" + i, 10 + i, x, h(x, z), z, { ...gait(runD, 998, f, "run", 5, i * 0.13), expr: i % 2 ? "stern" : "shock", arms: { l: PUSH_L, r: PUSH_R } }, [0, 1]);
      }
      return;
    }
    if (id === 11) {
      const slap = seg(f, 932, 936) * (1 - seg(f, 940, 946));
      put(out, cam, t, P, "P", 1, ...MARK.P, { crouch: 0.28, expr: f > 912 ? "shock" : "pained", swaps: [912 / 30], arms: { l: PUSH_L, r: slap > 0 ? A([0.35, -0.05], [0.25, -0.4 + 0.9 * slap], "open") : PUSH_R } }, [0, -1]);
      put(out, cam, t, G, "G", 2, ...MARK.Gtop, { arms: FLY, expr: f > 938 ? "nervous" : "smile_closed", swaps: [938 / 30], headTilt: f > 938 ? 10 : 0 }, [-0.45, -1]);
      return;
    }
    // s14: P holds the grips up to G on "hands" (f1048), swaps with him, climbs up and pees on "pees" (f1090)
    const p = pAt(f), g = gAt(f), pUp = f > 1080;
    put(out, cam, t, P, "P", 1, ...p, { crouch: f < 1050 ? 0.28 : 0, arms: f < 1050 ? { l: ONE_UP, r: mir(ONE_UP) } : pUp && f > 1086 ? FLY : { l: REST_L, r: REST_R },
      expr: f < 1050 ? "grin" : pUp ? "smile_closed" : "stern", swaps: [1050 / 30, 1080 / 30] }, pUp ? [0.45, -1] : f < 1050 ? [0.6, -0.5] : [-0.5, 0.2]);
    put(out, cam, t, G, "G", 2, ...g, { crouch: f > 1066 ? 0.28 : 0, arms: f > 1066 ? { l: PUSH_L, r: PUSH_R } : FLY, expr: f > 1066 ? "smile_closed" : "grin" }, f > 1066 ? [0, -1] : [-0.6, -0.6]);
  },
  build: (g) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.07, 8).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#d9d4c4" })); w.name = "pg_whistle"; g.add(w);
    // note #363: the living gun's face card, stick arm + fist and two stick legs (the cast's limb colour)
    const faces = { open: faceTex("open"), cough: faceTex("cough"), dizzy: faceTex("dizzy") };
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.32), new THREE.MeshBasicMaterial({ map: faces.open, transparent: true, depthWrite: false }));
    face.name = "pg_gunface"; face.renderOrder = 2; face.layers.set(NOINK); g.add(face);
    const lm = new THREE.MeshLambertMaterial({ color: LIMB }), stick = (r: number, n: string) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), lm); m.name = n; g.add(m); return m; };
    const ball = (r: number, n: string) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), lm); m.name = n; g.add(m); return m; };
    return { whistle: w, face, faces, arm: stick(0.014, "pg_gunarm"), fist: ball(0.048, "pg_gunfist"), legs: [stick(0.018, "pg_gunleg"), stick(0.018, "pg_gunleg")], feet: [ball(0.04, "pg_gunfoot"), ball(0.04, "pg_gunfoot")] };
  },
  pose: (o, id, f, _t, cam, W) => {
    o.whistle.visible = id === 12 && f > 978;
    const alive = id === 11 && f >= ALIVE;
    for (const m of [o.face, o.arm, o.fist, ...o.legs, ...o.feet]) m.visible = alive;
    o.whistle.position.set(MARK.O[0], MARK.O[1] + 1.5, MARK.O[2] + 0.22);
    if (id === 12 || id === 13) { if (id === 13) fire(W, W.gun, f, false); return; }
    const fill = worldOf(W.gun.filler);
    if (id === 11) {
      if (firing(f)) fire(W, W.gun, f);
      // G runs dry: the stream falls short and thins (f866-886), then two last drips
      const hp = hip(MARK.Gtop, [-0.45, -1]), dry = seg(f, 866, 886);
      if (dry < 1) { const to: V3 = [lerp(fill[0], hp[0] + 0.25 * (fill[0] - hp[0]), dry), lerp(fill[1] + 0.03, 1.12, dry), lerp(fill[2], hp[2] + 0.3 * (fill[2] - hp[2]), dry)]; W.arcs.set(0, hp, to, lerp(0.25, 0.04, dry), lerp(0.024, 0.007, dry), f * 0.9); }
      [888, 897].forEach((c, k) => { const a = f - c; if (a >= 0 && a < 9) W.drops.at(k, [hp[0] + 0.05, hp[1] - 0.012 * a * a, hp[2] - 0.05], 1.2); });
      if (!alive) return;
      // the gun comes to life: tripod off, it stands on two legs, leans back on each cough (muzzle snaps down), sags at the end
      const GN = W.gun.g;
      for (const c of GN.children) if (c.name === "gun_leg") c.visible = false;
      GN.position.y = MARK.gun[1] + riseAt(f); GN.rotation.x = pitchAt(f); GN.updateMatrixWorld(true);
      for (const [k, sx] of [[0, -1], [1, 1]] as const) {
        const hipW = GN.localToWorld(V.set(0.1 * sx, -0.11, -0.5)).clone(), foot = new THREE.Vector3(MARK.gun[0] + 0.17 * sx, 1.12, MARK.gun[2] - 0.5);
        limb(o.legs[k], hipW, foot); o.feet[k].position.copy(foot); o.feet[k].scale.set(1.3, 0.7, 1.6);
      }
      // the face: pops on (overshoot) on "starts", sits on the jacket near the muzzle, turned to the lens
      const pop = backOut(seg(f, ALIVE, ALIVE + 6)), fp = GN.localToWorld(V.set(0, 0.05, -1.52)).clone(); // on the muzzle end: the muzzle is its mouth
      const toCam = V2.subVectors(cam.position, fp).normalize(); fp.addScaledVector(toCam, 0.16);
      o.face.position.copy(fp); o.face.quaternion.copy(cam.quaternion); o.face.scale.setScalar(Math.max(0.001, pop));
      (o.face.material as THREE.MeshBasicMaterial).map = o.faces[faceAt(f)];
      const mouth = fp.clone().add(new THREE.Vector3(0, -0.09, 0).applyQuaternion(cam.quaternion));
      // the hand pops out of the jacket's side (lens side), up to the mouth for the coughs, limp when it gives up
      const sh = GN.localToWorld(V.set(-0.11, 0.0, -0.78)).clone(), popA = backOut(seg(f, 896, 903));
      const rest = GN.localToWorld(V.set(-0.32, -0.12, -0.72)).clone(), limp = GN.localToWorld(V.set(-0.34, -0.08, -0.86)).clone(); // hangs out to the side, clear of the bags
      const atMouth = mouth.clone().addScaledVector(toCam, 0.06).add(new THREE.Vector3(0, -0.03, 0));
      const toM = seg(f, 903, 908) * (1 - seg(f, 930, 936)), drop = seg(f, 936, 944);
      const fist = rest.clone().lerp(atMouth, toM).lerp(limp, drop), fistP = sh.clone().lerp(fist, popA);
      limb(o.arm, sh, fistP); o.fist.position.copy(fistP); o.fist.scale.setScalar(Math.max(0.001, popA));
      // the coughs: black puffs out of its mouth, past the fist (the last one big)
      COUGHS.forEach((c, k) => { const a = f - c; if (a >= 0 && a < 24) for (let j = 0; j < 4; j++) W.puffs.at(k * 4 + j, [mouth.x + 0.025 * a + 0.04 * Math.sin(j * 2), mouth.y + 0.022 * a + 0.035 * j, mouth.z - 0.012 * a - 0.03 * j], (0.2 + 0.03 * a) * (k === 2 ? 1.4 : 1)); }); // puffs go up and away from the lens
      return;
    }
    fire(W, W.gun, f);
    if (f >= 1088) pee(W, 1, hip(pAt(f), [0.45, -1]), [fill[0], fill[1] + 0.03, fill[2]], f, 4, 10);

  },
  keepNear: ["pg_whistle", "pg_gunface", "pg_gunarm", "pg_gunfist", "pg_gunleg", "pg_gunfoot"],
};
