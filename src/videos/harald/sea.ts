// Scene C (user 2026-11-07): "behind the castle it should be an ocean cliff that would look cool and give the ocean
// physics, and add physics to other elements as well". Built here, posed per frame by world.ts:
// - the sea: one warped grid (dense at the headland, sparse far out) with Gerstner swell in the vertex shader and the
//   full 4-wave field per pixel (normals, crest light, whitecaps), surge foam along the cliff foot, sun glints, fog.
//   The ink pass renders it with its override material = a flat plane, so waves draw no ink, the waterline does.
// - the cliff: a rock face along the shore (cliffZ in story.ts), a rocky lip that covers the terrain's step, strata
//   ledges, boulders at the foot.
// - spray: bursts of points thrown up the cliff foot under gravity (ballistic, computed in the shader from time).
// - the gold trace: a glowing coat on the curtain walls' top + both faces, drawn on from the gate both ways.
import * as THREE from "three";
import { Batch, V } from "./build";
import { untone } from "./shade";
import { NOINK } from "./ink";
import { rng } from "./paint";
import { cliffZ, CX0, CZ0, WALL_Z, WALK_Y, GT_X, SKIN, FPS } from "./story";

export const SEA_Y = -34;
const GLSL_CLIFF = `
float sm01(float x){ float u = clamp(x, 0.0, 1.0); return u * u * (3.0 - 2.0 * u); }
float cliffZ(float x){ return -50.0 + 2.2 * sin(x * 0.083 + 0.6) + 1.3 * sin(x * 0.21 + 2.0) + 62.0 * sm01((-36.0 - x) / 8.0) + 0.55 * max(0.0, -44.0 - x); }
float shoreD(vec2 p){ float d = cliffZ(p.x + 0.5) - cliffZ(p.x - 0.5); float g = cliffZ(p.x) - p.y; return g < 0.0 ? 999.0 : g / sqrt(1.0 + d * d); }`;
/** the swell: direction, wavelength, amplitude, steepness (deep water: speed from the wavelength) */
const WAVES: [number, number, number, number, number][] = [[0.45, 0.89, 52, 0.95, 0.55], [0.8, 0.6, 29, 0.5, 0.65], [0.2, 0.98, 15, 0.24, 0.7], [0.95, 0.31, 8.5, 0.1, 0.5]];
const GLSL_WAVES = `
const int NW = 4;
uniform vec4 uW[4]; uniform float uWQ[4];
uniform float uT;
// Gerstner: horizontal + vertical displacement and the surface normal at p (xz), first n waves; shoaling near the shore
vec3 gerst(vec2 p, int n, out vec3 N, float amp){
  vec3 d = vec3(0.0); vec3 nn = vec3(0.0, 1.0, 0.0);
  for (int i = 0; i < NW; i++) { if (i >= n) break;
    vec2 dir = normalize(uW[i].xy); float L = uW[i].z, A = uW[i].w * amp, Q = uWQ[i];
    float k = 6.2831853 / L, w = sqrt(9.8 * k), ph = k * dot(dir, p) - w * uT + float(i) * 1.7;
    float c = cos(ph), s = sin(ph);
    d.xz += Q * A * dir * c; d.y += A * s;
    nn.xz -= dir * k * A * c; nn.y -= Q * k * A * s; }
  N = normalize(nn); return d; }`;

