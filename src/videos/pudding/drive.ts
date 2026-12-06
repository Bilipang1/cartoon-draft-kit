// Pudding drive test (user 2026-11-10: "some scenes would require drivers sitting inside cars, build some test scene
// first"; r20: "fix both" = hands on the wheel from the side + a driver in the semi's cab). Vehicles with see-through glass,
// an interior, and a 2D driver card seated at the (left-hand) wheel:
// - glass: decided per texel in the shader from the baked texture inside the vehicle's window band; cut from the body and
//   redrawn by a second layer as a light sky-blue tint (`glassify`)
// - interior: seats, dash, wheel, trims, so the cut windows never show an empty shell
// - driver (`seatDriver`): a toon `sit` card (Y billboard, cardShade, NOINK), its pose redrawn from the lens angle
//   (TurnSheet `lensOpts`: profile from the side, face through the windshield, back from behind). The hands are `abs` arm
//   targets: the wheel's two grips projected onto the card every frame, so they hold the rim from any angle (fixed
//   front-view arm offsets left the arms hanging in profile). Card scale `DRIVER_K` fits the big cartoon head under the
//   roof (a cartoon cheat, like the refs).
import * as THREE from "three";
import { NOINK } from "../../engine/ink";
import { twoTone } from "../../engine/shade";
import { cardShade } from "../../engine/cardshade";
import { lensOpts } from "../../TurnSheet";
import { Pen, bodyFront, Outfit, FrontOpts } from "./toon";
import { carPaintMat, fittedCopy, Env } from "./env";

const SU = 0.00216, HEADROOM = 400, HSIDE = 260, CK = 0.55; // metres per design unit; card margins; canvas px per unit
export const DRIVER_K = 0.68; // card scale in a vehicle (r19e: .72 put the crown through the sedan roof)
type V3 = { x: number; y: number; z: number };
type WheelSpec = V3 & { r: number; tilt: number };

/** a toon card mesh + its canvas (redrawn when the pose key changes) */
export const makeCard = () => {
  const W = Math.round((600 + 2 * HSIDE) * CK), H = Math.round((1000 + HEADROOM) * CK);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry((600 + 2 * HSIDE) * SU, (1000 + HEADROOM) * SU); geo.translate(0, (975 - (1000 - HEADROOM) / 2) * SU, 0);
  const mesh = new THREE.Mesh(geo, cardShade(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide })));
  mesh.layers.set(NOINK); mesh.castShadow = false; mesh.frustumCulled = false;
  let key = "";
  const draw = (o: Outfit, f: FrontOpts) => {
    const k = JSON.stringify(f); if (k === key) return; key = k;
    const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(CK, 0, 0, CK, 0, 0); g.translate(HSIDE, HEADROOM);
    bodyFront(new Pen(g), o, f); tex.needsUpdate = true;
  };
  return { mesh, draw };
};

/** body material with the glass cut out + the tinted glass layer. `glass` is a GLSL bool over diffuseColor (after
 *  map_fragment) and vP = vertex position x `k` (vehicle-local metres, floor plane y 0) */
const glassify = (base: THREE.Material, map: THREE.Texture, glass: string, k: number, tag: string) => {
  const inj = (sh: THREE.WebGLProgramParametersWithUniforms, code: string) => {
    sh.vertexShader = "varying vec3 vP;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\nvP = position * ${k.toFixed(5)};`);
    sh.fragmentShader = "varying vec3 vP;\n" + sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n" + code);
  };
  const prev = base.onBeforeCompile, key = base.customProgramCacheKey.bind(base);
  base.onBeforeCompile = (sh, r) => { prev.call(base, sh, r); inj(sh, `if ${glass} discard;`); }; // after map_fragment: carPaintMat replaces the color_fragment include
  base.customProgramCacheKey = () => key() + "_cut_" + tag;
  const layer = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true });
  layer.onBeforeCompile = (sh) => inj(sh, `if ( !${glass} ) discard;\ndiffuseColor = vec4( 0.72, 0.84, 0.95, 0.2 );`);
  layer.customProgramCacheKey = () => "glassLayer_" + tag;
  return { body: base, layer };
};
const addLayer = (m: THREE.Mesh, layer: THREE.Material) => { const g = new THREE.Mesh(m.geometry, layer); g.renderOrder = 5; g.layers.set(NOINK); m.add(g); };

/** interior box helper (vehicle-local metres) */
const boxer = (root: THREE.Object3D) => (m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; root.add(b); return b;
};
const vinyl = (() => { let t: THREE.Texture | null = null; return () => t ??= (() => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; g.fillStyle = "#7a5644"; g.fillRect(0, 0, 128, 128);
  for (let x = 8; x < 128; x += 21) { g.fillStyle = "rgba(40,24,20,.45)"; g.fillRect(x, 0, 3, 128); g.fillStyle = "rgba(255,230,210,.18)"; g.fillRect(x + 4, 0, 5, 128); } // tuck-and-roll pleats
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })(); })();
const mats = () => ({ trim: twoTone(new THREE.MeshLambertMaterial({ color: "#4a3c3a" })), seat: twoTone(new THREE.MeshLambertMaterial({ map: vinyl() })), dark: twoTone(new THREE.MeshLambertMaterial({ color: "#2a2428" })) });

