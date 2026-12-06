// Pudding short: the world tour (world build v1, 2026-11-10; Harald rule "world first, as a tour"): one slow ~30 f push
// per set view, every set from town.ts, the split sedan glb parked round the lot and the street, the Harald engine look
// (two-tone shade, ink, lens blur, bloom + glow, Neutral, grade). No characters, no story props yet.
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, cancelRender, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { InkPass, NOINK, noInkFallback } from "../../engine/ink";
import { LensBlur } from "../../engine/lensblur";
import { VolumetricEffect } from "../../engine/volumetric";
import { GradeEffect, GRADES, GRADE_STRENGTH, GradeParams } from "../../engine/grade";
import { puddingGrade as PUD_GRADE } from "../../engine/looks"; // moved to the engine 2026-11-12 (PUDDING_LOOK)
import { LIGHTS, LOOK, LightName, LightPreset } from "../../engine/lights";
import { TONE, CHAR, twoTone, untone } from "../../engine/shade";
import { cloudHD, CLOUD_DAY } from "../../engine/paint";
import { buildTownWorld, posGarage, CARS, DYN, LENSES } from "./town";
import { buildAtmos, applyWind } from "./atmos";
import { makeDriveCar, makeDriveTruck, makeCard } from "./drive";
import { lensOpts } from "../../TurnSheet";
import { StageRenderer, Stage, CamInfo } from "./cast";
import { GUY, MANAGER, DRIVER, CYCLE_M, Outfit, FrontOpts, Expr } from "./toon";
import { Env, loadEnv, makeHdrSky, buildGrass, buildTrees, buildProps, applyMacro, carPaintMat, PAINTS, fillSlots, skyCube, photoSky, fittedCopy } from "./env";

type V3 = [number, number, number];
type C3 = [number, number, number];
/** a tour stop: light preset (+ overrides), sky look, lens pos -> look (pushes in at `push` per frame), sun az/el
 *  relative to the lens (0 = ahead/backlit, 90 = screen right), shadow radius, lens blur, garage door open 0..1 */
export type View = { name: string; inTerminal?: boolean; light: LightName; sky: LightName; pos: V3; look: V3; fov: number; push?: number; az?: number; el?: number; R?: number; cInf?: number; garage?: number; over?: Partial<LightPreset>;
  /** r4 set toggles: aisle-7 pudding emptied, garage cases (1 = walls, 2 = walls + middle), the night peeling set */
  pud?: "empty" | "none"; fill?: 1 | 2; peel?: boolean;
  /** r5 payoff toggles: label envelopes in the hero's mailbox (flag up), envelopes + tickets on the peel table, the airliner */
  mail?: boolean; payoff?: boolean; plane?: boolean;
  /** r19 drive test: which test vehicle (0 = the guy in the red sedan, 1 = the manager at night, 2 = the truck driver in the semi) is on the street */
  drive?: 0 | 1 | 2;
  /** story: the sun's reference forward (x, z) for a whole take */
  sunFw?: [number, number] };
/** r14 (refs: night = deep blue + warm practical pools; ours read lum .5-.65, sat .13): a dimmer moon and a deeper shade
 *  for the town's night views, so the garage bulb and the street lamps carry the light */
export const NIGHT_OUT: Partial<LightPreset> = { lit: [0.62, 0.7, 1.0] as C3, /* c1: brighter blue night like ref 18 (was .5/.55/.95) */ /* r16 tried .32/.36/.74: road moved 2/255, the pale night ground comes from elsewhere */ shade: [0.17, 0.21, 0.36] as C3, lift: [0.05, 0.06, 0.1] as C3 }; // c1: azure night shade (was .12/.13/.32 violet)
export const STORE_LIGHT: Partial<LightPreset> = { lit: [1.6, 1.56, 1.48] as C3, shade: [0.4, 0.44, 0.52] as C3, /* c1: azure, was violet .36/.34/.5 */ /* r14: was lit 1.9 / shade .46 (white glare, no darks) */ lift: [0.07, 0.08, 0.1] as C3, sunCol: "#fff6ea", fog: "#d8d4cc", fogNear: 60, fogFar: 300 };
/** look2: the store floor under its own lamps (STORE_LAMPS): a dimmer even key so the warm pools read, azure shade */
export const STORE_POOLS: Partial<LightPreset> = { ...STORE_LIGHT, lit: [0.97, 1.0, 1.04] as C3, shade: [0.3, 0.36, 0.5] as C3, lift: [0.05, 0.06, 0.09] as C3,
  /* s12 r2 (user: "i still did not like the colors"): ref 18 is cool + clean (white faces, teal-grey walls); r1 cards took the
     interior preset's candle tint (1.05/.96/.84) and read sepia */ charTint: [1.0, 0.99, 0.98] as C3, sideTint: [0.93, 0.95, 1.0] as C3 };
/** r10 sky-driven light (outdoor day): share of the sky fill over the preset shade, share of the photo sun's hue in the
 *  key, and the ground albedo the bounce comes off (lawn + asphalt mix) */
/** r12 (user: "paint the sky"): the day sky is the painted LOOK.day gradient + cartoon cloud cards (harald cloudHD);
 *  false = back to the HDRI photo dome */
