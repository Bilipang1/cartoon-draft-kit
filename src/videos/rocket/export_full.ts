// V-2 ride -> Blender, the WHOLE film (2026-11-21, user stopped the 1,668-fresh-stills film: the world must load once).
// Port of heist/export_full.ts (the Bell / heist replay export) with everything export_bl.ts keeps for the rocket look:
// the same mesh rules (additive plume / flame / beam meshes stay, tagged ADD; noink meshes with a drawing are cards), the rk* group
// tags in the object names (o<i>~<tag>), card kinds card / glow / soft + fx key, placeOf(id) as take, sunW, css, skyKind.
// Short-local, reads the engine (edits nothing in src/engine/). One World is posed for every record = (frame, layer) in film order
// (a dissolve frame has two records: layer 0 then layer 1, each its own shot).
// Pass 1 walks the film once for the union set + which meshes change geometry, swap or animate materials. Pass 2 writes, per
// record, only what changed since the previous record:
//   o: [id, visible, matrix16?]   inst: [id, count, matrices]   geo: [id, positions, normals, uvs, index]   sw: [id, [mi..]]
//   mt: [mi, colour, emissive, emissiveIntensity, opacity]   L: [k, type, pos, target, colour, intensity, distance, angle, penumbra, shadow, shown]
//   cards: [slot, file, kind, key, matrix16, box, tint, opacity] for every card the still export would write (same order: scene order)
//   sky: the stratosphere dome as an equirect, written only when the lens altitude moved the picture by > SKY_TOL px (else the last file)
// Output (driver out/rocket/blender/rexport.mjs <dir> full [a] [b] [glb=1], page live/rocket_export_full.html): set_<place>.glb, tags.json,
// recs.ndjson, card_*.webp, sky_*.png, meta.json. The painted HD set (paint_*.png) comes from the still export folder x/.
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { World, loadKit } from "../../engine/world";
import { Pool } from "../../engine/act";
import { NOINK } from "../../engine/ink";
import { setPlug } from "../../engine/plug";
import { STORY } from "./plug";
import { loadRocket } from "./load";
import { TOTAL, placeOf } from "./story";

type Win = { __exp?: { stage: string; done: number; total?: number; err?: string } };
type Own = { mesh: THREE.Mesh; r: { key: string } | null; add?: THREE.Material; soft?: THREE.Material };
const W = 1080, H = 1920, SKY_TOL = 0.35;
const r4 = (v: number) => Math.round(v * 1e4) / 1e4, r5 = (v: number) => Math.round(v * 1e5) / 1e5;
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + s.length.toString(36); };

