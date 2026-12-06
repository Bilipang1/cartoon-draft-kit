// Thief bell: cash (user 2026-11-16: "you didn't build the cash physics yet, look at the reference from the gold video and
// build it"). Measured on "How Mine Salting Worked" (f1270-1410 at 30 fps): mint-green bills with a dark green border, "100"
// corners and a "$" centre; thick banded bundles (layered paper edges, a white "$" band) held at the chest or piled on the
// head; an open case lined with rows of bundles; while the men run, single bills peel off the bundles, rock / tumble on the
// way down, drift sideways and settle flat on the floor, where they stay.
// Physics is deterministic (a fixed-step sim per bill, seeded, cached), so any frame can be rendered on its own (Remotion).
import * as THREE from "three";
import { add, M, std, tx, canvasTex, IMG, tube } from "./props3d";

type V3 = [number, number, number];
/** user 2026-11-17: "it looks fake, no real designs" -> real 1878-1890 notes (the short is set in the Wild West). Large-size
 *  US notes are 187 x 79 mm; drawn 1.6x like the refs (a bundle reads about a head wide next to the cards) */
export const CASH_K = 1.6;
const BW = 0.187 * CASH_K, BD = 0.079 * CASH_K;
const rng = (seed: number) => { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };

// ---------------- the printed paper: real notes (Smithsonian NNC scans, public domain; out/bell/refstudy/notes_crop.jpg) ----------------
/** 1890 $100 Treasury ("watermelon" back), 1882 $20 Gold Certificate (orange back), 1880 $10 + $5 Legal Tender, 1878 $20 Silver Certificate */
export const NOTES = ["n100", "n20g", "n10", "n5", "n20s"] as const;
export type Note = (typeof NOTES)[number];
export const noteOf = (seed: number): Note => NOTES[Math.abs(Math.round(seed)) % NOTES.length];
/** the scan aged like circulated frontier cash: cream paper, grimy edges + corners, a centre fold, thumb smudges */
const aged = (src: string, seed: number) => canvasTex(1536, 648, (c) => {
  const W = 1536, H = 648, r = rng(seed);
  c.drawImage(IMG[src], 0, 0, W, H);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#f4e8cc"; c.fillRect(0, 0, W, H); // bright white rag paper -> old cream
  c.save(); c.scale(1, H / W); const g = c.createRadialGradient(W / 2, W / 2, W * 0.28, W / 2, W / 2, W * 0.62);
  g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(150,118,76,0.75)"); c.fillStyle = g; c.fillRect(0, 0, W, W); c.restore(); // handled edges
  for (let k = 0; k < 7; k++) { const x = r() < 0.5 ? r() * W * 0.25 : W - r() * W * 0.25, y = r() * H, rad = 40 + r() * 90, s = c.createRadialGradient(x, y, 0, x, y, rad);
    s.addColorStop(0, `rgba(140,112,78,${0.18 + r() * 0.14})`); s.addColorStop(1, "rgba(140,112,78,0)"); c.fillStyle = s; c.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); } // thumb smudges near the ends
  const fx = W / 2 + (r() - 0.5) * 30, fold = c.createLinearGradient(fx - 26, 0, fx + 26, 0);
  fold.addColorStop(0, "rgba(255,255,255,0)"); fold.addColorStop(0.46, "rgba(120,96,70,0.45)"); fold.addColorStop(0.5, "rgba(90,70,52,0.7)"); fold.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = fold; c.fillRect(fx - 26, 0, 52, H); // the centre fold
  c.fillStyle = "rgba(110,86,60,0.5)"; for (let k = 0; k < 90; k++) { const e = r(); c.fillRect(e < 0.5 ? r() * W : (r() < 0.5 ? 0 : W - 6), e < 0.5 ? (r() < 0.5 ? 0 : H - 4) : r() * H, 2 + r() * 10, 2 + r() * 4); } // nicked, worn edges
});
const noteMat = (k: Note, side: "f" | "b") => M(`note_${k}_${side}`, () => std({ roughness: 0.93, map: aged(`note_${k}_${side}`, k.length * 7 + (side === "f" ? 1 : 2)) }));
const billFront = (k: Note) => noteMat(k, "f"), billBack = (k: Note) => noteMat(k, "b");
// a bundle's sides: a stack of used notes seen edge-on = cream rag paper, uneven grey-brown sheet lines, a grimy tint
// (v12 fix: the first pass read as a clean white block: darker, dirtier, uneven sheets, grime toward the ends)
const edges = () => M("billEdge", () => std({ roughness: 0.97, map: (() => { const t = canvasTex(256, 256, (c) => { const r = rng(5); c.fillStyle = "#b9a983"; c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 1 + Math.floor(r() * 2)) { c.fillStyle = ["#d2c4a0", "#a39270", "#c4b48e", "#8e7e5e", "#d9ccaa"][Math.floor(r() * 5)]; const x0 = r() * 40; c.fillRect(x0, y, 256 - x0 - r() * 40, 1); } // sheet edges, some short (offset notes)
  const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, "rgba(90,68,44,0.45)"); g.addColorStop(0.3, "rgba(90,68,44,0)"); g.addColorStop(0.7, "rgba(90,68,44,0)"); g.addColorStop(1, "rgba(90,68,44,0.45)");
  c.globalCompositeOperation = "multiply"; c.fillStyle = g; c.fillRect(0, 0, 256, 256); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() })); // thumbed ends darker
// an 1880s bank strap: brown kraft paper, the amount stamped in purple-black ink, a bank line (invented bank)
const band = () => M("billBand", () => std({ roughness: 0.9, map: canvasTex(192, 256, (c) => { c.fillStyle = "#c39a62"; c.fillRect(0, 0, 192, 256);
  c.save(); c.globalAlpha = 0.25; c.globalCompositeOperation = "multiply"; c.drawImage(IMG.hessian_diff, 0, 0, 192, 256); c.restore();
  c.fillStyle = "#3a2a36"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "bold 40px Georgia"; c.fillText("$1000", 96, 112);
  c.font = "italic 15px Georgia"; c.fillText("Drovers' Bank", 96, 158); c.fillRect(30, 76, 132, 2); c.fillRect(30, 182, 132, 2); }) }));

/** one note as a thin flexible sheet lying flat (long side along x): `bend` lifts the ends (m at the tips), `fold` tents the
 *  centre fold, and a fixed per-note crinkle keeps it from reading as a printed card */
export const bill = (bend = 0, curl = 0, note: Note = "n100", fold = 0.004) => {
  const g = new THREE.Group(), seg = 24, cr = rng(NOTES.indexOf(note) + 11), ph = [cr() * 6, cr() * 6, cr() * 6];
  for (const [mat, dz, flip] of [[billFront(note), 0.00015, false], [billBack(note), -0.00015, true]] as const) {
    const geo = new THREE.PlaneGeometry(BW, BD, seg, 8); if (flip) geo.rotateY(Math.PI); // the back faces down, a hair below the front
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = 2 * x / BW, v = 2 * y / BD;
      const crinkle = 0.0019 + 0.0012 * ( // offset keeps it >= 0, never under the floor it rests on
Math.sin(u * 5.1 + ph[0]) * Math.sin(v * 3.3 + ph[1]) + 0.6 * Math.sin(u * 9.7 + v * 4.1 + ph[2]));
      p.setZ(i, p.getZ(i) + bend * u ** 2 + curl * v ** 2 + fold * (1 - Math.abs(u)) + crinkle + dz); }
    geo.computeVertexNormals();
    geo.rotateX(-Math.PI / 2); // lie flat: the face looks up (+y)
    add(g, geo, mat, [0, 0, 0], [0, 0, 0], 0);
  }
  return g;
};
export const BUNDLE_H = 0.028 * CASH_K;
/** a banded bundle (~100 notes), like the ref piles (Mine Salting f1370): not a clean box but a stack of thin slabs, each a
 *  few mm off and a hair turned, so the sides read as ragged layered paper; real top + bottom note, the kraft bank strap */
export const bundle = (seed = 1, h = BUNDLE_H, note: Note = noteOf(seed)) => {
  const g = new THREE.Group(), r = rng(seed), e = edges(), n = 7, sh = h / n;
  for (let k = 0; k < n; k++) {
    const mats = [e, e, k === n - 1 ? billFront(note) : e, k === 0 ? billBack(note) : e, e, e] as unknown as THREE.Material;
    add(g, new THREE.BoxGeometry(BW - 0.003 * r(), sh, BD - 0.002 * r()), mats, [(r() - 0.5) * 0.006, sh * (k + 0.5), (r() - 0.5) * 0.003], [0, (r() - 0.5) * 0.02, 0], 0);
  }
  add(g, new THREE.BoxGeometry(BW * 0.3, h + 0.002, BD + 0.006), band(), [0, h / 2, 0], [0, 0, 0], 0.0006); // covers the slab offsets
  return g;
};
/** the ref case (Mine Salting f1280): dark brown leather outside, caramel-tan leather lining in the base and the lid, brass
 *  corner caps + front latches + handle, banded bundles in a tight flat grid (2 across, 3 deep). The inside is sized FROM the
 *  bundles, so nothing can poke through a wall or the lid. */
export const moneyCase = (open = 1.95) => {
  const t = 0.014, gap = 0.006, lin = 0.003, COLS = 2, ROWS = 3;
  const W = COLS * BW + (COLS + 1) * gap + 2 * t, D = ROWS * BD + (ROWS + 1) * gap + 2 * t, H = t + lin + BUNDLE_H + 0.03, LH = 0.05;
  const g = new THREE.Group(), lm = M("caseOut", () => std({ color: "#c08a6a", map: tx("ph_brown_leather_diff", 1.5), normalMap: tx("ph_brown_leather_nor", 1.5), roughnessMap: tx("ph_brown_leather_rough", 1.5), roughness: 1 }));
  const tan = M("caseIn", () => std({ color: "#e0a456", map: tx("ph_leather_white_diff", 1.5), normalMap: tx("ph_leather_white_nor", 1.5), roughnessMap: tx("ph_leather_white_rough", 1.5), roughness: 1 }));
  const brs = M("caseBrass", () => std({ color: "#e2b24e", metalness: 0.9, roughness: 0.55, normalMap: tx("ph_metal_plate_nor", 0.4), normalScale: new THREE.Vector2(0.25, 0.25), roughnessMap: tx("ph_metal_plate_rough", 0.4) }));
  add(g, new THREE.BoxGeometry(W, t, D), lm, [0, t / 2, 0]);
  for (const s of [-1, 1]) { add(g, new THREE.BoxGeometry(W, H, t), lm, [0, H / 2, s * (D / 2 - t / 2)]); add(g, new THREE.BoxGeometry(t, H, D - 2 * t), lm, [s * (W / 2 - t / 2), H / 2, 0]); }
  add(g, new THREE.BoxGeometry(W - 2 * t, lin, D - 2 * t), tan, [0, t + lin / 2, 0], [0, 0, 0], 0); // base lining
  for (const s of [-1, 1]) { add(g, new THREE.BoxGeometry(W - 2 * t, H - t - lin, 0.002), tan, [0, (H + t + lin) / 2, s * (D / 2 - t - 0.001)], [0, 0, 0], 0); add(g, new THREE.BoxGeometry(0.002, H - t - lin, D - 2 * t), tan, [s * (W / 2 - t - 0.001), (H + t + lin) / 2, 0], [0, 0, 0], 0); } // wall linings
  const cap = (grp: THREE.Object3D, x: number, y: number, z: number) => add(grp, new THREE.SphereGeometry(0.017, 14, 10).scale(1, 0.9, 1), brs, [x, y, z]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cap(g, sx * (W / 2 - 0.003), 0.01, sz * (D / 2 - 0.003)); // brass corner caps
  for (const x of [-W * 0.3, W * 0.3]) add(g, new THREE.BoxGeometry(0.04, 0.034, 0.008), brs, [x, H - 0.017, D / 2 + 0.004]); // latches
  add(g, tube([[-0.065, H * 0.5, D / 2 + 0.003], [-0.06, H * 0.5, D / 2 + 0.04], [0.06, H * 0.5, D / 2 + 0.04], [0.065, H * 0.5, D / 2 + 0.003]], 0.008), lm); // handle (front)
  // the lid hinges on the back top edge; its rim hangs down when shut (= up/back when open), lined in tan on the inside
  const lid = new THREE.Group(); lid.position.set(0, H, -D / 2); lid.rotation.x = -open; g.add(lid);
  add(lid, new THREE.BoxGeometry(W, t, D), lm, [0, LH - t / 2, D / 2]);
  for (const s of [-1, 1]) { add(lid, new THREE.BoxGeometry(W, LH - t, t), lm, [0, (LH - t) / 2, D / 2 + s * (D / 2 - t / 2)]); add(lid, new THREE.BoxGeometry(t, LH - t, D - 2 * t), lm, [s * (W / 2 - t / 2), (LH - t) / 2, D / 2]); }
  add(lid, new THREE.BoxGeometry(W - 2 * t, 0.003, D - 2 * t), tan, [0, LH - t - 0.0015, D / 2], [0, 0, 0], 0);
  for (const sx of [-1, 1]) for (const sz of [0, 1]) cap(lid, sx * (W / 2 - 0.003), LH - 0.01, sz * D + (sz ? -0.003 : 0.003));
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) { // long side across the case, like the ref
    const b = bundle(i * COLS + j + 3); b.position.set(-W / 2 + t + gap + BW / 2 + j * (BW + gap), t + lin, -D / 2 + t + gap + BD / 2 + i * (BD + gap)); g.add(b); }
  return g;
};

// ---------------- the flutter physics ----------------
/** a released bill: when (s), from where, at what velocity, with which flight style */
export type Release = { t0: number; p: V3; v: V3; yaw: number; style: "rock" | "tumble"; seed: number };
type Pose = { p: V3; yaw: number; a: number; bend: number; up: boolean; air: boolean };
const DT = 1 / 240, G = 9.81;
const CACHE = new Map<string, Pose[]>();
/** fixed-step falling-paper model (sampled at 30 fps): drag that grows as the sheet lies flat (it floats when level, drops when
 *  edge-on), a pendulum rock about its long axis (or a steady tumble) that turns descent into sideways glide, a slow yaw
 *  drift, a breathing bend; on the floor it skids to a stop, the rock damps out with one small bounce and it lies flat */
export const flight = (r: Release, frames: number, floor = 0): Pose[] => {
  const key = JSON.stringify(r) + frames + floor, hit = CACHE.get(key); if (hit) return hit;
  const rnd = rng(r.seed), out: Pose[] = [];
  let [x, y, z] = r.p, [vx, vy, vz] = r.v, yaw = r.yaw, a = (rnd() - 0.5) * 0.6, da = r.style === "tumble" ? (rnd() < 0.5 ? -1 : 1) * (14 + 8 * rnd()) : (rnd() - 0.5) * 4;
  const w = 2 * Math.PI * (1.3 + 0.6 * rnd()), yr = (rnd() - 0.5) * 1.6, ph = rnd() * 6, glide = 4 + 3 * rnd(), lay = 0.0004;
  if (r.style === "tumble") da *= 0.5; // 7-11 rad/s: faster strobes at 30 fps
  const rest = (ang: number) => floor + lay + (BD / 2) * Math.abs(Math.sin(ang)); // centre height with the low long edge on the floor
  let landed = -1, la = 0, lt = 0; const steps = Math.round(1 / 30 / DT);
  for (let f = 0; f < frames; f++) {
    const t = f / 30;
    if (t < r.t0) { out.push({ p: [...r.p], yaw: r.yaw, a: 0, bend: 0, up: true, air: true }); continue; }
    for (let s = 0; s < steps; s++) {
      if (landed >= 0) { vx *= 0.9; vz *= 0.9; x += vx * DT; z += vz * DT; lt += DT; continue; }
      const flat = Math.cos(a) ** 2, k = 1.2 + 9 * flat, kh = 0.6 + 2.6 * flat; // drag per second: edge-on 1.2, flat ~10 (sideways much less: a sheet slices through the air edgewise)
      const hx = Math.sin(yaw), hz = Math.cos(yaw), lift = glide * Math.sin(2 * a) * Math.min(1, Math.abs(vy)); // tilt turns fall into glide across the heading
      vx += (-kh * vx + lift * hx) * DT; vz += (-kh * vz + lift * hz) * DT; vy += (-G - k * vy) * DT;
      if (r.style === "rock") da += (-w * w * Math.sin(a) - 1.2 * da) * DT; else da *= 1 - 0.15 * DT;
      da = Math.max(-12, Math.min(12, da)); // <= 23 deg per frame
      a += da * DT; yaw += yr * DT; x += vx * DT; y += vy * DT; z += vz * DT;
      if (y <= rest(a) && vy < 0) { y = rest(a); landed = f; la = Math.atan2(Math.sin(a), Math.cos(a)); vy = 0; vx *= 0.5; vz *= 0.5; } // the low edge touches, not the centre
    }
    if (landed >= 0) { // the rock settles to flat (face up or down, whichever is nearer) pivoting on its low edge, with one small bounce
      const target = Math.abs(la) > Math.PI / 2 ? Math.sign(la) * Math.PI : 0, e = Math.exp(-lt * 16), a2 = target + (la - target) * (1 + 18 * lt) * Math.exp(-18 * lt); // critically damped topple: no snap (peak ~11 rad/s)
      out.push({ p: [x, rest(a2) + 0.012 * Math.max(0, Math.sin(lt * 22)) * e, z], yaw, a: a2, bend: 0.006 * e, up: Math.abs(target) < 1, air: false });
    } else out.push({ p: [x, y, z], yaw, a, bend: 0.012 * Math.sin(t * 9 + ph), up: Math.cos(a) > 0, air: true });
  }
  CACHE.set(key, out); return out;
};
/** footprints of two flat bills overlap (separating-axis test on the two yawed rectangles) */
const overlap = (p: Pose, q: Pose) => {
  const ax = (y: number): [number, number][] => [[Math.cos(y), -Math.sin(y)], [Math.sin(y), Math.cos(y)]], A = ax(p.yaw), B = ax(q.yaw), d = [q.p[0] - p.p[0], q.p[2] - p.p[2]];
  const half = (axs: [number, number][], n: [number, number]) => (BW / 2) * Math.abs(axs[0][0] * n[0] + axs[0][1] * n[1]) + (BD / 2) * Math.abs(axs[1][0] * n[0] + axs[1][1] * n[1]);
  return [...A, ...B].every((n) => Math.abs(d[0] * n[0] + d[1] * n[1]) < half(A, n) + half(B, n));
};
const STACKS = new Map<Release[], number[]>();
/** per-bill floor height: bills that land on earlier ones lie 1 mm above them (no z-fighting, later bill on top) */
export const stackFloors = (rel: Release[], frames: number): number[] => {
  const hit = STACKS.get(rel); if (hit) return hit;
  const ends = rel.map((r) => { const fl = flight(r, frames, 0); return { end: fl[frames - 1], at: fl.findIndex((q) => !q.air) }; });
  const order = rel.map((_, i) => i).sort((i, k) => (ends[i].at < 0 ? 1e9 : ends[i].at) - (ends[k].at < 0 ? 1e9 : ends[k].at) || i - k), fl: number[] = rel.map(() => 0);
  order.forEach((i, n) => { for (const k of order.slice(0, n)) if (overlap(ends[i].end, ends[k].end)) fl[i] = Math.max(fl[i], fl[k] + 0.001); });
  STACKS.set(rel, fl); return fl;
};
/** a bill placed at a pose (rotation: yaw about up, then the rock / tumble about its long axis) */
export const billAt = (q: Pose, note: Note) => { const b = bill(q.bend, 0, note);const h = new THREE.Group(); h.position.set(...q.p); h.rotation.set(0, q.yaw, 0); b.rotation.x = q.a; h.add(b); return h; };
/** a soft contact shadow under an airborne bill (fades with height) */
const shadowM = () => M("cashShadow", () => new THREE.MeshBasicMaterial({ color: "#1a1020", transparent: true, depthWrite: false }));
const shadow = (q: Pose, floor: number) => { const hgt = q.p[1] - floor, m = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24).rotateX(-Math.PI / 2), shadowM().clone() as THREE.MeshBasicMaterial);
  (m.material as THREE.MeshBasicMaterial).opacity = 0.35 * Math.max(0, 1 - hgt / 1.4); m.scale.set(1 + hgt * 0.8, 1, 0.5 + hgt * 0.5); m.rotation.y = q.yaw; m.position.set(q.p[0], floor + 0.0002, q.p[2]); return m; };
