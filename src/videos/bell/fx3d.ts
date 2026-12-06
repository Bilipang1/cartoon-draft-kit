// Thief bell v3: the moving 3D story objects of PLAN_v3, each driven by the frame (deterministic, so the live preview and the
// Remotion render agree). Built once in set.ts buildSet, posed every frame from set.ts poseSet.
//   the hall clock (normal / timelapse spin / a jump), the money sack skidding to the five's boots, the vest button pinging
//   into a spittoon, the stool creak, the cobweb + spider on his spurs, the bottle wobble on his barrel, the Gambler's
//   spraying cards, the fly on the box, the pat-down pocket things (harmonica, card, half a sandwich), the drunk's bottle
//   falling onto the poker table + the shards + chips, the ceiling dust after the shot, the memory tin + rag (dip, label turn),
//   the stolen notes bursting from the robber's hat (the approved v12 cash physics), the door-crack slit mask on the lens.
import * as THREE from "three";
import { add, M, std, canvasTex, moneySack, spittoon, bottle, tin, ragProp, pokerChips } from "./props3d";
import { flight, billAt, stackFloors, Release, noteOf } from "./cash";
import { dialDraw } from "./paper";
import { NOINK } from "../../engine/ink";
import { P, START, SLOT, POKER_T, DRUNK_AT, BONK, RAIL_HIT, RAG_DIP, ragAt, ph, lin, SHOT_F } from "./story";

type V3 = [number, number, number];
const G = 9.81;
const rng = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
/** a thrown object: position at time t (s) after release, with bounces on the floor (restitution e) and a slide that stops */
const throwAt = (p0: V3, v0: V3, t: number, floor = 0, e = 0.35, mu = 3.0): { p: V3; landed: boolean; tl: number } => {
  let [x, y, z] = p0, [vx, vy, vz] = v0, tt = 0, landed = false, tl = 0; const dt = 1 / 240;
  while (tt < t) {
    if (!landed) { vy -= G * dt; x += vx * dt; y += vy * dt; z += vz * dt; if (y <= floor) { y = floor; if (Math.abs(vy) > 0.8) { vy = -vy * e; vx *= 0.7; vz *= 0.7; } else { vy = 0; landed = true; } } }
    else { const sp = Math.hypot(vx, vz); if (sp > 0.01) { const k = Math.max(0, sp - mu * dt) / sp; vx *= k; vz *= k; x += vx * dt; z += vz * dt; } tl += dt; }
    tt += dt;
  }
  return { p: [x, y, z], landed, tl };
};
const keepAll = (o: THREE.Object3D) => { o.name = "bellKeep"; o.traverse((c) => { c.frustumCulled = false; }); return o; };

