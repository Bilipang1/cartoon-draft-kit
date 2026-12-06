// The Earth in space (PLAN v3, MG 2 / 4 / 5): one globe that links the island dive, the 23.5° tilt and the flight back
// to the mainland. NASA Blue Marble 2002 map (public domain) lit by our own sun: day side bright, night side a deep
// navy that keeps a trace of the map. Ink outlines the planet like every other object; glow, stars and lines are NOINK.
import * as THREE from "three";
import { NOINK } from "../../engine/ink";
import { ctex, rng } from "../../engine/paint";
import { ASSETS } from "./assets";
import { planeMesh } from "./places";

const TAU = Math.PI * 2, D = Math.PI / 180;
export const SPACE = { x: 0, y: 0, z: 12000 };
export const EARTH_R = 30;
export const LYB = { lat: 78.22, lon: 15.65 }; // Longyearbyen
export const TROMSO = { lat: 69.65, lon: 18.96 }; // mainland Norway (the Svalbard flights land in Tromsø / Oslo)
/** a point on the sphere in the globe's own (unspun) frame; matches three's SphereGeometry uv layout */
export const ll = (lat: number, lon: number, r = EARTH_R) => new THREE.Vector3(Math.cos(lat * D) * Math.cos(lon * D), Math.sin(lat * D), -Math.cos(lat * D) * Math.sin(lon * D)).multiplyScalar(r);
/** spin.rotation.y that turns longitude `lon` to face a camera on the globe's -z side */
export const faceLon = (lon: number) => Math.PI / 2 - lon * D;

export type SpaceRefs = {
  root: THREE.Group; tilt: THREE.Group; spin: THREE.Mesh; sun: THREE.Group; uSun: { value: THREE.Vector3 };
  axis: THREE.Object3D; ref: THREE.Object3D; arc: THREE.Line; label: THREE.Sprite; plane: THREE.Object3D; trail: THREE.Line; atmo: THREE.ShaderMaterial;
};

const glowTex = (key: string, inner: string, outer: string) => ctex(key, 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, inner); gr.addColorStop(0.25, outer); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const additive = (map: THREE.Texture) => new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, transparent: true });
const noInk = <T extends THREE.Object3D>(o: T) => { o.layers.set(NOINK); o.frustumCulled = false; return o; };

