// Edison vs Tesla: user-supplied assets (2026-11-12), preloaded before the set builds (set.ts reads ASSETS).
//  Poly Haven (CC0): blue_plaster_wall, wood_floor, plank_flooring_04, stair_planks, crepe_satin, pocket_watch; round 2:
//  the 17 in TEX2 below (planks, plaster, woods, leathers, fabrics, metals, pavings).
//  Sketchfab "light bulb" by White_sniper, CC-BY-4.0: CREDIT REQUIRED in the video description (public/edison/bulb/license.txt).
// Lives in the short (no engine edit): the engine Bridge only waits for its own kit, so WithAssets holds the render
// until these are in.
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { twoTone } from "../../engine/shade";
import { lam } from "../../engine/build";
import { loadSky, PhotoSky } from "./sky";

/** round 2 (user 2026-11-12): name -> [file, painted base it is toned onto, keep of the photo's own colour, detail] */
const TEX2 = {
  bluePlanks: ["blue_painted_planks", "#62838a", 0.5, 0.3], // chamber wainscot
  distressedPlanks: ["distressed_painted_planks", "#4f6a86", 0.45, 0.4], // hall wainscot
  plasteredWall: ["plastered_wall", "#d2dae0", 0.4, 0.7], // ceilings
  darkWood: ["dark_wood", "#5a3624", 0.3, 0.4], // the oak family: chair, coil plinth, switchboard, tables
  darkWoodLight: ["dark_wood", "#8e5c36", 0.25, 0.4], // the light-oak parts
  cherry: ["lacquered_cherry_wood", "#3e281e", 0.6, 0.6], // walnut family: bentwood chairs, coat rack, door panels
  gate: ["wooden_gate", "#4e3324", 0.8, 0.9], // the chamber door slab
  leather: ["brown_leather", "#7a4a2a", 0.6, 1.0], // chair straps
  fabricLeather: ["fabric_leather_02", "#3a2a22", 0.55, 1.2], // doctor's bag, the condemned man's book
  velvetRed: ["velour_velvet", "#5e1a26", 0.2, 1.5], // stage apron panels
  velvetGreen: ["velour_velvet", "#2f6a4a", 0.0, 1.8], // the banker's table top (baize)
  herringbone: ["poly_wool_herringbone", "#7d7590", 0.35, 2.2], // the death-row blanket
  linen: ["rough_linen", "#ece6da", 0.7, 1.8], // towels
  carpet: ["dirty_carpet", "#5c3430", 0.5, 0.7], // the mat under the chair
  rusty: ["rusty_metal_04", "#a9a49a", 0.6, 0.8], // radiator + steam pipes
  metalPlate: ["metal_plate_02", "#4c4954", 0.6, 0.9], // prison ironwork
  pavement: ["pavement_02", "#a9a39a", 0.45, 0.7], // corridor floor
  brickFloor: ["patterned_brick_floor", "#9a98a0", 0.6, 0.7], // the prison yard
  herringboneConcrete: ["herringbone_concrete_tile", "#a8a6a8", 0.7, 0.9], // the street outside the hall
  // take K's modern room (user 2026-11-13: "always use my given textures"): plaster walls, a walnut desk, a wool duvet
  modernWall: ["plastered_wall", "#8c93b4", 0.35, 0.9],
  deskWood: ["lacquered_cherry_wood", "#6e4630", 0.6, 0.6],
  // the corridor at the end (user: "too bright"): the same plaster + paving photos, toned down
  corridorWall: ["blue_plaster_wall", "#5e6c86", 0.35, 0.8],
  corridorFloor: ["pavement_02", "#6f6860", 0.45, 0.7],
} as const;
export type TexName = "plaster" | "oakFloor" | "slats" | "stairPlanks" | "satin" | keyof typeof TEX2;
/** a user photo map (clone: repeat x/y, rotation about the centre), or undefined when the preload is absent */
export const photoMap = (k: TexName, x = 1, y = 1, rot = 0) => {
  const t = ASSETS.tex[k]; if (!t) return undefined;
  const c = t.clone(); c.repeat.set(x, y); c.center.set(0.5, 0.5); c.rotation = rot; c.needsUpdate = true; return c;
};
/** an engine lam material from a user photo, mapped in metres on props (userData.tileM = metres per repeat; props.ts
 *  box/beam read it), else the painted fallback. rot = PI/2 for photos whose grain runs across (u). Same key family, so
 *  the engine's GLOSS by prefix still applies. */
export const phLam = (key: string, k: TexName, tileM: number, rot: number, fallback: () => THREE.MeshLambertMaterialParameters, extra: THREE.MeshLambertMaterialParameters = {}) =>
  ASSETS.tex[k] ? lam(key + "Ph", () => ({ map: photoMap(k, 1, 1, rot), userData: { tileM }, ...extra })) : lam(key, fallback);
export const ASSETS: { tex: Partial<Record<TexName, THREE.Texture>>; watch?: THREE.Group; bulb?: THREE.Group; sky?: PhotoSky; skyNight?: PhotoSky; heart?: THREE.Group } = { tex: {} };