/** the steering wheel (rim + column) and a seated driver whose hands hold the rim */
const seatDriver = (root: THREE.Object3D, who: Outfit, sole: V3, w: WheelSpec, dark: THREE.Material) => {
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(w.r, 0.022, 8, 28), dark); wheel.position.set(w.x, w.y, w.z); wheel.rotation.x = w.tilt; root.add(wheel);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8), dark); col.position.set(w.x, w.y - 0.1, w.z + 0.18); col.rotation.x = w.tilt - Math.PI / 2 + 0.6; root.add(col);
  const card = makeCard(); card.mesh.scale.setScalar(DRIVER_K); card.mesh.position.set(sole.x, sole.y, sole.z); root.add(card.mesh);
  // the two grips: eleven-to-one on the rim (r20: ten-to-two sat below the sedan's beltline, the door hid both hands from the side)
  const grips = [-1, 1].map((s) => new THREE.Vector3(s * w.r * 0.5, w.r * 0.86, 0).applyEuler(new THREE.Euler(w.tilt, 0, 0)).add(new THREE.Vector3(w.x, w.y, w.z)));
  const v = new THREE.Vector3(), q = new THREE.Quaternion(), P = new THREE.Vector3();
  return (cam: THREE.Camera, expr: FrontOpts["expr"], turnBy = 0) => {
    root.updateMatrixWorld(true);
    card.mesh.getWorldPosition(v); const cp = cam.getWorldPosition(new THREE.Vector3()).sub(v);
    root.getWorldQuaternion(q); const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(q).setY(0).normalize(), right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    // lens yaw seen from the driver: 0 = in front of them, +90 = on their right (TurnSheet convention)
    const yaw = (Math.atan2(cp.dot(right), cp.dot(fwd)) * 180) / Math.PI, el = (Math.atan2(cp.y, Math.hypot(cp.x, cp.z)) * 180) / Math.PI;
    const L = lensOpts(Math.round((yaw + turnBy) / 5) * 5, Math.max(0, Math.min(60, Math.round(el / 10) * 10)), false);
    // yaw-only billboard toward the lens; card right in world = (cos wy, 0, -sin wy)
    const wy = Math.atan2(cp.x, cp.z), py = new THREE.Euler().setFromQuaternion(q, "YXZ").y; card.mesh.rotation.set(0, wy - py, 0);
    const cr = new THREE.Vector3(Math.cos(wy), 0, -Math.sin(wy)), sc = SU * DRIVER_K;
    const hands = grips.map((g) => { P.copy(g); root.localToWorld(P); return [300 + P.clone().sub(v).dot(cr) / sc, 975 - (P.y - v.y) / sc] as [number, number]; }).sort((a, b) => a[0] - b[0]);
    const arms: FrontOpts["arms"] | undefined = L.back ? undefined : {
      l: { e: [0, 0], h: [Math.round(hands[0][0]), Math.round(hands[0][1])], abs: true, hold: "fist", front: true },
      r: { e: [0, 0], h: [Math.round(hands[1][0]), Math.round(hands[1][1])], abs: true, hold: "fist", front: true } };
    card.draw(who, { mode: "sit", seat: 0.45, seed: 3, expr, arms, ...L });
  };
};

/** turnBy (deg): the driver turns that far to their left (s4 r3: the manager looks round at the garage) */
export type DriveRig = { root: THREE.Group; update: (cam: THREE.Camera, expr?: FrontOpts["expr"], turnBy?: number) => void };

