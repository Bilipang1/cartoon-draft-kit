// Pudding short: 8 s car test. The split sedan (scripts/split_car.cjs) rides low with a load of pudding, drops through the
// lot-entrance gutter, scrapes both bumpers (sparks), brakes and settles; then the lens orbits low to show the sag.
// Physics = a deterministic 2-DOF (heave + pitch) spring-damper on the road profile, integrated once for all frames,
// so any frame renders on its own. Look = the catarmy engine: two-tone shade, ink pass, lens blur, bloom, Neutral, grade.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { InkPass, NOINK, noInkFallback } from "../../engine/ink";
import { LensBlur } from "../../engine/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH } from "../../engine/grade";
import { LIGHTS, LOOK } from "../../engine/lights";
import { TONE, twoTone, untone } from "../../engine/shade";

export const CAR_TEST_FRAMES = 240;
const FPS = 30, L = LIGHTS.day, K = LOOK.day; // L, K: start values only; sunAt() drives them per frame

// ---------------- road + car constants (metres; car measured from sedan_split.glb) ----------------
const R_WHEEL = 0.317, Z_FRONT = 1.343, Z_REAR = -1.497, ZMID = (Z_FRONT + Z_REAR) / 2;
const A = Z_FRONT - ZMID, B = ZMID - Z_REAR; // axle arms from the pitch centre
const BUMP = { front: 2.25 - ZMID, rear: -2.25 - ZMID, y: 0.22 }; // lowest bumper points (underbody clearance 0.22 m)
const SAG_F = 0.13, SAG_R = 0.18; // pudding load: tyres tucked into the arches, 13 cm low at the nose, 18 cm at the tail
const sagAt = (z: number) => -(SAG_F + SAG_R) / 2 + ((SAG_R - SAG_F) / 2) * (z / A); // z from the pitch centre
const DIP = { half: 1.0, depth: 0.17 }; // the gutter at the lot entrance, along x at z = 0
const road = (z: number) => (Math.abs(z) < DIP.half ? -DIP.depth * 0.5 * (1 + Math.cos((Math.PI * z) / DIP.half)) : 0);
const Z0 = -10, V0 = 6, BRAKE_AT = 1.5, DECEL = 5.5;

type State = { zc: number; v: number; h: number; th: number; scrape: [number, number] };
/** one state per frame: car centre z, speed, heave, pitch (nose up +), bumper scrape strength front/rear */
const simulate = (): State[] => {
  const m = 1500, I = m * 1.3 * 1.3, k = 22000, c = 1300, kc = 4e5, cc = 6000, hcg = 0.55, sub = 40, dt = 1 / FPS / sub;
  let zc = Z0, v = V0, h = 0, hd = 0, th = 0, thd = 0;
  const out: State[] = [];
  for (let f = 0; f < CAR_TEST_FRAMES; f++) {
    const sc: [number, number] = [0, 0];
    for (let s = 0; s < sub; s++) {
      const dec = zc > BRAKE_AT && v > 0 ? DECEL : 0;
      v = Math.max(0, v - dec * dt);
      const uz = (dz: number) => road(zc + ZMID + dz), ud = (dz: number) => (road(zc + ZMID + dz + 1e-3) - road(zc + ZMID + dz - 1e-3)) / 2e-3 * v;
      const yf = h + A * th, yr = h - B * th, yfd = hd + A * thd, yrd = hd - B * thd;
      const Ff = -k * (yf - uz(A)) - c * (yfd - ud(A)), Fr = -k * (yr - uz(-B)) - c * (yrd - ud(-B));
      let M = Ff * A - Fr * B - m * dec * hcg, F = Ff + Fr;
      for (const [i, dz] of [[0, BUMP.front], [1, BUMP.rear]] as const) {
        const pen = uz(dz) - (BUMP.y + sagAt(dz) + h + dz * th);
        if (pen > 0) {
          const Fc = kc * pen - cc * Math.min(0, hd + dz * thd);
          F += Fc; M += Fc * dz; sc[i] = Math.max(sc[i], Math.min(1, pen / 0.03) * Math.min(1, v / 2));
        }
      }
      hd += (F / m) * dt; thd += (M / I) * dt; h += hd * dt; th += thd * dt; zc += v * dt;
    }
    out.push({ zc, v, h, th, scrape: sc });
  }
  return out;
};

