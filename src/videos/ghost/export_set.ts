// Ghost Army -> Blender: the three.js SET as one GLB (2026-11-15, the Blender look pass). Short-local like export.ts: it
// reads the engine and edits nothing in src/engine/. Blender builds its own ground, roads, river banks, nature, grass and
// tanks (out/ghost/blender/gb_*.py); everything else the engine's set holds (the Tigers, guns, the field desk, tents,
// the café, the cabin, bridges, HQ dressing, crates, sandbags, signs ...) comes over from here, with:
//   - material names = the engine's lam() keys (captured while the set builds) so Blender can re-material by key,
//   - the moving pieces as their own named nodes (gun_<i> + gun_<i>_elev, desk_<i>, boat) for props_track.json keys,
//   - per shot: which exported node the engine shows (poseSet toggles + the engine's near-lens prop hiding).
// Left in three.js (the mask pass draws them): character cards + fx, hand props (props.pool), the receiver + its cord,
// the flying shell, the army impostors, the bush halves, the river + foam.
// Page: live/ghost_export_set.html (bundle out/live/ghost_export_set.js) -> POST set.glb + set_meta.json.
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { World, loadKit } from "../../engine/world";
import { NOINK } from "../../engine/ink";
import { setPlug } from "../../engine/plug";
import { STORY } from "./plug";
import { loadAssets } from "./assets";
import { SHOTS } from "./story";
import type { GhostSet } from "./set";

type Win = { __set?: { stage: string; err?: string } };