export const buildSpace = (R: THREE.Object3D): SpaceRefs => {
  const root = new THREE.Group(); root.name = "lySpace"; root.position.set(SPACE.x, SPACE.y, SPACE.z); R.add(root);
  // deep space: an opaque shell drawn right after the engine's gradient sky (renderOrder -1, no depth write), covering it
  const voidM = new THREE.MeshBasicMaterial({ color: "#060c22", side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false });
  const voidS = noInk(new THREE.Mesh(new THREE.SphereGeometry(950, 32, 16), voidM)); voidS.renderOrder = -0.9; root.add(voidS);
  // stars: a far shell, a few brighter ones
  const r = rng(23), pos: number[] = [];
  for (let i = 0; i < 2600; i++) { const u = r() * 2 - 1, th = r() * TAU, s = Math.sqrt(1 - u * u); pos.push(900 * s * Math.cos(th), 900 * u, 900 * s * Math.sin(th)); } // inside the camera far plane (1500)
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const stars = noInk(new THREE.Points(sg, new THREE.PointsMaterial({ color: "#e8eeff", size: 1.8, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8, depthWrite: false }))); stars.renderOrder = -0.7; root.add(stars);
  // the sun: a white-hot disc in a wide warm glow (placed per shot by poseSpace)
  const sun = new THREE.Group(); root.add(sun);
  sun.add(noInk(new THREE.Mesh(new THREE.SphereGeometry(14, 32, 16), new THREE.MeshBasicMaterial({ color: "#fff6dc", fog: false, toneMapped: false }))));
  const halo = noInk(new THREE.Sprite(additive(glowTex("lySunGlow", "rgba(255,240,200,1)", "rgba(255,170,80,.45)")))); halo.scale.setScalar(190); sun.add(halo);
  // the planet
  const uSun = { value: new THREE.Vector3(-1, 0, 0) };
  const mat = new THREE.MeshBasicMaterial({ map: ASSETS.earth ?? null, color: ASSETS.earth ? "#ffffff" : "#3d77c4", fog: false });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uSun = uSun;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWN;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWN = normalize(mat3(modelMatrix) * normal);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWN; uniform vec3 uSun;").replace("#include <map_fragment>",
      "#include <map_fragment>\nfloat dl = dot(normalize(vWN), uSun); float dk = smoothstep(-0.12, 0.16, dl);\n" +
      "diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.05, 0.07, 0.16) + vec3(0.006, 0.01, 0.035), diffuseColor.rgb * (0.6 + 1.05 * max(dl, 0.0)), dk);");
  };
  mat.customProgramCacheKey = () => "lyEarthDayNight";
  const tilt = new THREE.Group(); root.add(tilt);
  const spin = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 128, 96), mat); tilt.add(spin);
  // atmosphere: a thin blue rim, brightest on the sun side
  const atmo = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, fog: false, toneMapped: false,
    uniforms: { uSun },
    vertexShader: "varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = normalize(mat3(modelMatrix) * normal); vN = normalize(normalMatrix * normal); vV = normalize(-(viewMatrix * w).xyz); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "uniform vec3 uSun; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.2); float lit = 0.18 + 0.82 * smoothstep(-0.35, 0.4, dot(vW, uSun)); gl_FragColor = vec4(vec3(0.38, 0.66, 1.0) * f * lit * 1.3, 1.0); }" });
  tilt.add(noInk(new THREE.Mesh(new THREE.SphereGeometry(EARTH_R * 1.045, 96, 64), atmo)));
  // Longyearbyen pin: a red bead with a soft pulse glow, on the spinning surface
  const pinAt = ll(LYB.lat, LYB.lon, EARTH_R * 1.006);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshBasicMaterial({ color: "#e8402f", fog: false, toneMapped: false })); pin.position.copy(pinAt); spin.add(pin);
  const pinGlow = noInk(new THREE.Sprite(additive(glowTex("lyPinGlow", "rgba(255,120,90,1)", "rgba(255,80,60,.35)")))); pinGlow.scale.setScalar(3.2); pinGlow.position.copy(pinAt); spin.add(pinGlow);
  // the axis through the poles (tilts with the planet) + the upright reference line, the 23.5° arc and its number
  const white = new THREE.MeshBasicMaterial({ color: "#f4f1e8", fog: false, toneMapped: false });
  const axis = noInk(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, EARTH_R * 2.9, 10), white)); tilt.add(axis);
  const refPts: THREE.Vector3[] = []; for (let y = EARTH_R * 1.06; y < EARTH_R * 1.48; y += 0.9) refPts.push(new THREE.Vector3(0, y, 0), new THREE.Vector3(0, y + 0.5, 0));
  const ref = noInk(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(refPts), new THREE.LineBasicMaterial({ color: "#f4f1e8", fog: false, toneMapped: false, transparent: true, opacity: 0.85 }))); root.add(ref);
  const arc = noInk(new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 33 }, (_, i) => { const a = (-23.5 * D * i) / 32; return new THREE.Vector3(-Math.sin(a) * EARTH_R * 1.32, Math.cos(a) * EARTH_R * 1.32, 0); })),
    new THREE.LineBasicMaterial({ color: "#ffd36b", fog: false, toneMapped: false }))); root.add(arc);
  const label = noInk(new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex("lyTiltNum", 512, 256, (g) => {
    g.clearRect(0, 0, 512, 256); g.font = "900 150px 'Sequel Sans', Arial"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 18; g.strokeStyle = "#1a1e33"; g.strokeText("23.5°", 256, 128); g.fillStyle = "#ffd36b"; g.fillText("23.5°", 256, 128);
  }), fog: false, toneMapped: false, depthWrite: false, transparent: true }))); label.scale.set(16, 8, 1); label.position.set(9, EARTH_R * 1.62, 0); root.add(label);
  // the little plane back to the mainland (rides the spinning surface) and its dashed trail
  const plane = planeMesh(); plane.scale.setScalar(0.07); spin.add(plane);
  const trail = noInk(new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 64 }, () => new THREE.Vector3())), new THREE.LineDashedMaterial({ color: "#ffffff", dashSize: 0.35, gapSize: 0.25, fog: false, toneMapped: false })));
  spin.add(trail);
  return { root, tilt, spin, sun, uSun, axis, ref, arc, label, plane, trail, atmo };
};

