// GTA heist -> Blender, the WHOLE film (2026-11-19, user: "render the entire video ... without any bugs on GPU"). Port of
// bell/export_full.ts (the proven Bell full-film export) + heist extras: vehicle roots per record (cop cars, sedans, the loco,
// rebuilt in Blender: their meshes are tagged and never shown), the truck root, named-group tags (hsCrack / hsBreachPatch / hsPlate
// / hsCab / hsTruck ... for the Blender fracture + crash), the fx key on every card (puffs -> volume smoke, glows -> emitters).
// Original header: Short-local, reads the engine (edits nothing in src/engine/). One World is posed for every record = (frame, layer)
// in film order (a dissolve frame has two records: layer 0 then layer 1, each with its own shot); the engine pose is stateless
// per (shot, frame), which is what the live preview's scrubbing relies on.
// Pass 1 walks the film once to find every mesh that is ever shown (the union set), which of them change geometry (the whisky
// level cut), swap or animate materials. Pass 2 writes, per record, only what changed since the previous record:
//   o: [id, visible, matrix16?]   inst: [id, count, matrices]   geo: [id, positions, normals, uvs, index]   mat: [mi, colour, emissive, opacity]
//   sw: [id, mi] (material swap)  L: lights   cam + meta (shot, light preset, alpha, DOF, whip / motion blur, kick)
//   cards: every character / fx card in (or just outside) the frame: drawing file (deduped by the engine's draw key), matrix,
//   plane box, blend mode. Drawings are WebP with alpha (card_<hash>.webp).
// Output (driver out/bell/blender/blexport.mjs, page live/bell_export_full.html): set_full.glb, recs.ndjson, meta.json.
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { World, loadKit } from "../../engine/world";
import { Pool } from "../../engine/act";
import { NOINK } from "../../engine/ink";
import { setPlug } from "../../engine/plug";
import { STORY } from "./plug";
import { loadHeist } from "./load";
import { TOTAL, keyOf } from "./story";

type Win = { __exp?: { stage: string; done: number; total?: number; err?: string } };
const W = 1080, H = 1920;
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length.toString(36); };