const warp = (u: number, a: number) => Math.sinh(a * u) / Math.sinh(a);
/** the sea mesh: 3200 m square centred on the headland, cell ~1.7 m near it, ~28 m at the edge */
export const buildSea = (root: THREE.Object3D) => {
  const n = 400, S = 1600, cx = -20, cz = -40, g = new THREE.PlaneGeometry(2, 2, n, n).rotateX(-Math.PI / 2), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, cx + S * warp(p.getX(i), 3.5), 0, cz + S * warp(p.getZ(i), 3.5));
  g.computeBoundingSphere();
  const col = (h: string) => untone(h);
  const mat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uT: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uTint: { value: new THREE.Vector3(1, 1, 1) },
      uW: { value: WAVES.map(([x, z, L, A]) => new THREE.Vector4(x, z, L, A)) }, uWQ: { value: WAVES.map((w) => w[4]) },
      cDeep: { value: col("#1f69b0") }, cMid: { value: col("#2f8fd4") }, cShal: { value: col("#3fc2cc") }, cCrest: { value: col("#8ad6ee") }, cFoam: { value: col("#f2f7f9") },
    }]),
    vertexShader: `${GLSL_CLIFF}${GLSL_WAVES}
      varying vec3 vW; varying float vD;
      #include <fog_pars_vertex>
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float d = shoreD(wp.xz), far = 1.0 - smoothstep(350.0, 700.0, length(wp.xz - vec2(-20.0, -40.0)));
        vec3 N; vec3 g = gerst(wp.xz, 2, N, (1.0 + 0.5 * exp(-d / 14.0)) * far); // swell only: the short waves alias on this grid
        wp.xyz += g; vW = wp.xyz; vD = d;
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `${GLSL_CLIFF}${GLSL_WAVES}
      uniform vec3 uSun, uTint, cDeep, cMid, cShal, cCrest, cFoam;
      varying vec3 vW; varying float vD;
      #include <fog_pars_fragment>
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        vec2 p = vW.xz; float d = vD, shoal = 1.0 + 0.5 * exp(-d / 14.0);
        vec3 N; vec3 g = gerst(p, 4, N, shoal);
        float hN = g.y / (1.3 * shoal);                                     // ~ -1 trough .. +1 crest
        vec3 c = mix(cDeep, cMid, smoothstep(-0.7, 0.9, hN));
        c = mix(c, cShal, 0.75 * exp(-max(0.0, d - 5.0) / 22.0));                           // turquoise over the rocky shelf
        c *= 0.86 + 0.22 * max(0.0, dot(N, normalize(uSun)));
        c = mix(c, cCrest, 0.55 * smoothstep(0.55, 1.0, hN));
        // whitecaps: broken foam on the steepest crests, drifting with the swell
        float wc = smoothstep(0.78, 1.0, hN + 0.35 * (vn(p * 0.22 + uT * 0.15) - 0.5)) * step(0.45, vn(p * 0.9 - uT * 0.4));
        // surf: a surging band at the cliff foot (it climbs and falls back with the waves) + incoming foam lines
        float surge = 0.5 + 0.5 * sin(uT * 1.25 - d * 0.32 + 3.0 * vn(p * 0.05));
        float band = smoothstep(8.5 + 5.0 * surge, 5.0, d) * (0.55 + 0.45 * step(0.33, vn(p * 0.55 + vec2(uT * 0.3, 0.0))));
        float line = 0.0; for (int k = 0; k < 2; k++) { float r = mod(uT * 2.6 + float(k) * 9.0, 18.0); line += exp(-pow((d - (20.0 - r)) / 0.9, 2.0)) * smoothstep(20.0, 12.0, 20.0 - r); }
        line *= step(0.42, vn(p * 0.35 + float(int(uT * 0.14)) * 3.1)) * smoothstep(26.0, 6.0, d);
        float foam = clamp(max(max(wc * 0.85, band), line * 0.8), 0.0, 1.0);
        c = mix(c, cFoam, foam);
        // sun glints: a sparkle where the facets reflect the sun to the lens (HDR, so bloom catches them)
        vec3 V = normalize(cameraPosition - vW), R = reflect(-normalize(uSun), N);
        float gl = pow(max(0.0, dot(R, V)), 260.0) * step(0.72, vn(p * 2.3 + uT * 1.7));
        c += vec3(2.6, 2.3, 1.8) * gl * (1.0 - foam) * step(0.5, uTint.r);
        c *= uTint;
        gl_FragColor = vec4(c, 1.0);
        #include <fog_fragment>
      }`,
    fog: true,
  });
  const m = new THREE.Mesh(g, mat); m.name = "sea"; m.position.y = SEA_Y; m.frustumCulled = false; m.renderOrder = -0.2;
  root.add(m);
  return m;
};

/** the cliff along the shore: a rocky lip from inland (hides the terrain's step down to the seabed) over the edge, then a
 *  ledged face down past the seabed, boulders at the foot. landY = the ground without the sea (sicily.ts). */
export const buildCliff = (b: Batch, landY: (x: number, z: number) => number, rock: THREE.Material, boulder: THREE.BufferGeometry, boulderM: THREE.Material) => {
  const r = rng(5511), strips: { x: number; z: number; nx: number; nz: number; top: number; s: number }[][] = [];
  let cur: (typeof strips)[0] = [], s = 0, px = 0, pz = 0;
  for (let x = 480; x > -421; ) {
    const z = cliffZ(x), dz = cliffZ(x + 0.5) - cliffZ(x - 0.5), L = Math.hypot(dz, 1), nx = dz / L, nz = -1 / L; // seaward normal
    const top = landY(x - nx * 1.0, z - nz * 1.0);
    if (cur.length) s += Math.hypot(x - px, z - pz);
    px = x; pz = z;
    if (top > SEA_Y + 1.2) cur.push({ x, z, nx, nz, top, s }); else if (cur.length) { if (cur.length > 1) strips.push(cur); cur = []; }
    x -= 1.1 / Math.hypot(1, dz); // ~1.1 m along the shore, also where it runs north-south
  }
  if (cur.length > 1) strips.push(cur);
  const base = SEA_Y - 13, J = 8;
  for (const st of strips) {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    let rows = 0;
    st.forEach((q, i) => {
      const at = (o: number, y: number) => { pos.push(q.x + q.nx * o, y, q.z + q.nz * o); uv.push(q.s / 6, (y + o * 0.35) / 6); };
      const ly = (o: number) => landY(q.x + q.nx * o, q.z + q.nz * o);
      at(-5.0, ly(-5.0) - 0.14); at(-3.0, ly(-3.0) + 0.04); at(-1.0, q.top + 0.14); at(3.1, q.top + 0.2); at(3.8, q.top - 0.8); // v1c: lip 3 m out
      const H = q.top - 0.8 - base;
      for (let j = 1; j <= J; j++) { // strata: each band a little proud on top, recessed below (ledges the ink picks up)
        const y = q.top - 0.8 - (H * j) / J, k = j / J;
        const o = 4.4 + 1.6 * k + 0.6 * Math.sin(q.s * 0.13 + j * 2.9) + 0.35 * Math.sin(q.s * 0.37 + j * 1.3) + (j % 2 ? 0.55 : -0.2) * (1 - 0.5 * k); // >= 3.3: in front of the terrain's step
        at(o, y);
      }
      rows = 5 + J;
      if (i) { const a = (i - 1) * rows, c = i * rows; for (let k = 0; k < rows - 1; k++) idx.push(a + k, c + k, a + k + 1, a + k + 1, c + k, c + k + 1); }
    });
    // v1c: wind the faces so the normals point out to sea (v1b faced inland: the face sat in shade, a dark slab)
    { const m = Math.floor(st.length / 2), q = st[m], a = m * (5 + J) + 8, A = V(pos[3 * a], pos[3 * a + 1], pos[3 * a + 2]), B = V(pos[3 * a + 3], pos[3 * a + 4], pos[3 * a + 5]), C = V(pos[3 * (a + 5 + J)], pos[3 * (a + 5 + J) + 1], pos[3 * (a + 5 + J) + 2]);
      const n = C.clone().sub(A).cross(B.clone().sub(A)); // the winding order (a, c, a + 1) used below
      if (n.x * q.nx + n.z * q.nz < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    b.add(g, rock);
    // wave-washed boulders at the foot, near the headland only (far ones are fog)
    for (let i = 0; i < st.length; i += 4) { const q = st[i]; if (Math.hypot(q.x, q.z + 10) > 260 || r() < 0.35) { r(); r(); r(); continue; }
      const o = U(r, 6.5, 11.5), sc = U(r, 1.2, 3.4);
      b.add(boulder, boulderM, new THREE.Matrix4().compose(V(q.x + q.nx * o, SEA_Y - 0.5 * sc + 0.4, q.z + q.nz * o), new THREE.Quaternion().setFromEuler(new THREE.Euler(r() - 0.5, r() * 6.28, r() - 0.5)), V(sc * 1.3, sc, sc * 1.1))); }
  }
  return strips;
};
const U = (r: () => number, a: number, b: number) => a + (b - a) * r();

/** spray: bursts of droplets thrown up the cliff foot as the waves hit (ballistic under gravity, fading as they fall) */
export const buildSpray = (root: THREE.Object3D, strips: { x: number; z: number; nx: number; nz: number; s: number }[][]) => {
  const r = rng(808), spots: { x: number; z: number; nx: number; nz: number }[] = [];
  for (const st of strips) for (let i = 0; i < st.length; i += 7) { const q = st[i]; if (Math.hypot(q.x, q.z + 10) < 230) spots.push(q); }
  const B = Math.min(60, spots.length), M = 40, pos: number[] = [], a1: number[] = [], a2: number[] = [], a3: number[] = [];
  for (let k = 0; k < B; k++) {
    const q = spots[Math.floor((k / B) * spots.length)], P = U(r, 2.6, 4.6), ph = r() * P, tx = -q.nz, tz = q.nx;
    for (let m = 0; m < M; m++) {
      const lat = U(r, -2.2, 2.2), vo = U(r, 0.8, 3.4), vl = U(r, -1.4, 1.4), vy = U(r, 6.5, 13.5) * (m % 5 === 0 ? 1.25 : 1);
      pos.push(q.x + q.nx * 6.2 + tx * lat, SEA_Y + 0.3, q.z + q.nz * 6.2 + tz * lat);
      a1.push(q.nx * vo + tx * vl, vy, q.nz * vo + tz * vl); // launch velocity (m/s)
      a2.push(P, ph, U(r, 0, 0.12)); // burst period, phase, launch delay
      a3.push(U(r, 0.6, 1.8), r(), 0); // size (m), seed
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aV", new THREE.Float32BufferAttribute(a1, 3));
  g.setAttribute("aB", new THREE.Float32BufferAttribute(a2, 3)); g.setAttribute("aS", new THREE.Float32BufferAttribute(a3, 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uScale: { value: 1000 }, cSpray: { value: untone("#f4f8fb") } }]),
    vertexShader: `uniform float uT, uScale; attribute vec3 aV, aB, aS; varying float vA;
      #include <fog_pars_vertex>
      void main(){
        float t = mod(uT + aB.y, aB.x) - aB.z, tl = 2.0 * aV.y / 9.8;
        vec3 p = position + vec3(aV.x * t, aV.y * t - 4.9 * t * t, aV.z * t) * vec3(1.0 - 0.18 * t, 1.0, 1.0 - 0.18 * t); // light air drag sideways
        vA = (t < 0.0 || t > tl) ? 0.0 : pow(1.0 - t / tl, 0.7) * smoothstep(0.0, 0.06, t);
        vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = vA > 0.0 ? aS.x * (0.7 + 0.9 * t / tl) * uScale / max(1.0, -mvPosition.z) : 0.0;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform vec3 cSpray; varying float vA;
      #include <fog_pars_fragment>
      void main(){ float r = length(gl_PointCoord - 0.5); float a = exp(-r * r * 14.0) * vA * 0.6; if (a < 0.01) discard;
        gl_FragColor = vec4(cSpray, a);
        #include <fog_fragment>
      }`,
    transparent: true, depthWrite: false, fog: true,
  });
  const pts = new THREE.Points(g, mat); pts.name = "spray"; pts.frustumCulled = false; pts.layers.set(NOINK);
  const sz = new THREE.Vector2();
  pts.onBeforeRender = (renderer, _s, cam) => { const h = renderer.getRenderTarget()?.height ?? renderer.getDrawingBufferSize(sz).y; mat.uniforms.uScale.value = ((cam as THREE.PerspectiveCamera).projectionMatrix.elements[5] * h) / 2; };
  root.add(pts);
  return pts;
};

/** the gold trace (scene C "a golden highlight animation to show the wall thickness"): a glowing coat over the curtain
 *  walls' top (walk + breastwork, the new skin on the south-west) and down both faces, drawn on from the gate towers
 *  round both ways to the middle of the north wall. Towers stand through it (depth test). */
export const buildGold = (root: THREE.Object3D) => {
  const RAISE = [-14, 2], top = WALK_Y + 3.4, rise = (x: number) => Math.min(1, Math.max(0, Math.min(x - RAISE[0], RAISE[1] - x) / 0.6 + 0.5));
  const pos: number[] = [], aS: number[] = [], aE: number[] = [], aD: number[] = [], idx: number[] = [];
  let total = 0;
  const PROF = 8;
  for (const side of [-1, 1]) {
    // centre line + outward normal of each wall, from the gate tower edge round to the north wall's middle
    const segs: [number, number, number, number, number, number, boolean][] = [ // x0 z0 x1 z1 nx nz south?
      [side * GT_X, WALL_Z, side * -CX0, WALL_Z, 0, 1, true], [side * -CX0, WALL_Z, side * -CX0, CZ0, side, 0, false], [side * -CX0, CZ0, 0, CZ0, 0, -1, false]];
    let s = 0;
    for (const [x0, z0, x1, z1, nx, nz, south] of segs) {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 0.5);
      for (let i = 0; i <= n; i++) {
        const u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, ss = s + L * u;
        const skin = south && side < 0 && x > SKIN.x0 && x < SKIN.x1 ? 1.44 : 0, k = nz < 0 ? rise(x) : 0; // the timelapse skin; the raised north stretch
        const wy = WALK_Y + 0.14 + k * (top + 0.08 - WALK_Y - 0.14), by = WALK_Y + 1.08 + k * (top + 0.08 - WALK_Y - 1.08), sy = skin ? SKIN.course * SKIN.n + 0.08 : by;
        const P: [number, number, number, number][] = [ // offset outward, y, distance to the nearest top edge, down 0..1
          [-1.64, wy - 3.0, 3.0, 1], [-1.64, wy, 0, 0], [0.94, wy, 1.2, 0], [0.94, by, 0.75, 0], [1.64, by, skin ? 0.5 : 0, 0], [1.64, sy, skin ? 0.6 : 0, 0], [1.64 + skin, sy, 0, 0], [1.64 + skin, sy - 3.4, 3.4, 1]];
        for (const [o, y, e, d] of P) { pos.push(x + nx * o, y, z + nz * o); aS.push(ss); aE.push(e); aD.push(d); }
        if (i) { const a = (pos.length / 3 - 2 * PROF), c = a + PROF; for (let q = 0; q < PROF - 1; q++) idx.push(a + q, c + q, a + q + 1, a + q + 1, c + q, c + q + 1); }
      }
      s += L;
    }
    total = s;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1)); g.setAttribute("aE", new THREE.Float32BufferAttribute(aE, 1)); g.setAttribute("aD", new THREE.Float32BufferAttribute(aD, 1)); g.setIndex(idx);
  const gold = untone("#ffc84e");
  const mat = new THREE.ShaderMaterial({
    uniforms: { uProg: { value: 0 }, uPulse: { value: 0 }, uFade: { value: 0 }, uT: { value: 0 }, uLen: { value: total }, cGold: { value: gold } },
    vertexShader: `attribute float aS, aE, aD; varying float vS, vE, vD; void main(){ vS = aS; vE = aE; vD = aD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uProg, uPulse, uFade, uT, uLen; uniform vec3 cGold; varying float vS, vE, vD;
      void main(){
        float head = uProg * uLen - vS; if (head < 0.0) discard;
        float run = uProg < 0.999 ? exp(-head / 5.0) : 0.0;                        // the bright drawing head
        float edge = exp(-vE * vE / 0.16) * (1.0 - vD);                             // the two top edges: the thickness, outlined
        float tick = (1.0 - smoothstep(0.0, 0.18, abs(mod(vS, 6.0) - 3.0) - 0.15)) * step(vD, 0.01) * smoothstep(0.98, 1.0, uProg); // measuring bars across the top
        float shim = 0.85 + 0.15 * sin(vS * 0.55 - uT * 7.0);
        float fill = 0.42 * (1.0 - 0.75 * vD) * shim;
        float a = clamp(fill + 0.85 * edge + 0.7 * tick + 0.9 * run + 0.25 * uPulse, 0.0, 1.0) * uFade;
        vec3 c = cGold * (1.1 + 2.6 * edge + 1.6 * tick + 3.5 * run + 1.8 * uPulse);
        gl_FragColor = vec4(c, a); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  });
  const m = new THREE.Mesh(g, mat); m.name = "goldTrace"; m.layers.set(NOINK); m.renderOrder = 4; m.visible = false; m.frustumCulled = false;
  root.add(m);
  return m;
};

