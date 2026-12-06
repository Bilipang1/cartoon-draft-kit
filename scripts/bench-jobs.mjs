// One Remotion bundle for a whole list of renders (each bundle copies public/, ~1.3 GB, so one per run, not per pass).
// usage: node scripts/bench-jobs.mjs jobs.json
//   jobs.json: { "entry": "src/index.ts", "jobs": [
//     { "comp": "BenchShort", "prefix": "out/x_", "frames": [30, 105], "scale": 1, "png": true, "props": {...} },
//     { "comp": "BenchShort", "video": "out/motion.mp4", "scale": 0.5 } ] }
// Browser warnings/errors (incl. AUDIT_CLIP lines) are printed to stdout.
import fs from "node:fs";
import path from "node:path";
const tmp = process.env.REMOTION_TMP || "out/remotion-tmp";
fs.mkdirSync(tmp, { recursive: true });
process.env.TEMP = process.env.TMP = tmp;
const { bundle } = await import("@remotion/bundler");
const { renderStill, renderMedia, selectComposition } = await import("@remotion/renderer");
const spec = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve(spec.entry || "src/index.ts"), publicDir: path.resolve("public") });
const onBrowserLog = (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
for (const j of spec.jobs) {
  const inputProps = j.props ?? {};
  const composition = await selectComposition({ serveUrl, id: j.comp, browserExecutable, chromiumOptions, inputProps });
  if (j.video) {
    await renderMedia({ composition, serveUrl, codec: "h264", crf: 14, outputLocation: j.video, scale: j.scale ?? 0.5, inputProps,
      browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, onBrowserLog });
    console.log("video", j.video);
    continue;
  }
  for (const f of j.frames) {
    await renderStill({ composition, serveUrl, frame: f, output: `${j.prefix}${f}.${j.png ? "png" : "jpg"}`,
      ...(j.png ? { imageFormat: "png" } : { imageFormat: "jpeg", jpegQuality: 88 }), scale: j.scale ?? 0.5, inputProps,
      browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, onBrowserLog });
  }
  console.log("done", j.prefix, j.frames.length, "frames", JSON.stringify(inputProps));
}
fs.rmSync(serveUrl, { recursive: true, force: true }); // the bundle copy of public/ (~1.3 GB): never needed again
