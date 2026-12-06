// Jack Churchill: 31 shots timed to the voice (voice.wav / words.json). Camera grammar as in the bridge short: every hold
// pushes in, big reframes are cuts, impacts are 7-frame kicks that flip sign every frame.
// Sets stand around the origin. Looking toward +z, screen right is -x; looking toward -z, screen right is +x.
export const FPS = 30;
export const TOTAL = 1681;
export const D0 = 6.0; // ground height in every set (m)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };

export type Light = "day" | "golden" | "night";
export type SetName = "town" | "france" | "vagsoy" | "brac" | "camp" | "verona";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetName };
const S = (id: number, a: number, b: number, light: Light, set: SetName): ShotDef => ({ id, a, b, light, set });
// Shots keep their first script number: a merged take is one shot played across several lines, so the numbers have gaps.
export const SHOTS: ShotDef[] = [
  S(1, 0, 70, "day", "town"), S(2, 70, 126, "day", "town"), S(5, 126, 164, "day", "town"),
  S(7, 164, 291, "golden", "france"), S(8, 291, 395, "night", "france"), S(9, 395, 530, "night", "france"), S(11, 530, 587, "night", "france"),
  S(12, 587, 692, "night", "france"), S(14, 692, 839, "night", "france"), S(16, 839, 908, "night", "france"),
  S(19, 908, 1004, "day", "vagsoy"), S(20, 1004, 1054, "day", "vagsoy"), S(21, 1054, 1176, "day", "vagsoy"),
  S(24, 1176, 1297, "day", "brac"), S(25, 1297, 1329, "day", "brac"), S(26, 1329, 1460, "night", "camp"),
  S(29, 1460, TOTAL, "golden", "town"),
];
export const shotById = (id: number) => SHOTS.find((s) => s.id === id)!;
/** place changes dissolve, cuts inside a place stay hard */
export const XFADE: Record<number, number> = {}; // every place change now has a designed transition below
/** a dark or flag-coloured shape crosses the lens and the cut hides behind it (reference: passing trunks and sails); f = the cut */
export const WIPES: { f: number; d: number; kind: "coat" | "trunk" | "flag"; dir: 1 | -1 }[] = [
  { f: 291, d: 9, kind: "coat", dir: 1 }, { f: 1460, d: 10, kind: "flag", dir: -1 },
];
/** old-cartoon iris on his dazed face, opening on the prison at night */
export const IRIS = { f: 1329, d: 9, x: 0.5, y: 0.6 };
/** the one whip pan, reference grammar: only ever with heavy directional blur; px of blur at 1080 wide */
export const whipAt = (f: number) => (f < 898 || f > 918 ? 0 : 90 * Math.max(0, 1 - Math.abs(f - 908) / 10));
/** the sky-tilt between Norway and Yugoslavia: only the blur hides it */
export const whipVAt = (f: number) => (f < 1169 || f > 1183 ? 0 : 120 * Math.max(0, 1 - Math.abs(f - 1176) / 7));
export const FLASH_AT = 162; // the white pop on the hook's last blast: the cut to France at 164 happens at full white

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: SHOTS[SHOTS.indexOf(s) - 1].id, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- where people are, shared with cast.ts ----------------
export const ROAD_Z = -100; // the mountain road, far outside the camp
export const JZ = -92.2; // Jack's mark in the hook's street
export const hookZ = (t: number) => JZ - 5 * Math.max(0, 70 / FPS - t); // the charge: 5 m/s, arriving on "sword"
export const walkFrance = (t: number) => -2 + 1.25 * (t - 7.07);
export const germanZ = (t: number) => 16 - 1.1 * (t - 9.7);
export const LEAD_Z = 14; // the lead German when the arrow flies: close enough to read in the wide
export const ARROW_Y = 1.05; // chest height on the 1.7 m soldiers
export const arrowZ = (f: number) => 1.5 + (LEAD_Z - 2.05) * clamp01((f - 839) / 37); // lands on the 876 impact
/** Jack's walk: up the deck at 1.41 m/s, then a run down the ramp at 3.65 m/s from the moment it lands. Speeds equal the stride, so feet stay planted */
export const LAND_T = 31.9;
export const rampZ = (t: number) => (t < LAND_T ? 10.5 + 1.41 * (LAND_T - t) : 10.5 - 3.65 * (t - LAND_T));
export const landPhase = (t: number) => (t < LAND_T ? 1.1 * t : 1.1 * LAND_T + 1.9 * (t - LAND_T));
/** the one take from the tunnel to the Americans: out of the hole, a few real steps, 90 miles in a second and a half, then the last metres along the road */
const EU = (f: number) => glide((f - 1379) / 42);
export const escX = (f: number) => (f < 1421 ? 1.6 * EU(f) : 1.6 - 1.12 * ((f - 1421) / FPS));
export const escZ = (f: number) => (f < 1355 ? 0 : f < 1379 ? (-1.25 * (f - 1355)) / FPS : -1 + (ROAD_Z + 1) * EU(f));
export const escPhase = (f: number) => (f / FPS) * 0.9 + 8 * EU(f);
export const JACK_END_X = -0.62;
export const chargeX = (t: number) => Math.min(2.2, -7 + 4.1 * (t - 35.2));
export const strollZ = (t: number) => Math.min(-89.5, -92 + 0.862 * (t - 48.7));
export const YARD_X = -8.5; // the farmyard the patrol crosses
export const yardZ = (t: number) => 15 + 1.25 * (t - 7.07);
export const RING: [number, number] = [5.6, 5]; // the open field where the rifles close in
export const rampAngle = (f: number) => -1.25 * (1 - smooth((f - 948) / 9) ** 2);

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
/** push-in factor since f0: `punch` raises the rate (8 f soft edges) for the first n frames, as on the bridge short's punch words */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let v = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) v += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-v);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** one held framing with a creeping push-in */
const hold = (a: number, pos: V3, look: V3, rest: Partial<Cam> = {}, rate = 0.003): Key[] => [{ f: a - 8, s: (f) => dolly(pos, look, pushK(f, a, rate), { fov: 38, ...rest }) }];