const run = async () => {
  const win = window as unknown as Win; win.__exp = { stage: "load", done: 0 };
  setPlug(STORY);
  Pool.res = +(new URLSearchParams(location.search).get("res") ?? 0.75); // 1080x1920 output: the live 'sharp' size at dpr 1 (0.825) is plenty
  const mset = Map.prototype.set; // name the engine's lam() materials by key (see export_bl.ts)
  Map.prototype.set = function (k: unknown, v: unknown) { if (typeof k === "string" && v instanceof THREE.Material && !v.name) v.name = k; return mset.call(this, k, v); };
  const [kit] = await Promise.all([loadKit(), loadHeist()]);
  const gl = new THREE.WebGLRenderer({ antialias: false, alpha: true });
  gl.setPixelRatio(1); gl.setSize(W / 8, H / 8, false); gl.shadowMap.enabled = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500);
  const world = new World(kit); scene.add(world.root);
  const q = new URLSearchParams(location.search), A = +(q.get("a") ?? 0), Bf = Math.min(TOTAL, +(q.get("b") ?? TOTAL));
  const recs: { f: number; li: number; id: number; alpha: number }[] = [];
  for (let f = A; f < Bf; f++) (STORY.tl.layersAt(f) as { id: number; alpha: number }[]).forEach((l, li) => recs.push({ f, li, id: l.id, alpha: l.alpha }));
  const save = (name: string, body: BodyInit, append = false) => fetch(`/save?name=${name}${append ? "&append=1" : ""}`, { method: "POST", body });
  const shown = (o: THREE.Object3D) => { let v = o.visible; o.traverseAncestors((a) => { if (!a.visible) v = false; }); return v; };
  const isNoInk = (o: THREE.Object3D) => (o.layers.mask & (1 << NOINK)) !== 0 && (o.layers.mask & 1) === 0;
  const keep = (m: THREE.Mesh) => {
    const mat = [m.material].flat()[0] as THREE.MeshBasicMaterial;
    if (mat.type === "ShaderMaterial" || mat.blending !== THREE.NormalBlending) return false;
    return !((mat.side === THREE.BackSide && mat.type === "MeshBasicMaterial" && !mat.map) || mat.alphaMap || mat.depthTest === false);
  };
  const pose = (r: { f: number; id: number }) => { world.update(r.id, r.f, cam, scene); gl.render(scene, cam); scene.updateMatrixWorld(true); };
  const VEH = /^(hsCop|hsCopCar\d|hsRbCar\d|hsSedan|hsLoco)$/, vid = new Map<THREE.Object3D, number>(), vroots: THREE.Object3D[] = [];
  const vehOf = (o: THREE.Object3D) => { let v = -1; o.traverseAncestors((a) => { const k = vid.get(a); if (k !== undefined) v = k; }); return v; };
  const tagOf = (o: THREE.Object3D) => { let t = o.name.startsWith("hs") ? o.name : ""; if (!t) o.traverseAncestors((a) => { if (!t && a.name.startsWith("hs")) t = a.name; }); return t.slice(0, 20); };

  // ---------------- pass 1: the union set ----------------
  const objs: THREE.Mesh[] = [], oid = new Map<THREE.Object3D, number>();
  const mats: THREE.Material[] = [], mid = new Map<THREE.Material, number>();
  const regMat = (t: THREE.Material) => { let i = mid.get(t); if (i === undefined) { i = mats.length; mats.push(t); mid.set(t, i); } return i; };
  const gsig = (m: THREE.Mesh) => `${m.geometry.uuid}:${(m.geometry.attributes.position as THREE.BufferAttribute | undefined)?.version}:${m.geometry.index?.version ?? 0}`;
  const msig = (t: THREE.Material) => { const s = t as THREE.MeshStandardMaterial; return `${s.color?.getHexString()}|${s.emissive?.getHexString()}|${r4(s.emissiveIntensity ?? 0)}|${r4(s.opacity)}`; };
  const firstG = new Map<number, string>(), firstMs = new Map<number, string>(), firstMat = new Map<number, string>();
  const dynG = new Set<number>(), dynM = new Set<number>(), swap = new Set<number>();
  const matKey = (m: THREE.Mesh) => [m.material].flat().map((t) => regMat(t)).join(",");
  win.__exp = { stage: "pass1", done: 0, total: recs.length };
  for (const r of recs) {
    pose(r);
    world.root.traverse((o) => { if (VEH.test(o.name) && !vid.has(o)) { vid.set(o, vroots.length); vroots.push(o); } });
    world.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || isNoInk(o) || !keep(m) || !shown(o)) return;
      let i = oid.get(o);
      if (i === undefined) { i = objs.length; objs.push(m); oid.set(o, i); firstG.set(i, gsig(m)); firstMat.set(i, matKey(m)); }
      if (firstG.get(i) !== gsig(m)) dynG.add(i);
      if (firstMat.get(i) !== matKey(m)) swap.add(i);
      for (const t of [m.material].flat()) { const k = regMat(t); const s = msig(t); if (!firstMs.has(k)) firstMs.set(k, s); else if (firstMs.get(k) !== s) dynM.add(k); }
    });
    win.__exp.done++;
  }
  // the GLB: every union mesh at identity (Blender places it per record); material names "<key>@<texture file>~<index>"
  win.__exp.stage = "glb";
  const named = new Map<THREE.Material, THREE.Material>();
  const rename = (t: THREE.Material) => {
    let c = named.get(t); if (c) return c;
    const src = ((t as THREE.MeshBasicMaterial).map?.image as HTMLImageElement | undefined)?.src;
    c = t.clone(); c.name = `${t.name || "m"}${src ? "@" + src.split("/").pop() : ""}~${mid.get(t)}`; named.set(t, c); return c;
  };
  const out = new THREE.Scene();
  const tags: Record<number, string> = {};
  objs.forEach((m, i) => { const v = vehOf(m); tags[i] = v >= 0 ? `V${v}` : tagOf(m); });
  objs.forEach((m, i) => {
    const pre = "o", mat = Array.isArray(m.material) ? m.material.map(rename) : rename(m.material);
    if ((m as THREE.InstancedMesh).isInstancedMesh) {
      const im = m as THREE.InstancedMesh, g = new THREE.Group(); g.name = `${pre}${i}`;
      for (let k = 0; k < im.instanceMatrix.count; k++) { const c = new THREE.Mesh(im.geometry, mat); c.name = `${pre}${i}_${k}`; g.add(c); }
      out.add(g);
    } else { const c = new THREE.Mesh(m.geometry, mat); c.name = `${pre}${i}`; out.add(c); }
  });
  // materials that only appear by a swap: carried on a tiny hidden triangle each, so they reach Blender
  const tri = new THREE.BufferGeometry(); tri.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.001, 0, 0, 0, 0.001, 0], 3));
  mats.forEach((t, k) => { if (!named.has(t)) { const c = new THREE.Mesh(tri, rename(t)); c.name = `matcarrier${k}`; out.add(c); } });
  const glb = await new GLTFExporter().parseAsync(out, { binary: true, onlyVisible: false, maxTextureSize: 2048 }) as ArrayBuffer;
  await save("set_full.glb", glb);
  await save("tags.json", JSON.stringify(tags));
  Map.prototype.set = mset;

  // ---------------- pass 2: per-record deltas ----------------
  type St = { v: boolean; m: string; g?: string; mk?: string; ic?: string };
  const last = new Map<number, St>(), lastMat = new Map<number, string>(), lastL = new Map<THREE.Object3D, string>();
  const lid = new Map<THREE.Object3D, number>();
  const w = world as unknown as { actors: { mesh: THREE.Mesh; r: { key: string } | null }[]; wides: { mesh: THREE.Mesh; r: { key: string } | null }[]; fxs: { mesh: THREE.Mesh; r: { key: string } | null }[] };
  const seenImg = new Set<string>();
  const frus = new THREE.Frustum(), pm = new THREE.Matrix4(), wide = new THREE.PerspectiveCamera(), sph = new THREE.Sphere();
  const arr = (a: ArrayLike<number> | undefined) => (a ? Array.from(a, r4) : null);
  win.__exp = { stage: "pass2", done: 0, total: recs.length };
  let lines: string[] = [], pending: Promise<unknown>[] = [];
  const tm = { pose: 0, obj: 0, light: 0, card: 0, img: 0 }; let t0 = performance.now();
  const lap = (k: keyof typeof tm) => { const t = performance.now(); tm[k] += t - t0; t0 = t; };
  for (const r of recs) {
    t0 = performance.now(); pose(r); lap("pose");
    const shot = STORY.tl.shotOf(r.id);
    const rec: Record<string, unknown> = { f: r.f, li: r.li, id: r.id, alpha: r4(r.alpha), light: shot.light, place: shot.place, take: keyOf(r.id), css: shot.css ?? null };
    const vehs: unknown[] = [];
    vroots.forEach((o, k) => { if (!shown(o)) return; let paint: string | null = null, on = false;
      o.traverse((c) => { const mm = (c as THREE.Mesh).material as THREE.Material | undefined; if (!mm?.name) return; if (mm.name.startsWith("hsCar#")) paint = paint ?? mm.name.slice(5); if (mm.name === "hsBarRed") on = true; });
      vehs.push([k, o.name.startsWith("hsCop") || o.name.startsWith("hsRb") ? "cop" : o.name === "hsSedan" ? "sedan" : "loco", o.name, o.matrixWorld.elements.map(r4), paint, on ? 1 : 0]); });
    rec.vehs = vehs;
    world.root.traverse((o) => { if (o.name === "hsTruck" && shown(o)) rec.truck = o.matrixWorld.elements.map(r4); });
    const o: unknown[] = [], inst: unknown[] = [], geo: unknown[] = [], mt: unknown[] = [], sw: unknown[] = [];
    objs.forEach((m, i) => {
      const v = shown(m), p = last.get(i);
      const ms = v ? m.matrixWorld.elements.map(r4).join(",") : p?.m ?? "";
      if (!p || p.v !== v || (v && p.m !== ms)) o.push(v ? [i, 1, ms.split(",").map(Number)] : [i, 0]);
      const st: St = { v, m: ms, g: p?.g, mk: p?.mk, ic: p?.ic };
      if (v && (m as THREE.InstancedMesh).isInstancedMesh) {
        const im = m as THREE.InstancedMesh, s = `${im.count}:${im.instanceMatrix.version}`;
        if (s !== p?.ic) { inst.push([i, im.count, arr(im.instanceMatrix.array.subarray(0, im.count * 16))]); st.ic = s; }
      }
      if (v && dynG.has(i)) { const s = gsig(m); if (s !== p?.g) { const G = m.geometry;
        geo.push([i, arr(G.attributes.position?.array), arr(G.attributes.normal?.array), arr(G.attributes.uv?.array), G.index ? Array.from(G.index.array) : null]); st.g = s; } }
      if (v && swap.has(i)) { const s = matKey(m); if (s !== p?.mk) { sw.push([i, s.split(",").map(Number)]); st.mk = s; } }
      last.set(i, st);
    });
    for (const k of dynM) { const t = mats[k] as THREE.MeshStandardMaterial, s = msig(t); if (s !== lastMat.get(k)) { mt.push([k, "#" + (t.color?.getHexString() ?? "ffffff"), "#" + (t.emissive?.getHexString() ?? "000000"), r4(t.emissiveIntensity ?? 0), r4(t.opacity)]); lastMat.set(k, s); } }
    lap("obj");
    // lights
    const L: unknown[] = []; const P = new THREE.Vector3(), T = new THREE.Vector3();
    world.root.traverse((x) => {
      const l = x as THREE.Light; if (!l.isLight) return;
      let k = lid.get(x); if (k === undefined) { k = lid.size; lid.set(x, k); }
      x.getWorldPosition(P); const t = (l as THREE.SpotLight).target; if (t) t.getWorldPosition(T);
      const row = [k, l.type, P.toArray().map(r4), t ? T.toArray().map(r4) : null, "#" + l.color.getHexString(), r4(shown(x) ? l.intensity : 0), r4((l as THREE.PointLight).distance ?? 0), r4((l as THREE.SpotLight).angle ?? 0), r4((l as THREE.SpotLight).penumbra ?? 0), l.castShadow ? 1 : 0];
      const s = JSON.stringify(row); if (s !== lastL.get(x)) { L.push(row); lastL.set(x, s); }
    });
    lap("light");
    // camera + look meta
    const d = STORY.tl.dofAt(r.f, r.id) as { cInf: number; focus?: (f: number) => number[] };
    const fp = d.focus ? new THREE.Vector3(...(d.focus(r.f) as [number, number, number])) : new THREE.Vector3(...(STORY.tl.camAt(r.id, r.f).look as [number, number, number]));
    const fw = new THREE.Vector3(); cam.getWorldDirection(fw);
    rec.cam = { m: cam.matrixWorld.elements.map(r4), p: [cam.projectionMatrix.elements[5], cam.projectionMatrix.elements[8], cam.projectionMatrix.elements[9]].map((x) => r4(x)), focus: r4(Math.max(0.3, fp.sub(cam.position).dot(fw))), cInf: r4(d.cInf) };
    rec.whip = r4(STORY.tl.whipBlur(r.f)); rec.mb = (STORY.tl.motionBlur(r.f) as number[]).map(r4); rec.kick = r4(STORY.tl.kickAt(r.f / 30));
    // cards in (or just outside) the frame
    wide.copy(cam); wide.fov = Math.min(150, cam.fov * 1.6); wide.updateProjectionMatrix();
    frus.setFromProjectionMatrix(pm.multiplyMatrices(wide.projectionMatrix, cam.matrixWorldInverse));
    const cards: unknown[] = [];
    const owners = [...w.actors.map((a, k) => [`a${k}`, a] as const), ...w.wides.map((a, k) => [`w${k}`, a] as const), ...w.fxs.map((a, k) => [`x${k}`, a] as const)];
    for (const [slot, a] of owners) {
      const m = a.mesh; if (!shown(m)) continue;
      const mat = [m.material].flat()[0] as THREE.MeshBasicMaterial, img = mat.map?.image as HTMLCanvasElement | undefined;
      if (!img?.width || mat.blending === THREE.CustomBlending || mat.type === "ShaderMaterial") continue; // contact blobs: Blender casts real shadows
      m.geometry.computeBoundingSphere(); sph.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld);
      if (!frus.intersectsSphere(sph) || sph.center.distanceTo(cam.position) > 80) continue;
      // the drawing at the size it has on screen (x1.4, in steps so the dedupe still holds): the engine draws 3360 x 4200
      m.geometry.computeBoundingBox(); const bb0 = m.geometry.boundingBox!; const sy = new THREE.Vector3().setFromMatrixScale(m.matrixWorld).y;
      const z = Math.max(0.3, sph.center.clone().sub(cam.position).dot(fw)), px = ((bb0.max.y - bb0.min.y) * sy) / (2 * z * Math.tan((cam.fov * Math.PI) / 360)) * H;
      const step = [192, 256, 384, 512, 768, 1024, 1536, 2048, 3072].find((x) => x >= px * 1.4) ?? 3072, hh = Math.min(img.height, step), ww = Math.max(1, Math.round((img.width * hh) / img.height));
      const key = a.r?.key ?? `${mat.map!.uuid}:${mat.map!.version}`, name = `card_${hash(key)}_${hh}.webp`;
      if (!seenImg.has(name)) {
        seenImg.add(name);
        const c = document.createElement("canvas"); c.width = ww; c.height = hh; c.getContext("2d")!.drawImage(img, 0, 0, ww, hh);
        pending.push(new Promise<Blob>((ok) => c.toBlob((x) => ok(x!), "image/webp", 0.92)).then((b) => save(name, b))); // encodes off the main thread, in parallel
      }
      m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox!;
      const blend = mat.blending === THREE.AdditiveBlending ? "add" : mat.transparent ? "soft" : "cut";
      cards.push([slot, name, m.matrixWorld.elements.map(r4), [bb.min.x, bb.min.y, bb.max.x, bb.max.y].map(r4), blend, r4(mat.opacity), "#" + mat.color.getHexString(), slot.startsWith("x") ? a.r?.key ?? "" : ""]);
    }
    lap("card");
    if (pending.length > 48) { await Promise.all(pending); pending = []; } lap("img");
    Object.assign(rec, { o, inst, geo, mt, sw, L, cards });
    lines.push(JSON.stringify(rec));
    if (lines.length >= 40) { await save("recs.ndjson", lines.join("\n") + "\n", true); lines = []; }
    win.__exp.done++; (win.__exp as unknown as { tm: unknown }).tm = Object.fromEntries(Object.entries(tm).map(([k, v]) => [k, Math.round(v)]));
  }
  await Promise.all(pending);
  if (lines.length) await save("recs.ndjson", lines.join("\n") + "\n", true);
  await save("meta.json", JSON.stringify({ total: TOTAL, a: A, b: Bf, recs: recs.length, objs: objs.length, dynG: [...dynG], dynM: [...dynM], swap: [...swap], images: seenImg.size, vehicles: vroots.map((o) => o.name) }));
  win.__exp.stage = "done";
};
run().catch((e) => { const w = window as unknown as Win; w.__exp = { ...(w.__exp ?? { stage: "", done: 0 }), stage: "error", err: String(e?.stack ?? e) }; throw e; });