const PAINTED_SKY = false; // r12 painted sky rejected by the user ("it looks bad"), back to the photo dome
/** painted clouds: one ring round the lens (follows it like the dome: no parallax at 900 m), az / el (deg) / width (m) */
const CLOUDS = Array.from({ length: 24 }, (_, i) => { const h = (k: number) => { const x = Math.sin(i * 91.7 + k * 37.3) * 43758.5; return x - Math.floor(x); };
  return { az: ((i + 0.6 * h(1)) / 24) * Math.PI * 2, el: 9 + 30 * h(2), w: 230 + 200 * h(3), seed: i % 7 }; }); // r12b: 14 at 5-24 deg hid behind the roofs
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** r18 (user: "the quality still doesn't match our references"): all 30 views vs the 38 ref frames measured lum .41 / .35,
 *  median sat .34 / .48, corner/centre luma .93 / .76 (grit already matched: 4.3 / 4.2). A pudding-only finish over the shared
 *  presets: tone knots pressed (mids x.88, the top less), saturation x1.35, a reference-strength vignette */
/** c1 (2026-11-10, user: "the colors are way too off", vs ref 18 the prison video): ours read luma .38 / p10 .13 / sat .48 /
 *  violet shadows (236 deg) vs ref 18 .52 / .24 / .40 / azure (219 deg). r18's pressed darks + sat x1.45 went the wrong way:
 *  lift the curve, saturation back near 1, shadows tinted azure, a light vignette. Values from the PUD_* knobs below. */
