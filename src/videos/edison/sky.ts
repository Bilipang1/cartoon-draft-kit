// Edison vs Tesla: the user's painted 360 skies (2026-11-12, public/edison/sky): sky_15 = DAY (the warm open square, take C),
// sky_09 = NIGHT (deep navy + stars; for the night city, wired when that take is built). CORE §6 + pudding-sky memory: a photo
// / painted dome, never the engine gradient + cloud cards. The dome follows the lens, turned so the image's sun sits on the
// side the scene's sun light comes from (Pudding World.tsx r9 recipe). Story-level: the engine sky + cloud cards are only
// hidden while a shot that uses the dome is drawn (the chamber windows keep theirs).
import * as THREE from "three";
import { staticFile } from "remotion";
import { NOINK } from "../../engine/ink";

export const SKIES = { day: "edison/sky/sky_15_2k/sky_15_2k.png", night: "edison/sky/sky_09_2k/sky_09_2k.png" } as const;
export type PhotoSky = { tex: THREE.Texture; sunAz: number; sunEl: number };
const cache: Record<string, Promise<PhotoSky>> = {};
export const loadSky = (kind: keyof typeof SKIES) => (cache[kind] ??= new THREE.ImageLoader().loadAsync(staticFile(SKIES[kind])).then((img) => {
  // the sun = the brightest pixel above the horizon (image row 0 = zenith), read from a 1/4-size copy
  const W = img.width >> 2, H = img.height >> 2, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!; g.drawImage(img, 0, 0, W, H); const d = g.getImageData(0, 0, W, H >> 1).data;
  let best = -1, bx = 0, by = 0;
  for (let i = 0; i < d.length; i += 4) { const s = d[i] + d[i + 1] + d[i + 2]; if (s > best) { best = s; bx = (i >> 2) % W; by = ((i >> 2) / W) | 0; } }
  const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true;
  return { tex, sunAz: ((bx + 0.5) / W - 0.5) * 2 * Math.PI, sunEl: (0.5 - (by + 0.5) / H) * Math.PI };
}));

/** the dome, drawn after the engine sky and inside it (Pudding makeHdrSky, sat 1.5: the grade washes the band over the roofs grey) */
export const makePhotoDome = (S: PhotoSky, sunW: [number, number, number]) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: S.tex }, expo: { value: 1.0 }, sat: { value: 1.5 }, yaw: { value: Math.atan2(sunW[2], sunW[0]) - S.sunAz }, below: { value: new THREE.Color("#b8a898") } },
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform sampler2D map; uniform float expo, sat, yaw; uniform vec3 below; varying vec3 vP;
      void main(){ vec3 d = normalize(vP); float c = cos(yaw), s = sin(yaw); d.xz = mat2(c, -s, s, c) * d.xz;
        vec2 uv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5);
        vec3 col = texture2D(map, uv).rgb * expo; float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = max(mix(vec3(l), col, sat), 0.0);
        gl_FragColor = vec4(mix(below, col, smoothstep(-0.02, 0.03, d.y)), 1.0); }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1000, 64, 32), mat);
  m.renderOrder = -0.75; m.frustumCulled = false; m.layers.set(NOINK); m.name = "edPhotoSky"; m.visible = false;
  return m;
};

/** the engine's own sky dome + cloud cards (children of the world root, built before the story set): hidden on dome shots */
export const engineSkyOf = (R: THREE.Object3D) => R.children.filter((o): o is THREE.Mesh => {
  const m = o as THREE.Mesh; if (!m.isMesh) return false;
  const g = m.geometry as THREE.BufferGeometry & { parameters?: { radius?: number } };
  return (g.type === "SphereGeometry" && (g.parameters?.radius ?? 0) >= 1000) || (g.type === "PlaneGeometry" && m.position.length() > 500);
});