const run = async () => {
  const win = window as unknown as Win; win.__set = { stage: "load" };
  setPlug(STORY);
  // shortcut: the engine's lam() cache is module-private; while the set builds, every string-keyed Map.set of a material
  // names that material by its key (a Blender re-material table needs the keys). Restored right after the build.
  const mset = Map.prototype.set;
  Map.prototype.set = function (k: unknown, v: unknown) { if (typeof k === "string" && v instanceof THREE.Material && !v.name) v.name = k; return mset.call(this, k, v); };
  const [kit] = await Promise.all([loadKit(), loadAssets()]);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.2, 1500);
  const world = new World(kit); scene.add(world.root);
  // visit every shot once (poseSet builds the hand-prop pool lazily, hideNear caches per shot)
  for (const s of SHOTS) world.update(s.id, Math.floor((s.a + s.b) / 2), cam, scene);
  Map.prototype.set = mset;
  win.__set.stage = "collect";
  const w = world as unknown as { set: GhostSet; actors: { mesh: THREE.Mesh }[]; wides: { mesh: THREE.Mesh }[]; fxs: { mesh: THREE.Mesh }[] };
  const S = w.set, P = S.props;
  const skip = new Set<THREE.Object3D>();
  const skipTree = (o: THREE.Object3D | null | undefined) => o?.traverse((c) => skip.add(c));
  [S.water, ...S.foam, S.sky, ...S.engineSky, S.army.mesh, S.bush, ...S.halves, P.shell, P.receiver, P.cord].forEach(skipTree);
  if (S.tanks) [S.tanks.im, S.tanks.ol, S.tanks.st, ...S.tanks.heroes].forEach(skipTree);
  Object.values(P.pool).flat().forEach(skipTree);
  [...w.actors, ...w.wides, ...w.fxs].forEach((a) => skipTree(a.mesh));
  const movers: [string, THREE.Object3D][] = [...P.guns.map((g, i) => [`gun_${i}`, g] as [string, THREE.Object3D]), ...P.desk.map((g, i) => [`desk_${i}`, g] as [string, THREE.Object3D]), ["boat", P.boat]];
  const moverSet = new Set(movers.map(([, o]) => o));
  const isNoInk = (o: THREE.Object3D) => (o.layers.mask & (1 << NOINK)) !== 0 && (o.layers.mask & 1) === 0;
  const big = new THREE.Box3(), sz = new THREE.Vector3();
  const out = new THREE.Scene(); const nodes: { name: string; src: THREE.Object3D }[] = [];
  let n = 0;
  world.root.traverse((o) => {
    if (skip.has(o)) return;
    let inMover = false; o.traverseAncestors((a) => { if (moverSet.has(a)) inMover = true; });
    if (inMover) return;
    const m = o as THREE.Mesh;
    if (!m.isMesh || isNoInk(o)) return;
    if ((m.material as THREE.Material).name?.startsWith("ghostNat")) return; // Blender has its own trees + bushes
    m.geometry.computeBoundingBox(); big.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld).getSize(sz);
    if (Math.max(sz.x, sz.z) > 300) return; // the ground heightfield + long strips (Blender's terrain)
    let c: THREE.Object3D;
    if ((m as THREE.InstancedMesh).isInstancedMesh) {
      const im = m as THREE.InstancedMesh, g = new THREE.Group(), M = new THREE.Matrix4();
      for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); const k = new THREE.Mesh(im.geometry, im.material); k.applyMatrix4(new THREE.Matrix4().multiplyMatrices(im.matrixWorld, M)); g.add(k); }
      c = g;
    } else { c = new THREE.Mesh(m.geometry, m.material); c.applyMatrix4(m.matrixWorld); }
    c.name = `s${n++}`; out.add(c); nodes.push({ name: c.name, src: o });
  });
  for (const [name, g] of movers) {
    const c = g.clone(true); c.name = name; g.updateMatrixWorld(true);
    c.matrix.copy(g.matrixWorld); c.matrix.decompose(c.position, c.quaternion, c.scale);
    const elev = g.userData.elev as THREE.Object3D | undefined;
    if (elev) { const idx: number[] = []; let k = 0; g.traverse((x) => { if (x === elev) idx.push(k); k++; }); k = 0; c.traverse((x) => { if (k === idx[0]) x.name = `${name}_elev`; k++; }); }
    out.add(c); nodes.push({ name, src: g });
  }
  // night glows: materials whose emissive the engine switches on at night (windows, lamps); export them lit (the night
  // pose) and list their day / night strength so the Blender driver can switch them per light preset
  let anon = 0;
  out.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) for (const t of [m.material].flat()) if (!t.name) t.name = `anon${anon++}`; });
  const emis = (k: number) => { const r: Record<string, number> = {}; out.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) for (const t of [m.material].flat() as THREE.MeshLambertMaterial[]) if (t.emissive) r[t.name] = t.emissiveIntensity * Math.max(t.emissive.r, t.emissive.g, t.emissive.b); }); void k; return r; };
  const nightShot = SHOTS.find((s) => s.light === "night")!, dayShot = SHOTS.find((s) => s.light === "day")!;
  world.update(dayShot.id, dayShot.a + 2, cam, scene); const eDay = emis(0);
  world.update(nightShot.id, nightShot.a + 2, cam, scene); const eNight = emis(1);
  const glows = Object.keys(eNight).filter((k) => Math.abs((eNight[k] ?? 0) - (eDay[k] ?? 0)) > 1e-3).map((k) => ({ mat: k, day: eDay[k] ?? 0, night: eNight[k] }));
  // the engine's lamps (set point lights): world position, colour, intensity, range
  const lamps: { pos: number[]; color: string; i: number; d: number }[] = [];
  const LP = new THREE.Vector3();
  world.root.traverse((o) => { const l = o as THREE.PointLight; if (l.isPointLight) { l.getWorldPosition(LP); lamps.push({ pos: LP.toArray(), color: "#" + l.color.getHexString(), i: l.intensity, d: l.distance }); } });
  // per shot: which node the engine shows there
  win.__set.stage = "visibility";
  const shown = (o: THREE.Object3D) => { let v = o.visible; o.traverseAncestors((a) => { if (!a.visible) v = false; }); return v; };
  const vis: Record<number, string[]> = {};
  for (const s of SHOTS) {
    world.update(s.id, Math.floor((s.a + s.b) / 2), cam, scene);
    vis[s.id] = nodes.filter((x) => !shown(x.src)).map((x) => x.name);
  }
  win.__set.stage = "export";
  world.update(nightShot.id, nightShot.a + 2, cam, scene); // the glows exported lit (Blender dims them by day)
  const glb = await new GLTFExporter().parseAsync(out, { binary: true, onlyVisible: false, maxTextureSize: 2048 }) as ArrayBuffer;
  await fetch("/save?name=set.glb", { method: "POST", body: glb });
  const mats: Record<string, string> = {};
  out.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const t = [m.material].flat()[0] as THREE.MeshLambertMaterial; mats[t.name || "?"] = "#" + (t.color?.getHexString?.() ?? "ffffff"); } });
  await fetch("/save?name=set_meta.json", { method: "POST", body: JSON.stringify({ nodes: nodes.map((x) => x.name), hiddenByShot: vis,
    shots: SHOTS.map((s) => ({ id: s.id, a: s.a, b: s.b, light: s.light, place: s.place })), mats, glows, lamps }) });
  win.__set.stage = "done";
};
run().catch((e) => { const w = window as unknown as Win; w.__set = { stage: "error", err: String(e) }; throw e; });
