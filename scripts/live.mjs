// Builds a short's VideoHub live page bundle: src/videos/<name>/live.ts -> out/live/<name>.js (page: live/<name>.html).
// out/ is outside VideoHub's reload watch, so a code change reloads the preview once (from src/) and never twice.
// usage: node scripts/live.mjs <name> [--watch]
import * as esbuild from "esbuild";
import path from "node:path";
const [name, flag] = process.argv.slice(2);
if (!name) { console.error("usage: node scripts/live.mjs <name> [--watch]"); process.exit(1); }
// LIVE_SRC = a backup copy of the short's folder (backup/<name>_...): its "../" imports resolve as if it still sat in
// src/videos/<name>/ (to prove a gate on a version the user rejected)
const src = process.env.LIVE_SRC ? path.resolve(process.env.LIVE_SRC) : null, home = path.resolve(`src/videos/${name}`);
const ctx = await esbuild.context({
  plugins: src ? [{ name: "backup-src", setup(b) { b.onResolve({ filter: /^\.\.\// }, (a) => a.resolveDir === src && !a.pluginData ? b.resolve(a.path, { resolveDir: home, kind: a.kind, pluginData: 1 }) : null); } }] : [],
  // LIVE_OUT = a bundle path inside a separate VideoHub project folder (two previews at once)
  entryPoints: [src ? path.join(src, "live.ts") : `src/videos/${name}/live.ts`], outfile: process.env.LIVE_OUT || `out/live/${name}.js`, bundle: true, format: "esm", target: "es2022",
  sourcemap: true, jsx: "automatic", alias: { remotion: "./src/engine/remotionShim.ts" }, logLevel: "info",
});
if (flag === "--watch") await ctx.watch(); else { await ctx.rebuild(); await ctx.dispose(); }
