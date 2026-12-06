// Start a new cartoon short on the shared engine (2026-11-11):
//   node scripts/new_short.mjs <name>        (lowercase letters / digits, e.g. bassreeves)
// Copies src/videos/_template to src/videos/<name>, registers composition <Name> in src/Root.tsx, type-checks.
// Then follow src/videos/<name>/README.md. Renders nothing.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const n = process.argv[2];
if (!n || !/^[a-z][a-z0-9]*$/.test(n)) { console.log("usage: node scripts/new_short.mjs <lowercase-name>"); process.exit(1); }
const dir = `src/videos/${n}`;
if (fs.existsSync(dir)) { console.log(`${dir} already exists`); process.exit(1); }
const C = n[0].toUpperCase() + n.slice(1);
// --scenes = the FAST layout (2026-11-21): one file per scene (src/videos/_template_scenes) + live pages + solo views
const scenes = process.argv.includes("--scenes");
fs.cpSync(scenes ? "src/videos/_template_scenes" : "src/videos/_template", dir, { recursive: true });
if (scenes) execFileSync("node", ["scripts/scenes.mjs", n], { stdio: "inherit" });
const root = "src/Root.tsx";
let s = fs.readFileSync(root, "utf8");
const eol = s.includes("\r\n") ? "\r\n" : "\n", anchor = "import {makeTurnSheet} from './TurnSheet';" + eol; // Root.tsx may be CRLF
if (!s.includes(anchor)) throw new Error("Root.tsx: anchor import not found");
s = s.replace(anchor, anchor + `import {BridgeShort as ${C}Short, BRIDGE_FRAMES as ${n.toUpperCase()}_FRAMES} from './videos/${n}/Bridge';${eol}`);
const at = s.indexOf('\t\t<Composition id="CatArmy"');
if (at < 0) throw new Error("Root.tsx: CatArmy composition not found");
s = s.slice(0, at) + `\t\t<Composition id="${C}" component={${C}Short} durationInFrames={${n.toUpperCase()}_FRAMES} fps={30} width={1080} height={1920} />${eol}` + s.slice(at);
fs.writeFileSync(root, s);
execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", ["tsc", "--noEmit"], { stdio: "inherit", shell: process.platform === "win32" });
console.log(`created ${dir}, composition ${C}. Next: ${dir}/README.md`);
