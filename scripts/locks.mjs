// Notes -> locks (pipeline v2, build-order item 2, 2026-11-20).
//   node scripts/locks.mjs <short> <notes.json> [--ids A-B]
// Every FIXED VideoHub note (status "fixed") becomes a lock in out/<short>/locks.json: id "n<note id>", the note's frame,
// rules ["keep"] (its shot's layers, lens and staging stay as approved). Notes already locked are left as they are, so a
// lock's hand-added nobug rules ([{ k: "SUNK", who: "civ2" }]) survive. bugcheck.mjs resolves the frame to its shot, takes
// the snapshot on its next run and checks it on every run after that.
//   node scripts/locks.mjs <short> --shots 3,5,7|all
// Approved animatic shots (user stop 1) -> locks "shot<id>" over the frames of their out/<short>/PLAN.md rows.
import fs from "node:fs";

const [name, notesPath, ...rest] = process.argv.slice(2);
if (!name || !notesPath) { console.error("usage: node scripts/locks.mjs <short> <notes.json> [--ids A-B]  |  <short> --shots 3,5|all"); process.exit(2); }
const LK = `out/${name}/locks.json`, locks = fs.existsSync(LK) ? JSON.parse(fs.readFileSync(LK, "utf8")) : [], have = new Set(locks.map((l) => l.id));
let n = 0;
if (notesPath === "--shots") {
  const want = (rest[0] ?? "").split(",");
  let cols = null;
  for (const line of fs.readFileSync(`out/${name}/PLAN.md`, "utf8").split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) { cols = null; continue; }
    const c = line.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
    if (!cols) { if (c.map((x) => x.toLowerCase()).includes("frames")) cols = c.map((x) => x.toLowerCase()); continue; }
    const shot = c[cols.indexOf("shot")], fr = (c[cols.indexOf("frames")] ?? "").match(/(\d+)\s*-\s*(\d+)/);
    if (!fr || !(want.includes("all") || want.includes(shot)) || have.has(`shot${shot}`)) continue;
    locks.push({ id: `shot${shot}`, frames: [+fr[1], +fr[2]], note: "approved at the animatic (user stop 1)", rules: ["keep"] });
    n++;
  }
} else {
  const ri = rest.indexOf("--ids"), [lo, hi] = ri >= 0 ? rest[ri + 1].split("-").map(Number) : [-Infinity, Infinity];
  for (const x of JSON.parse(fs.readFileSync(notesPath, "utf8"))) {
    if (x.status !== "fixed" || x.id < lo || x.id > hi || have.has(`n${x.id}`)) continue;
    const f = x.frame ?? Math.round(x.t * (x.fps ?? 30));
    locks.push({ id: `n${x.id}`, f, ...(x.frames ? { frames: x.frames } : {}), note: x.text.replace(/\s+/g, " ").slice(0, 120), rules: ["keep"] });
    n++;
  }
}
fs.mkdirSync(`out/${name}`, { recursive: true });
fs.writeFileSync(LK, JSON.stringify(locks, null, 1));
console.log(`${LK}: ${n} new locks, ${locks.length} in all`);
