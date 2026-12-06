// The whole film as one three.js scene: sky, sun, clouds, the Weinsberg castle sets (castle.ts: courtyard, gatehouse,
// road + wood, great hall interior) and the cast. update(id, f, camera) poses everything for shot
// `id` at frame f (a pure function of id + f).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, Kit, Ray, kitClone, GLOW_MATS, setSight } from "./build";
import { HEADROOM, HSIDE } from "./cast";
import { ctex, cloudHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset, LightName } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, WIDE_GEO } from "./cast";
import { FPS, SHOTS, CAMS, camAt, FLY_THRU, FOREGROUND, ShotDef, shotOf, coffinAt, canopyAt, hookZ, pathX, pathSlope, courseAt, SKIN, leafAt, leafBreak, barAt, GATE_COFFIN, CAMP_COFFIN, PLAIN_Y, BIER_Y, goldAt, flapAt, flapPoint, heapAt, HEAP, HEAP_ON, MATCH_CUT } from "./story";
import { buildSicily as buildCastle, PENNANTS, DYN } from "./sicily";
import { Sack3D, setSackNight } from "./sack3d";
import { Sword3D } from "./props3d";
import { poseSea } from "./sea";

/** ground height under the road / apron at z (x = 0) */
const gyAt = (z: number) => { const d = Math.max(0, z - 30), u = Math.min(1, d / 72); return z < 30 ? 0 : -26 * u * u * (3 - 2 * u); };
// ---------------- assets ----------------
const KENNEY = ["lantern", "cart", "stall-red", "stall-green"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

/** sun disc (solid, soft rim) and the flat golden halo (lighting.md 6 / depth.md 6.4: r50 13-26 % of the frame width) */
const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
/** soft radial falloff (white, alpha = 1 at the centre) for the night lamp halos and ground pools */
const poolTex = () => ctex("lampPool", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [u, a] of [[0, 1], [0.25, 0.75], [0.55, 0.3], [0.8, 0.08], [1, 0]]) gr.addColorStop(u, `rgba(255,255,255,${a})`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const smokeTex = () => ctex("smoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#8f8d96"], [150, 120, 70, "#a3a1aa"], [170, 165, 55, "#8f8d96"], [120, 100, 50, "#b4b2ba"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
});

/** every lens position of the film looking at its subject: centre, sides and top of frame (houses there are left out) */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 2) {
    const c = camAt(s.id, Math.max(0, f)), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

const SUN_SHOT: Record<number, { az?: number; el?: number }> = {};
/** pitch (rad) a shot may frame by lens shift; steeper looks tilt the camera for the rest */
const SHIFT_MAX = (35 * Math.PI) / 180;
/** ndc height of the look point above the frame centre */
const FRAME_UP = 0.16;

type Mats = Record<string, THREE.Material>;
const AUDIT_GREEN = new THREE.Color(0, 1, 0);
const AUDIT_NORMALS = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
const AUDIT_BLACK = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false, side: THREE.DoubleSide });
const BV_BLACK = new THREE.Color(0, 0, 0), BV_WHITE = new THREE.MeshLambertMaterial({ color: 0x303030, side: THREE.DoubleSide }); // BLENDER_TEST