export type Fx = ReturnType<typeof buildFx>;
export const buildFx = (R: THREE.Object3D) => {
  const put = (o: THREE.Object3D) => { keepAll(o); R.add(o); return o; };
  // ---- the hall clock: a round face in a wooden case on the pat-down wall, real hands
  const clock = put(new THREE.Group()); clock.position.set(...P.CLOCK);
  add(clock, new THREE.CylinderGeometry(0.24, 0.24, 0.07, 32).rotateX(Math.PI / 2), M("clockCase", () => std({ color: "#7a4428", roughness: 0.45 })), [0, 0, 0.0]);
  // #200 "fix the lighting in the clock so it's readable": the dial is unlit (a painted face lit by the side lamps went dull), the
  // hands a flat near-black
  add(clock, new THREE.CylinderGeometry(0.2, 0.2, 0.01, 32).rotateX(Math.PI / 2), M("clockFace3", () => new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, dialDraw()), color: "#e6dcc8" })), [0, 0, 0.04], [0, 0, 0], 0.001);
  const hand = (L: number, w: number) => { const h = new THREE.Group(); add(h, new THREE.BoxGeometry(w, L, 0.006).translate(0, L / 2 - 0.02, 0), M("clockHand2", () => new THREE.MeshBasicMaterial({ color: "#1a1418" })), [0, 0, 0], [0, 0, 0], 0); h.position.z = 0.05; clock.add(h); return h; };
  const hourH = hand(0.11, 0.018), minH = hand(0.17, 0.012);
  // ---- the money sack (empty, "PECOS BANK"), lying by the stool until he flicks it (432) to the five's boots
  const sack = put(moneySack()); sack.scale.setScalar(0.8);
  // ---- the vest button + the spittoon it pings into
  const button = put(new THREE.Group()); add(button, new THREE.CylinderGeometry(0.018, 0.018, 0.008, 16).rotateX(Math.PI / 2), M("vestButton", () => std({ color: "#c8a050", metalness: 0.8, roughness: 0.3 })), [0, 0, 0], [0, 0, 0], 0.0006);
  const spit = put(spittoon()); spit.position.set(0.55, 0, -18.55);
  // ---- the cobweb across his spurs + the spider
  const web = put(new THREE.Group()), webM = M("web", () => new THREE.MeshBasicMaterial({ color: "#e8e4dc", transparent: true, opacity: 0.55 }));
  const W0: V3 = [-0.42, 0.12, -19.08], W1: V3 = [-0.08, 0.34, -19.22];
  for (let k = 0; k < 7; k++) { const a = (k / 6) * 0.8 - 0.4; add(web, new THREE.CylinderGeometry(0.0012, 0.0012, 1, 3).translate(0, 0.5, 0), webM, [0, 0, 0], [0, 0, 0], 0); const s = web.children[web.children.length - 1];
    const q0 = new THREE.Vector3(W0[0], W0[1] + a * 0.15, W0[2]), q1 = new THREE.Vector3(W1[0], W1[1] - a * 0.12, W1[2]); s.position.copy(q0); s.scale.y = q0.distanceTo(q1); s.lookAt(q1); s.rotateX(Math.PI / 2); }
  const spider = put(new THREE.Group()); add(spider, new THREE.SphereGeometry(0.012, 10, 8), M("spider", () => std({ color: "#1a1418" })), [0, 0, 0], [0, 0, 0], 0.0006);
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) add(spider, new THREE.CylinderGeometry(0.0015, 0.0015, 0.03, 3).rotateZ(s * 1.0).translate(s * 0.014, -0.004, (k - 1.5) * 0.007), M("spider", () => std({ color: "#1a1418" })), [0, 0, 0], [0, 0, 0], 0);
  // ---- his barrel's bottle (wobbles on "Relax") + the memory tin and rag on the washstand
  const wobble = put(bottle()); wobble.position.set(P.SIDE[0] + 0.12, P.SIDE_TOP + 0.26, P.SIDE[2] - 0.08);
  const tinM = put(tin()); tinM.position.set(...P.TIN);
  const rag = put(ragProp()); rag.scale.setScalar(0.9);
  (rag.children[0] as THREE.Mesh).material = M("ragBlack", () => std({ color: "#1e1816", roughness: 0.26, metalness: 0.05 })); // R8: soaked in boot polish (wet shine)
  // ---- the Gambler's cards (spray on "points")
  const cardMat = (i: number) => M("pcard" + (i % 4), () => std({ roughness: 0.5, side: THREE.DoubleSide, map: canvasTex(256, 360, (c) => { // a worn 1880s card: cream stock, rounded border, corner indices both ends, a big centre pip
    c.fillStyle = "#f4ecd8"; c.fillRect(0, 0, 256, 360); c.strokeStyle = "#8a7a60"; c.lineWidth = 3; c.strokeRect(10, 10, 236, 340);
    const col = i % 2 ? "#b8282a" : "#1e1a1e", r = ["A", "K", "Q", "J"][i % 4], su = ["♠", "♥", "♣", "♦"][i % 4]; c.fillStyle = col; c.textAlign = "center";
    for (const k of [0, 1]) { c.save(); if (k) { c.translate(256, 360); c.rotate(Math.PI); } c.font = "bold 46px Georgia"; c.fillText(r, 36, 58); c.font = "34px Georgia"; c.fillText(su, 36, 92); c.restore(); }
    c.font = "150px Georgia"; c.textBaseline = "middle"; c.fillText(su, 128, 186);
    c.fillStyle = "rgba(120,90,50,0.18)"; for (let k = 0; k < 30; k++) c.fillRect((k * 71) % 256, (k * 113) % 360, 6, 3); }) }));
  const cards = Array.from({ length: 12 }, (_, i) => { const g = new THREE.Group(); add(g, new THREE.BoxGeometry(0.063, 0.001, 0.088), cardMat(i), [0, 0, 0], [0, 0, 0], 0.0004); return put(g); });
  // ---- the fly on the box (shot 9)
  const fly = put(new THREE.Group()); add(fly, new THREE.SphereGeometry(0.006, 8, 6), M("fly", () => std({ color: "#141018" })), [0, 0, 0], [0, 0, 0], 0);
  for (const s of [-1, 1]) add(fly, new THREE.PlaneGeometry(0.012, 0.006).rotateY(Math.PI / 2 - s * 0.4).translate(s * 0.004, 0.004, 0), M("flyWing", () => new THREE.MeshBasicMaterial({ color: "#d8e4ec", transparent: true, opacity: 0.6, side: THREE.DoubleSide })), [0, 0, 0], [0, 0, 0], 0);
  // ---- the pat-down pocket things: a harmonica, a playing card, half a sandwich
  const harm = put(new THREE.Group()); add(harm, new THREE.BoxGeometry(0.1, 0.02, 0.026), M("harm", () => std({ color: "#c8ccd2", metalness: 0.8, roughness: 0.3 }))); add(harm, new THREE.BoxGeometry(0.09, 0.012, 0.028), M("harmWood", () => std({ color: "#8a5434" })));
  const pcard = put(new THREE.Group()); add(pcard, new THREE.BoxGeometry(0.063, 0.001, 0.088), cardMat(0), [0, 0, 0], [0, 0, 0], 0.0004);
  const sand = put(new THREE.Group()); { const tri = new THREE.Shape(); tri.moveTo(-0.06, 0); tri.lineTo(0.06, 0); tri.lineTo(0, 0.09); tri.closePath();
    const sl = (y: number, c: string, d: number) => add(sand, new THREE.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y, 0), M("sand" + c, () => std({ color: c, roughness: 0.9 })), [0, 0, 0], [0, 0, 0], 0.0008);
    sl(0, "#e8c890", 0.014); sl(0.014, "#6aa848", 0.006); sl(0.02, "#c8504a", 0.006); sl(0.026, "#e8c890", 0.014); }
  // ---- the drunk's bottle, its shards and the jumping chips on the poker table
  const dBottle = put(bottle());
  const shardM = M("shard", () => new THREE.MeshPhysicalMaterial({ color: "#6a4020", roughness: 0.1, transparent: true, opacity: 0.85 }));
  const shards = Array.from({ length: 10 }, (_, i) => { const g = new THREE.Group(); add(g, new THREE.TetrahedronGeometry(0.02 + 0.012 * (i % 3)), shardM, [0, 0, 0], [0, 0, 0], 0.0006); return put(g); });
  const chipM = (i: number) => M("chipJ" + (i % 3), () => std({ color: ["#c8322a", "#f2ece0", "#2f5a9a"][i % 3], roughness: 0.5 }));
  const chips = Array.from({ length: 14 }, (_, i) => { const g = new THREE.Group(); add(g, new THREE.CylinderGeometry(0.02, 0.02, 0.004, 16), chipM(i), [0, 0, 0], [0, 0, 0], 0.0005); return put(g); });
  const pchips = put(pokerChips()); pchips.position.set(POKER_T[0] - 0.15, 0.79, POKER_T[2] + 0.15);
  // ---- ceiling dust after the shot (a cloud of motes)
  const dustN = 320, dustG = new THREE.BufferGeometry(); dustG.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(dustN * 3), 3));
  const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ color: "#e4d8c4", size: 0.05, transparent: true, opacity: 0.9, depthWrite: false })); dust.layers.set(NOINK); put(dust);
  const dustSeed = Array.from({ length: dustN }, (_, i) => { const r = rng(900 + i); return [(r() - 0.5) * 1.6, (r() - 0.5) * 0.9, r() * 0.6 + 0.4, r()]; });
  // ---- the stolen notes from the robber's hat
  const NOTES_R: Release[] = Array.from({ length: 16 }, (_, i) => { const r = rng(600 + i), a = r() * Math.PI * 2, s = 0.5 + 0.9 * r();
    return { t0: i * 0.02, p: [0, 1.78, 0], v: [Math.cos(a) * s, 1.6 + 1.0 * r(), Math.sin(a) * s * 0.6], yaw: r() * 6, style: r() < 0.3 ? "tumble" : "rock", seed: 700 + i }; });
  const notes = put(new THREE.Group()); notes.position.set(SLOT[4][0], 0, SLOT[4][2] + 0.12);
  // ---- the crack mask: a black frame with a soft vertical slit, held in front of the lens
  const mask = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, map: canvasTex(256, 512, (c) => {
    c.fillStyle = "#0a0806"; c.fillRect(0, 0, 256, 512); const g = c.createLinearGradient(80, 0, 176, 0); g.addColorStop(0, "rgba(10,8,6,1)"); g.addColorStop(0.35, "rgba(10,8,6,0)"); g.addColorStop(0.65, "rgba(10,8,6,0)"); g.addColorStop(1, "rgba(10,8,6,1)");
    c.globalCompositeOperation = "destination-out"; c.fillStyle = "rgba(0,0,0,1)"; c.beginPath(); c.ellipse(128, 250, 34, 210, 0, 0, 7); c.fill(); c.globalCompositeOperation = "source-over"; c.fillStyle = g; c.fillRect(80, 30, 96, 440); }) }));
  mask.renderOrder = 999; mask.layers.set(NOINK); mask.frustumCulled = false; R.add(mask);
  return { clock: { hourH, minH }, sack, button, spit, web, spider, wobble, tinM, rag, cards, fly, harm, pcard, sand, dBottle, shards, chips, pchips, dust, dustSeed, notes, NOTES_R, mask };
};

