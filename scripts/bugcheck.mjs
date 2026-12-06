// Bug gate runner (pipeline v2, 2026-11-20): checks a short's cast against its real set meshes on every frame, no render.
//   node scripts/bugcheck.mjs <short> [--from N] [--to N] [--step N] [--judge]
// Bundles src/videos/<short>/live.ts with scripts/bugcheck/check.ts standing in for engine/live.ts (the short's own plug
// + preload, unchanged), serves cartoon-short/ on a free port and walks the frames in headless chrome (no WebGL drawing,
// no pictures: it is a geometry pass, not a grab). Writes out/<short>/bugcheck.txt + .json. Exit 1 = FAIL.
// FAIL kinds: CLIP SUNK FLOAT CARDROLL + SHOWN's UNSEEN. Judge kinds (look at them): HAND TWITCH TOUCH RIDE HIDDEN LOOSE LENSSTARE.
// Locks: out/<short>/locks.json (made by scripts/locks.mjs from fixed VideoHub notes) are checked after the walk; --relock <ids|all>
// re-records them after the user approves a change in their shot. A broken lock is a FAIL.
import { spawn } from "node:child_process";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import * as esbuild from "esbuild";
import WebSocket from "ws";

const args = process.argv.slice(2), name = args[0], opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? Number(args[i + 1]) : d; };
if (!name || !fs.existsSync(`src/videos/${name}/live.ts`)) { console.error("usage: node scripts/bugcheck.mjs <short> [--from N] [--to N] [--step N]"); process.exit(2); }
const root = process.cwd(), checkTs = path.join(root, "scripts/bugcheck/check.ts");
fs.mkdirSync("out/bugcheck", { recursive: true }); fs.mkdirSync(`out/${name}`, { recursive: true });
// entry: the short's live.ts + its plug module's optional airOf (planned off-ground time, like camcheck's floorOf)
// LIVE_SRC = a backup copy of the short's folder (backup/<name>_...), PLAN = its PLAN file: prove a gate on a version the
// user rejected (its "../" imports resolve as if it still sat in src/videos/<name>/; same switch as scripts/live.mjs)
const tag = process.env.LIVE_SRC ? name + "_old" : name; // a backup run keeps its own bundle + report: never the short's own
const srcDir = process.env.LIVE_SRC ? path.resolve(process.env.LIVE_SRC) : path.resolve(`src/videos/${name}`), home = path.resolve(`src/videos/${name}`);
const imp = (f) => JSON.stringify(path.join(srcDir, f).replaceAll("\\", "/"));
fs.writeFileSync(`out/bugcheck/${tag}.entry.js`, `import * as M from ${imp("plug")};\nwindow.__airOf = M.airOf;\nimport ${imp("live")};\n`);
await esbuild.build({
  entryPoints: [`out/bugcheck/${tag}.entry.js`], outfile: `out/bugcheck/${tag}.js`, bundle: true, format: "esm", target: "es2022",
  jsx: "automatic", alias: { remotion: "./src/engine/remotionShim.ts" }, logLevel: "error",
  plugins: [{ name: "check-for-live", setup(b) {
    b.onResolve({ filter: /engine\/live$/ }, () => ({ path: checkTs }));
    if (srcDir !== home) b.onResolve({ filter: /^\.\.\// }, (a) => a.resolveDir === srcDir && !a.pluginData ? b.resolve(a.path, { resolveDir: home, kind: a.kind, pluginData: 1 }) : null);
  } }],
});
if (args.includes("--build-only")) { fs.writeFileSync(`out/bugcheck/${tag}.html`, `<!doctype html><html><head><meta charset="utf-8"><script>window.STATIC_BASE = "../../public/";</script></head><body><script type="module" src="${tag}.js"></script></body></html>`); console.log(`built out/bugcheck/${tag}.html`); process.exit(0); }
fs.writeFileSync(`out/bugcheck/${tag}.html`, `<!doctype html><html><head><meta charset="utf-8"><script>window.STATIC_BASE = "../../public/";</script></head><body><script type="module" src="${tag}.js"></script></body></html>`);

const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".glb": "model/gltf-binary", ".gltf": "model/gltf+json", ".bin": "application/octet-stream", ".ttf": "font/ttf", ".wav": "audio/wav" };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": types[path.extname(p).toLowerCase()] ?? "application/octet-stream" }); r.end(d); }); });
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const port = srv.address().port, dbg = 9800 + Math.floor(Math.random() * 150);
const exe = path.join(root, "node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe");
const ch = spawn(exe, [`--remote-debugging-port=${dbg}`, "--disable-gpu", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 80 && !wsUrl; i++) { await sleep(250); try { const l = await (await fetch(`http://127.0.0.1:${dbg}/json/list`)).json(); wsUrl = l.find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {} }
const ws = new WebSocket(wsUrl); await new Promise((r) => ws.on("open", r));
let mid = 0; const pend = new Map();
ws.on("message", (m) => { const d = JSON.parse(m); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
const cmd = (method, params = {}) => new Promise((r) => { const i = ++mid; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await cmd("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 900)); return r.result?.result?.value; };
const done = (code) => { ws.close(); ch.kill(); srv.close(); process.exit(code); };
setTimeout(() => { console.error("\nbugcheck: no answer from chrome in 8 min (renderer hung once, 2026-11-20): run it again"); done(2); }, 8 * 60e3).unref();
await cmd("Page.navigate", { url: `http://127.0.0.1:${port}/out/bugcheck/${tag}.html` });
let total = 0;
for (let i = 0; i < 360; i++) { await sleep(500); const s = await ev("JSON.stringify({r: !!window.READY, e: window.__vhError || null})").catch(() => null);
  if (s) { const o = JSON.parse(s); if (o.e) { console.error("page error:", o.e); done(2); } if (o.r) break; } }
total = await ev("(()=>{ try { return window.bugcheck ? 1 : 0 } catch { return 0 } })()");
if (!total) { console.error("checker did not load"); done(2); }
const TOTAL = await ev("window.__TOTAL");
const F0 = opt("--from", 0), F1 = Math.min(opt("--to", TOTAL), TOTAL), STEP = opt("--step", 1);
// PLAN rows for SHOWN: | shot | frames | ... | on screen | (plan_check's table); the words of `on screen` are looked up as
// cast names and mesh / group names (4+ letters, plural s dropped)
const planPath = process.env.PLAN ?? `out/${name}/PLAN.md`, rows = [];
if (fs.existsSync(planPath)) {
  let cols = null;
  for (const line of fs.readFileSync(planPath, "utf8").split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) { cols = null; continue; }
    const c = line.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
    if (!cols) { const h = c.map((x) => x.toLowerCase()); if (h.includes("frames") && h.includes("on screen")) cols = h; continue; }
    const fr = (c[cols.indexOf("frames")] ?? "").match(/(\d+)\s*-\s*(\d+)/); if (!fr) continue;
    // names in backticks = the code's own names (cast ids, mesh / group names): checked strictly. No backticks = the words
    // of the cell are tried as names (cast hits are reliable; a mesh hit can be a same-named thing elsewhere: JUDGE only).
    const cell = c[cols.indexOf("on screen")] ?? "", ticks = [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1].toLowerCase().trim());
    const toks = ticks.length ? [...new Set(ticks)] : [...new Set(cell.toLowerCase().replace(/[^a-z0-9_\s]/g, " ").split(/\s+/).filter((w) => w.length >= 4).map((w) => w.replace(/s$/, "")))];
    rows.push({ shot: c[cols.indexOf("shot")] ?? "?", a: +fr[1], b: +fr[2], toks, strict: ticks.length > 0 });
  }
}
await ev(`window.__rows = ${JSON.stringify(rows)}`);
const hits = [], t0 = Date.now();
for (let a = F0; a < F1; a += 150) {
  hits.push(...(await ev(`window.bugcheck(${a}, ${Math.min(a + 150, F1)}, ${STEP})`)));
  process.stdout.write(`\r  frames ${a}-${Math.min(a + 150, F1) - 1}: ${hits.length} hits (${((Date.now() - t0) / 1000).toFixed(0)} s)   `);
}
process.stdout.write("\n");
// runs: the same kind + who + object on consecutive frames is one problem
// HAND + TWITCH stay JUDGE (decided 2026-11-20, HANDOFF step 3): a flat card draws a hand dipping into a counter exactly like a
// hand behind it (approved bell: bartender / patrons / poker hands), and designed fast actions (scrub, flail, dig) flip like a twitch
// 2026-11-20 (bunker pilot, proven on backup/bunker_A2_20261120_2111): CARDROLL = FAIL (the f169-174 dive); LENSSTARE =
// JUDGE, kept only when it lasts 40+ frames (the f276 scientists); SHOWN below.
const FAIL = ["CLIP", "SUNK", "FLOAT", "CARDROLL"], JUDGE = ["HAND", "TWITCH", "TOUCH", "RIDE", "HIDDEN", "LOOSE", "LENSSTARE"];
const runs = [];
for (const h of hits.sort((p, q) => p.k.localeCompare(q.k) || p.who.localeCompare(q.who) || p.f - q.f)) {
  const obj = h.note.replace(/ at -?\d.*$|[-\d.]+ ?m.*$|@.*$/, "").trim(), l = runs[runs.length - 1];
  if (l && l.k === h.k && l.who === h.who && l.obj === obj && h.f - l.b <= Math.max(3, 2 * STEP)) { l.b = h.f; l.n++; } else runs.push({ k: h.k, who: h.who, obj, a: h.f, b: h.f, n: 1, note: h.note });
}
const MIN = { CLIP: 2, SUNK: 2, FLOAT: 3, HAND: 2, TWITCH: 1, TOUCH: 2, RIDE: 2, HIDDEN: 6, LOOSE: 1 }; // a 1-frame graze is noise
const kept = runs.filter((r) => r.k === "LENSSTARE" ? r.b - r.a >= 40 : r.n >= (MIN[r.k] ?? 1) || STEP > 1);
const lines = [`bugcheck ${name}: frames ${F0}-${Math.min(F1, TOTAL || F1) - 1} step ${STEP}`];
lines.push("FAIL (fix before the user sees it):");
for (const k of FAIL) { const r = kept.filter((x) => x.k === k); lines.push(`  ${k.padEnd(7)} ${r.length ? "" : "none"}`); for (const x of r) lines.push(`    ${x.a}-${x.b}  ${x.who}  ${x.note}`); }
lines.push("JUDGE (look at these frames):");
for (const k of JUDGE) { const r = kept.filter((x) => x.k === k); lines.push(`  ${k.padEnd(7)} ${r.length ? "" : "none"}`); for (const x of r.slice(0, 40)) lines.push(`    ${x.a}-${x.b}  ${x.who}  ${x.note}`); if (r.length > 40) lines.push(`    ... ${r.length - 40} more`); }
// SHOWN: per PLAN row, the things its `on screen` cell names (strict = in backticks; MISSING = a strict name the scene
// does not have). UNSEEN (FAIL: cast or strict) = the thing is in the scene for half the row
// or more, yet in the picture (in frame, nothing in front) on under 30 % of the row's frames. NONAME (JUDGE) = no cast
// or mesh name matches any word of the row: nothing to check, so name things in the plan the way the code names them.
const rowOf = (e) => rows.find((x) => x.shot === e.shot), pc = (e) => Math.round((100 * e.seen) / e.n);
const shownAll = (await ev("window.shownReport()")).filter((e) => e.n >= 5), low = shownAll.filter((e) => e.found / e.n >= 0.5 && e.seen / e.n < 0.3);
const unseen = low.filter((e) => e.what === "cast" || rowOf(e).strict), maybe = low.filter((e) => !unseen.includes(e));
const missing = shownAll.filter((e) => rowOf(e).strict && e.found / e.n < 0.5); // named in the plan in backticks, not in the scene
lines.push("SHOWN (PLAN `on screen` things; UNSEEN / MISSING = FAIL):", `  UNSEEN  ${unseen.length ? "" : "none"}`);
for (const e of unseen) lines.push(`    shot ${e.shot} (${rowOf(e).a}-${rowOf(e).b})  "${e.tok}" (${e.what}) in the picture on ${pc(e)} % of its frames`);
lines.push(`  MISSING ${missing.length ? "" : "none"}`);
for (const e of missing) lines.push(`    shot ${e.shot} (${rowOf(e).a}-${rowOf(e).b})  "${e.tok}": the plan names it, the scene has no cast or mesh of that name`);
lines.push(`  UNSEEN? ${maybe.length ? "(JUDGE: matched by a plain word, may be another thing of that name)" : "none"}`);
for (const e of maybe) lines.push(`    shot ${e.shot} (${rowOf(e).a}-${rowOf(e).b})  "${e.tok}" (${e.what}) in the picture on ${pc(e)} % of its frames`);
if (args.includes("--shown")) { // what each word matched, and every LENSSTARE run before the 40-frame cut (to tune / to see why)
  for (const e of shownAll) console.log(`  shown shot ${e.shot} "${e.tok}" -> ${e.what || "no such name"}: found ${Math.round((100 * e.found) / e.n)} %, seen ${Math.round((100 * e.seen) / e.n)} %`);
  for (const r of runs.filter((x) => x.k === "LENSSTARE")) console.log(`  lensstare ${r.a}-${r.b} ${r.who}`);
}
const noname = rows.filter((r) => r.b >= F0 && r.a < F1 && r.toks.length && !shownAll.some((e) => e.shot === r.shot && e.found));
lines.push(`  NONAME  ${noname.length ? noname.map((r) => `shot ${r.shot}`).join(", ") + ": no cast / mesh name matches its on-screen words" : "none"}`);
// LOCKS (pipeline v2 item 2): out/<short>/locks.json = fixed notes / approved shots as tests (make them with scripts/locks.mjs).
// rules "keep" = the shot's layers, lens and staging stay as approved (snapshot in locks.snap.json, taken on the first run or
// with --relock <ids|all> after the user approves a change there); nobug [{k, who}] = that gate kind for that character in
// the lock's frames is a FAIL (a JUDGE kind too). A broken lock is a FAIL.
let nLock = 0;
const LK = `out/${name}/locks.json`, SN = `out/${name}/locks.snap.json`;
if (fs.existsSync(LK) && !process.env.LIVE_SRC) {
  const locks = JSON.parse(fs.readFileSync(LK, "utf8")), snap = fs.existsSync(SN) ? JSON.parse(fs.readFileSync(SN, "utf8")) : {};
  const ri = args.indexOf("--relock"), relock = ri >= 0 ? args[ri + 1].split(",") : [];
  const spans = new Map(), out = [];
  for (const l of locks) {
    if (!l.frames) l.frames = await ev(`window.shotSpan(${l.f})`); // a point note locks its whole shot; the span is kept from then on
    const [a, b] = l.frames, key = `${a}-${b}`;
    if (b < F0 || a >= F1) continue;
    for (const r of l.nobug ?? []) for (const x of kept) if (x.k === r.k && (r.who === "*" || x.who === r.who) && x.b >= a && x.a <= b) { out.push(`    ${l.id} (${a}-${b}) ${x.k} ${x.who} ${x.a}-${x.b}: ${x.note}`); nLock++; }
    if (!(l.rules ?? ["keep"]).includes("keep")) continue;
    if (!spans.has(key)) spans.set(key, { a, b, ids: [], re: false });
    const s = spans.get(key); s.ids.push(l.id); if (relock.includes("all") || relock.includes(l.id) || !snap[key]) s.re = true;
  }
  let nRec = 0;
  for (const [key, s] of spans) {
    const now = await ev(`window.lockSnap(${s.a}, ${s.b})`);
    if (s.re) { snap[key] = now; nRec++; continue; }
    const bad = new Map(); // what changed -> frames
    const add = (k, f, ex = "") => { if (!bad.has(k)) bad.set(k, [f, f, ex]); else bad.get(k)[1] = f; };
    for (const [i, o] of snap[key].entries()) {
      const n = now[i]; if (!n) { add("frames gone (film got shorter)", o.f); continue; }
      if (JSON.stringify(o.L.map((l) => l[0])) !== JSON.stringify(n.L.map((l) => l[0])) || o.L.some((l, j) => Math.abs(l[1] - n.L[j][1]) > 0.1)) add("CUT shot/dissolve changed", o.f, ` (f${o.f} was ${JSON.stringify(o.L)}, now ${JSON.stringify(n.L)})`);
      const c = o.cam, d = n.cam, dist = Math.hypot(c[0] - d[0], c[1] - d[1], c[2] - d[2]);
      /* atan2(|a x b|, a.b): acos of a dot near 1 turns the stored 3-decimal rounding into ~2 deg */
      const ang = (j) => { const [a0, a1, a2] = c.slice(j, j + 3), [b0, b1, b2] = d.slice(j, j + 3);
        return (Math.atan2(Math.hypot(a1 * b2 - a2 * b1, a2 * b0 - a0 * b2, a0 * b1 - a1 * b0), a0 * b0 + a1 * b1 + a2 * b2) * 180) / Math.PI; };
      if (dist > 0.03 || ang(3) > 0.3 || ang(6) > 0.3 || Math.abs(c[9] - d[9]) > 0.3) add("CAMERA moved", o.f, ` (f${o.f}: ${(dist * 100).toFixed(0)} cm, aim ${ang(3).toFixed(1)} deg, fov ${(d[9] - c[9]).toFixed(1)})`);
      for (const [w, x, y, z] of o.cast) { const m = n.cast.find((q) => q[0] === w); if (!m) add(`STAGING ${w} left the frame`, o.f); else if (Math.hypot(m[1] - x, m[2] - y, m[3] - z) > 0.3) add(`STAGING ${w} moved`, o.f, ` (f${o.f}: ${Math.hypot(m[1] - x, m[2] - y, m[3] - z).toFixed(2)} m)`); }
    }
    for (const [k, [p, q, ex]] of bad) { out.push(`    ${s.ids.join(",")} (${s.a}-${s.b}) ${p}-${q}: ${k}${ex}`); nLock++; }
  }
  fs.writeFileSync(LK, JSON.stringify(locks, null, 1)); fs.writeFileSync(SN, JSON.stringify(snap));
  lines.push(`LOCKS (${locks.length} locks, ${spans.size} shots kept${nRec ? `, ${nRec} recorded now` : ""}): ${out.length ? "BROKEN" : "all hold"}`, ...out);
}
const nFail = kept.filter((x) => FAIL.includes(x.k)).length + nLock + unseen.length + missing.length;
lines.push(nFail ? `RESULT: FAIL (${nFail} problems)` : "RESULT: PASS");
console.log(lines.join("\n"));
fs.writeFileSync(process.env.LIVE_SRC ? `out/bugcheck/${tag}.txt` : `out/${name}/bugcheck.txt`, lines.join("\n") + "\n");
fs.writeFileSync(process.env.LIVE_SRC ? `out/bugcheck/${tag}.json` : `out/${name}/bugcheck.json`, JSON.stringify(kept, null, 1));
done(nFail ? 1 : 0);