// ---------------- painted ground ----------------
const GROUND = 60, TEX = 2048;
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const paintGround = () => {
  const cv = document.createElement("canvas"); cv.width = cv.height = TEX;
  const g = cv.getContext("2d")!, px = TEX / GROUND, X = (x: number) => (x + GROUND / 2) * px, Z = (z: number) => (z + GROUND / 2) * px;
  const r = rng(7);
  const band = (z0: number, z1: number, col: string) => { g.fillStyle = col; g.fillRect(0, Z(z0), TEX, (z1 - z0) * px); };
  band(-30, -1.0, "#56545c"); band(-1.0, 1.0, "#b9b2a6"); band(-0.22, 0.22, "#8a8176"); band(1.0, 3, "#c6bfb2"); band(3, 30, "#5d5b62"); // gutter swale with a dark wet line at its bottom
  for (let i = 0; i < 90000; i++) { // asphalt aggregate + concrete speckle
    const x = r() * TEX, y = r() * TEX, l = r();
    g.fillStyle = l < 0.5 ? `rgba(30,28,36,${0.25 * r()})` : `rgba(235,230,220,${0.18 * r()})`;
    g.fillRect(x, y, 1 + r() * 2.5, 1 + r() * 2.5);
  }
  for (let i = 0; i < 26; i++) { // soft stains / patches on the asphalt
    const x = r() * TEX, y = r() * TEX, rad = (0.8 + r() * 2.2) * px, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(40,36,48,${0.15 + 0.12 * r()})`); gr.addColorStop(1, "rgba(40,36,48,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
  g.strokeStyle = "rgba(70,64,60,.55)"; g.lineWidth = 0.025 * px; // concrete joints
  for (const z of [-1.0, 1.0, 2.0, 3]) { g.beginPath(); g.moveTo(0, Z(z)); g.lineTo(TEX, Z(z)); g.stroke(); }
  for (let x = -30; x < 30; x += 1.25) { g.beginPath(); g.moveTo(X(x), Z(-1.0)); g.lineTo(X(x), Z(3)); g.stroke(); }
  g.fillStyle = "#ece6d6"; // parking stall lines (left row) + a worn arrow-ish centre stripe
  for (const z of [3.6, 6.3, 9.0, 11.7]) g.fillRect(X(-8.5), Z(z) - 0.06 * px, 6.0 * px, 0.12 * px);
  g.fillRect(X(-2.6) - 0.06 * px, Z(3.6), 0.12 * px, 8.1 * px);
  g.fillStyle = "#e3b23c"; for (let x = -30; x < 30; x += 3) g.fillRect(X(x), Z(-7) - 0.06 * px, 1.6 * px, 0.12 * px); // street centre dashes
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

const buildSet = (root: THREE.Group) => {
  const geo = new THREE.PlaneGeometry(GROUND, GROUND, 240, 240).rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, road(p.getZ(i)));
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, twoTone(new THREE.MeshLambertMaterial({ map: paintGround() })));
  ground.receiveShadow = true; root.add(ground);
  const curbMat = twoTone(new THREE.MeshLambertMaterial({ color: "#cfc8bb" }));
  for (const s of [-1, 1]) { // raised sidewalks either side of the curb cut
    const w = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.15, 2.0), curbMat);
    w.position.set(s * (2.6 + 4.7), 0.075, 2.0); w.castShadow = w.receiveShadow = true; root.add(w);
  }
};

// ---------------- sky (the engine's 5-stop dome) ----------------
const makeSky = () => {
  const u: Record<string, THREE.IUniform> = { e: { value: new THREE.Vector4() } };
  K.sky.c.forEach((h, i) => (u["c" + i] = { value: untone(h) }));
  const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); (u.e.value as THREE.Vector4).set(e[1], e[2], e[3], e[4]);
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

// ---------------- camera (two-point perspective like world.ts) ----------------
const ss = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (6 * t - 15) + 10); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const STOP_Z = BRAKE_AT + (V0 * V0) / (2 * DECEL);
const camAt = (f: number, st: State, kick: number) => {
  const look = new THREE.Vector3(0, 0.55, Math.min(st.zc, STOP_Z) + 0.3);
  let pos: THREE.Vector3;
  // A: low beside the path at the gutter, a long lens on the incoming car, backing off and widening as it arrives;
  // ends where B starts: (3.4, 0.6, STOP_Z + 0.3 + 7.43) = polar r 8.17, 24.6 deg round the stopped car
  if (f < 110) { const t = ss(f / 110); pos = new THREE.Vector3(lerp(1.8, 3.4, t), lerp(0.55, 0.6, t), lerp(STOP_Z - 3.3, STOP_Z + 7.73, t)); }
  else { // low orbit to the side to show the sag, then a slow push
    const t = ss((f - 110) / 90), a = THREE.MathUtils.degToRad(lerp(24.6, 80, t)), r = lerp(8.17, 9.6, t) - 0.5 * ss((f - 200) / 40);
    pos = new THREE.Vector3(look.x + r * Math.sin(a), lerp(0.6, 0.42, t), look.z + r * Math.cos(a));
  }
  pos.y += kick * 0.03 * (f % 2 ? 1 : -1);
  return { pos, look, fov: lerp(32, 48, ss(f / 90)), roll: kick * 0.012 * (f % 2 ? -1 : 1) };
};
// FRAME_UP < 0 drops the look point below centre: the car sits in the lower third under a big sky (the sun sweep)
const SHIFT_MAX = THREE.MathUtils.degToRad(35), FRAME_UP = -0.24;

// ---------------- sun: sunrise -> noon -> sunset over the take (time-lapse) ----------------
// World-fixed arc through the south (-z): rises at phi -2 deg (right edge of the opening lens), peaks 50 deg, sets at phi
// -80 (straight behind the car in the closing side view: it sinks behind the roof over the last second).
// shortcut: a 90 deg arc, not a true symmetric sunrise/sunset azimuth pair; fine for one take, use a real solar path for a whole short.
// Low sun = golden preset, high sun = day; every light, sky, fog and grade value blends on elevation all the way to noon.
type C3 = [number, number, number];
const DAYP = { ...LIGHTS.day, shade: [0.42, 0.42, 0.58] as C3, lift: [0.04, 0.042, 0.08] as C3 }; // softer violet: catarmy's blue read as magenta paint on the car
const GOLDP = { ...LIGHTS.golden, shade: [0.5, 0.46, 0.66] as C3 };
const m3 = (a: C3, b: C3, t: number) => a.map((v, i) => lerp(v, b[i], t)) as C3;
const mc = (a: string, b: string, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const sunAt = (f: number) => {
  const t = f / (CAR_TEST_FRAMES - 1), elD = 1.2 + 49 * Math.pow(Math.sin(Math.PI * t), 1.6), el = THREE.MathUtils.degToRad(elD);
  const phi = THREE.MathUtils.degToRad(lerp(-2, -80, t));
  const dir = new THREE.Vector3(Math.cos(el) * Math.sin(phi), Math.sin(el), -Math.cos(el) * Math.cos(phi));
  const g = 1 - ss((elD - 1.2) / 49), D = DAYP, G = GOLDP; // golden weight: eases all the way to noon (no flat blue middle)
  return {
    dir, g, elD,
    lit: m3(D.lit, G.lit, g), shade: m3(D.shade, G.shade, g), lift: m3(D.lift, G.lift, g),
    lambert: lerp(D.lambert, G.lambert, g), sideK: lerp(D.sideK, G.sideK, g), term: lerp(D.term, G.term, g),
    sunCol: mc(D.sunCol, G.sunCol, g), sunI: lerp(D.sunI, G.sunI, g) * (0.55 + 0.45 * ss(elD / 6)),
    sky: mc(D.sky, G.sky, g), ground: mc(D.ground, G.ground, g), hemiI: lerp(D.hemiI, G.hemiI, g),
    fog: mc(D.fog, G.fog, g), fogNear: lerp(D.fogNear, G.fogNear, g), fogFar: lerp(D.fogFar, G.fogFar, g),
    bias: lerp(D.bias, G.bias, g), normalBias: lerp(D.normalBias, G.normalBias, g),
    skyC: LOOK.day.sky.c.map((c, i) => mc(c, LOOK.golden.sky.c[i], g)), skyE: LOOK.day.sky.e.map((e, i) => lerp(e, LOOK.golden.sky.e[i], g)),
    bounce: m3(LOOK.day.bounce, LOOK.golden.bounce, g), sat: lerp(LOOK.day.sat, LOOK.golden.sat, g),
  };
};
const discTex = (soft: boolean) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  if (soft) { gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(0.25, "rgba(255,255,255,.18)"); gr.addColorStop(1, "rgba(255,255,255,0)"); }
  else { gr.addColorStop(0, "#fff"); gr.addColorStop(0.8, "#fff"); gr.addColorStop(1, "rgba(255,255,255,0)"); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(cv);
};

// ---------------- sparks ----------------
const SPARKS = 400, LIFE = 14;
type Spark = { m: THREE.Mesh; mat: THREE.MeshBasicMaterial };
const makeSparks = (root: THREE.Group): Spark[] => Array.from({ length: SPARKS }, () => {
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 4.5, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.007, 1, 5), mat);
  m.layers.set(NOINK); m.visible = false; root.add(m); return { m, mat };
});
const Y = new THREE.Vector3(0, 1, 0);
const poseSparks = (sp: Spark[], sim: State[], f: number) => {
  let n = 0;
  for (let b = Math.max(0, f - LIFE); b <= f; b++) {
    const st = sim[b];
    st.scrape.forEach((s, side) => {
      const count = Math.ceil(s * 24);
      for (let i = 0; i < count && n < SPARKS; i++) {
        const r = rng(b * 977 + side * 131 + i * 17 + 1); r();
        const life = 8 + r() * (LIFE - 8), age = (f - b) / FPS, tl = (f - b) / life;
        if (tl >= 1) continue;
        const dz = side ? BUMP.rear : BUMP.front, x0 = (r() - 0.5) * 1.4, z0 = st.zc + ZMID + dz;
        const vel = new THREE.Vector3((r() - 0.5) * 3.0 + x0 * 1.5, 0.8 + r() * 2.2, st.v * 0.35 - (2.5 + r() * 4.5));
        const p = new THREE.Vector3(x0, road(z0) + 0.02, z0).addScaledVector(vel, age); p.y -= 4.9 * age * age;
        if (p.y < road(p.z)) continue;
        const v = vel.clone(); v.y -= 9.8 * age; const len = Math.min(0.45, v.length() * 0.06);
        const s1 = sp[n++]; s1.m.visible = true; s1.m.position.copy(p); s1.m.quaternion.setFromUnitVectors(Y, v.normalize()); s1.m.scale.set(1, len, 1);
        s1.mat.opacity = 1 - tl * tl;
      }
    });
  }
  for (; n < SPARKS; n++) sp[n].m.visible = false;
};

// ---------------- the car ----------------
type Car = { root: THREE.Object3D; body: THREE.Object3D; wheels: { o: THREE.Object3D; front: boolean }[]; scale: number };
const useGlb = (url: string) => {
  const [g, setG] = useState<THREE.Group | null>(null);
  const [h] = useState(() => delayRender("car glb"));
  useEffect(() => { new GLTFLoader().load(url, (r) => { setG(r.scene); continueRender(h); }); }, [url, h]);
  return g;
};
const toonCar = (src: THREE.Group, tint?: string): Car => {
  const root = src.clone(true);
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const old = m.material as THREE.MeshStandardMaterial;
    // shortcut: one gloss value for paint, glass and tyres alike (single baked texture); split by UV mask if tyres look shiny
    m.material = twoTone(new THREE.MeshPhongMaterial({ map: old.map, color: tint ?? "#ffffff", specular: "#3a3a40", shininess: 38 }));
    m.castShadow = m.receiveShadow = true;
  });
  const car = root.getObjectByName("car")!;
  const wheels = ["wheel_FL", "wheel_FR", "wheel_RL", "wheel_RR"].map((n) => ({ o: car.getObjectByName(n)!, front: n.includes("F") }));
  return { root, body: car.getObjectByName("body")!, wheels, scale: car.scale.x };
};
const HUB_Y = 1.05; // model units (split_car.cjs log)
const C_MODEL = new THREE.Vector3(0, HUB_Y, (4.44 - 4.95) / 2);
const poseCar = (car: Car, st: State) => {
  const s = car.scale;
  car.root.position.set(0, 0, st.zc);
  // body: static sag + heave about the axle midpoint, pitch (nose up = -x rotation)
  const sag = (sagAt(A) + sagAt(-B)) / 2, sagPitch = (sagAt(A) - sagAt(-B)) / (A + B);
  const th = st.th + sagPitch, q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -th);
  car.body.quaternion.copy(q);
  car.body.position.copy(C_MODEL).sub(C_MODEL.clone().applyQuaternion(q)).add(new THREE.Vector3(0, (st.h + sag) / s, 0));
  const spin = (st.zc - Z0) / R_WHEEL;
  for (const w of car.wheels) {
    const zw = st.zc + (w.front ? Z_FRONT : Z_REAR);
    w.o.position.y = HUB_Y + road(zw) / s; w.o.rotation.x = spin;
  }
};

// ---------------- scene ----------------
const Inner: React.FC<{ car: THREE.Group }> = ({ car: src }) => {
  const f = useCurrentFrame();
  const { camera, scene, advance } = useThree();
  useEffect(() => { const h = delayRender("first composer paint"); requestAnimationFrame(() => { advance(performance.now()); continueRender(h); }); }, [advance]);
  const sim = useMemo(simulate, []);
  const w = useMemo(() => {
    const root = new THREE.Group(); buildSet(root); root.add(makeSky());
    const hero = toonCar(src); root.add(hero.root);
    for (const [x, z, ry, tint] of [[-5.3, 4.95, Math.PI / 2, "#9fb4ff"], [-5.5, 7.65, -Math.PI / 2, "#ffd0b0"], [-6, -13.5, Math.PI, "#d0ffd8"]] as const) {
      const p = toonCar(src, tint); p.root.position.set(x, 0, z); p.root.rotation.y = ry;
      p.body.position.y = -0.04 / p.scale; root.add(p.root); // parked: settled, no load
    }
    const hemi = new THREE.HemisphereLight(L.sky, L.ground, L.hemiI), sun = new THREE.DirectionalLight(L.sunCol, L.sunI);
    sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    const sc = sun.shadow.camera; sc.left = sc.bottom = -16; sc.right = sc.top = 16; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    sun.target.position.set(0, 0, -1);
    root.add(hemi, sun, sun.target);
    const disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(false), fog: false, depthWrite: false }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(true), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    disc.renderOrder = -0.5; halo.renderOrder = 5;
    for (const s of [disc, halo]) { s.frustumCulled = false; s.layers.set(NOINK); root.add(s); }
    return { root, hero, sparks: makeSparks(root), hemi, sun, disc, halo,
      sky: root.children.find((o) => (o as THREE.Mesh).material instanceof THREE.ShaderMaterial)! as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> };
  }, [src]);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
    const glow = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.3, luminanceThreshold: 0.85, luminanceSmoothing: 0.35, mipmapBlur: true, levels: 8, radius: 0.85 });
    for (const b of [bloom, glow]) { const mip = b.mipmapBlurPass, set = mip.setSize.bind(mip); mip.setSize = (ww: number, hh: number) => set(Math.round((1920 * ww) / Math.max(hh, 1)), 1920); }
    return { ink: new InkPass(scene, camera as THREE.PerspectiveCamera, { widthNear: 4.8, widthFar: 3.0, creaseScale: 0.9, angleLo: 25, angleHi: 40 }), lens: new LensBlur({ maxCoC: 24, nearScale: 0.3 }), bloom, glow,
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day) };
  }, [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.glow} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);

  // per-frame pose
  const st = sim[f];
  poseCar(w.hero, st);
  poseSparks(w.sparks, sim, f);
  let kick = 0; // flip-shake on scrape onsets, decaying over 7 f
  for (let b = Math.max(1, f - 7); b <= f; b++) if (Math.max(...sim[b].scrape) > 0.3 && Math.max(...sim[b - 1].scrape) <= 0.3) kick = Math.max(kick, 1 - (f - b) / 7);
  const cam = camera as THREE.PerspectiveCamera, c = camAt(f, st, kick);
  const dx = c.look.x - c.pos.x, dy = c.look.y - c.pos.y, dz = c.look.z - c.pos.z, hz = Math.hypot(dx, dz);
  const pitch = Math.atan2(dy, hz), tilt = Math.sign(pitch) * Math.max(0, Math.abs(pitch) - SHIFT_MAX), shift = pitch - tilt;
  cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.pos.x + dx, c.pos.y + hz * Math.tan(tilt), c.pos.z + dz); cam.rotateZ(c.roll);
  cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix();
  cam.projectionMatrix.elements[9] = Math.tan(shift) / Math.tan((c.fov * Math.PI) / 360) - FRAME_UP;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const S = sunAt(f);
  w.sky.position.copy(cam.position);
  const su = w.sky.material.uniforms;
  S.skyC.forEach((c, i) => untone(c, su["c" + i].value));
  (su.e.value as THREE.Vector4).set(...(S.skyE.slice(1).map((d) => THREE.MathUtils.degToRad(d)) as [number, number, number, number]));
  w.hemi.color.copy(S.sky); w.hemi.groundColor.copy(S.ground); w.hemi.intensity = S.hemiI;
  w.sun.color.copy(S.sunCol); w.sun.intensity = S.sunI;
  w.sun.position.copy(w.sun.target.position).addScaledVector(S.dir, 220);
  w.sun.shadow.bias = S.bias; w.sun.shadow.normalBias = S.normalBias * (16 / 12);
  w.disc.position.copy(cam.position).addScaledVector(S.dir, 900); w.disc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.6)));
  w.disc.material.color.setRGB(lerp(3.2, 6.0, S.g), lerp(3.1, 4.4, S.g), lerp(2.8, 2.4, S.g));
  w.halo.position.copy(w.disc.position); w.halo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(20)));
  w.halo.material.color.copy(mc("#fff4dc", GOLDP.sunDisc, S.g)).multiplyScalar(lerp(0.6, 1.9, S.g));
  TONE.uLitCol.value.set(...S.lit); TONE.uShadeCol.value.set(...S.shade); TONE.uShadeLift.value.set(...S.lift);
  TONE.uLambert.value = S.lambert; TONE.uSideK.value = S.sideK; TONE.uTerm.value = S.term; TONE.uBounce.value.set(...S.bounce); TONE.uSat.value = S.sat;
  if (!(scene.fog instanceof THREE.Fog)) scene.fog = new THREE.Fog("#ffffff", 30, 320);
  untone(S.fog, scene.fog.color); scene.fog.near = S.fogNear; scene.fog.far = S.fogFar; scene.background = null;
  noInkFallback(w.root);
  const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, new THREE.Vector3(0, 0.6, st.zc + 0.5).sub(cam.position).dot(fwd));
  fx.lens.cInf = 5;
  fx.ink.setLens({ focus: fx.lens.focus, cInf: 5, nearScale: fx.lens.nearScale, maxCoC: fx.lens.maxCoC });
  fx.grade.set(GRADES.day, GRADES.golden, S.g); fx.grade.amount = 1;
  return (<><primitive object={w.root} dispose={null} />{post}</>);
};

export const CarTest: React.FC = () => {
  const car = useGlb(staticFile("pudding/sedan_split.glb"));
  if (!car) return null;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 42, near: 0.1, far: 1500 }}>
        <Inner car={car} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