/** r8 light-emitting fx cards drawn additively */
const LIGHT_KEYS = /^(glowHalo|glowPool|mote|glint|spark)/;
export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private wides: Actor[] = [];
  private fxs: Fx[] = [];
  private sacks: Sack3D[] = [];
  private swords: Sword3D[] = [];
  private wheels: THREE.Object3D[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  /** r8 the volumetric pass (volumetric.ts) reads the sun light + its current direction */
  get sunLight() { return this.sun; }
  readonly sunNow = new THREE.Vector3(0, 1, 0);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private nightFx: THREE.Object3D[] = [];
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<LightName, THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private props: THREE.Mesh[] = [];
  private dyn: typeof DYN = DYN;
  private pennants: typeof PENNANTS = [];
  private nearHidden = new Map<number, Set<THREE.Mesh>>();
  /** r1 (playback: canopies, banners and crates filled the frame edge): small set pieces within ~1.2 m of a shot's
   *  lens path are left out of that whole shot (LESSONS 3: decided once per shot, so nothing pops out mid-move) */
  private hideNear(id: number) {
    let h = this.nearHidden.get(id);
    if (h) return h;
    h = new Set();
    const s = shotOf(id), path: THREE.Vector3[] = [];
    for (let f = Math.max(0, s.a - 6); f <= s.b + 6; f += 2) if (f < FLY_THRU[0] || f > FLY_THRU[1]) path.push(V(...camAt(id, f).pos)); // r5: the gate fly-through hides nothing (it emptied the passage vault for shot 11)
    for (const m of this.props) {
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      const b = this.sph.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld);
      if (b.radius > 4.5) continue; // walls, terrain, buildings stay (the sight-line culler in build.ts owns those)
      let night = m.name === "dynFlap" || m.name === "storyFlapR"; m.traverseAncestors((o) => { if (o.name === "nightStores" || o.name === "graveSet" || o.name === "chiefTentSet" || o.name === "dynHeap" || o.name === "dynCoffin" || o.name === "dynCanopy" || o.name === "trestleE" || o.name === "bishopBench" || o.name.startsWith("gateLeaf")) night = true; }); // H1 v10: the gate leaves are story props (one vanished at the shot 9 -> 10 boundary) // story sets stay (scene D v1: the door cloths)
      if (night) continue; // v3: the king's stores are placed for the night lens on purpose
      if (path.some((p) => p.distanceTo(b.center) < b.radius + 1.2)) h.add(m);
    }
    this.nearHidden.set(id, h);
    return h;
  }

  constructor(kit: Kit) {
    const R = this.root, M: Mats = {};
    void M;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)), night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)), interior: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)), nightin: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    // ---- the sets ----
    setSight(sightLines());
    const before = new Set<THREE.Object3D>(); R.traverse((o) => before.add(o));
    buildCastle(R, kit);
    // r2: DYN + PENNANTS are module globals refilled by every build; a dissolve keeps TWO worlds alive in one tab, so each
    // world keeps its own pieces (else world A posed world B's gate leaves and A's stayed open in the video)
    this.dyn = { ...DYN, bars: [...DYN.bars], leaves: [...DYN.leaves], courses: [...DYN.courses], hang: [...DYN.hang] }; this.pennants = [...PENNANTS];
    R.updateMatrixWorld(true);
    R.traverse((o) => { if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && !before.has(o)) this.props.push(o); });
    R.traverse((o) => { if (o.name === "grindWheel") this.wheels.push(o); });
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
    void poolTex; void smokeTex;
  }

  /** camera-relative sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
  /** r8 the light-shaft direction: fixed in the world per shot like the sun, but ahead-right of the shot's view (where the
   *  user's reference paintings put their god rays), so shafts reach toward the lens; the key light stays as approved */
  /** the shaft map's fixed centre per shot (the mid-shot look point): a window that moved with the lens would crawl */
  hazeCenter(id: number) { const s = shotOf(id), c = camAt(id, Math.round((s.a + s.b) / 2)); return new THREE.Vector3(...c.look); }
  hazeDir(id: number) { const s = shotOf(id); return s.light === "interior" || s.light === "nightin" ? this.shotSun(id, s, LIGHTS[s.light]) : this.shotSun(id, { ...s, sunAz: 52, sunEl: 30 } as ShotDef, LIGHTS[s.light], 1000 + id); } // v6: inside, the haze rides the real sun (shafts through the windows)
  private shotSun(id: number, s: ShotDef, L: LightPreset, key = id) {
    let v = this.sunCache.get(key);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const ss = s as ShotDef & { sunAz?: number; sunEl?: number };
    if (ss.sunW && key === id) { v = new THREE.Vector3(...ss.sunW).normalize(); this.sunCache.set(key, v); return v; } // r1: one world sun for a take split over shot ids
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az); // screen right = (-fz, fx)
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(key, v);
    return v;
  }

  /** Audit renders for audit_frames.py (inputProps post.view, no post chain): "mask" = character cards only on flat
   *  #00ff00; "occ" = the same plus every world mesh drawn flat #000 so occluders show; "normals" = world only, as view
   *  normals (its edges are the true 3D geometry edges: silhouettes + creases, no painted texture). "occ" also logs AUDIT_CLIP when
   *  the lens sits inside a prop/house bounding box (camera-in-geometry check). Call after update(). */
  // BLENDER_TEST (2026-11-14 Blender benchmark, remove after): "fgmask" = characters + coffin + canopy flat white over a black
  // world that still occludes them; "shA" / "shB" = a flat white world with / without the foreground's shadows and contact pools
  // (ratio shA / shB = the shadows to multiply onto the Blender background). Materials are swapped back in bvRestore().
  private bvSaved = new Map<THREE.Mesh, { m: THREE.Material | THREE.Material[]; v: boolean }>();
  private bvWhite = new Map<THREE.Mesh, THREE.MeshBasicMaterial>();
  bvRestore() { for (const [o, s] of this.bvSaved) { o.material = s.m; o.visible = s.v; } this.bvSaved.clear(); }
  blenderView(mode: "fgmask" | "shA" | "shB", scene: THREE.Scene) {
    const fg = new Set<THREE.Object3D>(), blobs = new Set<THREE.Object3D>();
    for (const a of [...this.actors, ...this.wides]) fg.add(a.mesh);
    for (const e of this.fxs) (e.mesh.material === e.blob ? blobs : e.mesh.material === e.mat ? fg : blobs).add(e.mesh);
    for (const s of [...this.sacks, ...this.swords]) s.g.traverse((o) => fg.add(o));
    this.root.traverse((o) => { if (o.name === "dynCoffin" || o.name === "dynCanopy") o.traverse((c) => fg.add(c)); });
    const sky = new Set<THREE.Object3D>([this.sky, this.sunDisc, this.sunHalo, ...this.clouds, ...this.nightFx]);
    scene.fog = null; scene.background = BV_BLACK;
    this.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return;
      const m = o as THREE.Mesh;
      this.bvSaved.set(m, { m: m.material, v: m.visible });
      if (sky.has(o) || o instanceof THREE.Sprite) { o.visible = false; return; }
      const orig = [m.material].flat()[0] as THREE.MeshBasicMaterial;
      if (blobs.has(o)) { if (mode !== "shA" || orig !== (this.fxs.find((e) => e.mesh === o)?.blob)) o.visible = false; return; }
      if (fg.has(o)) {
        if (mode === "shB") { o.visible = false; return; }
        let w = this.bvWhite.get(m);
        if (!w) { w = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, side: THREE.DoubleSide, alphaTest: 0.5 }); this.bvWhite.set(m, w); }
        w.map = orig.map ?? null; w.alphaTest = orig.map ? 0.5 : 0; w.colorWrite = mode === "fgmask"; w.depthWrite = mode === "fgmask";
        if (!w.userData.bv) { w.userData.bv = 1; w.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>", "gl_FragColor = vec4(1.0);"); }; }
        m.material = w; return;
      }
      m.material = mode === "fgmask" ? AUDIT_BLACK : BV_WHITE;
    });
  }
  auditView(mode: "mask" | "occ" | "normals", f: number, cam: THREE.Camera, scene: THREE.Scene) {
    const chars = new Set<THREE.Object3D>([...this.actors.map((a) => a.mesh), ...this.wides.map((a) => a.mesh)]);
    const skyish = new Set<THREE.Object3D>([this.sky, this.sunDisc, this.sunHalo, ...this.nightFx, ...this.clouds, ...this.fxs.map((e) => e.mesh)]);
    scene.fog = null; scene.background = AUDIT_GREEN;
    const solids: THREE.Object3D[] = [];
    this.root.traverse((o) => {
      if (mode === "normals" && chars.has(o)) { o.visible = false; return; }
      if (chars.has(o) || !(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return;
      if (mode === "mask" || skyish.has(o)) { o.visible = false; return; }
      (o as THREE.Mesh).material = mode === "normals" ? AUDIT_NORMALS : AUDIT_BLACK;
      if (o.visible) solids.push(o);
    });
    if (mode !== "occ") return;
    // inside a closed mesh = most of 6 axis rays hit a BACK face first (bounding boxes lie for chains and hollow strands)
    const rc = new THREE.Raycaster(), n = new THREE.Vector3();
    rc.far = 25; rc.layers.enableAll();
    let back = 0, name = "";
    for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as const) {
      rc.set(cam.position, new THREE.Vector3(...d));
      const h = rc.intersectObjects(solids, false)[0];
      if (!h?.face) continue;
      n.copy(h.face.normal).transformDirection(h.object.matrixWorld);
      if (n.dot(rc.ray.direction) > 0) { back++; name = h.object.name || h.object.type; }
    }
    if (back >= 5) console.warn(`AUDIT_CLIP f=${f} obj=${name} backfaces=${back}/6`);
  }

  /** r1 the moving set pieces: the coffin (in the tent at night, carried, set down across the doorway), the canopy, the
   *  two iron bars, the gate leaves */
  private shadowRs = new Map<number, number>();
  /** the shadow frustum half-size for a whole shot: its widest need over the shot's lens path (constant = no shimmer) */
  private shadowR(id: number, light: string) {
    let r = this.shadowRs.get(id);
    if (r === undefined) {
      r = 12;
      // Harald H1 v9 (verifier: "the wall texture changes" at the shot 9 -> 10 boundary): every shot id of ONE take (same CAMS keys)
      // shares one shadow frustum size, or the shadow texels jump where the ids meet
      for (const s of SHOTS.filter((q) => CAMS[q.id] === CAMS[id])) for (let f = s.a; f < s.b; f += 3) { const c = camAt(s.id, f); r = Math.max(r, THREE.MathUtils.clamp(Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * 1.15 + 7, 12, 95)); }
      if (light !== "day") r = Math.max(r, 30);
      r = Math.ceil(r / 4) * 4; this.shadowRs.set(id, r);
    }
    return r;
  }
  private poseDyn(id: number, f: number) {
    const D = this.dyn, s = shotOf(id);
    if (!D.coffin) return;
    D.coffin.visible = id !== 6 && id !== 5 && id !== 7;
    if (s.place === "camp") { D.coffin.position.set(CAMP_COFFIN[0], PLAIN_Y + 0.9 - 0.16, CAMP_COFFIN[2]); D.coffin.rotation.set(0, 0, 0); }
    else if (id <= 3) { D.coffin.visible = id === 1; const z = hookZ(f); D.coffin.position.set(pathX(z), gyAt(z) + BIER_Y, z); D.coffin.rotation.set(0, Math.atan(pathSlope(z)), 0); } // scene A v2: on the road
    else { const c = coffinAt(f), rest = 1 - Math.min(1, Math.max(0, (f - 920) / 12)), pt = rest > 0 ? Math.atan(gyAt(c.z - 0.5) - gyAt(c.z + 0.5)) * rest : 0; // r5 (user: "the coffin ... underground like 10 % because of the upward hill"): lying on the road it follows the slope, levelling as it is lifted
      D.coffin.position.set(c.x, gyAt(c.z) + c.y, c.z); D.coffin.rotation.set(pt, c.yaw, c.roll ?? 0, "YXZ"); } // e3: rocks as it lands
    if (D.canopy) { const c = canopyAt(f); D.canopy.visible = id >= 8 && c.show && !(id === 8 && f < MATCH_CUT); D.canopy.position.set(c.x, gyAt(c.z) + c.lift, c.z); D.canopy.rotation.set(c.pitch, c.yaw, c.roll); } // H1: carried a little higher, then the poles planted // scene E1: turns with the road
    if (D.heap) { const k = heapAt(f); D.heap.visible = id === 6 && f >= HEAP_ON && k > 0.02; D.heap.position.set(HEAP[0], HEAP[1], HEAP[2]); D.heap.scale.set(0.55 + 0.45 * k, Math.max(0.02, k), 0.55 + 0.45 * k); } // scene E1: the gold melts away
    D.bars.forEach((b, i) => { const sd = i ? 1 : -1, k = barAt(f, sd); b.visible = id >= 11 && k.show; b.position.set(0, 0, 1.6 * (1 - k.k)); });
    D.courses.forEach((m, k) => { const f0 = courseAt(Math.floor(k / Math.max(1, D.courses.length / SKIN.n))); m.visible = f >= f0; m.position.y = 0.45 * (1 - Math.min(1, Math.max(0, (f - f0) / 3)) ** 2); });
    D.leaves.forEach((l, i) => { const sd = i ? 1 : -1, br = leafBreak(f, sd), p0 = (l.userData.p0 ??= l.position.clone()) as THREE.Vector3; // r3: the burst tips each leaf over flat
      l.rotation.set(0, sd * leafAt(id, f, sd), id >= 10 ? sd * br.tilt : 0); l.position.set(p0.x, p0.y + 0.09 * Math.sin(br.tilt), p0.z + (id >= 10 ? br.dz : 0)); });
    // scene B: the hung ladders swing in the wind: a slow gust + a quick flutter, outward from the wall, sideways about
    // the hook; a one-rail ladder rests tilted (its COM under the hook), and a little twist on the hook
    D.hang.forEach((g) => { const h = g.userData as { len: number; broken: number; ph: number; hero: number }, t = f / FPS, w = 0.55 + 0.45 * Math.sin(t * 2.4 + h.ph) + 0.12 * Math.sin(t * 7.1 + h.ph * 2), A = h.hero ? 1.25 : 0.55;
      const rest = h.broken ? -Math.atan(0.28 / (h.len / 2)) : 0;
      g.rotation.set(-(0.035 + 0.085 * w * A), 0.07 * A * Math.sin(t * 2.0 + h.ph * 1.3), rest + A * (0.075 * Math.sin(t * 2.4 + h.ph - 0.6) + 0.02 * Math.sin(t * 6.3 + h.ph)), "ZXY"); });
    // scene C: the sea + spray run on the frame clock; the gold wall trace only in the aerial of shot 3
    poseSea(D.sea, D.spray, f, this.sunNow, s.light);
    if (D.dust) { D.dust.visible = id === 3; (D.dust.material as THREE.ShaderMaterial).uniforms.uT.value = f / FPS; }
    if (D.gold) { const g = goldAt(f), u = (D.gold.material as THREE.ShaderMaterial).uniforms; D.gold.visible = id === 3 && g.prog > 0 && g.fade > 0;
      u.uProg.value = g.prog; u.uPulse.value = g.pulse; u.uFade.value = g.fade; u.uT.value = f / FPS; }
    // scene D v1 (user: "make the tent entrance clothing interactive so the character actually slides the cloth"): the door
    // cloth follows the spy's hand (story.ts flapGrip = its free edge); the light inside spills out as it opens
    if (D.flap) { const k = id === 4 ? flapAt(f) : 0, p = D.flap.geometry.attributes.position as THREE.BufferAttribute; let n = 0;
      for (let j = 0; j <= 10; j++) for (let i = 0; i <= 12; i++) { const q = flapPoint(-1, i / 12, j / 10, k, f); p.setXYZ(n++, q[0], q[1], q[2]); }
      p.needsUpdate = true; D.flap.geometry.computeVertexNormals(); }
    if (D.spill) D.spill.intensity = id === 4 ? 0.1 + 1.0 * Math.min(1, Math.max(0, flapAt(f))) : 0;
    void GATE_COFFIN;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private wide(i: number) { while (this.wides.length <= i) this.wides.push(new Actor(this.root, WIDE_GEO)); return this.wides[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotOf(id), L = LIGHTS[s.light];
    const c = camAt(id, f);
    // two-point perspective (user 2026-11-03: "the perspective still ain't right"): the lens stays level and a vertical
    // lens shift frames up or down, like an architecture camera, so walls, columns and the upright character cards stay
    // parallel. Only pitch beyond SHIFT_MAX is real tilt (steep aerials).
    const dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2], hz = Math.hypot(dx, dz) || 1e-6;
    const pitch = Math.atan2(dy, hz), tilt = Math.sign(pitch) * Math.max(0, Math.abs(pitch) - SHIFT_MAX), shift = pitch - tilt;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.pos[0] + dx, c.pos[1] + hz * Math.tan(tilt), c.pos[2] + dz); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix();
    // the look point lands back on the frame centre: ndc_y = p11 tan(a) - p21 = 0 at a = shift (relative to the tilted axis)
    // ... then FRAME_UP raises it to 42 % from the top: hero heads sit where the refs put them (35-45 %), subtitles clear
    cam.projectionMatrix.elements[9] = Math.tan(shift) / Math.tan((c.fov * Math.PI) / 360) - FRAME_UP;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // scene A v4 (user: "the support horizontal flickers" on the crane): the shadow camera was re-sized from the lens
    // distance and re-centred on the look point EVERY frame, so shadow texels scaled + slid = shimmering shadow edges.
    // Its size is now fixed per shot (the widest the shot needs) and its centre snaps to whole shadow texels.
    void dist; const Rr = this.shadowR(id, s.light);
    const tx = (2 * Rr) / 4096, ax = new THREE.Vector3(0, 1, 0).cross(sunDir).normalize(), ay = sunDir.clone().cross(ax);
    const fx0 = focus.dot(ax), fy0 = focus.dot(ay), sf = focus.clone().addScaledVector(ax, Math.round(fx0 / tx) * tx - fx0).addScaledVector(ay, Math.round(fy0 / tx) * tx - fy0);
    this.sun.position.copy(sf).addScaledVector(sunDir, 220); this.sun.target.position.copy(sf); this.sunNow.copy(sunDir);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat * (s.place === "hall" ? 1.15 : 1.05); // temple 1.4: audit r3 sat 0.355 // pale temple stone / shaded street sand read grey (audit sat 0.37 vs refs 0.48)
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    if (id === 3) { const k = Math.min(1, Math.max(0, (c.pos[1] - 15) / 80)); this.fog.near += 160 * k; this.fog.far += 900 * k; } // scene C aerial: looking down through less air (a 130 m lens read milky)
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden" || s.light === "night";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 1.4 : 3.0)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(s.light === "night" ? 0.35 : 1.9);
      const disc = (this.sunDisc.material as THREE.SpriteMaterial).color;
      if (s.light === "night") disc.setRGB(2.2, 2.4, 3.0); else disc.setRGB(6.0, 4.4, 2.4);
    }
    const night = s.light === "night" || s.light === "nightin";
    for (const m of GLOW_MATS) m.emissiveIntensity = night ? 2.6 : 0;
    setSackNight(night);
    for (const o of this.nightFx) o.visible = night;
    { const mt = this.root.getObjectByName("mountains"); if (mt) mt.visible = !night; } // v4 backdrop: day palette
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    const hid = this.hideNear(id);
    for (const m of this.props) m.visible = !hid.has(m) && !(night && m.name === "dayOnly"); // r5: the fountain veil read as a pale box at night
    const stores = this.root.getObjectByName("nightStores"); if (stores) stores.visible = night; const nf = this.root.getObjectByName("nightFires"); if (nf) nf.visible = night; // Harald v4: lit fires + their point lights // v3: the king's stores, night only (this World's own group)
    // ---- r1 named set groups per shot (the memory ladders, the timelapse wall, the litter of the present) ----
    for (const n of ["ladderPast", "buildPast", "nowOnly", "bigTown", "trestleE", "bishopBench"]) { const g = this.root.getObjectByName(n); if (g) g.visible = !(s.hide ?? []).includes(n) && (n === "nowOnly" || (s.show ?? []).includes(n)); }
    for (const n of ["streetLaundry"]) { const g = this.root.getObjectByName(n); if (g) g.visible = !(s.hide ?? []).includes(n); } // scene I1: shown unless a shot hides it
    { const hp = this.root.getObjectByName("hookPines"); if (hp) hp.visible = id !== 3; } // scene C: shot 1's framing pines read as green balls from the aerial rise
    this.poseDyn(id, f);
    // ---- pennants ripple in the wind ----
    for (const fl of this.pennants) {
      const p = fl.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const u = (i % 13) / 12, y = i < 13 ? 1 : -1, L = fl.geometry.boundingBox ? 1 : 1; void L;
        const W = (fl.userData.w ??= (() => { fl.geometry.computeBoundingBox(); return fl.geometry.boundingBox!.max.x; })()), H = (fl.userData.h ??= fl.geometry.boundingBox!.max.y);
        p.setXYZ(i, u * W, y * H * (1 - 0.55 * u) + 0.06 * u * Math.sin(t * 4 - u * 3), 0.28 * u * W / 3.2 * Math.sin(t * 5 - u * 5 + fl.position.x)); }
      p.needsUpdate = true;
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0, wi = 0;
    const used: Actor[] = [];
    // every card faces the same way, parallel to the image plane: cards turned each toward the lens position sat at
    // slightly different angles and sliced through their neighbours in crowds (user 2026-11-03: "clipping")
    const camYaw = Math.atan2(cam.position.x - c.look[0], cam.position.z - c.look[2]);
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5 * Math.max(1, sc2)))) continue;
      const a = p.geo === "wide" ? this.wide(wi++) : this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      // body cards carry HEADROOM design units above the 600 x 1000 drawing (raised cats, crowns, spears)
      a.r = p.geo === "wide" ? this.pool.req(p.key, w, h, k, p.draw)
        : this.pool.req(p.key, Math.round((w * (600 + 2 * HSIDE)) / 600), Math.round((h * (1000 + HEADROOM)) / 1000), k, (pen) => { pen.g.translate(HSIDE, HEADROOM); p.draw(pen); });
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y + (p.geo === "wide" ? 0 : 0.05), p.z); // v7: feet on the ground (road +3.5 cm, paths +1.2 cm, street +3 cm sank them)
      // r12c: above ~25 deg the card leans back about its feet toward the lens (90 deg from straight above), so a crane up
      // to a top-down view never sees it edge-on; cast.ts draws the matching view from above
      const elc = Math.atan2(cam.position.y - (p.y + 1.1 * sc2), Math.hypot(cam.position.x - p.x, cam.position.z - p.z));
      a.mesh.rotation.set(-Math.max(0, elc - 0.436) * ((Math.PI / 2) / (Math.PI / 2 - 0.436)), p.yaw ?? camYaw, p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (p.pull) { const D = cam.position.distanceTo(a.mesh.position), s = Math.max(0.2, (D - p.pull) / D); a.mesh.position.sub(cam.position).multiplyScalar(s).add(cam.position); a.mesh.scale.multiplyScalar(s); } // homothety about the lens
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    // LESSONS 0 card-overlap check (Harald H1 v2: "two viking soldiers are on top of each other"): two near characters whose heads
    // land on the same spot of the frame are logged (AUDIT_OVERLAP, forwarded by the stills runner)
    { const hs: { k: string; x: number; y: number; r: number; d: number }[] = [], fpx = 960 / Math.tan((cam.fov * Math.PI) / 360);
      for (const p of st.places) { if (p.geo === "wide") continue; const sc = p.scale ?? 1, hp = this.v.set(p.x, p.y + 1.45 * sc, p.z), d = hp.distanceTo(cam.position);
        if (d > 16) continue; const q = hp.clone().project(cam); if (q.z > 1 || Math.abs(q.x) > 1 || Math.abs(q.y) > 1) continue;
        hs.push({ k: p.key.slice(0, 14), x: (q.x + 1) * 540, y: (1 - q.y) * 960, r: (0.2 * sc / d) * fpx, d }); }
      for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) { const A = hs[i], B = hs[j];
        if (Math.hypot(A.x - B.x, A.y - B.y) < 1.0 * (A.r + B.r)) console.warn(`AUDIT_OVERLAP f=${f} ${A.k}@${A.d.toFixed(1)} ${B.k}@${B.d.toFixed(1)}`); } }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    for (let i = wi; i < this.wides.length; i++) this.wides[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      const add = !!p.soft && LIGHT_KEYS.test(p.key);
      e2.use(!!p.soft, add, p.key.startsWith("glowBack"));
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      // r8: a glow card sits a little toward the lens from its flame, so the wall behind a torch never slices it
      if (add && !p.flat) { const dd = cam.position.distanceTo(e2.mesh.position); e2.mesh.position.lerp(cam.position, Math.min(0.5 * Math.max(p.w, p.h), 0.45 * dd) / Math.max(dd, 1e-3)); }
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    // Weinsberg: the 3D sacks (carried, on the ground, with a man inside)
    const sk = st.sacks ?? [];
    while (this.sacks.length < sk.length) this.sacks.push(new Sack3D(this.root));
    this.sacks.forEach((m, i) => { if (i < sk.length) m.set(sk[i]); else m.g.visible = false; });
    // r5: the 3D blades on the grindstones, and the wheels turning (top rim away from the seated soldier, ~1.2 rev/s)
    const sw = st.swords ?? [];
    while (this.swords.length < sw.length) this.swords.push(new Sword3D(this.root));
    this.swords.forEach((m, i) => { if (i < sw.length) m.set(sw[i]); else m.g.visible = false; });
    for (const w of this.wheels) w.rotation.z = t * 7.5 + w.position.z;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e3 of fused) e3.bind();
    return focus;
  }
}
