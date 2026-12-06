// The WW2 timeline's sets (town, shore, harbour, snow): only the current shot's set is visible, so one canvas can
// play any year. Sky, light rig, water and billboards work exactly as in the bridge short's world.ts.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, boxGeo, quad, tri, V, lam, buildTown, Kit, Ray } from "./build";
import { bed, rep, rng, ctex, stoneHD, cobbleHD, grassHD, planksHD, waterNear, waterFar, cloudHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, LFB, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, D0, SHOTS, F1, camAt, V3, ShotDef, SetName } from "./story";

// ---------------- assets ----------------
const KENNEY = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_cone", "tree-high-round", "tree", "plant_bushLarge", "plant_bushDetailed",
  "plant_bush", "hedge", "flower_redA", "flower_yellowA", "flower_purpleA", "grass_large", "grass", "lily_large", "lantern", "cart", "stall-red",
  "stall-green", "stall-bench", "banner-red", "banner-green", "windmill", "canoe"];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`bridge/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

const beamBetween = (a: THREE.Vector3, b: THREE.Vector3, th: number) => {
  const g = new THREE.BoxGeometry(th, a.distanceTo(b), th);
  const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1));
  return g.applyMatrix4(m);
};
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
const smokeTex = () => ctex("smoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#8f8d96"], [150, 120, 70, "#a3a1aa"], [170, 165, 55, "#8f8d96"], [120, 100, 50, "#b4b2ba"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
});
/** speckled ground: sand or snow */
const groundTex = (key: string, base: string, specks: string[]) => ctex(key, 512, 512, (g) => {
  const r = rng(key.length * 17 + 3);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = specks[i % specks.length]; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 2); }
});
const yearTex = (year: string) => ctex("year" + year, 700, 400, (g) => {
  g.fillStyle = "#efe3c8"; g.fillRect(0, 0, 700, 400);
  g.strokeStyle = "#241726"; g.lineWidth = 18; g.strokeRect(14, 14, 672, 372);
  g.fillStyle = "#241726"; g.font = "900 270px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(year, 350, 212);
});
const unionTex = () => ctex("flagUnion", 256, 128, (g) => {
  g.fillStyle = "#1f3a7a"; g.fillRect(0, 0, 256, 128);
  const line = (c: string, w: number, a: number[]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[2], a[3]); g.stroke(); };
  for (const a of [[0, 0, 256, 128], [256, 0, 0, 128]]) { line("#ffffff", 26, a); line("#c8102e", 9, a); }
  line("#ffffff", 42, [128, 0, 128, 128]); line("#ffffff", 42, [0, 64, 256, 64]); line("#c8102e", 25, [128, 0, 128, 128]); line("#c8102e", 25, [0, 64, 256, 64]);
});
const redTex = () => ctex("flagRed", 64, 32, (g) => { g.fillStyle = "#c0282d"; g.fillRect(0, 0, 64, 32); });

/** a warship broadside along x, bow at +x */
const warship = (b: Batch, hull: THREE.Material, x: number, z: number, L: number, y = D0 - 0.6) => {
  const w = L * 0.09, H = L * 0.075, x0 = x - L / 2, x1 = x + L * 0.36, tip = x + L / 2, top = y + H;
  b.add(boxGeo(V(x0, y - 2, z - w), V(x1, top, z + w)), hull);
  b.add(quad(V(x1, y - 2, z - w), V(tip, y - 2, z), V(tip, top, z), V(x1, top, z - w)), hull);
  b.add(quad(V(x1, y - 2, z + w), V(tip, y - 2, z), V(tip, top, z), V(x1, top, z + w)), hull);
  b.add(tri(V(x1, top, z + w), V(tip, top, z), V(x1, top, z - w)), hull);
  const s = L / 60;
  b.add(boxGeo(V(x - 10 * s, top, z - 2.4 * s), V(x + 8 * s, top + 3 * s, z + 2.4 * s)), hull);
  b.add(boxGeo(V(x - 6 * s, top + 3 * s, z - 1.8 * s), V(x + 5 * s, top + 6 * s, z + 1.8 * s)), hull);
  b.add(boxGeo(V(x + 1 * s, top + 6 * s, z - 1.3 * s), V(x + 4 * s, top + 9 * s, z + 1.3 * s)), hull);
  b.add(beamBetween(V(x + 2.5 * s, top + 9 * s, z), V(x + 2.5 * s, top + 16 * s, z), 0.4 * s), hull);
  const fn = new THREE.CylinderGeometry(1.1 * s, 1.2 * s, 5 * s, 12);
  for (const dx of [-5, -2]) b.add(fn.clone(), hull, new THREE.Matrix4().makeTranslation(x + dx * s, top + 8 * s, z));
  for (const dx of [-20, 15, 21]) {
    b.add(boxGeo(V(x + (dx - 2.2) * s, top, z - 2 * s), V(x + (dx + 2.2) * s, top + 1.9 * s, z + 2 * s)), hull);
    const sgn = dx < 0 ? -1 : 1;
    for (const dz of [-0.7, 0.7]) b.add(boxGeo(V(x + dx * s + (sgn < 0 ? -7 * s : 2 * s), top + 0.9 * s, z + (dz - 0.18) * s), V(x + dx * s + (sgn < 0 ? -2 * s : 7 * s), top + 1.25 * s, z + (dz + 0.18) * s)), hull);
  }
};
const smallBoat = (b: Batch, wood: THREE.Material, cabin: THREE.Material, x: number, z: number) => {
  b.add(boxGeo(V(x - 1.2, D0 - 0.4, z - 3.2), V(x + 1.2, D0 + 0.9, z + 3.2)), wood);
  b.add(boxGeo(V(x - 0.9, D0 + 0.9, z - 1.2), V(x + 0.9, D0 + 2.1, z + 1)), cabin);
};
const landingCraft = (b: Batch, m: THREE.Material, deck: THREE.Material, x: number, z: number) => {
  b.add(boxGeo(V(x - 1.7, D0 - 0.4, z), V(x - 1.5, D0 + 1.8, z + 9)), m);
  b.add(boxGeo(V(x + 1.5, D0 - 0.4, z), V(x + 1.7, D0 + 1.8, z + 9)), m);
  b.add(boxGeo(V(x - 1.7, D0 - 0.4, z + 8.8), V(x + 1.7, D0 + 2.1, z + 9)), m);
  b.add(boxGeo(V(x - 1.5, D0 - 0.4, z + 0.2), V(x + 1.5, D0 + 0.1, z + 8.8)), deck);
  b.add(boxGeo(V(x - 1.5, D0 - 0.1, z - 2.8), V(x + 1.5, D0 + 0.04, z)), deck); // ramp lowered onto the sand
};
const hedgehog = (b: Batch, m: THREE.Material, x: number, z: number) => {
  const A = (a: number, c: number) => [V(x + a * 0.9, D0, z + c * 0.9), V(x - a * 0.9, D0 + 1.6, z - c * 0.9)] as const;
  for (const [a, c] of [[1, 0], [-0.5, 0.86], [-0.5, -0.86]] as const) { const [p, q] = A(a, c); b.add(beamBetween(p, q, 0.14), m); }
};
/** broken wall from (x0, z0) to (x1, z1): uneven piers, window gaps, snow on every top */
const ruin = (b: Batch, m: THREE.Material, snow: THREE.Material, x0: number, z0: number, x1: number, z1: number, h: number, seed: number) => {
  const r = rng(seed), L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 2.4), ux = (x1 - x0) / n, uz = (z1 - z0) / n, th = 0.35;
  for (let i = 0; i < n; i++) {
    const ax = x0 + ux * i, az = z0 + uz * i, bx = ax + ux, bz = az + uz, top = h * (0.25 + 0.75 * r()) * (i % 3 === 2 ? 0.45 : 1);
    const lo = V(Math.min(ax, bx) - (uz ? th : 0), D0, Math.min(az, bz) - (ux ? th : 0)), hi = V(Math.max(ax, bx) + (uz ? th : 0), D0 + top, Math.max(az, bz) + (ux ? th : 0));
    b.add(boxGeo(lo, hi, 2), m);
    b.add(boxGeo(V(lo.x - 0.04, D0 + top, lo.z - 0.04), V(hi.x + 0.04, D0 + top + 0.16, hi.z + 0.04)), snow);
  }
};

const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) {
    if (s.set !== "town") continue;
    for (let f = s.a - 8; f < s.b + 8; f += 2) {
      const c = camAt(s.id, Math.max(0, f)), o = V(...c.pos), look = V(...c.look);
      const fw = look.clone().sub(o), len = fw.length();
      fw.normalize();
      const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
      const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
      for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]])
        out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
    }
  }
  return out;
};

export class World {
  root = new THREE.Group();
  private sets: Record<SetName, THREE.Group> = { town: new THREE.Group(), shore: new THREE.Group(), harbor: new THREE.Group(), snow: new THREE.Group() };
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private WU!: Record<string, THREE.IUniform>;
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; base: V3; k: number; rise: number; size: number; drift: number; a: number }[] = [];
  private flags: THREE.Mesh[] = [];
  private signs = new Map<number, THREE.Group>();
  private tanks: THREE.Group[] = [];
  private planes: THREE.Group[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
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
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    for (const g of Object.values(this.sets)) R.add(g);

    // ---- materials ----
    const grass = lam("grassHD", () => ({ map: grassHD() })), cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
    const wall = lam("wallHD", () => ({ map: stoneHD("wallHD", ["#c9bcaa", "#bfb19f", "#d1c5b4", "#b8aa97"], "#958776") }));
    const riverBed = lam("bed", () => ({ map: bed() }));
    const sand = lam("sandW", () => ({ map: rep(groundTex("sandW", "#e2c992", ["#d4b97f", "#ecd6a6", "#c9ad72"]), 60, 60) }));
    const snow = lam("snowW", () => ({ map: rep(groundTex("snowW", "#eef2f7", ["#dfe6f0", "#ffffff", "#d2dcea"]), 60, 60) }));
    const hullM = twoTone(new THREE.MeshLambertMaterial({ color: "#7b8490", side: THREE.DoubleSide }), 0.15);
    const iron = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 60 }), 0.15);
    const planks = lam("planksW", () => ({ map: planksHD() }));
    const boatM = lam("boatW", () => ({ color: "#5c6f7a" })), cabinM = lam("cabinW", () => ({ color: "#efe3c8" }));
    const craftM = lam("craftW", () => ({ color: "#5f6a58" })), craftD = lam("craftD", () => ({ color: "#4a5148" }));
    const ruinM = lam("ruinW", () => ({ map: stoneHD("ruinW", ["#a89a8d", "#9b8c80", "#b5a79a", "#8d7f74"], "#6f6359") }));
    const dockM = lam("dockW", () => ({ map: stoneHD("dockW", ["#b9b4a8", "#aea99d", "#c2bdb1", "#a39e93"], "#87837a") }));
    const hillS = lam("hillSand", () => ({ color: "#d9c088" })), hillW = lam("hillSnow", () => ({ color: "#e4e9f1" })), hillG = lam("hillGreen", () => ({ color: "#6aa24e" }));
    const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const hills = (b: Batch, m: THREE.Material, list: readonly (readonly [number, number, number, number, number])[]) =>
      list.forEach(([x, z, sx, sy, sz]) => b.add(hill, m, new THREE.Matrix4().compose(V(x, D0 - 2, z), new THREE.Quaternion(), V(sx, sy, sz))));

    // ---- town: 1939, 1945 ----
    {
      const b = new Batch();
      for (const s of [-1, 1]) {
        const zn = s * 30, zf = s * 900;
        b.add(s < 0 ? quadUp(-900, 900, zf, zn, 450, 217.5) : quadUp(-900, 900, zn, zf, 450, 217.5), grass);
        b.add(s < 0 ? quadUp(-160, 160, -36.5, -30, 80, 1.625, 0.012) : quadUp(-160, 160, 30, 36.5, 80, 1.625, 0.012), cobble);
        b.add(s < 0 ? quadUp(-6, 6, -170, -36.5, 3, 33.375, 0.012) : quadUp(-6, 6, 36.5, 170, 3, 33.375, 0.012), cobble);
        b.add(s < 0 ? wallQuad(-900, 900, -30, 1) : wallQuad(900, -900, 30, -1), wall);
      }
      b.add(quadUp(-900, 900, -30, 30, 225, 7.5, -0.6 - D0), riverBed);
      // V-E Day bunting across the street (hidden on the 1939 shot by the set's own switch below)
      b.build(this.sets.town);
      buildTown(this.sets.town, kit, sightLines());
      this.sea(this.sets.town, -900, 900, -30, 30, -D0);
      const tankM = twoTone(new THREE.MeshLambertMaterial({ color: "#6d7078" }), 0.15);
      for (let i = 0; i < 2; i++) {
        const t = new THREE.Group();
        const box = (a: THREE.Vector3, c: THREE.Vector3, m: THREE.Material = tankM) => { const o = new THREE.Mesh(boxGeo(a, c), m); o.castShadow = true; o.receiveShadow = true; t.add(o); };
        box(V(-1.5, 0, -2.7), V(-0.9, 0.9, 2.7), iron); box(V(0.9, 0, -2.7), V(1.5, 0.9, 2.7), iron);
        box(V(-1.05, 0.5, -2.4), V(1.05, 1.45, 2.4));
        box(V(-0.85, 1.45, -1.1), V(0.85, 2.2, 0.7));
        box(V(-0.08, 1.72, 0.7), V(0.08, 1.88, 3));
        t.position.set(0, D0, 0);
        this.tanks.push(t); this.sets.town.add(t);
      }
    }
    // ---- shore: 1940, 1944 ----
    {
      const b = new Batch(), b40 = new Batch(), b44 = new Batch();
      b.add(quadUp(-900, 900, -900, 0, 15, 15), sand);
      b.add(quadUp(-900, 900, -0.3, 1.2, 1, 1, 0.035), lam("foam", () => ({ color: "#f3f8f6" })));
      hills(b, hillS, [[-260, -240, 240, 34, 110], [120, -300, 300, 40, 120], [420, -180, 200, 30, 110], [-560, -160, 220, 34, 120]]);
      // the East Mole at Dunkirk, and the little ships
      b40.add(boxGeo(V(-15.6, D0 + 0.9, 0), V(-12.4, D0 + 1.2, 190), 2), planks);
      for (let z = 4; z < 190; z += 8) for (const x of [-15.3, -12.7]) b40.add(boxGeo(V(x - 0.14, D0 - 0.5, z - 0.14), V(x + 0.14, D0 + 0.9, z + 0.14)), iron);
      for (const [x, z] of [[4.2, 21], [-4.8, 30], [8.5, 39], [-3, 56], [11, 72]] as const) smallBoat(b40, boatM, cabinM, x, z);
      warship(b40, hullM, 20, 135, 48, D0);
      // Normandy: landing craft, beach obstacles, a battleship offshore
      for (const [x, z] of [[-6.5, 12], [7, 17], [0, 30]] as const) landingCraft(b44, craftM, craftD, x, z);
      for (const [x, z] of [[-3.6, -4.5], [5, -6], [-7, -9], [8, -2], [-9.5, -3], [2.8, -14]] as const) hedgehog(b44, iron, x, z);
      warship(b44, hullM, -12, 230, 80, D0);
      b.build(this.sets.shore); b40.build(this.d40); b44.build(this.d44);
      this.sets.shore.add(this.d40, this.d44);
      this.sea(this.sets.shore, -900, 900, 0, 900, 0.02);
    }
    // ---- harbour: 1941 ----
    {
      const b = new Batch();
      b.add(boxGeo(V(-240, D0 - 3, -40), V(240, D0, 0), 3), dockM);
      hills(b, hillG, [[-180, 210, 170, 16, 50], [120, 240, 200, 22, 60], [-420, 300, 220, 42, 90], [360, 330, 260, 50, 90]]);
      for (const [x, z] of [[-52, 112], [8, 90], [68, 122]] as const) warship(b, hullM, x, z, 62);
      b.build(this.sets.harbor);
      this.sea(this.sets.harbor, -900, 900, 0, 900, -0.6);
      const wingM = twoTone(new THREE.MeshLambertMaterial({ color: "#c9c6a8" }), 0.15);
      const redM = new THREE.MeshBasicMaterial({ color: "#c0282d", side: THREE.DoubleSide });
      for (let i = 0; i < 3; i++) {
        const p = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 6.4, 12).rotateZ(Math.PI / 2), wingM);
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 12), wingM), tail = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 3.6), wingM), fin = new THREE.Mesh(new THREE.BoxGeometry(1, 1.3, 0.1), wingM);
        wing.position.set(0.5, -0.1, 0); tail.position.set(-2.9, 0.1, 0); fin.position.set(-2.9, 0.65, 0);
        p.add(body, wing, tail, fin);
        for (const s of [-1, 1]) {
          const d = new THREE.Mesh(new THREE.CircleGeometry(0.62, 18).rotateX(Math.PI / 2), redM); d.position.set(0.5, -0.19, s * 4); p.add(d);
        }
        this.planes.push(p); this.sets.harbor.add(p);
      }
    }
    // ---- snow: 1943 ----
    {
      const b = new Batch();
      b.add(quadUp(-900, 900, -900, 900, 30, 30), snow);
      hills(b, hillW, [[-320, -380, 300, 34, 140], [260, -420, 320, 40, 150], [-540, 120, 260, 30, 140], [540, 60, 260, 34, 140]]);
      ruin(b, ruinM, snow, -9, -100, -9, -8, 11, 21);
      ruin(b, ruinM, snow, 9, -100, 9, -8, 12, 22);
      ruin(b, ruinM, snow, -24, -72, 24, -72, 19, 23);
      ruin(b, ruinM, snow, -22, -60, -22, -10, 10, 24);
      ruin(b, ruinM, snow, 22, -60, 22, -10, 13, 25);
      const r = rng(26);
      for (let i = 0; i < 50; i++) {
        const x = (r() < 0.5 ? -1 : 1) * (3.8 + r() * 4.6), z = -95 + r() * 85, s = 0.3 + r() * 0.8;
        b.add(new THREE.BoxGeometry(s * 1.6, s, s).rotateY(r() * 3).translate(x, D0 + s * 0.3, z), ruinM);
      }
      b.add(boxGeo(V(-0.08, D0, -72.1), V(0.08, D0 + 19, -71.9)), iron);
      b.build(this.sets.snow);
    }

    // ---- flags, smoke, bunting ----
    const flag = (set: SetName, map: THREE.Texture, x: number, y: number, z: number, w: number, h: number) => {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 12, 1), lam("flag" + map.uuid, () => ({ map, side: THREE.DoubleSide })));
      f.position.set(x, y, z); f.castShadow = true; f.frustumCulled = false; f.userData.w = w; f.userData.h = h;
      this.flags.push(f); this.sets[set].add(f);
    };
    flag("snow", redTex(), 2.2, D0 + 17.6, -71.8, 4.4, 2.6);
    const uj = unionTex();
    {
      const b = new Batch(), cols = ["#c8102e", "#f7f1e1", "#1f3a7a"].map((c) => lam("pennant" + c, () => ({ color: c, side: THREE.DoubleSide })));
      for (const z of [-84, -76, -68]) {
        for (const s of [-1, 1]) { b.add(boxGeo(V(s * 5.9 - 0.07, D0, z - 0.07), V(s * 5.9 + 0.07, D0 + 7.4, z + 0.07)), iron); flag("town", uj, s * 5.9 - 1.1, D0 + 6.7, z, 2.2, 1.2); }
        for (let i = 0; i < 18; i++) {
          const u = i / 18, x = -5.9 + 11.8 * u, y = D0 + 5.6 - 1.1 * 4 * u * (1 - u);
          b.add(tri(V(x, y, z), V(x + 0.4, y, z), V(x + 0.2, y - 0.5, z)), cols[i % 3]);
        }
      }
      b.build(this.bunting);
      this.sets.town.add(this.bunting);
    }
    const smokeT = smokeTex();
    const plume = (parent: THREE.Group, base: V3, n: number, rise: number, size: number, drift: number, col: string, a = 0.92) => {
      for (let k = 0; k < n; k++) {
        const mat = new THREE.MeshLambertMaterial({ map: smokeT, color: col, transparent: true, depthWrite: false });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        m.layers.set(NOINK); m.frustumCulled = false;
        this.smoke.push({ m, mat, base, k: k / n, rise, size, drift, a }); parent.add(m);
      }
    };
    plume(this.sets.town, [-22, D0 + 30.6, -77], 7, 17, 9, -18, "#ffffff", 0.85);
    plume(this.d40, [-70, D0, 30], 14, 70, 44, 34, "#4a4850");
    plume(this.d40, [-34, D0, 90], 12, 60, 34, 28, "#59565e");
    plume(this.d44, [-12, D0, 8], 9, 22, 12, 7, "#5f5c63");
    plume(this.d44, [13, D0, 26], 9, 26, 14, 8, "#4a4850");
    plume(this.sets.harbor, [8, D0 + 8, 90], 16, 62, 26, 18, "#2f2d33");
    plume(this.sets.harbor, [-52, D0 + 7, 112], 13, 54, 24, 16, "#3a383e");
    plume(this.sets.harbor, [68, D0 + 7, 122], 13, 50, 22, 14, "#413f45");
    plume(this.sets.snow, [-14, D0, -40], 8, 26, 14, 8, "#5f5c63");

    // ---- year boards: unlit painted face, faced to the opening camera ----
    for (const s of SHOTS) {
      const c = camAt(s.id, s.signEnd - 1), o = V(...c.pos), fw = V(...c.look).sub(o).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize();
      const p = o.clone().addScaledVector(fw, s.sign[0]).addScaledVector(rt, s.sign[1]);
      p.y += s.sign[2];
      const g = new THREE.Group(), yaw = Math.atan2(c.pos[0] - p.x, c.pos[2] - p.z), wood = lam("signWood", () => ({ color: "#7a5a3a" }));
      const board = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.74), new THREE.MeshBasicMaterial({ map: yearTex(s.year), color: 0xe6e6e6, fog: false }));
      board.layers.set(NOINK); board.position.z = 0.045;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.8, 0.07), wood), post = new THREE.Mesh(new THREE.BoxGeometry(0.11, Math.max(0.2, p.y - D0), 0.11), wood);
      post.position.y = -(p.y - D0) / 2; post.position.z = -0.08;
      g.add(board, back, post); g.position.copy(p); g.rotation.y = yaw;
      g.traverse((m) => { m.castShadow = true; });
      this.signs.set(s.id, g); this.sets[s.set].add(g);
    }
  }

  private bunting = new THREE.Group();
  private d40 = new THREE.Group(); private d44 = new THREE.Group();

  private sea(parent: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, dy: number) {
    if (!this.WU) {
      const wNear = waterNear(), wFar = waterFar();
      for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
      this.WU = {
        wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
        wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
        wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
      };
    }
    const waterM = new THREE.MeshLambertMaterial({ color: 0xffffff });
    waterM.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.WU);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", WATER_DECL)
        .replace("#include <map_fragment>", WATER_COL)
        .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
    };
    waterM.customProgramCacheKey = () => "river1";
    const wm = new THREE.Mesh(quadUp(x0, x1, z0, z1, 1, 1, dy), waterM);
    wm.receiveShadow = true;
    parent.add(wm);
  }

  /** camera-relative sun, frozen per shot */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    for (const [name, g] of Object.entries(this.sets)) g.visible = name === s.set;
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    const W = this.WU, wc = K.water;
    untone(wc.near, W.wNearC.value); untone(wc.mid, W.wMidC.value); untone(wc.far, W.wFarC.value);
    untone(wc.crest, W.wCrest.value); untone(wc.trough, W.wTrough.value); untone(wc.glint, W.wGlint.value);
    W.wShade.value.set(...wc.shade); W.wTime.value = t;
    // ---- what belongs to this shot only ----
    for (const [sid, g] of this.signs) g.visible = sid === id && f < SHOTS[sid - 1].signEnd;
    this.bunting.visible = id === 6; this.d40.visible = id === 2; this.d44.visible = id === 5;
    for (const fl of this.flags) if (fl.parent === this.sets.town) fl.visible = id === 6;
    this.tanks.forEach((tk, i) => { tk.visible = id === 1; tk.position.z = F1(t) - 22 - i * 9; });
    this.planes.forEach((p, i) => { p.position.set(-70 + 15 * (t - 220 / FPS) + i * 34, D0 + 15 + i * 5, 52 + i * 12); p.rotation.z = -0.1; });
    for (const sm of this.smoke) {
      const u = (t * 0.14 + sm.k) % 1, sz = sm.size * (0.35 + u);
      sm.m.position.set(sm.base[0] + sm.drift * u, sm.base[1] + sm.rise * u + 2, sm.base[2]);
      sm.m.scale.set(sz, sz, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = sm.a * Math.min(1, u * 8) * (1 - u) ** 1.1;
    }
    for (const fl of this.flags) {
      const p = fl.geometry.attributes.position as THREE.BufferAttribute, w = fl.userData.w, h = fl.userData.h;
      for (let i = 0; i < p.count; i++) {
        const u = (i % 13) / 12, y = i < 13 ? h / 2 : -h / 2;
        p.setXYZ(i, (u - 0.5) * w, y + 0.05 * h * u * Math.sin(t * 4 - u * 3), 0.16 * w * u * Math.sin(t * 5.5 - u * 5 + fl.position.x));
      }
      p.needsUpdate = true;
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}

const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  vec2 wp = vWP.xz + vec2(0.35 * wTime, 0.0);
  vec4 mk = mix(texture2D(wNearTex, wp / 8.0), texture2D(wFarTex, wp / 40.0 + 0.37), smoothstep(25.0, 90.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.6);
  wc = mix(wc, wCrest, mk.r * 0.7);
  wc = mix(wc, wGlint, mk.b * (0.3 + 0.5 * wf));
  diffuseColor.rgb = wc;`;

/** horizontal quad facing up at height D0 + dy covering x0..x1, z0..z1 (z0 < z1) */
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = D0 + dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
/** embankment wall from the river bed to the bank top at z, facing +z (dir 1) or -z (dir -1) */
function wallQuad(x0: number, x1: number, z: number, dir: number) {
  const g = new THREE.BufferGeometry(), y0 = -0.6, y1 = D0;
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 0, dir]).flat(), 3));
  const u = Math.abs(x1 - x0) / 4, v = (y1 - y0) / 4;
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