/** great-circle point between two lat/lon places at u (0..1), lifted `lift` x radius above the surface mid-flight */
const flightAt = (u: number, lift: number) => {
  const a = ll(LYB.lat, LYB.lon, 1), b = ll(TROMSO.lat, TROMSO.lon, 1), om = a.angleTo(b);
  const p = a.clone().multiplyScalar(Math.sin((1 - u) * om) / Math.sin(om)).add(b.clone().multiplyScalar(Math.sin(u * om) / Math.sin(om)));
  return p.normalize().multiplyScalar(EARTH_R * (1.004 + lift * Math.sin(u * Math.PI)));
};
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };

/** per-shot pose. place: "space" (dive to Svalbard), "tilt" (sun + 23.5°), "flight" (plane to the mainland); s = seconds into the shot */
export const poseSpace = (S: SpaceRefs, place: string, s: number) => {
  const on = place === "space" || place === "tilt" || place === "flight"; S.root.visible = on; if (!on) return;
  const tiltShot = place === "tilt";
  // sun direction (world): front-left of the lens for the dive and the flight (Europe lit), hard left for the tilt
  const sd = tiltShot ? new THREE.Vector3(-1, 0.04, 0.12).normalize() : new THREE.Vector3(-0.55, 0.32, -0.77).normalize();
  S.uSun.value.copy(sd); S.sun.visible = tiltShot;
  // the tilt shot cheats the visible sun up into the frame's top-left (the light still comes from the left)
  S.sun.position.set(-44, 60, 20);
  // tilt: upright until "23.5" (≈ 5.3 s into the shot), then leans its north pole away from the sun
  const lean = tiltShot ? sm((s - 4.6) / 1.4) : 1;
  S.tilt.rotation.z = tiltShot ? -23.5 * D * lean : 0; // the dive + flight keep the map upright
  (S.sun.children[1] as THREE.Sprite).scale.setScalar(150);
  S.axis.visible = S.ref.visible = tiltShot && s > 3.2 && s < 9.0; S.arc.visible = S.label.visible = tiltShot && s > 5.6 && s < 9.0;
  // spin: the dive turns India (≈ 78° E) round to Svalbard; the tilt turns slowly; the flight holds Scandinavia
  S.spin.rotation.y = place === "space" ? faceLon(70 - 54 * sm(s / 2.2)) : place === "tilt" ? faceLon(60 - s * 6) : faceLon(17);
  // the plane: lifts off Svalbard at 0.4 s, lands near Tromsø by 2.9 s; the trail draws behind it
  const fu = place === "flight" ? sm((s - 0.4) / 2.5) : 0;
  S.plane.visible = S.trail.visible = place === "flight";
  if (place === "flight") {
    const p = flightAt(fu, 0.035), q = flightAt(Math.min(1, fu + 0.02), 0.035);
    S.plane.position.copy(p); S.plane.up.copy(p).normalize(); S.plane.lookAt(q); S.plane.rotateY(-Math.PI / 2); // planeMesh noses along +x
    const tg = S.trail.geometry as THREE.BufferGeometry, at = tg.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < 64; i++) { const v = flightAt((fu * i) / 63, 0.035); at.setXYZ(i, v.x, v.y, v.z); }
    at.needsUpdate = true; S.trail.computeLineDistances();
  }
};