const floorMesh = (w: number, d: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), M("cashFloor", () => std({ color: "#e0b080", map: tx("plank_flooring_04_diff", w / 2, d / 2), normalMap: tx("plank_flooring_04_nor", w / 2, d / 2), roughness: 0.8 }))); return m; };

// ---------------- the three demo scenes (the same releases the film will use) ----------------
/** "toss": a bundle burst in the air at 1.0 m, 26 bills fanning up and fluttering down onto the floor */
export const TOSS: Release[] = Array.from({ length: 26 }, (_, i) => { const r = rng(100 + i), a = r() * Math.PI * 2, s = 0.9 + 1.4 * r();
  return { t0: 0.1 + i * 0.012, p: [0, 1.0, 0], v: [Math.cos(a) * s, 2.4 + 1.2 * r(), Math.sin(a) * s * 0.7], yaw: r() * 6, style: r() < 0.3 ? "tumble" : "rock", seed: 200 + i }; });
/** "peel": a bundle carried by a running man (1.6 m/s at chest height), a bill peeling off every ~4 frames and trailing behind */
export const PEEL_V = 1.6, PEEL_Y = 1.15;
export const peelAt = (t: number): V3 => [-1.3 + PEEL_V * t, PEEL_Y + 0.03 * Math.abs(Math.sin(t * 2 * Math.PI * 1.6)), 0];
export const PEEL: Release[] = Array.from({ length: 14 }, (_, i) => { const r = rng(300 + i), t0 = 0.15 + i * 0.13, p = peelAt(t0);
  return { t0, p: [p[0], p[1] + 0.03, p[2]], v: [PEEL_V * 0.35 + (r() - 0.5) * 0.4, 0.5 + 0.6 * r(), (r() - 0.5) * 0.5], yaw: Math.PI / 2 + (r() - 0.5), style: r() < 0.25 ? "tumble" : "rock", seed: 400 + i }; });