/** a photo map toned onto the painted palette (Pudding's approved photo grounds): the photo's luminance detail (x detail)
 *  carries `base`, with `keep` of the photo's own colour mixed back in */
const photoTex = async (file: string, base: string, keep: number, detail: number, blur = 0) => {
  const img = await new THREE.ImageLoader().loadAsync(staticFile("edison/tex/" + file));
  const S = 1024, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d", { willReadFrequently: true })!; if (blur) g.filter = `blur(${blur}px)`; // strips photo grit (lookcheck texture detail), keeps planks / joints
  g.drawImage(img, 0, 0, S, S); g.filter = "none";
  const d = g.getImageData(0, 0, S, S), p = d.data;
  const bs = new THREE.Color(base).convertLinearToSRGB(), B = [bs.r * 255, bs.g * 255, bs.b * 255];
  const lum = (i: number) => p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114;
  let mean = 0; for (let i = 0; i < p.length; i += 4) mean += lum(i);
  mean /= p.length / 4;
  const bl = B[0] * 0.299 + B[1] * 0.587 + B[2] * 0.114;
  for (let i = 0; i < p.length; i += 4) {
    const l = 1 + detail * (lum(i) / mean - 1);
    for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, (1 - keep) * B[c] * l + keep * p[i + c] * (bl / mean));
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

/** watch crystal / bulb glass: a faint clear shell (bulb3D swaps in its own glow glass) */
const CLEAR = new THREE.MeshBasicMaterial({ name: "glass", color: new THREE.Color(0.9, 0.95, 1), transparent: true, opacity: 0.12, depthWrite: false });
/** a glTF model as one group: sat on y 0, centred in x/z, scaled so its tallest side = size; materials -> the engine's
 *  two-tone Lambert with their own colour map (one lighting model for the whole world) */
const model = async (url: string, size: number) => {
  const s = (await new GLTFLoader().loadAsync(staticFile(url))).scene;
  s.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(s), dim = bb.getSize(new THREE.Vector3()), k = size / Math.max(dim.x, dim.y, dim.z);
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.add(s);
  inner.scale.setScalar(k); inner.position.set(-((bb.min.x + bb.max.x) / 2) * k, -bb.min.y * k, -((bb.min.z + bb.max.z) / 2) * k);
  s.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const src = m.material as THREE.MeshStandardMaterial;
    m.material = /glass/i.test(src.name) ? CLEAR : twoTone(new THREE.MeshLambertMaterial({ map: src.map ?? null, color: src.color ?? new THREE.Color(1, 1, 1) }));
    if (/glass/i.test(src.name)) m.renderOrder = 3;
  });
  return g;
};

let P: Promise<void> | null = null;
export const loadAssets = () => (P ??= (async () => {
  const [plaster, oakFloor, slats, stairPlanks, satin, watch, bulb, sky, heart, skyNight] = await Promise.all([
    photoTex("blue_plaster_wall_diff_2k.jpg", "#94b0cf", 0.55, 0.7, 1.0), // the approved v7 blue, with the photo's cracks
    photoTex("wood_floor_diff_2k.jpg", "#6a6176", 0.55, 0.6, 1.5), // chamber floor (base = the v7 cool floor tint)
    photoTex("plank_flooring_04_diff_2k.jpg", "#6a6176", 0.55, 0.6, 1.5), // hall audience floor
    photoTex("stair_planks_diff_2k.jpg", "#6a4e52", 0.4, 1.2, 1.0), // stage deck + steps
    photoTex("crepe_satin_diff_2k.jpg", "#c8904a", 0.5, 3.0), // stage curtains + drapes in the satin's own champagne; weave x3 (the map is nearly flat: std 6/255)
    model("edison/watch/pocket_watch_2k.gltf", 0.09),
    model("edison/bulb/scene.gltf", 0.185),
    loadSky("day"), // the square's sky (take C): the user's sky_15
    model("edison/heart/scene.gltf", 0.17), // take J: the user's heart (CC-BY "Human Heart" by Rudy: CREDIT IT)
    loadSky("night"), // take K: the user's sky_09 behind the modern room's window
  ]);
  Object.assign(ASSETS.tex, { plaster, oakFloor, slats, stairPlanks, satin }); ASSETS.watch = watch; ASSETS.bulb = bulb; ASSETS.sky = sky; ASSETS.heart = heart; ASSETS.skyNight = skyNight;
  const t2 = await Promise.all(Object.entries(TEX2).map(([k, [f, base, keep, det]]) => photoTex(f + "_diff_2k.jpg", base, keep, det, 2.2).then((t) => [k, t] as const)));
  for (const [k, t] of t2) ASSETS.tex[k as TexName] = t;
})());

/** holds the render until the assets are in (wrap the engine Bridge with it) */
export const WithAssets: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(!!ASSETS.bulb);
  const [h] = useState(() => delayRender("edison assets"));
  useEffect(() => { loadAssets().then(() => { setReady(true); continueRender(h); }); }, [h]);
  return ready ? <>{children}</> : null;
};
