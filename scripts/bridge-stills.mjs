// usage: node scripts/bridge-stills.mjs <outPrefix> <frame,frame,...> [scale]  (bundles once, GPU via ANGLE, jpeg)
// BRIDGE_ENTRY=src/sandboxes/<name>/index.tsx renders a sandbox copy instead of the main project entry.
import fs from "node:fs";
// each bundle copies public/ (~1.3 GB) into the temp dir; C: is full, so keep bundles on D:
// Remotion bundles fill the temp folder (~1.3 GB each): set REMOTION_TMP to a folder on a big drive
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
// the NVIDIA-pinned headless shell (HKCU DirectX UserGpuPreferences GpuPreference=2); system chrome.exe had no GPU pin
const browserExecutable = "./node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe";
const chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.BRIDGE_ENTRY || "src/index.ts"), publicDir: path.resolve("public") });
// BRIDGE_PROPS='{"post":{"view":"mask"}}' passes inputProps (audit renders: view geo / mask / occ)
const inputProps = process.env.BRIDGE_PROPS ? JSON.parse(process.env.BRIDGE_PROPS) : {};
const composition = await selectComposition({ serveUrl, id: process.env.BRIDGE_COMP || "BridgeShort", browserExecutable, chromiumOptions, inputProps });
const onBrowserLog = (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
// "all" = every frame of the composition (turn sheets: the page count follows the cast)
const list = frames === "all" ? [...Array(composition.durationInFrames).keys()] : frames.split(",").map(Number);
for (const f of list) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.${process.env.BRIDGE_PNG ? "png" : "jpg"}`, ...(process.env.BRIDGE_PNG ? { imageFormat: "png" } : { imageFormat: "jpeg", jpegQuality: 88 }), scale: Number(scale), inputProps,
    browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, onBrowserLog });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
