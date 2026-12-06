// Longyearbyen: the user's asset library reused from the other shorts (public/pudding/env, Poly Haven + Sketchfab packs):
// the A340 (CC-BY-4.0, mamont nikita), the Airport Pack Total (Sketchfab Standard, assetfactory), the airport tower, the
// shopping trolley, the desk set (with its desk lamp), the kloofendal sky HDRI (day dome) and the asphalt / floor-tile
// photo textures. Loaded once before the world builds (Bridge.tsx holds the render with delayRender until then).
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { EXRLoader } from "three/examples/jsm/loaders/EXRLoader.js";

export type LyAssets = { a340?: THREE.Group; airport?: THREE.Group; tower?: THREE.Group; trolley?: THREE.Group; desk?: THREE.Group; sky?: THREE.DataTexture; road?: THREE.Texture; tiles?: THREE.Texture;
  snow?: THREE.Texture; dust?: THREE.Texture; plaster?: THREE.Texture; earth?: THREE.Texture; tin?: THREE.Texture; planks?: THREE.Texture };
const PH = "longyearbyen/polyhaven/"; // Poly Haven CC0 set (CREDITS.txt there); the toon engine shades with colour maps only
export const ASSETS: LyAssets = {};

/** a photo ground recoloured onto our palette (pudding env.ts photoGround): luminance detail x0.55 carries `base` */
const photoGround = async (file: string, base: string, keep: number, repeat: number) => {
  const img = await new THREE.ImageLoader().loadAsync(staticFile(file.includes("/") ? file : "pudding/env/textures/" + file));
  const S = 1024, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d", { willReadFrequently: true })!; g.drawImage(img, 0, 0, S, S);
  const d = g.getImageData(0, 0, S, S), p = d.data, bs = new THREE.Color(base).convertLinearToSRGB(), B = [bs.r * 255, bs.g * 255, bs.b * 255];
  let mean = 0; for (let i = 0; i < p.length; i += 4) mean += p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114;
  mean /= p.length / 4;
  for (let i = 0; i < p.length; i += 4) {
    const l = 1 + 0.55 * ((p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114) / mean - 1);
    for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, (1 - keep) * B[c] * l + keep * p[i + c] * ((B[0] * 0.299 + B[1] * 0.587 + B[2] * 0.114) / mean));
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
  return t;
};
let loading: Promise<void> | null = null;
export const loadAssets = () => loading ??= (async () => {
  const gl = (u: string) => new GLTFLoader().loadAsync(staticFile(u)).then((r) => r.scene).catch((e) => { console.warn("asset", u, String(e)); return undefined; });
  const [a340, airport, tower, trolley, desk, sky, road, tiles, snow, dust, plaster, earth, tin, planks] = await Promise.all([
    gl("pudding/env/props/a340/scene.gltf"), gl("pudding/env/props/airport/scene.gltf"), gl("pudding/env/props/tower/scene.gltf"),
    gl("pudding/env/props/trolley/scene.gltf"), gl("pudding/env/props/desk/scene.gltf"),
    new EXRLoader().setDataType(THREE.HalfFloatType).loadAsync(staticFile(PH + "hdri/kloofendal_48d_partly_cloudy_puresky_4k.exr")).catch((e) => { console.error("sky hdri", String(e)); return undefined; }), // sky-only photo (no trees: Svalbard has none)
    photoGround(PH + "tex/asphalt_snow/asphalt_snow_diff_4k.jpg", "#cfd6e1", 0.12, 1).catch(() => undefined), // ploughed snow over the road
    photoGround("large_floor_tiles_02_diff_2k.jpg", "#d9cbb2", 0.1, 1).catch(() => undefined),
    photoGround(PH + "tex/snow_02/snow_02_diff_4k.jpg", "#e8edf4", 0.2, 1).catch(() => undefined),
    photoGround(PH + "tex/red_laterite_soil_stones/red_laterite_soil_stones_diff_2k.jpg", "#aaa095", 0.12, 1).catch(() => undefined),
    photoGround(PH + "tex/painted_plaster_wall/painted_plaster_wall_diff_2k.jpg", "#f2ece0", 0, 1).catch(() => undefined), // neutral: the wall colour tints it
    new THREE.TextureLoader().loadAsync(staticFile("longyearbyen/earth_bluemarble.png")).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }).catch(() => undefined), // NASA Blue Marble 2002, public domain
    photoGround(PH + "tex/corrugated_iron/corrugated_iron_diff_2k.jpg", "#f2f2f2", 0, 1).catch(() => undefined), // tin roofs (tinted per house)
    photoGround(PH + "tex/weathered_brown_planks/weathered_brown_planks_diff_2k.jpg", "#f2f2f2", 0, 1).catch(() => undefined), // doors, posts, the cart box
  ]);
  Object.assign(ASSETS, { a340, airport, tower, trolley, desk, sky, road, tiles, snow, dust, plaster, earth, tin, planks });
})();