const eas = (f: number, a: number, d: number) => glide((f - a) / d);
/** orbit: angle 0 stands on the -z side (lookz = +1) or the +z side (lookz = -1) of the subject */
const arc = (cx: number, cz: number, lookz: 1 | -1, r: number, a: number, y: number, ly: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [cx + r * Math.sin(a), y, cz - lookz * r * Math.cos(a)], look: [cx, ly, cz], fov: 38, ...rest });
const zoomFov = (fov: number, k: number) => (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k);
const lerpV = (a: V3, b: V3, k: number): V3 => a.map((v, i) => v + (b[i] - v) * k) as V3;
const G = D0;

const CAMS: Record<number, Key[]> = {
  // HOOK. Retreating ahead of the charge, low, sword high against the sky; widens on "World War" to show the army behind him
  1: [
    { f: 0, s: (f) => { const F = hookZ(T(f)); return { pos: [0.55, G + 0.42, F + 3.1], look: [0, G + 1.75, F], fov: 52, roll: -0.08 + 0.0012 * f }; } },
    { f: 40, dur: 26, s: (f) => { const F = hookZ(T(f)); return { pos: [1.0, G + 0.85, F + 4.9], look: [0, G + 1.6, F - 2], fov: 46, roll: 0.03 }; } },
  ],
  // he stops dead on "sword": sword up with room for the whole blade, low for the bow, in again for the pipes
  2: [
    { f: 62, s: () => ({ pos: [0.1, G + 1.3, JZ + 4.5], look: [0.3, G + 1.75, JZ], fov: 50, roll: -0.09 }) },
    { f: 71, dur: 10, s: (f) => dolly([0.1, G + 1.3, JZ + 4.2], [0.3, G + 1.85, JZ], pushK(f, 81, 0.003), { fov: 40, roll: -0.03 }) },
    { f: 86, dur: 9, s: () => arc(0.3, JZ, -1, 3.7, -0.35, G + 0.7, G + 1.3, { fov: 42, roll: 0.03 }) },
    { f: 101, dur: 12, s: () => ({ pos: [-0.3, G + 0.9, JZ + 3.1], look: [0.05, G + 1.6, JZ], fov: 40, roll: 0.04 }) },
  ],
  // punch push, stops dead on the blast
  5: [{ f: 118, s: (f) => dolly([0.12, G + 1.55, JZ + 2.0], [0, G + 1.62, JZ], pushK(Math.min(f, 148), 126, 0.0025, 0.006, 22), { fov: 36, roll: 0.07 * eas(f, 126, 20) }) }],
  // FRANCE, one take: the farm at sunset, down onto his face for the name, back out to the whole patrol
  7: [
    { f: 156, s: (f) => { const z = yardZ(T(f)); return dolly([YARD_X + 9, G + 4.5, z + 3], [YARD_X - 2, G + 1.6, z - 2], pushK(f, 164, 0.002), { fov: 44 }); } },
    { f: 212, dur: 22, s: (f) => { const z = yardZ(T(f)); return { pos: [YARD_X + 2.7, G + 1.25, z - 0.3], look: [YARD_X, G + 1.45, z + 0.2], fov: 36, roll: 0.02 }; } },
    { f: 236, dur: 38, s: (f) => { const z = yardZ(T(f)); return { pos: [YARD_X + 4.7, G + 1.25, z - 1], look: [YARD_X, G + 1.25, z - 0.95], fov: 54, roll: -0.02 }; } }, // inside the fence: its rail flares when it is this near the lens
  ],
  // low on the boots coming down the lane, then cranes up the man as "the dark" lands
  8: [
    { f: 287, s: (f) => { const z = germanZ(T(f)); return { pos: [1.0, G + 0.3, z - 6.5], look: [0, G + 0.7, z + 1], fov: 34, roll: 0.04 }; } },
    { f: 342, dur: 38, s: (f) => { const z = germanZ(T(f)); return { pos: [1.1, G + 0.75, z - 5.4], look: [0, G + 1.4, z + 1.5], fov: 42, roll: 0.05 }; } },
  ],
  // high orbit as the Germans close in, then one long descent through the ring into his face for "impossible choice"
  9: [
    { f: 395, s: (f) => { const a = -1.2 + 0.0116 * (f - 395), r = 6.2; return dolly([RING[0] + r * Math.sin(a), G + 5.8, RING[1] - r * Math.cos(a)], [RING[0], G + 0.9, RING[1]], pushK(f, 395, 0.0015), { fov: 44 }); } },
    { f: 464, dur: 30, s: (f) => { const l = eas(f, 498, 14) - 2 * eas(f, 512, 14); return dolly([RING[0] + 0.1 - 0.22 * l, G + 1.5, RING[1] - 2.25], [RING[0], G + 1.55, RING[1]], pushK(f, 494, 0.002), { fov: 35, roll: -0.045 * l }); } },
  ],
  // the stand-off, drifting from the German's rifle ("guns") to Jack's hilt ("medieval"), then pulling out
  11: [
    { f: 530, s: (f) => dolly([-0.9, G + 1.1, -5.6], [-0.7, G + 1.45, 0], pushK(f, 530, 0.002), { fov: 38, roll: -0.03 }) },
    { f: 549, dur: 14, s: (f) => dolly([0.95, G + 1.1, -5.6], [0.8, G + 1.6, 0], pushK(f, 549, 0.002), { fov: 38, roll: 0.03 }) },
    { f: 567, dur: 18, s: () => ({ pos: [0, G + 0.85, -7], look: [0, G + 1.5, 0], fov: 40, roll: -0.03 }) },
  ],
  // one take: his men run past the lens, it swings after them, then sinks to a hero low angle on Jack who has not moved
  12: [
    { f: 587, s: (f) => dolly([0.55, G + 1.05, -5.2], [0.1, G + 1.2, 3], pushK(f, 587, 0.003), { fov: 40 }) },
    { f: 610, dur: 16, s: () => ({ pos: [0.55, G + 1.05, -5.2], look: [0.7, G + 1.2, 3], fov: 40, roll: 0.05 }) },
    { f: 624, dur: 16, s: (f) => dolly([0.2, G + 1.05, -2.2], [-0.55, G + 1.4, 2.5], pushK(f, 624, 0.003), { fov: 38 }) },
    { f: 640, dur: 20, s: (f) => dolly([-0.05, G + 0.14, -0.3], [-0.55, G + 1.45, 2.5], pushK(f, 640, 0.0025, 0.006, 32), { fov: 48, roll: 0.09 * eas(f, 640, 20) }) },
  ],
  // one take: rises with him behind the sandbags, arcs to profile as the bow bends, cranes back over him until the whole German line is in view
  14: [
    { f: 692, s: (f) => { const u = eas(f, 692, 30); return dolly([1.3, G + 0.95 + 0.35 * u, -4.9], [1, G + 0.95 + 0.65 * u, -0.5], pushK(f, 692, 0.0025), { fov: 40 }); } },
    { f: 736, dur: 28, s: (f) => dolly([-0.8, G + 1.2, -3.7], [0.75, G + 1.5, -0.5], pushK(f, 736, 0.0025), { fov: 38, roll: 0.05 }) },
    { f: 767, dur: 34, s: () => ({ pos: [-0.7, G + 2.4, -6.2], look: [1, G + 1.5, 1.5], fov: 38 }) }, // Jack stays in frame while the far line is still small
    { f: 799, dur: 40, s: () => ({ pos: [-0.6, G + 5.2, -9.5], look: [0.9, G + 1.1, 13], fov: 34 }) },
  ],
  // one take: rides beside the arrow into the man, eases back as he falls, whip-pans off the end
  16: [
    { f: 839, s: (f) => { const z = arrowZ(f); return { pos: [-1.3, G + ARROW_Y + 0.32, z - 0.3], look: [0, G + ARROW_Y, z + 0.36], fov: 46, roll: 0.05 * Math.sin((f - 839) * 0.12) }; } },
    { f: 864, dur: 11, s: () => ({ pos: [-1.9, G + 1.2, LEAD_Z - 3.4], look: [-0.1, G + 1.1, LEAD_Z], fov: 38, roll: -0.05 }) },
    { f: 880, dur: 16, s: () => ({ pos: [-0.4, G + 1, LEAD_Z - 6], look: [-1, G + 0.7, LEAD_Z], fov: 38, roll: -0.08 }) },
    { f: 900, dur: 8, s: () => ({ pos: [-0.4, G + 1, LEAD_Z - 6], look: [-12, G + 0.7, LEAD_Z], fov: 38, roll: -0.08 }) },
  ],
  // NORWAY, one take: whip lands behind the landing craft with the fjord village ahead, sweeps round to meet him as the ramp slams
  19: [
    { f: 900, s: (f) => { const z = rampZ(T(f)); return { pos: [4.6, G + 1.35, z + 0.25], look: [0, G + 1.2, z + 0.4], fov: 46, roll: 0.02 }; } },
    { f: 944, dur: 20, s: (f) => { const z = rampZ(T(f)); return { pos: [1.35, G + 0.8, z - 4.4], look: [0.1, G + 1.35, z], fov: 44, roll: 0.03 }; } },
  ],
  // over the sandbags, a creep, then a snap zoom on "stunned"
  20: [
    { f: 1004, s: (f) => dolly([0.65, G + 1.0, 2.4], [0, G + 1.35, -3], pushK(f, 1004, 0.002), { fov: 40, roll: -0.04 }) },
    { f: 1027, dur: 14, s: (f) => ({ pos: [0.6, G + 1.05, 2.2], look: [0, G + 1.6, -3], fov: zoomFov(19, pushK(f, 1041, 0.003)), roll: 0.03 }) },
  ],
  // one take: low tracking run, swings behind his shoulder to show the post, settles on the surrender
  21: [
    { f: 1054, s: (f) => { const x = chargeX(T(f)); return { pos: [x - 0.9, G + 0.6, 4.7], look: [x + 0.5, G + 1.2, 0], fov: 44, roll: 0.04 }; } },
    { f: 1098, dur: 22, s: (f) => { const x = chargeX(T(f)); return { pos: [x - 3.2, G + 1.0, 2.4], look: [x + 0.9, G + 1.5, -0.4], fov: 42, roll: -0.05 }; } },
    { f: 1122, dur: 30, s: (f) => dolly([2.1, G + 1, 6], [2.8, G + 1.25, -1], pushK(f, 1122, 0.0015), { fov: 38, roll: 0.02 }) },
    { f: 1169, dur: 8, s: () => ({ pos: [2.1, G + 1, 6], look: [2.8, G + 40, -1], fov: 38 }) },
  ],
  // YUGOSLAVIA, one take: high over the terraces and the Adriatic, down to Jack still playing as the grenades roll in
  24: [
    { f: 1160, s: () => ({ pos: [-1.5, G + 1.25, -6.6], look: [0.3, G + 60, 0], fov: 42 }) },
    { f: 1175, dur: 9, s: (f) => dolly([-1.5, G + 1.25, -6.6], [0.3, G + 1.4, 0], pushK(f, 1176, 0.002), { fov: 42, roll: 0.02 }) },
    { f: 1226, dur: 30, s: () => ({ pos: [-0.9, G + 0.4, -4.6], look: [-0.35, G + 1.0, 0], fov: 40, roll: 0.03 }) },
    { f: 1268, dur: 14, s: () => ({ pos: [-0.85, G + 0.5, -4.3], look: [-0.3, G + 1.1, 0], fov: 40, roll: 0.05 }) },
  ],
  // the world still spinning: a dizzy roll that settles behind the guard standing over him
  25: [{ f: 1297, s: (f) => { const u = clamp01((f - 1297) / 32); return dolly([0, G + 1.7, -6.2], [-0.05, G + 0.85, 0], pushK(f, 1297, 0.001), { fov: 40, roll: 0.5 * (1 - u) ** 2 - 0.06 }); } }],
  // ONE TAKE from the tunnel to the Americans: he climbs out under the tower, walks at the lens, it cranes away over the country as he covers the miles, and swoops down onto the road
  26: [
    { f: 1325, s: (f) => { const u = eas(f, 1329, 26); return dolly([2.4, G + 1.35 + 0.2 * u, -5.2], [-1.1, G + 2.4 + 0.2 * u, 3], pushK(f, 1329, 0.0015), { fov: 44, roll: 0.03 - 0.02 * u }); } },
    { f: 1358, dur: 21, s: (f) => { const z = escZ(f); return { pos: [escX(f) + 1.7, G + 1.15, z - 4.6], look: [escX(f), G + 1.5, z + 1], fov: 42, roll: 0.01 }; } },
    { f: 1379, dur: 30, s: (f) => { const z = escZ(f); return { pos: [escX(f) + 2, G + 13, z + 10], look: [escX(f), G + 1, z - 4], fov: 46 }; } },
    { f: 1408, dur: 20, s: () => ({ pos: [1.2, G + 1.0, ROAD_Z + 5.7], look: [0.25, G + 1.25, ROAD_Z], fov: 40, roll: 0.02 }) },
    { f: 1430, dur: 12, s: (f) => dolly([1.2, G + 1.0, ROAD_Z + 5.7], [0.1, G + 1.3, ROAD_Z], pushK(f, 1442, 0.002), { fov: 35, roll: 0.03 }) },
  ],
  // THE ENDING, one take: tracks him through the party, lifts over the crowd, comes down on him and the officer, tilts to the sword, back up to the smirk
  29: [
    { f: 1456, s: (f) => { const z = strollZ(T(f)); return { pos: [3.2, G + 1.1, z - 0.8], look: [JACK_END_X, G + 1.3, z], fov: 42 }; } },
    { f: 1488, dur: 40, s: (f) => { const z = strollZ(T(f)); return { pos: [2.6, G + 4, z + 7], look: [-1, G + 1.3, z - 3], fov: 44, roll: -0.03 }; } },
    { f: 1532, dur: 30, s: (f) => arc(0, -89.5, -1, 5.6 * pushK(f, 1547, 0.0015), -0.34 + 0.62 * clamp01((f - 1547) / 70), G + 1.05, G + 1.25, { roll: 0.03 }) },
    { f: 1617, dur: 18, s: (f) => dolly([JACK_END_X + 0.1, G + 1.45, -87.2], [JACK_END_X, G + 1.35, -89.5], pushK(f, 1617, 0.003), { fov: 36 }) },
    { f: 1634, dur: 16, s: () => ({ pos: [JACK_END_X + 0.1, G + 1.3, -87.1], look: [JACK_END_X - 0.05, G + 0.95, -89.5], fov: 31, roll: -0.04 }) },
    { f: 1658, dur: 20, s: () => ({ pos: [JACK_END_X + 0.1, G + 1.5, -87.4], look: [JACK_END_X, G + 1.56, -89.5], fov: 27, roll: 0.03 }) },
  ],
};

