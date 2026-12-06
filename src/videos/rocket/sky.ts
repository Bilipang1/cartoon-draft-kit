// SET 4 — up there (script lines 6 + 9: "shoots up till he's a tiny dot", the blackout, then "comes screaming down" till the
// rockets blow apart). Refs: V-2 launch + high-altitude photos (realrefs/SOURCES.md "Sky"): from 60-80 km the sky turns deep
// navy over a thin bright-blue limb, the Earth's curve shows (~8 deg horizon dip), clouds lie as a white floor over the sea +
// the land below. Built as a shader dome round the lens (a real planet of radius 6371 km under a lens at ALT km: ray-sphere
// hits, procedural coasts + cloud floor + limb haze, a sun) and the ride on its exhaust flame + trail.
// Local metres: the ride at the origin, climbing +y.
import * as THREE from "three";
import { ride } from "./props3d";
import { glow, canvas, ctx2tex, sm } from "./wkit";
import { cumulus } from "./bombers";
import { NOINK } from "../../engine/ink";
import { diveD, diveFU, seatSky, pt } from "./moves";

export type SkyRefs = { dome: THREE.Mesh; mat: THREE.ShaderMaterial; flames: THREE.Mesh[]; ride: THREE.Group; trail: THREE.Mesh; deck: { m: THREE.Mesh; c: THREE.Vector3 }[] };
/** the sun direction the dome draws (and the shots' sunW uses) */
export const SKY_SUN: [number, number, number] = [0.72, 0.42, 0.55];