/** "settle": one bill dropped from 0.6 m, close: the rock, the glide, the skid and the flat settle */
export const SETTLE: Release[] = [{ t0: 0, p: [0, 0.6, 0], v: [0.15, 0, 0], yaw: 0.6, style: "rock", seed: 77 }];

/** which note each scene's bundle / bills are: one denomination per burst bundle */
export const SCENE_NOTE: Record<"toss" | "peel" | "settle", Note> = { toss: "n100", peel: "n20g", settle: "n10" };
export const cashScene = (kind: "toss" | "peel" | "settle", f: number, withFloor = true) => {
  const g = new THREE.Group(), rel = kind === "toss" ? TOSS : kind === "peel" ? PEEL : SETTLE, N = kind === "peel" ? 120 : 90, note = SCENE_NOTE[kind];
  if (withFloor) { const fl = floorMesh(kind === "peel" ? 8 : 4, 4); fl.position.z = -1; g.add(fl); } // off on the lit set (it has its own floor)
  const fls = stackFloors(rel, N);
  rel.forEach((r, i) => { const q = flight(r, N, fls[i])[Math.min(f, N - 1)]; if (f / 30 < r.t0 && kind !== "settle") return; g.add(billAt(q, note)); if (q.air && withFloor) g.add(shadow(q, 0)); }); // the lit set casts real shadows
  if (kind === "toss" && f / 30 < 0.12) { const b = bundle(5, BUNDLE_H, note); b.position.set(0, 1.0 - 0.014, 0); g.add(b); } // the bundle, just before it bursts
  if (kind === "peel") { const p = peelAt(f / 30), b = bundle(9, 0.06, note);b.position.set(...p); b.rotation.z = 0.08 * Math.sin(f / 3); g.add(b); }
  return g;
};