/** per frame (world.ts): time, sun, the gold trace state */
const TINT: Record<string, [number, number, number]> = { day: [1, 1, 1], golden: [1.06, 0.93, 0.86], night: [0.16, 0.2, 0.36], nightin: [0.16, 0.2, 0.36], interior: [1, 1, 1] };
export const poseSea = (sea: THREE.Mesh | null, spray: THREE.Points | null, f: number, sun: THREE.Vector3, light: string) => {
  const t = f / FPS;
  if (sea) { const u = (sea.material as THREE.ShaderMaterial).uniforms; u.uT.value = t; u.uSun.value.copy(sun); u.uTint.value.set(...(TINT[light] ?? TINT.day)); }
  if (spray) spray.visible = light === "day" || light === "golden";
  if (spray) (spray.material as THREE.ShaderMaterial).uniforms.uT.value = t;
};

/** scene C dust (physics): bursts of particles that leave with a push, slow under air drag, sink a little, swell and fade.
 *  A burst spans a -> b, starts on frame f, pushed along `out`. Posed by uT (seconds) like the spray. */
export type DustBurst = { a: [number, number, number]; b: [number, number, number]; f: number; out: [number, number, number]; n: number; col: string; size: number; speed: number };
export const buildDust = (root: THREE.Object3D, bursts: DustBurst[]) => {
  const r = rng(4747), pos: number[] = [], aV: number[] = [], aB: number[] = [], aC: number[] = [];
  for (const B of bursts) {
    const c = untone(B.col);
    for (let i = 0; i < B.n; i++) {
      const u = r(); pos.push(B.a[0] + (B.b[0] - B.a[0]) * u, B.a[1] + (B.b[1] - B.a[1]) * u + U(r, 0, 0.15), B.a[2] + (B.b[2] - B.a[2]) * u);
      const sp = B.speed * U(r, 0.45, 1.25);
      aV.push(B.out[0] * sp + U(r, -0.5, 0.5) * B.speed * 0.6, B.out[1] * sp + U(r, 0.1, 0.7) * B.speed * 0.5, B.out[2] * sp + U(r, -0.3, 0.3) * B.speed * 0.4);
      aB.push(B.f / FPS + U(r, 0, 0.08), B.size * U(r, 0.6, 1.3), U(r, 0.9, 1.5)); aC.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aV", new THREE.Float32BufferAttribute(aV, 3));
  g.setAttribute("aB", new THREE.Float32BufferAttribute(aB, 3)); g.setAttribute("aC", new THREE.Float32BufferAttribute(aC, 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uScale: { value: 1000 } }]),
    vertexShader: `uniform float uT, uScale; attribute vec3 aV, aB, aC; varying float vA; varying vec3 vC;
      #include <fog_pars_vertex>
      void main(){ float t = uT - aB.x, life = aB.z, k = 2.6; vC = aC;
        vec3 p = position + aV * (1.0 - exp(-k * max(t, 0.0))) / k + vec3(0.0, -0.08 * t * t, 0.0);
        vA = (t < 0.0 || t > life) ? 0.0 : 0.6 * pow(1.0 - t / life, 1.6) * smoothstep(0.0, 0.05, t);
        vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = vA > 0.0 ? aB.y * (1.0 + 2.4 * t) * uScale / max(0.5, -mvPosition.z) : 0.0;
        #include <fog_vertex>
      }`,
    fragmentShader: `varying float vA; varying vec3 vC;
      #include <fog_pars_fragment>
      void main(){ float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, r) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC, a);
        #include <fog_fragment>
      }`,
    transparent: true, depthWrite: false, fog: true,
  });
  const pts = new THREE.Points(g, mat); pts.name = "dust"; pts.frustumCulled = false; pts.layers.set(NOINK); pts.visible = false;
  const sz = new THREE.Vector2();
  pts.onBeforeRender = (renderer, _s, cam) => { const h = renderer.getRenderTarget()?.height ?? renderer.getDrawingBufferSize(sz).y; mat.uniforms.uScale.value = ((cam as THREE.PerspectiveCamera).projectionMatrix.elements[5] * h) / 2; };
  root.add(pts);
  return pts;
};
