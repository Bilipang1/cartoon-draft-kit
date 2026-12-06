// Fast pipeline (2026-11-21): ONE scene's gates and look, on its SOLO view (the same code with only that scene mounted),
// so 3-4 scene agents can check their own work at once while another scene's file is broken mid-edit.
//   node scripts/scene.mjs <name> <NN> gate     tsc (this scene's file only) + framecheck + camcheck + bugcheck on its frames
//   node scripts/scene.mjs <name> <NN> look     rebuild the solo page, grab EVERY frame of the scene, sheets + pixel pass
//   node scripts/scene.mjs <name> all gate|look the whole film through the real page (the orchestrator, after a wave)
//   optional: <a> <b> after the verb = only those frames
// Frames come from the scene's own takes (its solo plug); the scene list from out/<name>/scenes.json (scripts/scenes.mjs). Sheets land in out/<name>_sNN/look/<a>-<b>/sheets/.
// No Remotion render, no render lock (look.mjs). camcheck runs one at a time (it shares one entry file).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
const [name, which, verb, fa, fb] = process.argv.slice(2);
if (!name || !/^[a-z][a-z0-9]*$/.test(name) || !which || !["gate", "look"].includes(verb) || !fs.existsSync(`out/${name}/scenes.json`)) { console.error("usage: node scripts/scene.mjs <name> <NN|all> gate|look [a b]   (run scripts/scenes.mjs <name> first)"); process.exit(2); }
const J = JSON.parse(fs.readFileSync(`out/${name}/scenes.json`, "utf8")), all = which === "all", s = all ? null : "s" + String(parseInt(which, 10)).padStart(2, "0");
if (!all && !(s in J)) { console.error(`no scene ${s} in out/${name}/scenes.json`); process.exit(2); }
const target = all ? name : `${name}_${s}`;
const run = (args, env = {}, quiet = false) => { const r = spawnSync(process.execPath, args, { encoding: "utf8", env: { ...process.env, ...env }, maxBuffer: 1 << 26 }); const o = (r.stdout ?? "") + (r.stderr ?? ""); if (!quiet) process.stdout.write(o); return { code: r.status ?? 1, out: o }; };
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const locked = (fn) => { const L = "out/.gate.lock"; for (let i = 0; ; i++) { try { fs.mkdirSync(L); break; } catch { if (i > 600 || Date.now() - fs.statSync(L).mtimeMs > 300000) { fs.rmSync(L, { recursive: true, force: true }); continue; } sleep(500); } } try { return fn(); } finally { fs.rmSync(L, { recursive: true, force: true }); } };
const sp = run(["scripts/framecheck.mjs", target, "--span"], {}, true), span = (sp.out.match(/^SPAN (\d+) (\d+)$/m) ?? []).slice(1).map(Number);
if (span.length !== 2) { process.stdout.write(sp.out); console.error(`RESULT: FAIL (${target} does not load: fix the error above)`); process.exit(1); }
const a = fa !== undefined ? +fa : span[0], b = fb !== undefined ? +fb : span[1];

if (verb === "look") {
  const env = all && fs.existsSync(`../VideoHub/films/${name}/index.html`) ? { LIVE_OUT: `../VideoHub/films/${name}/${name}.js` } : {};
  if (run(["scripts/live.mjs", target], env).code) process.exit(1);
  process.exit(run(["scripts/look.mjs", target, String(a), String(b)]).code);
}
const res = [];
// 1. tsc: the whole project compiles as one, so only THIS scene's lines count for a scene (another agent may be mid-edit)
const own = all ? `src/videos/${name}/` : `src/videos/${name}/scenes/${s}.ts`;
const t = run(["node_modules/typescript/bin/tsc", "--noEmit", "--pretty", "false"], {}, true).out.split(/\r?\n/).filter((l) => l.replaceAll("\\", "/").includes(own));
console.log(`tsc (${own}): ${t.length ? t.length + " error(s)\n" + t.join("\n") : "0 errors"}`); res.push(`tsc ${t.length ? "FAIL" : "PASS"}`);
if (t.length) { console.log("RESULT: FAIL (fix the type errors first; the other gates were not run)"); process.exit(1); }
// 2. framecheck (also names the planned face close-ups for camcheck)
const f = run(["scripts/framecheck.mjs", target, "--from", String(a), "--to", String(b + 1)]); res.push(`framecheck ${f.code ? "FAIL" : "PASS"}`);
const face = (f.out.match(/^FACE: (.+)$/m) ?? [])[1];
// 3. camcheck (cast framing, speed, stops) and 4. bugcheck (clips, floats, the PLAN's on-screen names)
const c = locked(() => run(["scripts/camcheck.mjs", target, "--from", String(a), "--to", String(b + 1), ...(face ? ["--face", face] : [])])); res.push(`camcheck ${c.code ? "FAIL" : "PASS"}`);
const plan = `out/${name}/PLAN.md`, g = run(["scripts/bugcheck.mjs", target, "--from", String(a), "--to", String(b), "--step", "2"], fs.existsSync(plan) ? { PLAN: plan } : {}); res.push(`bugcheck ${g.code ? "FAIL" : "PASS"}`);
const bad = [f, c, g].some((x) => x.code);
console.log(`\nSCENE GATE ${target} f${a}-${b}: ${res.join(", ")}\nRESULT: ${bad ? "FAIL" : "PASS (numbers only: the look still has to be read)"}`);
process.exit(bad ? 1 : 0);