/** r5 volumetric strengths per light (Harald VOL_DAY .032: day x1.25, interior x22 through clerestories) */
const VOL_K = { day: 0.045, golden: 0.012, night: 0.01, interior: 0.1, terminal: 0.06, hall: 0.03 }; /* r5 verifier: interior .35 = a grey smoke wall (store POV) + a lavender office */ // r5 stills: night .05 = a blue wash; the factory hall's roof casts no shadow (whole air lit)
const SKY_MIX = 0.6, SUN_HUE = 0.4, CUBE_SAT = 1.6, GROUND_ALB = new THREE.Color("#6f7a4c").multiplyScalar(0.6); // r10b: full-strength bounce + raw sky hue read grey on the walls (rule 4: coloured shadows)
export const VIEWS: View[] = [
  { name: "store front", light: "day", sky: "day", pos: [13.5, 1.5, 13.5], look: [6, 4.0, 0], fov: 56, /* r16b verifier: the lot filled half the frame (was 16, 1.8, 19) */ az: 125, el: 40, R: 34 },
  { name: "store lot aerial", light: "day", sky: "day", pos: [-30, 19, 46], look: [0, 1.5, 6], fov: 50, az: 120, el: 44, R: 60 },
  { name: "loading dock", light: "day", sky: "day", pos: [38, 3.0, -3], look: [25.5, 2.0, -22], fov: 52, az: 110, el: 40, R: 30 },
  { name: "checkout lanes", light: "interior", sky: "day", pos: [-3.6, 1.8, -11.2], look: [-8.2, 1.05, -4.6], fov: 56, az: 140, el: 72, R: 28, cInf: 1, over: STORE_POOLS },
  { name: "aisle 7 (pudding)", light: "interior", sky: "day", pos: [1.8, 1.65, -11.2], look: [1.8, 1.25, -24], fov: 52, az: 150, el: 74, R: 24, cInf: 1, over: STORE_POOLS },
  { name: "pudding shelf", light: "interior", sky: "day", pos: [0.6, 1.45, -17.0], look: [3.05, 1.15, -19.6], fov: 50, az: 150, el: 74, R: 18, cInf: 2, over: STORE_POOLS },
  { name: "manager's office", light: "interior", sky: "day", pos: [14.6, 1.55, -31.7], look: [18.6, 1.0, -34.6], fov: 58, /* r16b: was 12.9/1.75/-30.7 (half the frame carpet) */ az: 130, el: 74, R: 18, cInf: 1, over: STORE_LIGHT },
  { name: "pudding co. sales office", light: "interior", sky: "day", pos: [304.2, 1.6, 2.2], look: [300.6, 1.1, -5.6], fov: 56, az: 160, el: 70, R: 20, cInf: 1, over: STORE_LIGHT },
  { name: "the guy's house (day)", light: "day", sky: "day", pos: [-288, 2.4, 11.5], look: [-296.5, 1.6, -1.5], fov: 54, az: 120, el: 42, R: 36 },
  { name: "the side fence", light: "day", sky: "day", pos: [-286.6, 1.7, 4.6], look: [-292, 1.5, -5], fov: 52, az: 100, el: 40, R: 24 },
  { name: "garage open (night)", light: "night", sky: "night", pos: [-293.4, 1.5, 8.0], look: [-295.5, 1.25, -4], fov: 50, az: -40, /* r16b: was z 13 (half the frame driveway) */ el: 30, R: 30, garage: 1, fill: 1, peel: true, over: NIGHT_OUT }, // r4: the strangers' peeling set
  { name: "street aerial", light: "golden", sky: "golden", pos: [-262, 26, 30], look: [-298, 1, -2], fov: 50, az: 40, el: 24, R: 70 },
  { name: "town aerial (day)", light: "day", sky: "day", pos: [-230, 80, 75], look: [-300, 0, 5], /* r16b verifier: the horizon showed the world edge; steeper, below the horizon */ fov: 50, az: 120, el: 50, R: 120 }, // r2: the whole suburb grid
  { name: "north street (day)", light: "day", sky: "day", pos: [-318, 1.7, -40.5], look: [-336, 1.3, -56], fov: 54, az: 120, el: 42, R: 36 }, // r2: a new street, ground level
  // r4 (script check): the sets the v2 script needs that the tour lacked
  { name: "aisle 7 emptied", light: "interior", sky: "day", pos: [0.6, 1.45, -17.0], look: [3.05, 1.15, -19.6], fov: 50, az: 150, el: 74, R: 18, cInf: 2, over: STORE_POOLS, pud: "empty" },
  { name: "Sunrise Market", light: "day", sky: "day", pos: [-112, 1.8, 58], look: [-123, 4.2, 14], fov: 56, az: 125, el: 40, R: 40 },
  { name: "Maple Foods", light: "day", sky: "day", pos: [103, 1.6, 47], look: [121, 4.0, 14], /* r16c (verifier: same framing as Sunrise): from the west side */ fov: 56, az: 125, el: 40, R: 40 },
  { name: "garage full (day)", light: "day", sky: "day", pos: [-293.2, 1.6, 13.0], look: [-295.5, 1.25, -4], fov: 50, az: 120, el: 42, R: 30, garage: 1, fill: 2 },
  // r5 payoff props
  { name: "manager's phone", light: "interior", sky: "day", pos: [19.75, 1.5, -33.55], look: [18.95, 0.98, -34.2], fov: 46, az: 140, el: 70, R: 12, cInf: 2, over: STORE_LIGHT },
  { name: "salesman's phone", light: "interior", sky: "day", pos: [300.4, 1.25, -3.75], look: [299.65, 0.85, -4.9], fov: 46, az: 160, el: 70, R: 12, cInf: 2, over: STORE_LIGHT },
  { name: "labels in the mail", light: "day", sky: "day", pos: [-298.4, 1.4, 9.5], look: [-299.6, 1.15, 7.6], fov: 46, az: 120, el: 42, R: 20, cInf: 1, mail: true },
  { name: "envelopes + tickets (night)", light: "night", sky: "night", pos: [-295.2, 1.2, -2.55], look: [-295.4, 0.76, -3.35], /* r16b: was -2.0 / 1.35 */ fov: 50, az: -40, el: 30, R: 14, cInf: 2, garage: 1, fill: 1, peel: true, payoff: true, over: NIGHT_OUT },
  { name: "mail drop box", light: "day", sky: "day", pos: [-282.0, 1.5, 9.8], look: [-283.5, 0.9, 6.2], fov: 50, az: 120, el: 42, R: 20, cInf: 1 },
  { name: "airport (day)", light: "day", sky: "day", pos: [650 - 120, 9, -450 + 10], look: [650 - 30, 8, -450 + 70], fov: 56, az: 120, el: 42, R: 90 },
  { name: "airport aerial", light: "day", sky: "day", pos: [650 - 330, 330, -450 - 330], /* r16b: was 170 (world edge in frame) */ look: [650 + 0, 0, -450 + 50], fov: 52, az: 120, el: 50, R: 260, over: { fogNear: 500, fogFar: 2600 } },
  { name: "check-in hall", light: "interior", sky: "day", pos: [650 - 11, 1.65, -450 + 141], look: [650 - 19, 2.7, -450 + 127], /* r17: the new ticketing hall, toward the counters */ /* r16b: was +3.5/1.7/+116 (floor half the frame) */ fov: 60, az: 140, el: 60, R: 40, cInf: 1, over: STORE_LIGHT, inTerminal: true }, // r14: the terminal roof cast its shadow over the whole hall; was the only interior without the store light (muddy brown, p98 .57)
  { name: "terminal front", light: "day", sky: "day", pos: [650 + 16, 1.7, -450 + 198], look: [650 - 14, 7.5, -450 + 166], /* r17: the landside front from across the drop-off road */ /* r16b verifier: bare plaza half the frame (was +20/3/+40) */ fov: 56, az: 120, el: 42, R: 70 },
  { name: "plane over town", light: "day", sky: "day", pos: [-300, 1.6, 12], look: [-288, 78, -58], fov: 50, az: 120, el: 42, R: 40, plane: true },
  { name: "rig at the dock", light: "day", sky: "day", pos: [50, 3.2, 2], look: [34, 2.2, -19], fov: 56, az: 110, el: 40, R: 40 },
  // r16 (user: "volumetric ... light ... stars"): the hero street at night with the sky in frame (stars, moon, lamp beams, mist, moths)
  // r19 drive test (user: "some scenes would require drivers sitting inside cars, build some test scene first")
  { name: "drive test: side window", light: "day", sky: "day", pos: [-284.3, 1.25, 15.4], look: [-284.25, 1.0, 10.9], fov: 46, az: 120, el: 42, R: 16, cInf: 1, drive: 0, push: 0.001 },
  { name: "drive test: 3/4 front", light: "day", sky: "day", pos: [-289.6, 1.35, 14.0], look: [-284.4, 1.0, 10.8], fov: 46, az: 120, el: 42, R: 16, cInf: 1, drive: 0, push: 0.001 },
  { name: "drive test: windshield", light: "day", sky: "day", pos: [-290.2, 1.2, 10.9], look: [-284.3, 1.0, 10.9], fov: 40, az: 120, el: 42, R: 16, cInf: 1, drive: 0, push: 0.001 },
  { name: "drive test: rear 3/4 high", light: "day", sky: "day", pos: [-279.2, 2.5, 13.8], look: [-284.2, 0.9, 10.7], fov: 46, az: 120, el: 42, R: 16, cInf: 1, drive: 0, push: 0.001 },
  { name: "drive test: manager at night", light: "night", sky: "night", pos: [-299.6, 1.3, 14.4], look: [-295.2, 1.05, 11.3], /* r19e: front-left, his face (was behind him) */ fov: 46, az: -40, el: 30, R: 16, cInf: 1, drive: 1, push: 0.001, over: NIGHT_OUT },
  // r20: the semi's driver (the truck is the user's Semi Truck Baked, see-through cab glass + a cab interior)
  { name: "drive test: truck cab side", light: "day", sky: "day", pos: [-268.2, 2.3, 18.5], look: [-267.9, 2.35, 11.75], fov: 46, az: 120, el: 42, R: 18, cInf: 1, drive: 2, push: 0.001 },
  { name: "drive test: truck 3/4 front", light: "day", sky: "day", pos: [-275.5, 2.1, 16.8], look: [-268.3, 2.35, 11.6], fov: 46, az: 120, el: 42, R: 18, cInf: 1, drive: 2, push: 0.001 },
  { name: "street (night)", light: "night", sky: "night", pos: [-300, 1.5, 13.5], look: [-282, 5.5, 0], /* r16c: was z 15.5 (empty asphalt) */ fov: 56, az: -12, el: 30, R: 40, over: NIGHT_OUT },
];
export const VIEW_F = 30, WORLD_FRAMES = VIEWS.length * VIEW_F;
const SHIFT_MAX = THREE.MathUtils.degToRad(35), FRAME_UP = 0.16;