/** impacts: frame, strength */
const KICKS: [number, number][] = [[0, 1.3], [26, 0.8], [44, 1.3], [82, 0.7], [110, 0.7], [124, 0.6], [134, 0.9], [148, 1.8], [876, 1.1], [957, 1.4], [1283, 1.6], [1655, 0.6]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [f0, g] of KICKS) {
    const n = Math.floor(t * FPS - f0 + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
const NO_SETTLE = new Set([19, 24]); // these arrive on a whip
export const camAt = (id: number, f: number): Cam => {
  const c0 = run(CAMS[id], f), a = kickAt(T(f)), n = f - shotById(id).a;
  const c = n >= 0 && n < 14 && !NO_SETTLE.has(id) ? { ...c0, fov: c0.fov * (1 + 0.06 * Math.exp(-n / 3)) } : c0;
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 10 }, { f: 70, cInf: 15 }, { f: 88, cInf: 10 }, { f: 126, cInf: 15 }, { f: 160, cInf: 0 }, { f: 212, dur: 20, cInf: 9 }, { f: 291, cInf: 11 }, { f: 395, cInf: 3 }, { f: 464, dur: 24, cInf: 15 },
  { f: 530, cInf: 14 }, { f: 587, cInf: 10, focus: () => [-0.55, D0 + 1.4, 2.5] }, { f: 640, cInf: 9, focus: () => [-0.55, D0 + 1.4, 2.5] }, { f: 692, cInf: 10, focus: () => [1, D0 + 1.5, -0.5] },
  { f: 767, cInf: 6, focus: () => [1, D0 + 1.5, -0.5] }, { f: 780, dur: 40, cInf: 0 }, { f: 839, cInf: 9, focus: (f) => [0, D0 + ARROW_Y, arrowZ(f)] }, { f: 868, cInf: 10, focus: () => [0, D0 + 1.1, LEAD_Z] }, { f: 908, cInf: 0 }, { f: 940, dur: 26, cInf: 9, focus: () => [0, D0 + 1.3, 8] },
  { f: 1004, cInf: 12 }, { f: 1054, cInf: 7, focus: (f) => [chargeX(f / FPS), D0 + 1.3, 0] }, { f: 1122, cInf: 5, focus: () => [2.9, D0 + 1.3, -0.4] },
  { f: 1176, cInf: 9, focus: () => [0, D0 + 1.3, 0] }, { f: 1226, dur: 30, cInf: 11, focus: () => [-1.2, D0 + 0.25, -1.1] }, { f: 1270, cInf: 11, focus: () => [0, D0 + 1.3, 0] }, { f: 1297, cInf: 4, focus: () => [-0.55, D0 + 1.3, -2.3] }, { f: 1329, cInf: 3 },
  { f: 1358, dur: 15, cInf: 7, focus: (f) => [escX(f), D0 + 1.3, escZ(f)] }, { f: 1379, dur: 16, cInf: 0 }, { f: 1412, dur: 16, cInf: 10, focus: () => [0.3, D0 + 1.25, ROAD_Z] }, { f: 1460, cInf: 6 }, { f: 1500, dur: 24, cInf: 0 },
  { f: 1532, dur: 20, cInf: 12, focus: () => [JACK_END_X, D0 + 1.3, -89.5] }, { f: 1590, cInf: 12, focus: () => [0.62, D0 + 1.3, -89.5] }, { f: 1617, cInf: 15, focus: () => [JACK_END_X, D0 + 1.4, -89.5] },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