const VS = "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const FS = /* glsl */ `
uniform float uAlt; uniform vec3 uSun; varying vec3 vD;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int k = 0; k < 6; k++){ s += a * vn(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vD); float R = 6371.0, h = uAlt; vec3 o = vec3(0.0, R + h, 0.0);
  float b = dot(o, d), c = dot(o, o) - R * R, disc = b * b - c;
  float horizon = -acos(R / (R + h));                              // the dip angle (negative elevation)
  float el = asin(clamp(d.y, -1.0, 1.0));
  vec3 col;
  if (disc > 0.0 && -b - sqrt(disc) > 0.0) {                       // the ground: sea, coasts, fields, a cloud floor
    vec3 P = o + d * (-b - sqrt(disc)); vec2 q = P.xz / 260.0;
    float land = smoothstep(0.55, 0.6, fbm(q * 0.9 + vec2(3.0, 1.0)) + 0.1 * (q.x * 0.05));
    vec3 sea = mix(vec3(0.04, 0.16, 0.42), vec3(0.08, 0.28, 0.6), fbm(q * 4.0));
    vec3 lnd = mix(vec3(0.24, 0.36, 0.17), vec3(0.46, 0.42, 0.26), fbm(q * 6.0)); lnd = mix(lnd, vec3(0.32, 0.44, 0.22), smoothstep(0.4, 0.7, fbm(q * 18.0)) * 0.5);
    { // r22 (#346 "blurry ass green world"): farmland seen from 1-10 km: a patchwork of ~320 m fields (grass, wheat, ploughed earth),
      // crop stripes, dark hedgerows on every edge, woods, all fading out with distance (no shimmer toward the limb)
      float t = -b - sqrt(disc); vec2 g = mat2(0.94, -0.34, 0.34, 0.94) * (P.xz / 0.32); g += 0.32 * vec2(vn(g * 0.21), vn(g * 0.21 + 5.3)); /* a gentle warp: no ruled checkerboard */
      vec2 ci = floor(g), cf = fract(g); float rs = h21(ci + vec2(3.1, 8.7)), cut = 0.3 + 0.4 * h21(ci + vec2(9.2, 2.4)); /* half the cells split into two fields of uneven size */
      if (rs > 0.45) { bool sx = rs > 0.72; float c0 = sx ? cf.x : cf.y; ci += (c0 > cut ? vec2(0.37, 0.61) : vec2(0.0)); if (sx) cf.x = c0 > cut ? (c0 - cut) / (1.0 - cut) : c0 / cut; else cf.y = c0 > cut ? (c0 - cut) / (1.0 - cut) : c0 / cut; }
      float r1 = h21(ci), r2 = h21(ci + vec2(7.3, 1.9));
      vec3 fc = r1 < 0.3 ? vec3(0.36, 0.52, 0.2) : r1 < 0.52 ? vec3(0.56, 0.6, 0.28) : r1 < 0.72 ? vec3(0.7, 0.58, 0.3) : r1 < 0.86 ? vec3(0.27, 0.42, 0.17) : vec3(0.52, 0.38, 0.24);
      fc *= 0.88 + 0.24 * r2;
      float sp = 1.0 - smoothstep(2.5, 7.0, t); fc *= 1.0 - 0.07 * sp * (0.5 + 0.5 * sin((r2 > 0.5 ? cf.x : cf.y) * 88.0));
      float e = min(min(cf.x, 1.0 - cf.x), min(cf.y, 1.0 - cf.y)); fc = mix(fc, vec3(0.15, 0.25, 0.11), (1.0 - smoothstep(0.012, 0.04, e)) * 0.85);
      float wd = smoothstep(0.6, 0.68, fbm(P.xz / 1.4 + vec2(4.0, 9.0))); fc = mix(fc, vec3(0.12, 0.23, 0.1) * (0.8 + 0.4 * vn(P.xz * 14.0)), wd);
      lnd = mix(lnd, fc, 0.9 * (1.0 - smoothstep(8.0, 30.0, t)));
    }
    col = mix(sea, lnd, land) + vec3(0.12, 0.1, 0.06) * (1.0 - smoothstep(0.0, 0.02, abs(land - 0.5))) * 0.0;
    float cl = smoothstep(0.52, 0.75, fbm(q * 2.6 + vec2(8.0, 2.0))) * 0.9 + smoothstep(0.62, 0.8, fbm(q * 9.0)) * 0.4;
    col = mix(col, vec3(0.96, 0.97, 1.0), clamp(cl, 0.0, 0.92));
    vec3 n = normalize(P); float sunk = 0.55 + 0.45 * max(dot(n, normalize(uSun)), 0.0); col *= sunk;
    float k = pow(1.0 - clamp((el - horizon) / -0.5, 0.0, 1.0), 10.0);  // haze thickens toward the limb
    col = mix(col, vec3(0.62, 0.82, 1.0), clamp(k * 0.75, 0.0, 1.0));
  } else {                                                         // the sky above the limb: bright thin band -> navy -> near black
    float a = (el - horizon);
    vec3 limb = vec3(0.7, 0.9, 1.0), mid = vec3(0.07, 0.17, 0.5), top = vec3(0.012, 0.022, 0.08);
    float lo = smoothstep(55.0, 15.0, h);                            // r20: the dive: the sky turns day-blue as soon as he drops
    limb = mix(limb, vec3(0.78, 0.9, 1.0), lo); mid = mix(mid, vec3(0.36, 0.6, 0.94), lo); top = mix(top, vec3(0.13, 0.32, 0.74), lo);
    col = mix(limb, mid, smoothstep(0.0, 0.035 + 0.25 * lo, a)); col = mix(col, top, smoothstep(0.03 + 0.2 * lo, 0.3 + 0.9 * lo, a));
    col += vec3(0.9, 0.95, 1.0) * exp(-a * 90.0) * 0.6;               // the glowing limb line
    float st = (1.0 - lo) * step(0.9975, h21(floor(d.xz * 900.0 / max(0.2, d.y + 1.2)))) * smoothstep(0.3, 0.9, a); col += vec3(st * 0.6);
  }
  vec3 s = normalize(uSun); float sd = max(dot(d, s), 0.0); col += vec3(1.0, 0.95, 0.85) * (smoothstep(0.9993, 0.9996, sd) * 3.0 + pow(sd, 400.0) * 0.8 + pow(sd, 18.0) * 0.12);
  gl_FragColor = vec4(col, 1.0);
}`;

/** r20j: the deck's own cloud white (the shared bmCloud shade side read brown, like smoke, when seen from the shade side) */
let DECK_M: THREE.MeshStandardMaterial | undefined;
const DECK_MAT = () => (DECK_M ??= new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, metalness: 0, emissive: "#d6e0f6", emissiveIntensity: 0.55 }));
export const buildSky = (R: THREE.Group): SkyRefs => {
  const mat = new THREE.ShaderMaterial({ uniforms: { uAlt: { value: 60 }, uSun: { value: new THREE.Vector3(...SKY_SUN).normalize() } }, vertexShader: VS, fragmentShader: FS, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 96, 48), mat); dome.renderOrder = -0.9; dome.frustumCulled = false; dome.name = "rkSkyDome"; R.add(dome);
  const rd = ride("camo"); rd.name = "rkRideSky"; R.add(rd);
  // the exhaust: 50 nozzles' flames merge into one roaring plume (a hot white-yellow core, an orange skirt), then the trail
  const flames: THREE.Mesh[] = [];
  const core = new THREE.Mesh(new THREE.ConeGeometry(4.6, 26, 32, 8, true).rotateX(Math.PI).translate(0, -13.4, 0), glow("rkPlumeCore", "#fff2c8", 3.0, 0.95, true)); R.add(core); flames.push(core);
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(7.4, 40, 32, 8, true).rotateX(Math.PI).translate(0, -20, 0), glow("rkPlumeSkirt", "#ff8a3a", 2.0, 0.6, true)); R.add(skirt); flames.push(skirt);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, f = new THREE.Mesh(new THREE.ConeGeometry(0.6, 6, 10, 2, true).rotateX(Math.PI).translate(0, -3, 0), glow("rkNozFlame", "#fff6dc", 3.2, 0.9, true)); f.position.set(Math.cos(a) * 5.2, -0.3, Math.sin(a) * 5.2); R.add(f); flames.push(f); }
  const trail = new THREE.Mesh(new THREE.CylinderGeometry(9, 26, 900, 24, 1, true).translate(0, -40 - 450, 0), sm("rkTrailSky", () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    map: ctx2tex(canvas(256, 512, (g, r) => { for (let i = 0; i < 260; i++) { const x = r() * 256, y = r() * 512, rr = 18 + r() * 40, gr = g.createRadialGradient(x, y, 2, x, y, rr); gr.addColorStop(0, `rgba(255,255,255,${0.25 * (y / 512)})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512); } }, 61)) })));
  trail.renderOrder = 2; trail.rotation.x = -Math.PI / 2; R.add(trail); // plan v1 (user sketch): the ride flies level toward -z, the trail streams behind it
  // r20 (PLAN_v4 S9b): the cloud deck the dive punches through. Clouds sit in a virtual world the ride flies through (moves.ts
  // diveD); posed at C - diveD(f) round his seat, they slide past him. None on his path, the lens's path or the line between them.
  const deck: SkyRefs["deck"] = []; { const Dc = diveD(1360); /* r20j: crossed mid-scream so they stream past behind him by 1366 (1371 showed them only after 1378) */ let sd = 77; const r = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    const clear = (c: THREE.Vector3, sz: number) => { for (let g = 1340; g <= 1396; g += 2) { const v = new THREE.Vector3(...diveD(g)), { F, U } = diveFU(g), L = v.clone().add(new THREE.Vector3(0.6, 7.5 * F[1] + 1.15 * U[1], 7.5 * F[2] + 1.15 * U[2])); /* the dive lens (story.ts s9Q) */
      if (c.distanceTo(v) < 0.6 * sz + 6 || c.distanceTo(L) < 0.45 * sz + 1.5 || new THREE.Line3(v, L).closestPointToPoint(c, true, new THREE.Vector3()).distanceTo(c) < 0.5 * sz + 2) return false; } return true; };
    for (let i = 0, n = 0; i < 900 && n < 95; i++) { const near = n < 35, sz = (near ? 14 : 30) + r() * (near ? 22 : 34), c = new THREE.Vector3(Dc[0] + (near ? 70 : 300) * (2 * r() - 1), Dc[1] + 26 * (2 * r() - 1), Dc[2] + (near ? 90 : 320) * (2 * r() - 1));
      const mid = c.clone().add(new THREE.Vector3(0, 0.25 * sz, 0)); if (!clear(mid, sz)) continue;
      const m = cumulus(500 + i, sz); m.material = DECK_MAT(); m.rotation.y = r() * 6; m.layers.set(NOINK); m.name = "rkDeck"; m.visible = false; R.add(m); deck.push({ m, c }); n++; } }
  return { dome, mat, flames, ride: rd, trail, deck };
};
/** the dome rides with the lens (alt = its altitude in km); flames flutter (plan v1: off after burnout); the trail hides once the ride tips */
export const poseSky = (S: SkyRefs, f: number, cam: THREE.Camera, groupPos: THREE.Vector3, alt = 60, flames = true, tip = 0) => {
  S.dome.position.copy(cam.position).sub(groupPos); S.mat.uniforms.uAlt.value = alt;
  const t = f / 30; S.flames.forEach((m, i) => { m.visible = flames; const k = 1 + 0.08 * Math.sin(t * 31 + i * 1.7) + 0.05 * Math.sin(t * 57 + i); m.scale.set(1 + 0.04 * Math.sin(t * 43 + i), k, 1 + 0.04 * Math.sin(t * 37 + i)); });
  S.trail.visible = tip < 0.05; { const u = Math.min(1, Math.max(0, (f - 950) / 18)), g = u * u * (3 - 2 * u); S.trail.scale.setScalar(Math.max(0.002, g)); if (g < 0.01) S.trail.visible = false; } /* v2: a y-only squash left its 9 m mouth as a white ring */ /* r23 (verifier: the trail's far end read as a white streak beside the star through the 942-950 dot-on-dot join): it grows out of the plume from 950 */
  const on = f >= 1290 && f < 1420, D = diveD(f), S0 = pt(seatSky(1268), 0, 0, 0); // the seat stays put (the ride pitches about it)
  for (const q of S.deck) { q.m.visible = on; if (on) q.m.position.set(S0[0] + q.c.x - D[0], S0[1] + q.c.y - D[1], S0[2] + q.c.z - D[2]); }
};