/** the hero split sedan with glass, interior and `who` at the wheel; place `root` like any car (faces +z, left = +x) */
export const makeDriveCar = (src: THREE.Group, tex: THREE.Texture, paint: string, who: Outfit): DriveRig => {
  // glass: in the window band (body y > .9 m), not paint (the atlas alpha is carPaintMat's paint mask) and not bright chrome.
  // A navy colour mask missed the glass with reflections in it (patchy side windows); the band keeps grille, hubs, bumpers whole
  const G = glassify(carPaintMat(tex, paint), tex, "( vP.y > 1.0 && diffuseColor.a < 0.5 && dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) < 0.35 )", 0.30246, "sedan");
  const wheelM = carPaintMat(tex, paint), root = new THREE.Group(), car = src.clone(true);
  const meshes: THREE.Mesh[] = []; car.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
  for (const m of meshes) { m.material = m.name === "body" ? G.body : wheelM; m.castShadow = m.receiveShadow = true; if (m.name === "body") addLayer(m, G.layer); } // collected first: the layer child is not re-skinned
  const cb = car.getObjectByName("car"), cbody = cb?.getObjectByName("body");
  if (cb && cbody) cbody.position.y -= 0.04 / cb.scale.x; // parked: settled on its springs (as World.tsx toonCar)
  root.add(car);
  // interior, sized from the measured body (sedan_split.glb x .3025): skin half-width .93 at y .6-.8, beltline ~1.05,
  // greenhouse half-width .74 -> .64 (y 1.15 -> 1.35), roof 1.42 over z -.8..0, windshield foot z ~.95
  const { trim, seat, dark } = mats(), box = boxer(root);
  box(trim, -0.8, 0.26, -1.4, 0.8, 0.32, 0.95); // floor
  for (const sx of [-1, 1]) { box(seat, sx * 0.4 - 0.23, 0.32, -0.45, sx * 0.4 + 0.23, 0.55, 0.08); box(seat, sx * 0.4 - 0.23, 0.55, -0.56, sx * 0.4 + 0.23, 1.08, -0.42).rotation.x = -0.14; }
  box(seat, -0.76, 0.32, -1.3, 0.76, 0.52, -0.85); box(seat, -0.7, 0.52, -1.36, 0.7, 1.0, -1.22); // rear bench
  box(dark, -0.78, 0.62, 0.45, 0.78, 0.88, 0.78); // dash (top 1.0 / z .92 poked out over the cowl)
  for (const sx of [-1, 1]) box(trim, sx * 0.78 - 0.03, 0.34, -1.25, sx * 0.78 + 0.03, 0.82, 0.5); // door trims below the glass
  box(trim, -0.5, 1.28, -0.85, 0.5, 1.31, 0.2); // headliner
  // wheel .84 (at .95 it crossed the face); soles .44: face above the wheel, crown under the roof liner
  const update = seatDriver(root, who, { x: 0.4, y: 0.44, z: -0.2 }, { x: 0.4, y: 0.84, z: 0.42, r: 0.17, tilt: -0.45 }, dark);
  return { root, update: (cam, expr = "neutral", turnBy = 0) => update(cam, expr, turnBy) };
};

/** the semi tractor (the user's Semi Truck Baked, fitted 6.6 m long, cab at the +z end, left = +x) with `who` at the wheel.
 *  Measured (fitted metres): body top 3.05, front face z ~3.05, cab sides x +-1.23. The pack has NO glass in its textures
 *  (the windshield is painted body teal, the door windows are cream chrome-atlas panels), so the windows are cut by
 *  position: the door windows (|x| > .85, z 1.5-2.7) and the windshield (z > 2.7), both in the y 2.05-2.78 band. */
export const makeDriveTruck = (env: Env, who: Outfit): DriveRig => {
  const root = new THREE.Group(), tr = fittedCopy(env.props.truck, { len: 6.6 });
  const meshes: THREE.Mesh[] = []; tr.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
  // the pack's textures, found by material name (GLTFLoader images are ImageBitmaps: no file name to match)
  const maps = new Set<THREE.Texture>();
  env.props.truck.traverse((o) => { const mm = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (mm?.map && /main_body|chrome_pieces/.test(mm.name)) maps.add(mm.map); });
  const WIN = "( vP.y > 2.05 && vP.y < 2.78 && ( ( abs( vP.x ) > 0.85 && vP.z > 1.5 && vP.z < 2.7 ) || ( vP.z > 2.7 && abs( vP.x ) < 1.02 ) ) )";
  meshes.forEach((m, i) => {
    const map = (m.material as THREE.MeshPhongMaterial).map;
    if (!map || !maps.has(map)) return; // the wheels keep their material
    const G = glassify(twoTone(new THREE.MeshPhongMaterial({ map, specular: "#4a4a52", shininess: 20 })), map, WIN, 1, "semi" + i);
    m.material = G.body; addLayer(m, G.layer);
  });
  root.add(tr);
  const { trim, seat, dark } = mats(), box = boxer(root);
  box(trim, -1.05, 1.32, 0.78, 1.05, 1.4, 2.85); // cab floor
  box(dark, -1.1, 1.4, 0.7, 1.1, 2.95, 0.78); // back wall of the day cab
  for (const sx of [-1, 1]) { box(seat, sx * 0.55 - 0.26, 1.4, 1.45, sx * 0.55 + 0.26, 1.62, 1.95); box(seat, sx * 0.55 - 0.26, 1.6, 1.32, sx * 0.55 + 0.26, 2.35, 1.48).rotation.x = -0.12; }
  box(dark, -1.0, 1.55, 2.55, 1.0, 1.92, 2.85); // dash
  box(trim, -0.95, 2.88, 0.8, 0.95, 2.92, 2.6); // headliner
  // the driver up high: soles 1.69 puts the head ~2.25-2.65, inside the 1.9-2.95 glass band
  const update = seatDriver(root, who, { x: 0.55, y: 1.69, z: 1.85 }, { x: 0.55, y: 2.02, z: 2.38, r: 0.22, tilt: -1.0 }, dark);
  return { root, update: (cam, expr = "neutral") => update(cam, expr) };
};
