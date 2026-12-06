// The whole film as one three.js scene: sky, sun, clouds, the Egypt sets (egypt.ts: plain, fortress, camp, temple court,
// night street), the moving gate doors and pennants, and the cast. update(id, f, camera) poses everything for shot
// `id` at frame f (a pure function of id + f).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { V, Kit, Ray, kitClone, GLOW_MATS, setSight } from "./build";
import { HEADROOM } from "./cast";
import { ctex, cloudHD } from "./paint";
import { Pen } from "./toon";
import { LIGHTS, LOOK, LightPreset, LightName } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage, WIDE_GEO } from "./cast";
import { FPS, SHOTS, CAMS, camAt, FOREGROUND, ShotDef, doorOpen, arrowAt, shotOf, FLIGHTS } from "./story";
import { buildRoom, RoomRefs } from "./room";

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

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private wides: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private nightFx: THREE.Object3D[] = [];
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<LightName, THREE.Texture[]>;
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; top: [number, number, number]; k: number }[] = [];
  private clouds: THREE.Mesh[] = [];
  /** r10 shot 4: two 3D arrows (inked like every prop) and a warm streak behind the flying one (sniper bullet grammar) */
  private arrows: THREE.Group[] = []; private trail!: THREE.Mesh;
  private eg: RoomRefs;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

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
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)), night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)) };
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
    this.eg = buildRoom(R);
    // smoke from the camp fires and the city behind the wall
    const smokeT = smokeTex();
    for (const [top, n] of [] as [[number, number, number], number][])
      for (let k = 0; k < n; k++) {
        const mat = new THREE.MeshLambertMaterial({ map: smokeT, transparent: true, depthWrite: false });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        m.layers.set(NOINK);
        this.smoke.push({ m, mat, top: top as unknown as [number, number, number], k: k / n }); R.add(m);
      }
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
    void poolTex;
    for (let k = 0; k < FLIGHTS.length; k++) { // 1.15 m: props drawn big, like the refs (the real Egyptian reed arrow was ~0.8 m)
      const g = new THREE.Group(), shaft = new THREE.MeshLambertMaterial({ color: "#c9a06a" }), bronze = new THREE.MeshLambertMaterial({ color: "#d9902e" });
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.0, 8).rotateX(Math.PI / 2).translate(0, 0, -0.55), shaft));
      g.add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8).rotateX(Math.PI / 2).translate(0, 0, -0.03), bronze)); // tip at the origin
      for (const [r, c] of [[0, "#d8473a"], [Math.PI / 3 * 2, "#f4efe2"], [Math.PI / 3 * 4, "#f4efe2"]] as const) {
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.24).translate(0.045, 0, 0).rotateX(Math.PI / 2).translate(0, 0, -0.95).rotateZ(r), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
        g.add(fl);
      }
      g.scale.setScalar(1.6); // r10b: read at a glance (verifier: the ride looked like empty sand)
      g.visible = false; this.arrows.push(g); R.add(g);
    }
    const tt = ctex("arrowTrail", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,200,120,.8)"); gr.addColorStop(1, "rgba(255,210,140,0)"); /* canvas top = v 1 = the end nearest the arrow */ g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
      const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.5, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); });
    this.trail = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 2.6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: tt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    this.trail.visible = false; this.trail.layers.set(NOINK); R.add(this.trail);
  }

  /** camera-relative sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const ss = s as ShotDef & { sunAz?: number; sunEl?: number };
    if (ss.sunW) { v = new THREE.Vector3(...ss.sunW).normalize(); this.sunCache.set(id, v); return v; } // Harald r1: one world sun for a take split over shot ids
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az); // screen right = (-fz, fx)
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  /** Audit renders for audit_frames.py (inputProps post.view, no post chain): "mask" = character cards only on flat
   *  #00ff00; "occ" = the same plus every world mesh drawn flat #000 so occluders show; "normals" = world only, as view
   *  normals (its edges are the true 3D geometry edges: silhouettes + creases, no painted texture). "occ" also logs AUDIT_CLIP when
   *  the lens sits inside a prop/house bounding box (camera-in-geometry check). Call after update(). */
  auditView(mode: "mask" | "occ" | "normals", f: number, cam: THREE.Camera, scene: THREE.Scene) {
    const chars = new Set<THREE.Object3D>([...this.actors.map((a) => a.mesh), ...this.wides.map((a) => a.mesh)]);
    const skyish = new Set<THREE.Object3D>([this.sky, this.sunDisc, this.sunHalo, ...this.nightFx, ...this.clouds, ...this.smoke.map((s) => s.m), ...this.fxs.map((e) => e.mesh), ...this.eg.pennants]);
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

  private shadowRs = new Map<number, number>();
  /** the shadow frustum half-size for a whole shot: its widest need over the shot's lens path (constant = no shimmer) */
  private shadowR(id: number, light: string) {
    let r = this.shadowRs.get(id);
    if (r === undefined) {
      r = 12; // Harald H1 v9: every shot id of one take (same CAMS keys) shares one shadow size (texels jumped at id boundaries)
      for (const s of SHOTS.filter((q) => CAMS[q.id] === CAMS[id])) for (let f = s.a; f < s.b; f += 3) { const c = camAt(s.id, f); r = Math.max(r, THREE.MathUtils.clamp(Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) * 1.15 + 7, 12, 95)); }
      if (light !== "day") r = Math.max(r, 30);
      r = Math.ceil(r / 4) * 4; this.shadowRs.set(id, r);
    }
    return r;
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
    // Harald scene A v4 (user: a horizontal support flickered on a crane): the shadow camera was re-sized from the lens
    // distance and re-centred on the look point every frame = shimmering shadow edges. Fixed size per shot (its widest
    // need) + the centre snapped to whole shadow texels.
    void dist; const Rr = this.shadowR(id, s.light);
    const tx = (2 * Rr) / 4096, ax = new THREE.Vector3(0, 1, 0).cross(sunDir).normalize(), ay = sunDir.clone().cross(ax);
    const fx0 = focus.dot(ax), fy0 = focus.dot(ay), sf = focus.clone().addScaledVector(ax, Math.round(fx0 / tx) * tx - fx0).addScaledVector(ay, Math.round(fy0 / tx) * tx - fy0);
    this.sun.position.copy(sf).addScaledVector(sunDir, 220); this.sun.target.position.copy(sf);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0;
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat; // temple 1.4: audit r3 sat 0.355 // pale temple stone / shaded street sand read grey (audit sat 0.37 vs refs 0.48)
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light !== "day";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(s.light === "night" ? 1.4 : 3.0)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(s.light === "night" ? 0.35 : 1.9);
      const disc = (this.sunDisc.material as THREE.SpriteMaterial).color;
      if (s.light === "night") disc.setRGB(2.2, 2.4, 3.0); else disc.setRGB(6.0, 4.4, 2.4);
    }
    const night = s.light === "night";
    for (const m of GLOW_MATS) m.emissiveIntensity = night ? 2.6 : 0;
    for (const o of this.nightFx) o.visible = night;
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- gate doors swing inward, pennants ripple ----
    this.eg.door.rotation.y = doorOpen(f) * 1.75; // goon: the bedroom door swings into the room
    for (const fl of this.eg.pennants) {
      const p = fl.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const u = (i % 13) / 12, y = i < 13 ? 0.35 : -0.35;
        p.setXYZ(i, u * 3.2, y * (1 - 0.6 * u) + 0.06 * u * Math.sin(t * 4 - u * 3), 0.3 * u * Math.sin(t * 5 - u * 5 + fl.position.x));
      }
      p.needsUpdate = true;
    }
    for (const sm of this.smoke) {
      const u = (t * 0.08 + sm.k) % 1, sz = 4 + u * 12;
      sm.m.position.set(sm.top[0] - u * 14, sm.top[1] + u * 16 + u * u * 4, sm.top[2] + u * 3);
      sm.m.scale.set(sz, sz, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = 0.7 * (1 - u) ** 1.2;
    }
    // ---- r10 arrows (shot 4 only): tip at the arrow point, pointing along its flight; stuck ones wobble about the tip ----
    this.trail.visible = false;
    this.arrows.forEach((g, k) => {
      const A = arrowAt(k, f);
      g.visible = id === 4 && A.show;
      if (!g.visible) return;
      g.position.set(...A.pos); g.lookAt(A.pos[0] + A.dir[0], A.pos[1] + A.dir[1], A.pos[2] + A.dir[2]); // +z = flight
      if (A.stuck) { g.rotateX(A.wob); g.rotateY(A.wob * 0.6); }
      if (k === 0 && A.flying) { // the streak trails behind, turned about the shaft to face the lens
        const d = new THREE.Vector3(...A.dir), toCam = cam.position.clone().sub(g.position), n = toCam.sub(d.clone().multiplyScalar(toCam.dot(d))).normalize();
        const x = new THREE.Vector3().crossVectors(n, d);
        this.trail.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, d));
        this.trail.position.copy(g.position).addScaledVector(d, -2.75); this.trail.visible = true;
      }
    });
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
        : this.pool.req(p.key, w, Math.round((h * (1000 + HEADROOM)) / 1000), k, (pen) => { pen.g.translate(0, HEADROOM); p.draw(pen); });
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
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
        if (Math.hypot(A.x - B.x, A.y - B.y) < 0.75 * (A.r + B.r)) console.warn(`AUDIT_OVERLAP f=${f} ${A.k}@${A.d.toFixed(1)} ${B.k}@${B.d.toFixed(1)}`); } }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    for (let i = wi; i < this.wides.length; i++) this.wides[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e3 of fused) e3.bind();
    return focus;
  }
}
