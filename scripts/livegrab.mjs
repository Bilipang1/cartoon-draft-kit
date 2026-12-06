// Grabs frames of a short's live page (live/<name>.html, window.renderOut) headless, no Remotion render:
//   node scripts/livegrab.mjs <name> <outdir> <f1,f2,...|a-b:step> [scale]
// Serves cartoon-short/ on a free port, drives chrome-headless-shell over CDP, saves <outdir>/f<NNNN>.jpg.
// Run it through scripts/render_lock.sh when the other account may be rendering (CLAUDE.md "Two accounts").
import { spawn } from "node:child_process";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import WebSocket from "ws";

const [name, outDir, spec, scaleArg] = process.argv.slice(2);
if (!name || !outDir || !spec) { console.error("usage: node scripts/livegrab.mjs <name> <outdir> <frames> [scale]"); process.exit(1); }
const frames = spec.includes("-") && !spec.includes(",") ? (() => { const [ab, st] = spec.split(":"); const [a, b] = ab.split("-").map(Number); const r = []; for (let f = a; f <= b; f += Number(st ?? 1)) r.push(f); return r; })() : spec.split(",").map(Number);
const scale = Number(scaleArg ?? 0.5);
fs.mkdirSync(outDir, { recursive: true });
const root = process.cwd();
// LIVE_DIR = a VideoHub project folder (index.html + its bundle): grab the very page the user watches, not cartoon-short's copy
const pageDir = process.env.LIVE_DIR ? path.resolve(process.env.LIVE_DIR) : root, pageUrl = process.env.LIVE_DIR ? "index.html" : `live/${name}.html`;
const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".hdr": "application/octet-stream", ".wav": "audio/wav", ".map": "application/json", ".webp": "image/webp", ".exr": "application/octet-stream" };
const srv = http.createServer((q, r) => { const p = path.join(pageDir, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": types[path.extname(p)] ?? "application/octet-stream" }); r.end(d); }); });
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const port = srv.address().port, dbg = 9300 + Math.floor(Math.random() * 500);
const exe = path.join(root, "node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe");
const ch = spawn(exe, [`--remote-debugging-port=${dbg}`, "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--window-size=1080,1920", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 60 && !wsUrl; i++) { await sleep(250); try { const l = await (await fetch(`http://127.0.0.1:${dbg}/json/list`)).json(); wsUrl = l.find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {} }
const ws = new WebSocket(wsUrl); await new Promise((r) => ws.on("open", r));
let id = 0; const pend = new Map();
ws.on("message", (m) => { const d = JSON.parse(m); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
const cmd = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await cmd("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600)); return r.result?.result?.value; };
await cmd("Page.navigate", { url: `http://127.0.0.1:${port}/${pageUrl}` });
for (let i = 0; i < 240; i++) { await sleep(500); const s = await ev("JSON.stringify({r: !!window.READY, e: window.__vhError || null})").catch(() => null); if (s) { const o = JSON.parse(s); if (o.e) { console.error("page error:", o.e); break; } if (o.r) break; } }
if (process.env.PRE) await ev(process.env.PRE); // optional page setup before the grabs (e.g. a debug override)
for (const f of frames) {
  const url = await ev(`(()=>{window.renderOut(${f}/30); const c=document.querySelector('canvas'); const o=document.createElement('canvas'); o.width=Math.round(c.width*${scale}); o.height=Math.round(c.height*${scale}); o.getContext('2d').drawImage(c,0,0,o.width,o.height); return o.toDataURL('image/jpeg',0.86);})()`);
  fs.writeFileSync(path.join(outDir, `f${String(f).padStart(4, "0")}.jpg`), Buffer.from(url.split(",")[1], "base64"));
}
console.log(`grabbed ${frames.length} frames -> ${outDir}`);
ws.close(); ch.kill(); srv.close(); process.exit(0);