const run = async () => {
  const win = window as unknown as Win; win.__exp = { stage: "load", done: 0 };
  setPlug(STORY);
  const q = new URLSearchParams(location.search), A = +(q.get("a") ?? 0), Bf = Math.min(TOTAL, +(q.get("b") ?? TOTAL));
  Pool.res = +(q.get("res") ?? 1); // the still export draws at 1 (cards are saved <= 1400 px)
  const mset = Map.prototype.set; // name the engine's string-keyed materials by key (see export_bl.ts)
  Map.prototype.set = function (k: unknown, v: unknown) { if (typeof k === "string" && v instanceof THREE.Material && !v.name) v.name = k; return mset.call(this, k, v); };
  const [kit] = await Promise.all([loadKit(), loadRocket()]);
  const gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
  gl.setPixelRatio(1); gl.setSize(W / 8, H / 8, false); gl.shadowMap.enabled = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500);
  const world = new World(kit); scene.add(world.root);
  const recs: { f: number; li: number; id: number; alpha: number }[] = [];
  for (let f = A; f < Bf; f++) (STORY.tl.layersAt(f) as { id: number; alpha: number }[]).forEach((l, li) => recs.push({ f, li, id: l.id, alpha: l.alpha }));
  const save = (name: string, body: BodyInit, append = false) => fetch(`/save?name=${name}${append ? "&append=1" : ""}`, { method: "POST", body });
  const shown = (o: THREE.Object3D) => { let v = o.visible; o.traverseAncestors((a) => { if (!a.visible) v = false; }); return v; };
  const isNoInk = (o: THREE.Object3D) => (o.layers.mask & (1 << NOINK)) !== 0 && (o.layers.mask & 1) === 0;
  /** export_bl.ts's rules, one place: "set" (a set mesh), "add" (additive plume / flame / beam mesh), "card" (a drawing), null (dropped) */
  const cls = (m: THREE.Mesh): "set" | "add" | "card" | null => {
    const mat = [m.material].flat()[0] as THREE.MeshBasicMaterial;
    const add = mat.type === "MeshBasicMaterial" && mat.blending === THREE.AdditiveBlending && !mat.map;
    if (isNoInk(m) && !add) { const img = mat.map?.image as HTMLCanvasElement | undefined; return img?.width && mat.type !== "ShaderMaterial" && mat.blending !== THREE.MultiplyBlending ? "card" : null; }
    if (mat.type === "ShaderMaterial" || (mat.blending !== THREE.NormalBlending && !add)) return null;
    if ((mat.side === THREE.BackSide && mat.type === "MeshBasicMaterial" && !mat.map) || mat.alphaMap || mat.depthTest === false) return null;
    return add ? "add" : "set";
  };
  const pose = (r: { f: number; id: number }) => { world.update(r.id, r.f, cam, scene); gl.render(scene, cam); scene.updateMatrixWorld(true); };
  const tagOf = (o: THREE.Object3D) => { let t = o.name.startsWith("rk") ? o.name : ""; if (!t) o.traverseAncestors((a) => { if (!t && a.name.startsWith("rk")) t = a.name; }); return t.slice(0, 24); };

  // ---------------- pass 1: the union set ----------------
  const objs: THREE.Mesh[] = [], oid = new Map<THREE.Object3D, number>(), isAdd: boolean[] = [], setOf: string[] = [];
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
    world.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || !shown(o)) return;
      const c = cls(m); if (c !== "set" && c !== "add") return;
      let i = oid.get(o);
      if (i === undefined) { i = objs.length; objs.push(m); oid.set(o, i); isAdd.push(c === "add"); setOf.push(placeOf(r.id)); firstG.set(i, gsig(m)); firstMat.set(i, matKey(m)); }
      if (firstG.get(i) !== gsig(m)) dynG.add(i);
      if (firstMat.get(i) !== matKey(m)) swap.add(i);
      for (const t of [m.material].flat()) { const k = regMat(t); const s = msig(t); if (!firstMs.has(k)) firstMs.set(k, s); else if (firstMs.get(k) !== s) dynM.add(k); }
    });
    win.__exp.done++;
  }
  // the GLB: every union mesh at identity (Blender places it per record); object names "o<i>~<tag>" (ADD = additive, else the nearest
  // rk group, as the still's "s<n>~<tag>"); material names "<key>@<texture file>~<index>" ("Material~<i>" when the engine gave no key)
  win.__exp.stage = "glb";
  const named = new Map<THREE.Material, THREE.Material>();
  const rename = (t: THREE.Material) => {
    let c = named.get(t); if (c) return c;
    const src = ((t as THREE.MeshBasicMaterial).map?.image as HTMLImageElement | undefined)?.src;
    c = t.clone(); c.name = `${t.name || "Material"}${src ? "@" + src.split("/").pop() : ""}~${mid.get(t)}`; named.set(t, c); return c;
  };
  const direct = new Set<THREE.Material>(); objs.forEach((m) => [m.material].flat().forEach((t) => direct.add(t)));
  const swapOnly = (t: THREE.Material) => !direct.has(t);
  const tags: Record<number, string> = {}, ord: Record<number, number> = {};
  objs.forEach((m, i) => { tags[i] = isAdd[i] ? "ADD" : tagOf(m); });
  { let n = 0; world.root.traverse((o) => { const i = oid.get(o); if (i !== undefined) ord[i] = n++; }); } // scene order = the order the still export writes
  // one GLB per place (set_<place>.glb = the meshes first shown in that place's takes): the whole film in one file passed 2 GB and
  // the browser handed back an empty buffer; a chunk's Blender also imports only the places it renders
  const tri = new THREE.BufferGeometry(); tri.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.001, 0, 0, 0, 0.001, 0], 3));
  const places = [...new Set(setOf)], sizes: Record<string, number> = {};
  for (const pl of places) {
    const out = new THREE.Scene();
    objs.forEach((m, i) => {
      if (setOf[i] !== pl) return;
      const mat = Array.isArray(m.material) ? m.material.map(rename) : rename(m.material);
      if ((m as THREE.InstancedMesh).isInstancedMesh) {
        const im = m as THREE.InstancedMesh, g = new THREE.Group(); g.name = `o${i}~${tags[i]}`;
        for (let k = 0; k < im.instanceMatrix.count; k++) { const c = new THREE.Mesh(im.geometry, mat); c.name = `o${i}_${k}`; g.add(c); }
        out.add(g);
      } else { const c = new THREE.Mesh(m.geometry, mat); c.name = `o${i}~${tags[i]}`; out.add(c); }
    });
    // materials that only appear by a swap: carried on a tiny hidden triangle each (in the first file), so they reach Blender
    if (pl === places[0]) mats.forEach((t, k) => { if (!swapOnly(t)) return; const c = new THREE.Mesh(tri, rename(t)); c.name = `matcarrier${k}`; out.add(c); });
    const glb = await new GLTFExporter().parseAsync(out, { binary: true, onlyVisible: false, maxTextureSize: 2048 }) as ArrayBuffer;
    if (!glb || !(glb.byteLength > 0)) throw new Error(`empty GLB for ${pl} (over the browser's 2 GB buffer?)`);
    sizes[pl] = glb.byteLength; await save(`set_${pl}.glb`, glb);
  }
  await save("tags.json", JSON.stringify({ tags, ord, set: setOf, places, sizes }));
  Map.prototype.set = mset;
  if (q.get("glb")) { win.__exp.stage = "done"; return; } // ?glb=1: the set files only (recs, cards and skies stay as they are)

  // ---------------- pass 2: per-record deltas ----------------
  type St = { v: boolean; m: string; g?: string; mk?: string; ic?: string };
  const last = new Map<number, St>(), lastMat = new Map<number, string>(), lastL = new Map<THREE.Object3D, string>();
  const lid = new Map<THREE.Object3D, number>();
  const w = world as unknown as { actors: Own[]; wides: Own[]; fxs: Own[]; skyMat: THREE.ShaderMaterial };
  const seenImg = new Set<string>(), texId = new Map<THREE.Texture, number>();
  const arr = (a: ArrayLike<number> | undefined) => (a ? Array.from(a, r4) : null);
  const fw = new THREE.Vector3(), cv = new THREE.Vector3(), sc3 = new THREE.Vector3();
  let skyAlt = -1, skyN = 0, skyName = "";
  win.__exp = { stage: "pass2", done: 0, total: recs.length };
  let lines: string[] = [], pending: Promise<unknown>[] = [];
  const tm = { pose: 0, obj: 0, light: 0, card: 0, img: 0, sky: 0 }; let t0 = performance.now();
  const lap = (k: keyof typeof tm) => { const t = performance.now(); tm[k] += t - t0; t0 = t; };
  for (const r of recs) {
    t0 = performance.now(); pose(r); lap("pose");
    const shot = STORY.tl.shotOf(r.id) as { light: string; sunW?: number[]; css?: string };
    const rec: Record<string, unknown> = { f: r.f, li: r.li, id: r.id, alpha: r4(r.alpha), light: shot.light, take: placeOf(r.id), css: shot.css ?? null, sunW: shot.sunW ?? null };
    const o: unknown[] = [], inst: unknown[] = [], geo: unknown[] = [], mt: unknown[] = [], sw: unknown[] = [];
    objs.forEach((m, i) => {
      const v = shown(m) && cls(m) !== null && cls(m) !== "card", p = last.get(i);
      const ms = v ? m.matrixWorld.elements.map(r5).join(",") : p?.m ?? "";
      if (!p || p.v !== v || (v && p.m !== ms)) o.push(v ? [i, 1, ms.split(",").map(Number)] : [i, 0]);
      const st: St = { v, m: ms, g: p?.g, mk: p?.mk, ic: p?.ic };
      if (v && (m as THREE.InstancedMesh).isInstancedMesh) {
        const im = m as THREE.InstancedMesh, s = `${im.count}:${im.instanceMatrix.version}`;
        if (s !== p?.ic) { inst.push([i, im.count, Array.from(im.instanceMatrix.array.subarray(0, im.count * 16), r5)]); st.ic = s; }
      }
      if (v && dynG.has(i)) { const s = gsig(m); if (s !== p?.g) { const G = m.geometry;
        geo.push([i, arr(G.attributes.position?.array), arr(G.attributes.normal?.array), arr(G.attributes.uv?.array), G.index ? Array.from(G.index.array) : null]); st.g = s; } }
      if (v && swap.has(i)) { const s = matKey(m); if (s !== p?.mk) { sw.push([i, s.split(",").map(Number)]); st.mk = s; } }
      last.set(i, st);
    });
    for (const k of dynM) { const t = mats[k] as THREE.MeshStandardMaterial, s = msig(t); if (s !== lastMat.get(k)) { mt.push([k, "#" + (t.color?.getHexString() ?? "ffffff"), "#" + (t.emissive?.getHexString() ?? "000000"), r4(t.emissiveIntensity ?? 0), r4(t.opacity)]); lastMat.set(k, s); } }
    lap("obj");
    // lights (shown = the still export lists only the shown ones)
    const L: unknown[] = []; const P = new THREE.Vector3(), T = new THREE.Vector3();
    world.root.traverse((x) => {
      const l = x as THREE.Light; if (!l.isLight) return;
      let k = lid.get(x); if (k === undefined) { k = lid.size; lid.set(x, k); }
      x.getWorldPosition(P); const t = (l as THREE.SpotLight).target; if (t) t.getWorldPosition(T);
      const row = [k, l.type, P.toArray().map(r5), t ? T.toArray().map(r5) : null, "#" + l.color.getHexString(), r4(l.intensity), r4((l as THREE.PointLight).distance ?? 0), r4((l as THREE.SpotLight).angle ?? 0), r4((l as THREE.SpotLight).penumbra ?? 0), l.castShadow ? 1 : 0, shown(x) ? 1 : 0];
      const s = JSON.stringify(row); if (s !== lastL.get(x)) { L.push(row); lastL.set(x, s); }
    });
    lap("light");
    // camera + look meta
    const d = STORY.tl.dofAt(r.f, r.id) as { cInf: number };
    cam.getWorldDirection(fw);
    rec.cam = { m: cam.matrixWorld.elements.map(r5), p: [cam.projectionMatrix.elements[5], cam.projectionMatrix.elements[8], cam.projectionMatrix.elements[9]].map(r5), fov: r4(cam.fov), cInf: r4(d.cInf) };
    rec.whip = r4(STORY.tl.whipBlur(r.f)); rec.mb = (STORY.tl.motionBlur(r.f) as number[]).map(r4); rec.kick = r4(STORY.tl.kickAt(r.f / 30));
    // cards: every noink mesh with a drawing, in scene order (the still's order; contact blobs dropped: Blender casts real shadows)
    const own = new Map<THREE.Object3D, readonly [string, Own]>();
    w.actors.forEach((a, k) => own.set(a.mesh, [`a${k}`, a])); w.wides.forEach((a, k) => own.set(a.mesh, [`w${k}`, a])); w.fxs.forEach((a, k) => own.set(a.mesh, [`x${k}`, a]));
    const cards: unknown[] = []; let dome: THREE.Mesh | null = null;
    world.root.traverse((x) => {
      const m = x as THREE.Mesh; if (!m.isMesh || !shown(x)) return;
      if (x.name === "rkSkyDome") dome = m;
      if (cls(m) !== "card") return;
      const mat = [m.material].flat()[0] as THREE.MeshBasicMaterial, img = mat.map!.image as HTMLCanvasElement, e = own.get(x), fx = e && e[0][0] === "x" ? e[1] : null;
      const key = fx?.r?.key ?? ""; if (key.includes("|blob|") || key.includes("contact")) return;
      const kind = !fx ? "card" : mat === fx.add || mat.blending === THREE.AdditiveBlending ? "glow" : mat === fx.soft ? "soft" : "card";
      // the drawing at the size it has on screen (x1.4, in steps so the dedupe holds), never above the still's sizes (1400 / 256)
      m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox!; sc3.setFromMatrixScale(m.matrixWorld);
      const dist = Math.max(0.3, cv.setFromMatrixPosition(m.matrixWorld).distanceTo(cam.position)), px = ((bb.max.y - bb.min.y) * sc3.y) / (2 * dist * Math.tan((cam.fov * Math.PI) / 360)) * H;
      const cap = kind === "card" ? 1400 : 256, step = [192, 256, 384, 512, 768, 1024, 1400].find((s) => s >= px * 1.4) ?? 1400, hh = Math.min(img.height, cap, step), ww = Math.max(1, Math.round((img.width * hh) / img.height));
      let ti = texId.get(mat.map!); if (ti === undefined) { ti = texId.size; texId.set(mat.map!, ti); }
      const name = `card_${hash(e?.[1].r?.key ?? `tex${ti}:${mat.map!.version}`)}_${hh}.webp`;
      if (!seenImg.has(name)) {
        seenImg.add(name);
        const c = document.createElement("canvas"); c.width = ww; c.height = hh; c.getContext("2d")!.drawImage(img, 0, 0, ww, hh);
        pending.push(new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), "image/webp", 0.92)).then((b) => save(name, b)));
      }
      cards.push([e?.[0] ?? `m${ti}`, name, kind, key, m.matrixWorld.elements.map(r5), [bb.min.x, bb.min.y, bb.max.x, bb.max.y].map(r5), mat.color.toArray().map(r4), r4(mat.opacity)]);
    });
    lap("card");
    if (pending.length > 48) { await Promise.all(pending); pending = []; } lap("img");
    // the stratosphere dome as a Blender equirect (export_bl.ts's shader pass). It depends on the lens altitude only (uAlt; the sun
    // is fixed), so a new file is written only when the altitude moved the limb or the ground by more than SKY_TOL px at 1080 wide
    rec.skyKind = dome ? "strato" : "engine"; rec.sky = null;
    if (dome) {
      const dm = (dome as THREE.Mesh).material as THREE.ShaderMaterial, h = dm.uniforms.uAlt.value as number, dh = Math.abs(h - skyAlt);
      if (skyAlt < 0 || 1968 * Math.max(dh / Math.sqrt(2 * 6371 * Math.max(h, 0.01)), (0.5 * dh) / Math.max(h, 0.01)) > SKY_TOL) {
        const dir = "float ph = (0.5 - vU.x) * 6.2831853, th = (vU.y - 0.5) * 3.1415927; vec3 DIR = vec3(cos(th) * cos(ph), sin(th), -cos(th) * sin(ph));"; // Blender equirect -> three axes
        const fs = dm.fragmentShader.replace(/varying vec3 v[DP];/, "varying vec2 vU;").replace("void main(){", "void main0(){ " + dir)
          .replace("normalize(vD)", "DIR").replace("normalize(vP)", "DIR") + "\nvoid main(){ main0(); gl_FragColor = sRGBTransferOETF(gl_FragColor); }";
        const qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: dm.uniforms, fragmentShader: fs,
          vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", depthTest: false }));
        const qs = new THREE.Scene(); qs.add(qm); gl.setSize(4096, 2048, false); gl.render(qs, new THREE.Camera());
        skyName = `sky_${String(skyN++).padStart(4, "0")}.png`; skyAlt = h;
        await save(skyName, await new Promise<Blob>((ok) => gl.domElement.toBlob((b) => ok(b!), "image/png")));
        gl.setSize(W / 8, H / 8, false); qm.geometry.dispose(); (qm.material as THREE.Material).dispose();
      }
      rec.sky = skyName; rec.alt = r4(h);
    }
    lap("sky");
    Object.assign(rec, { o, inst, geo, mt, sw, L, cards });
    lines.push(JSON.stringify(rec));
    if (lines.length >= 40) { await save("recs.ndjson", lines.join("\n") + "\n", true); lines = []; }
    win.__exp.done++; (win.__exp as unknown as { tm: unknown }).tm = Object.fromEntries(Object.entries(tm).map(([k, v]) => [k, Math.round(v)]));
  }
  await Promise.all(pending);
  if (lines.length) await save("recs.ndjson", lines.join("\n") + "\n", true);
  await save("meta.json", JSON.stringify({ total: TOTAL, a: A, b: Bf, recs: recs.length, objs: objs.length, mats: mats.length, dynG: [...dynG], dynM: [...dynM], dynMnames: [...dynM].map((k) => mats[k].name), swap: [...swap], images: seenImg.size, skies: skyN, tm }));
  win.__exp.stage = "done";
};
run().catch((e) => { const w = window as unknown as Win; w.__exp = { ...(w.__exp ?? { stage: "", done: 0 }), stage: "error", err: String(e?.stack ?? e) }; throw e; });