/** story test run (2026-11-10): one frame of a timeline. `vi` indexes `StoryDef.views` (grass wedge, leaves); `v` carries
 *  this frame's lens + set toggles. Cards, rigs, carts and the plane are posed from here every frame. */
type XYZ = [number, number, number];
export type CardState = { key: string; o: Outfit; at: XYZ; dir: number; walk: number; mode?: FrontOpts["mode"]; opts: FrontOpts; k?: number };
export type Shot = { vi: number; v: View; f: number;
  drives?: { i: 0 | 1 | 2; at: XYZ; yaw: number; pitch?: number; expr?: Expr }[]; heroHide?: boolean;
  carts?: { at: XYZ; yaw: number }[]; plane?: { at: XYZ; rot: XYZ } | null; cards?: CardState[];
  /** engine cast (cast.ts put / gait / blinks): the characters of this frame, staged for the camera */
  stage?: (cam: CamInfo) => Stage; data?: unknown };
export type StoryDef = { views: View[]; lenses: { p: XYZ; l: XYZ }[]; at: (f: number) => Shot;
  /** story-owned 3D props: built once per world, posed every frame from the shot */
  setup?: (root: THREE.Object3D, env: Env, car: THREE.Group) => (S: Shot) => void }; // car: the split sedan (s3: the story's own drive rig)
export const TOUR: StoryDef = { views: VIEWS, lenses: VIEWS.map((v) => ({ p: v.pos, l: v.look })),
  at: (f) => { const vi = Math.min(VIEWS.length - 1, Math.floor(f / VIEW_F)), v = VIEWS[vi], t = f - vi * VIEW_F, k = Math.exp(-(v.push ?? 0.0022) * t);
    const pos = new THREE.Vector3(...v.look).lerp(new THREE.Vector3(...v.pos), k);
    return { vi, f, v: { ...v, pos: [pos.x, pos.y, pos.z] } }; } };

// ---------------- cars (the split sedan, tinted) ----------------
const useGlb = (url: string) => {
  const [g, setG] = useState<THREE.Group | null>(null);
  const [h] = useState(() => delayRender("sedan glb"));
  useEffect(() => { new GLTFLoader().load(url, (r) => { setG(r.scene); continueRender(h); }); }, [url, h]);
  return g;
};
const carMats = new Map<string, THREE.Material>();
const toonCar = (src: THREE.Group, paint: string, tex: THREE.Texture) => {
  const root = src.clone(true);
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const key = paint; // r3: the cleaned atlas (car_paint.py) + a real paint colour, replacing the red-times-tint look
    if (!carMats.has(key)) carMats.set(key, carPaintMat(tex, paint));
    m.material = carMats.get(key)!; m.castShadow = m.receiveShadow = true;
  });
  const car = root.getObjectByName("car"), body = car?.getObjectByName("body");
  if (car && body) body.position.y -= 0.04 / car.scale.x; // parked: settled on its springs
  return root;
};
/** ground height under a parked car: driveways + sidewalks are 0.21, the street and the lot 0 */
const groundAt = (x: number, z: number) => (x < -100 && z > -1 && z < 5.4 ? 0.21 : 0);

// ---------------- sky ----------------
const makeSky = () => {
  const u: Record<string, THREE.IUniform> = { e: { value: new THREE.Vector4() } };
  for (let i = 0; i < 5; i++) u["c" + i] = { value: new THREE.Color() };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
      void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
        vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
        c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), mat);
  m.renderOrder = -1; m.frustumCulled = false; m.layers.set(NOINK); return m;
};