const set = (o: THREE.Object3D, p: V3, rx = 0, ry = 0, rz = 0) => { o.position.set(...p); o.rotation.set(rx, ry, rz); };

export const poseFx = (X: Fx, id: number, f: number, cam: THREE.PerspectiveCamera) => {
  const t = f / 30;
  // clock: 10:10 at the start; spins through the timelapse (762-808), jumps an hour on "takes so long" (1150)
  const mins = 610 + f * 0.02 + 900 * lin(f, 762, 808) + 300 * ph(f, 1140, 1178); // #200 races five hours on "takes so long"
  X.clock.minH.rotation.z = -((mins % 60) / 60) * Math.PI * 2; X.clock.hourH.rotation.z = -((mins / 60) % 12 / 12) * Math.PI * 2;
  // the money sack: lying by the stool, flicked at 434, skids (friction) to the five's boots
  { const p0: V3 = [0.05, 0.04, -18.5], p1: V3 = [0.3, 0.04, -12.4], u = 1 - (1 - lin(f, 432, 464)) ** 1.4; // #140: the lens rides it (story CAMS 5, 438-462)
    set(X.sack, [p0[0] + (p1[0] - p0[0]) * u, p0[1], p0[2] + (p1[2] - p0[2]) * u], 0, 0.4 + 2.2 * u, (f > 432 && f < 464 ? 0.05 * Math.sin(f) : 0)); }
  // the button: pops off the belly as he lands on the stool (192), arcs into the spittoon (ping at ~206)
  { const p0: V3 = [-0.12, 0.98, -19.02], tgt: V3 = [0.55, 0.16, -18.55], T = 14 / 30, s = lin(f, 192, 206);
    const vy = (tgt[1] - p0[1] + 0.5 * G * T * T) / T, tt = s * T;
    X.button.visible = f >= 192 && f < 300;
    set(X.button, [p0[0] + (tgt[0] - p0[0]) * s, p0[1] + vy * tt - 0.5 * G * tt * tt, p0[2] + (tgt[2] - p0[2]) * s], f * 0.6, f * 0.4, 0); }
  X.spit.rotation.z = f > 206 && f < 224 ? 0.05 * Math.sin((f - 206) * 1.8) * (1 - (f - 206) / 18) : 0;
  // the spider walks across the web on "ten years"
  X.web.visible = X.spider.visible = id === 2 && f > 200; // the one take (40-252): only once the lens is down at his stool
  { const u = lin(f, 218, 252); set(X.spider, [-0.4 + 0.3 * u, 0.14 + 0.18 * u + 0.005 * Math.sin(f * 2), -19.09 - 0.12 * u], 0, 0.6, 0); }
  // the bottle on his barrel wobbles when he thumps the barrel (318) and settles
  X.wobble.rotation.z = f > 318 && f < 348 ? 0.22 * Math.sin((f - 318) * 0.7) * Math.exp(-(f - 318) / 10) : 0;
  // the memory tin: label away in the present; turns to show "JET BLACK BOOT POLISH" (1592-1618); the rag dips into it (1556-1590)
  // R8: the tin open, its lid (JET BLACK BOOT POLISH) leaning toward the memory lens and turning a little more to it for the insert
  X.tinM.rotation.y = id === 15 ? 1.25 - 0.45 * ph(f, 1592, 1612) : -Math.PI / 2; X.tinM.scale.setScalar(id === 15 ? 1.4 : 1); // #233 the lid off to his side, the open tin to the lens
  // the stained rag in his fist from the dip on (the clean cloth before it is set.ts handRag), dripping-black, a little nearer the lens
  X.rag.visible = id === 15 && f >= RAG_DIP + 3;
  if (X.rag.visible) { const r = ragAt(f), v = new THREE.Vector3(...r), k = cam.position.clone().sub(v).normalize().multiplyScalar(0.03); v.add(k);
    X.rag.position.copy(v); X.rag.rotation.set(0.3 + 0.1 * Math.sin(f * 0.3), 0.6 + 0.08 * Math.sin(f * 0.21), 0.15); }
  // the Gambler's cards spray up on "points" (374) and flutter to the floor
  X.cards.forEach((c, i) => { const r = rng(40 + i), v: V3 = [(r() - 0.5) * 2.2, 2.2 + 1.2 * r(), (r() - 0.2) * 1.4], hand: V3 = [START[2][0] + 0.18, 1.05, START[2][2] + 0.1];
    c.visible = f >= 410 && f < 520; if (!c.visible) return; const q = throwAt(hand, v, (f - 410) / 30 * 0.8, 0.002, 0.1, 6);
    set(c, q.p, q.landed ? 0 : f * 0.4 + i, f * 0.3 * (q.landed ? 0 : 1) + i, q.landed ? 0 : f * 0.2); });
  // the fly lands on the box lid in shot 9
  X.fly.visible = id === 9;
  { const u = ph(f, 820, 846), wob = (1 - u) * 0.06; set(X.fly, [P.BOX[0] - 0.05 + wob * Math.sin(f * 0.9), P.BOX[1] + 0.33 + 0.25 * (1 - u) + wob * Math.cos(f * 1.3), P.BOX[2] + wob * Math.sin(f * 0.7)], 0, f * 0.2 * (1 - u), 0); }
  // the pat-down things fly out of Hank's pockets (880, 898, 916) toward the lens and skid on the floor
  for (const o of [X.harm, X.pcard, X.sand]) o.visible = false; // #182: no frisk any more (the deputy's goon pat)
  // #229: on "That" (BONK) the drunk smashes his bottle on the gallery handrail: the shards burst off the rail and rain down
  X.dBottle.visible = false;
  X.shards.forEach((sh, i) => { const r = rng(80 + i); sh.visible = id === 11 && f >= BONK && f < BONK + 40; if (!sh.visible) return;
    const q = throwAt([RAIL_HIT[0] - 0.03, RAIL_HIT[1], RAIL_HIT[2]], [-(0.4 + 1.4 * r()), 0.3 + 1.4 * r(), (r() - 0.5) * 2.2], (f - BONK) / 30, 0.0, 0.3, 5); set(sh, q.p, f * r(), f * 0.5, 0); });
  X.chips.forEach((c) => { c.visible = false; });
  X.pchips.visible = true;
  // ceiling dust after the shot (1278): motes drift down over the sheriff and fade
  X.dust.visible = id === 14 && f > SHOT_F + 1; // R5: plaster dust drifts down after the shot into the ceiling
  if (X.dust.visible) { const a = X.dust.geometry.attributes.position as THREE.BufferAttribute, tt = (f - SHOT_F - 1) / 30;
    X.dustSeed.forEach(([dx, dz, sp, ph2], i) => a.setXYZ(i, -0.45 + dx + 0.05 * Math.sin(tt * 3 + ph2 * 6), 3.55 - sp * tt - 0.2 * tt * tt, -19.0 + dz)); a.needsUpdate = true;
    (X.dust.material as THREE.PointsMaterial).opacity = 0.8 * (1 - lin(f, 1300, 1318)); }
  // #212 (user: "whats this for?"): the bills bursting from his hat are OFF. the stolen notes burst from the robber's hat as the cuffs snap (1876) and flutter down
  X.notes.clear();
  if (id === -18 && f >= 1876) { const N = 140, fl = stackFloors(X.NOTES_R, N); X.NOTES_R.forEach((r, i) => { const q = flight(r, N, fl[i])[Math.min(f - 1876, N - 1)]; if ((f - 1876) / 30 >= r.t0) X.notes.add(billAt(q, noteOf(i))); }); }
  X.mask.visible = false; // #165: no mask; the crack is the door's real 3D split (room3d.ts plankDoor)
  void t;
};