const Inner: React.FC<{ car: THREE.Group; env: Env; story: StoryDef }> = ({ car: src, env, story }) => {
  const f = useCurrentFrame();
  const { camera, scene, advance, gl } = useThree();
  useEffect(() => { const h = delayRender("first composer paint"); requestAnimationFrame(() => { advance(performance.now()); continueRender(h); }); }, [advance]);
  const w = useMemo(() => {
    LENSES.length = 0; LENSES.push(...story.lenses); // r15: lens clearance for the new set dressing
    const root = new THREE.Group(), refs = buildTownWorld(root), sky = makeSky(); root.add(sky);
    let hero: THREE.Object3D | null = null;
    for (const c of CARS) {
      // parked extras = the user's sedan glb (one baked red texture, no parts; 3.3x real size); the hero keeps the split sedan (it animates)
      const i = CARS.indexOf(c), o = c.hero ? toonCar(src, PAINTS[0], env.carTex) : toonCar(env.sedan, PAINTS[1 + (i % (PAINTS.length - 1))], env.carTex);
      if (!c.hero) o.scale.setScalar(0.3);
      o.position.set(c.x, groundAt(c.x, c.z), c.z); o.rotation.y = c.yaw; root.add(o);
      if (c.hero) hero = o;
    }
    const hemi = new THREE.HemisphereLight("#ffffff", "#888888", 0.5), sun = new THREE.DirectionalLight("#ffffff", 2.5);
    sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    root.add(hemi, sun, sun.target);
    const hdr = makeHdrSky(env.sky); root.add(hdr);
    const clouds = CLOUDS.map((c) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudHD(c.seed, CLOUD_DAY), color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.scale.set(c.w, c.w / 2, 1); m.layers.set(NOINK); m.frustumCulled = false; root.add(m); return m;
    });
    const grass = buildGrass(gl, root, env, story.views.map((v) => (v.light === "interior" || v.light === "nightin" ? null : v)));
    buildTrees(root, env, refs.trees, [...story.views.map((v) => v.pos), ...story.lenses.map((l) => l.p)]); // after the lawn mask: its shaders don't read instance matrices
    buildProps(root, env, refs.props); fillSlots(env); applyMacro(root);
    applyWind(root); const atmos = buildAtmos(root, refs.nightLights, refs.trees); // r16
    // r19 drive test cars: the guy in the red hero sedan heading west on the street; the manager in a white one at night
    const drives = [makeDriveCar(src, env.carTex, PAINTS[0], GUY), makeDriveCar(src, env.carTex, "#e8e4da", MANAGER), makeDriveTruck(env, DRIVER)];
    drives[0].root.position.set(-284.2, 0, 10.9); drives[1].root.position.set(-295.0, 0, 11.2); drives[2].root.position.set(-266.0, 0, 11.2);
    for (const d of drives) { d.root.rotation.y = -Math.PI / 2; d.root.visible = false; root.add(d.root); }
    // Harald §11: a dissolve mounts a 2nd world in this tab and every build refills the module-global DYN: each world keeps its own copy
    const dyn = { ...DYN, terminal: [...DYN.terminal] };
    // story: shopping carts (the user's trolley glb) and character cards (made on first use)
    const carts = [0, 1, 2, 3].map(() => { const c = fittedCopy(env.props.trolley, { h: 1.02 }); c.traverse((o) => { o.castShadow = true; }); c.visible = false; root.add(c); return c; });
    const cards = new Map<string, ReturnType<typeof makeCard>>();
    const planeHome = dyn.plane ? { p: dyn.plane.position.clone(), r: dyn.plane.rotation.clone() } : null;
    const poser = story.setup?.(root, env, src), stageR = new StageRenderer(root);
    return { root, refs, sky, hdr, clouds, grass, hemi, sun, hero, atmos, drives, dyn, carts, cards, planeHome, poser, stageR };
  }, [src, env, gl, story]);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
    const glow = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.3, luminanceThreshold: 0.85, luminanceSmoothing: 0.35, mipmapBlur: true, levels: 8, radius: 0.85 });
    for (const b of [bloom, glow]) { const mip = b.mipmapBlurPass, set = mip.setSize.bind(mip); mip.setSize = (ww: number, hh: number) => set(Math.round((1920 * ww) / Math.max(hh, 1)), 1920); }
    return { ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 0.6 }), bloom, glow,
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
      vol: new VolumetricEffect() /* r5 (user: volumetric lighting like the refs): the engine's ray-marched sunlit air + flare */ };
  }, [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.glow} dispose={null} />
      <primitive object={fx.vol} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);

  // ---- this frame's shot, applied right before THIS canvas renders (TONE / CHAR uniforms are module-global: with two
  // canvases in a dissolve, setting them during React render let the second canvas's light win in both) ----
  const apply = () => {
  // ---- this frame's view ----
  const S = story.at(f), vi = S.vi, v = S.v, DYN = w.dyn;
  const L: LightPreset = { ...LIGHTS[v.light], ...(v.over ?? {}) }, K = LOOK[v.sky];
  if (w.refs.garageDoor) posGarage(w.refs.garageDoor, v.garage ?? 0);
  if (DYN.pudFull && DYN.pudEmpty) { DYN.pudFull.visible = !v.pud; DYN.pudEmpty.visible = v.pud === "empty"; /* "none": scene 1 stocks the boards with 3D packs */ }
  if (DYN.garageFill) DYN.garageFill.visible = (v.fill ?? 0) >= 1;
  if (DYN.garageCenter) DYN.garageCenter.visible = v.fill === 2;
  if (DYN.peelSet) DYN.peelSet.visible = !!v.peel;
  if (DYN.mailOut) DYN.mailOut.visible = !!v.mail;
  if (DYN.payoff) DYN.payoff.visible = !!v.payoff;
  if (DYN.plane) { DYN.plane.visible = !!v.plane || !!S.plane; if (S.plane) { DYN.plane.position.set(...S.plane.at); DYN.plane.rotation.set(...S.plane.rot); } else if (w.planeHome) { DYN.plane.position.copy(w.planeHome.p); DYN.plane.rotation.copy(w.planeHome.r); } }
  for (const t of DYN.terminal) t.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = !v.inTerminal; }); // r14: lit like the store interiors (no roof shadow)
  // script: once the garage is full "he has to park on the street" (north curb lane, in front of his lot)
  const hc = CARS.find((c) => c.hero)!;
  if (w.hero) { w.hero.visible = !S.heroHide; if (v.fill) { w.hero.position.set(-300.5, 0, 9.5); w.hero.rotation.y = Math.PI / 2; } /* r3: = full.ts PARK, 3 m nearer the drive so he + the full garage share the curb lens */ else { w.hero.position.set(hc.x, groundAt(hc.x, hc.z), hc.z); w.hero.rotation.y = hc.yaw; } }
  // lens: a slow push toward the look point, two-point perspective (level lens + vertical shift) like world.ts
  const pos = new THREE.Vector3(...v.pos), look = new THREE.Vector3(...v.look); // the story / tour already pushed the lens
  const cam = camera as THREE.PerspectiveCamera;
  const dx = look.x - pos.x, dy = look.y - pos.y, dz = look.z - pos.z, hz = Math.hypot(dx, dz) || 1e-6;
  const pitch = Math.atan2(dy, hz), tilt = Math.sign(pitch) * Math.max(0, Math.abs(pitch) - SHIFT_MAX), shift = pitch - tilt;
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(pos.x + dx, pos.y + hz * Math.tan(tilt), pos.z + dz);
  cam.fov = v.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix();
  cam.projectionMatrix.elements[9] = Math.tan(shift) / Math.tan((v.fov * Math.PI) / 360) - FRAME_UP;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  // sun: camera-relative per view (az from the lens's horizontal forward, + = screen right), frozen for the view
  // a story take passes `sunFw` (one forward for the whole take: a moving lens must not drag the sun round with it)
  const fw = (v.sunFw ? new THREE.Vector3(v.sunFw[0], 0, v.sunFw[1]) : new THREE.Vector3(dx, 0, dz)).normalize(), rt = new THREE.Vector3(-fw.z, 0, fw.x);
  // day = the HDRI photo dome unless PAINTED_SKY; golden/night keep the painted gradient (the HDRI is a midday sky)
  const hdrOn = v.sky === "day" && !PAINTED_SKY;
  // outdoor day under the HDRI: the sun sits at the photo's own sun height (the dome is turned to its azimuth below)
  const hdrDay = hdrOn && v.light === "day";
  const az = THREE.MathUtils.degToRad(v.az ?? L.az), el = hdrDay ? env.skyStats.sunEl : THREE.MathUtils.degToRad(v.el ?? L.el);
  const sunDir = fw.clone().multiplyScalar(Math.cos(az)).addScaledVector(rt, Math.sin(az)).multiplyScalar(Math.cos(el)).setY(Math.sin(el)).normalize();
  const R = v.R ?? 30, tx = (2 * R) / 4096, ax = new THREE.Vector3(0, 1, 0).cross(sunDir).normalize(), ay = sunDir.clone().cross(ax);
  const fx0 = look.dot(ax), fy0 = look.dot(ay), sf = look.clone().addScaledVector(ax, Math.round(fx0 / tx) * tx - fx0).addScaledVector(ay, Math.round(fy0 / tx) * tx - fy0);
  w.sun.position.copy(sf).addScaledVector(sunDir, 220); w.sun.target.position.copy(sf);
  const sc = w.sun.shadow.camera; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
  w.sun.shadow.bias = L.bias; w.sun.shadow.normalBias = L.normalBias * (R / 12);
  w.sun.color.set(L.sunCol); w.sun.intensity = L.sunI; w.hemi.color.set(L.sky); w.hemi.groundColor.set(L.ground); w.hemi.intensity = L.hemiI;
  TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift); TONE.uSkyMix.value = 0;
  TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat * (v.light === "day" ? 1.18 : 1.05); // c2: c1 1.08 / .95 read sat .28; c1: was 1.3 / 1.05 (sat .48 vs ref 18 .40) // r8: day world saturation (refs median sat 0.49, ours was 0.24)
  if (v.light === "interior") TONE.uBounce.value.set(0.03, 0.045, 0.06); // s12 r2: the interior look bounce (.08/.045/.01) warmed every wall
  CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
  const su = w.sky.material.uniforms;
  K.sky.c.forEach((c, i) => untone(c, su["c" + i].value));
  const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); (su.e.value as THREE.Vector4).set(e[1], e[2], e[3], e[4]);
  w.sky.position.copy(cam.position); w.hdr.position.copy(cam.position);
  w.hdr.visible = hdrOn; w.sky.visible = !hdrOn;
  const cloudsOn = PAINTED_SKY && v.sky === "day";
  w.clouds.forEach((m, i) => {
    m.visible = cloudsOn; const c = CLOUDS[i], el = THREE.MathUtils.degToRad(c.el);
    m.position.set(Math.cos(el) * Math.cos(c.az), Math.sin(el), Math.cos(el) * Math.sin(c.az)).multiplyScalar(900).add(cam.position); m.lookAt(cam.position);
  });
  untone(K.sky.c[0], w.hdr.material.uniforms.below.value);
  w.grass.show(vi);
  if (!(scene.fog instanceof THREE.Fog)) scene.fog = new THREE.Fog("#ffffff", 30, 320);
  untone(L.fog, scene.fog.color); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar; scene.background = null;
  const lum = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  /** r10 sky fill: the shade lit by the sky as drawn, by direction (roofs = zenith, walls = their side of the sky +
   *  half ground, undersides = sunlit-ground bounce), scaled so the sky-seeing faces average the preset shade
   *  brightness, saturated x CUBE_SAT, SKY_MIX of it over the preset's violet */
  const setSkyFill = (cube: THREE.Vector3[], cubeSat: number) => {
    const [sr, sg, sb] = L.shade, k = lum(sr, sg, sb) / ([0, 1, 2, 4, 5].reduce((a, i) => a + lum(cube[i].x, cube[i].y, cube[i].z), 0) / 5);
    cube.forEach((c, i) => { const l = lum(c.x, c.y, c.z); TONE.uSkyCube.value[i].set(l + (c.x - l) * cubeSat, l + (c.y - l) * cubeSat, l + (c.z - l) * cubeSat).max(new THREE.Vector3()).multiplyScalar(k); });
    TONE.uSkyMix.value = SKY_MIX;
  };
  if (!hdrOn && PAINTED_SKY && v.sky === "day" && v.light === "day") {
    // r12 painted day: far ground melts into the gradient's own horizon (c0), not the preset's bluer fog; the fill is
    // integrated from the same gradient; the ground bounce is lit by the preset key
    scene.fog!.color.copy(su.c0.value as THREE.Color);
    const C = [0, 1, 2, 3, 4].map((i) => su["c" + i].value as THREE.Color), E4 = su.e.value as THREE.Vector4, ev = [E4.x, E4.y, E4.z, E4.w];
    const grad = (el: number) => { let c = C[0].clone(); for (let i = 0; i < 4; i++) c = c.lerp(C[i + 1], smooth(i ? ev[i - 1] : 0, ev[i], el)); return [c.r, c.g, c.b]; };
    setSkyFill(skyCube(grad, L.lit.map((q) => q * Math.sin(el)), GROUND_ALB), 1); // r12b: the painted blue is saturated already (x1.6 painted the shadows bright blue)
  }
  if (hdrOn && v.light === "day") { // outdoor day only: the interiors keep STORE_LIGHT
    // r2 (user: "the lighting needs to be better with the sky working along with it"): the fog is the HDRI's own
    // horizon (same pre-tonemap value the dome draws, so far ground melts into it) and the shade fill takes 45 % of
    // the upper sky's hue at the preset's brightness (shadows are lit by that blue sky, not a fixed violet)
    const S = env.skyStats;
    const hu = w.hdr.material.uniforms, hz = S.horizon.clone().multiplyScalar(hu.expo.value), hl = lum(hz.r, hz.g, hz.b);
    scene.fog!.color.setRGB(Math.max(0, hl + (hz.r - hl) * hu.sat.value), Math.max(0, hl + (hz.g - hl) * hu.sat.value), Math.max(0, hl + (hz.b - hl) * hu.sat.value)); // the dome's own saturation, so fogged ground = drawn horizon
    hu.below.value.copy(scene.fog!.color); // under the horizon past the field = the same haze
    hu.yaw.value = Math.atan2(sunDir.z, sunDir.x) - S.sunAz; // the photo's sun (and its lit cloud side) on the side the shadows come from
    const ps = photoSky(S, hu.yaw.value, hu.expo.value, hu.sat.value); setSkyFill(skyCube(ps.sky, ps.sunUp, GROUND_ALB), CUBE_SAT);
    // the key takes SUN_HUE of the photo sun's own hue (preset brightness kept; the preset's warmth keeps the rest)
    const [lr, lg, lb] = L.lit, ll = lum(lr, lg, lb), sh = S.sunCol; // r10 (user: "enhance the sky using different lighting sources")
    TONE.uLitCol.value.set(lr + (sh.r * ll - lr) * SUN_HUE, lg + (sh.g * ll - lg) * SUN_HUE, lb + (sh.b * ll - lb) * SUN_HUE);
  }
  const night = v.light === "night" || v.light === "nightin";
  for (const m of w.refs.nightMats) m.emissiveIntensity = night ? (m.userData.k as number) : 0;
  for (const l of w.refs.nightLights) l.intensity = night ? (l.userData.k as number) : 0;
  { const c = cam.position, inStore = v.light === "interior" && c.x > -24 && c.x < 24 && c.z > -36 && c.z < 1.5; for (const l of w.refs.storeLamps) l.intensity = inStore ? (l.userData.k as number) : 0; } // look2
  // vehicles: the story's pose list, else the tour's `drive` test parking (r19)
  if (S.drives) w.drives.forEach((d, i) => { const q = S.drives!.find((x) => x.i === i); d.root.visible = !!q; if (q) { d.root.position.set(...q.at); d.root.rotation.set(q.pitch ?? 0, q.yaw, 0, "YXZ"); d.update(cam, q.expr ?? "neutral"); } });
  else w.drives.forEach((d, i) => { d.root.visible = v.drive === i; if (v.drive === i) d.update(cam, (["smile_closed", "shock", "neutral"] as const)[i]); }); // r19
  w.carts.forEach((c, i) => { const q = S.carts?.[i]; c.visible = !!q; if (q) { c.position.set(...q.at); c.rotation.y = q.yaw; } });
  // character cards: Y billboards whose drawing turns with the lens (TurnSheet lensOpts, LESSONS 4b), soles at `at`
  const live = new Set<string>();
  for (const c of S.cards ?? []) {
    live.add(c.key);
    let card = w.cards.get(c.key);
    if (!card) { card = makeCard(); w.cards.set(c.key, card); w.root.add(card.mesh); }
    const m = card.mesh, kk = c.k ?? 1; m.visible = true; m.scale.setScalar(kk); m.position.set(...c.at);
    const cp = cam.position.clone().sub(new THREE.Vector3(c.at[0], c.at[1] + 1.0 * kk, c.at[2]));
    const dr = THREE.MathUtils.degToRad(c.dir), cf = new THREE.Vector3(Math.sin(dr), 0, Math.cos(dr)), cr = new THREE.Vector3(-cf.z, 0, cf.x);
    const yaw = THREE.MathUtils.radToDeg(Math.atan2(cp.dot(cr), cp.dot(cf))), elv = THREE.MathUtils.radToDeg(Math.atan2(cp.y, Math.hypot(cp.x, cp.z)));
    const walking = c.mode === "march" || c.mode === "stroll" || c.mode === "run";
    const lo = lensOpts(Math.round(yaw / 3) * 3, Math.max(0, Math.min(60, Math.round(elv / 5) * 5)), walking);
    m.rotation.set(0, Math.atan2(cp.x, cp.z), 0);
    const cyc = walking ? CYCLE_M[c.mode as "march" | "stroll" | "run"] : 1;
    card.draw(c.o, { mode: c.mode ?? "stand", ...lo, ...(walking ? { phase: Math.round(((c.walk / cyc) % 1) * 24) / 24 } : {}), ...c.opts });
  }
  for (const [key, card] of w.cards) if (!live.has(key)) card.mesh.visible = false;
  w.poser?.(S);
  { const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    w.stageR.render(S.stage ? S.stage({ pos: cam.position.clone(), right, sun: sunDir.clone(), light: v.light }) : { places: [], fx: [] }, cam, look, !!L.actorShadow); }
  w.atmos.update(f, vi, v, cam, sunDir, gl.getDrawingBufferSize(new THREE.Vector2()).y);
  noInkFallback(w.root);
  const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, look.clone().sub(cam.position).dot(fwd)); fx.lens.cInf = v.cInf ?? 0;
  fx.ink.setLens({ focus: fx.lens.focus, cInf: fx.lens.cInf, nearScale: 0.6, maxCoC: 24 });
  { const gp = PUD_GRADE(GRADES[v.light], v.light); fx.grade.set(gp, gp, 0); }
  { /* r5: volumetric air (Harald r8 pass): real shafts where walls, trees and window frames block the sun; warm by day, cool moon
       at night; through store / garage / factory windows the shafts carry the interior. Centre snapped to the pass's texels. */
    const vt = 140 / 1024, vx0 = look.dot(ax), vy0 = look.dot(ay), vc = look.clone().addScaledVector(ax, Math.round(vx0 / vt) * vt - vx0).addScaledVector(ay, Math.round(vy0 / vt) * vt - vy0);
    const lt = v.light, k = lt === "day" ? VOL_K.day : lt === "golden" ? VOL_K.golden : lt === "night" ? VOL_K.night : lt === "interior" ? (v.inTerminal ? VOL_K.terminal : v.name === "factory" ? VOL_K.hall : VOL_K.interior) : 0;
    fx.vol.setFrame(scene, cam, vc, sunDir, lt === "golden" ? "#ffc890" : lt === "night" ? "#9fb6ff" : "#ffe2b0", k, lt === "day" || lt === "golden");
    fx.glow.intensity = v.name === "plane" ? 0.18 /* r5 verifier: the white hull bloomed cream */ : lt === "night" ? 0.55 : 0.42; /* r5: warm halos on lamps, windows, sunlit edges like the refs (was 0.3) */ } // r18 fx.grade.amount = GRADE_STRENGTH[v.light];
  };
  const applyRef = useRef(apply); applyRef.current = apply;
  useFrame(() => applyRef.current(), -1); // inside this canvas's advance, before the composer (priority 1) renders
  return (<><primitive object={w.root} dispose={null} />{post}</>);
};

export const useEnv = () => {
  const [e, setE] = useState<Env | null>(null);
  const [h] = useState(() => delayRender("env assets (grass usd, sky exr)"));
  useEffect(() => { loadEnv().then((r) => { setE(r); continueRender(h); }, (err) => cancelRender(err)); }, [h]);
  return e;
};

export const useSedan = () => useGlb(staticFile("pudding/sedan_split.glb"));
/** one canvas of the town (test runs: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size; R3F clamps dpr >= 1) */
export const TownCanvas: React.FC<{ car: THREE.Group; env: Env; story: StoryDef }> = (p) => {
  const dpr = (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
  return (
    <ThreeCanvas width={1080} height={1920} {...(dpr ? { dpr } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 50, near: 0.1, far: 1500 }}>
      <Inner {...p} />
    </ThreeCanvas>
  );
};

export const PuddingWorld: React.FC = () => {
  const car = useSedan(), env = useEnv();
  if (!car || !env) return null;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <TownCanvas car={car} env={env} story={TOUR} />
    </AbsoluteFill>
  );
};
