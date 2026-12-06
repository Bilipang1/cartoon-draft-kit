// GTA heist -> Blender look stills (2026-11-19, user: "base animations are done, now in blender ... polish the world, smokes, glow,
// blur, cgi + vfx ... show me a sheet from each scene"). Copy of bell/export_bl.ts (the proven Bell still pipeline) for the heist plug;
// reads the engine, edits nothing in src/engine/. Per frame in ?frames=: the posed set as one GLB, bl_<f>.json = camera + lights +
// every visible card with its kind: "card" (characters, hard-cut fx), "glow" (additive light fx: sparks, bolts, halos, glints) or
// "soft" (see-through puffs: smoke, dust) + the fx key, so Blender can turn puffs into real volume smoke and glows into emitters.
// shortcut: one GLB per frame (tens of MB), fine for look stills; a full-film pass needs the Bell full split (export_full.ts).
// Page: live/heist_export.html?frames=40,140 (bundle out/live/heist_export.js); driver out/heist/blender/hexport.mjs.
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { World, loadKit } from "../../engine/world";
import { Pool } from "../../engine/act";
import { NOINK } from "../../engine/ink";
import { setPlug } from "../../engine/plug";
import { STORY } from "./plug";
import { loadHeist } from "./load";
import { keyOf } from "./story";

type Win = { __exp?: { stage: string; done: number; err?: string } };
type FxE = { mesh: THREE.Mesh; r: { key: string } | null; add: THREE.Material; soft: THREE.Material };
const W = 1080, H = 1920;
const r5 = (v: number) => Math.round(v * 1e5) / 1e5;

const run = async () => {
  const win = window as unknown as Win; win.__exp = { stage: "load", done: 0 };
  setPlug(STORY);
  Pool.res = 1;
  // shortcut (as bell/ghost): name every string-keyed material by its engine key while the set builds; restored after the first pose
  const mset = Map.prototype.set;
  Map.prototype.set = function (k: unknown, v: unknown) { if (typeof k === "string" && v instanceof THREE.Material && !v.name) v.name = k; return mset.call(this, k, v); };
  const [kit] = await Promise.all([loadKit(), loadHeist()]);
  const gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
  gl.setPixelRatio(1); gl.setSize(W / 4, H / 4, false); gl.shadowMap.enabled = true;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500);
  const world = new World(kit); scene.add(world.root);
  const frames = (new URLSearchParams(location.search).get("frames") ?? "0").split(",").map(Number);
  const save = (name: string, body: BodyInit) => fetch(`/save?name=${name}`, { method: "POST", body });
  const shown = (o: THREE.Object3D) => { let v = o.visible; o.traverseAncestors((a) => { if (!a.visible) v = false; }); return v; };
  const isNoInk = (o: THREE.Object3D) => (o.layers.mask & (1 << NOINK)) !== 0 && (o.layers.mask & 1) === 0;
  const cv = document.createElement("canvas"), g2 = cv.getContext("2d")!;
  // ?track=a-b: per frame only the vehicle + truck root matrices (Blender's crash physics drives off them), no geometry
  const tr = new URLSearchParams(location.search).get("track");
  if (tr) {
    const [ta, tb] = tr.split("-").map(Number), rows: Record<string, unknown>[] = [], TR = /^(hsTruck|hsTrailer|hsCopCar\d|hsRbCar\d)$/;
    for (let f = ta; f <= tb; f++) {
      const id = (STORY.tl.layersAt(f) as { id: number }[])[0].id; world.update(id, f, cam, scene); scene.updateMatrixWorld(true);
      const row: Record<string, number[]> = {}; world.root.traverse((o) => { if (TR.test(o.name) && shown(o)) row[o.name] = o.matrixWorld.elements.map(r5); });
      rows.push({ f, ...row });
    }
    await save(`track_${ta}_${tb}.json`, JSON.stringify(rows)); win.__exp.stage = "done"; return;
  }
  for (const f of frames) {
    win.__exp.stage = `frame ${f}`;
    const id = (STORY.tl.layersAt(f) as { id: number }[])[0].id;
    world.update(id, f, cam, scene);
    gl.render(scene, cam);
    await save(`ref_${String(f).padStart(4, "0")}.png`, await new Promise<Blob>((r) => gl.domElement.toBlob((x) => r(x!), "image/png"))); // the three.js frame (no post) to compare against
    Map.prototype.set = mset;
    scene.updateMatrixWorld(true);
    const fxs = (world as unknown as { fxs: FxE[] }).fxs, fxOf = new Map<THREE.Object3D, FxE>(fxs.map((e) => [e.mesh, e]));
    const out = new THREE.Scene(), cards: { slot: string; kind: string; key: string; m: number[]; box: number[][]; img: string; tint: number[] }[] = [];
    const lights: Record<string, unknown>[] = [], cardMeshes: THREE.Mesh[] = [];
    // vehicles Blender rebuilds as real models (cop cruisers, sedans, the locomotive): their root transform + paint per frame
    const VEH = /^(hsCop|hsCopCar\d|hsRbCar\d|hsSedan|hsLoco)$/, vehs: { name: string; kind: string; m: number[]; paint: string | null; on: boolean }[] = [], vehIdx = new Map<THREE.Object3D, number>();
    world.root.traverse((o) => { if (!VEH.test(o.name) || !shown(o)) return; let paint: string | null = null, on = false;
      o.traverse((c) => { const mm = (c as THREE.Mesh).material as THREE.Material | undefined; if (!mm?.name) return; if (mm.name.startsWith("hsCar#") || mm.name.startsWith("hsCar")) paint = paint ?? mm.name.replace("hsCar", ""); if (mm.name === "hsBarRed") on = true; });
      vehIdx.set(o, vehs.length); vehs.push({ name: o.name, kind: o.name.startsWith("hsCop") || o.name.startsWith("hsRb") ? "cop" : o.name === "hsSedan" ? "sedan" : "loco", m: o.matrixWorld.elements.map(r5), paint, on }); });
    let n = 0; const why: Record<string, number> = {};
    const P = new THREE.Vector3(), T = new THREE.Vector3();
    world.root.traverse((o) => {
      const L = o as THREE.Light;
      if (L.isLight && shown(o)) {
        o.getWorldPosition(P);
        const t = (L as THREE.SpotLight).target; if (t) t.getWorldPosition(T);
        lights.push({ type: L.type, name: o.name, pos: P.toArray().map(r5), target: t ? T.toArray().map(r5) : null, color: "#" + L.color.getHexString(), i: L.intensity,
          d: (L as THREE.PointLight).distance ?? 0, decay: (L as THREE.PointLight).decay ?? 2, angle: (L as THREE.SpotLight).angle ?? 0,
          penumbra: (L as THREE.SpotLight).penumbra ?? 0, ground: (L as THREE.HemisphereLight).groundColor ? "#" + (L as THREE.HemisphereLight).groundColor.getHexString() : null, shadow: !!L.castShadow });
        return;
      }
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (!shown(o)) { why.hidden = (why.hidden ?? 0) + 1; return; }
      const mat = [m.material].flat()[0] as THREE.MeshBasicMaterial;
      const wk = `${mat.type}|${mat.blending}|${isNoInk(o) ? "noink" : "ink"}`; why[wk] = (why[wk] ?? 0) + 1;
      if (isNoInk(o)) { // characters + every fx card with a drawing (glows and puffs included: Blender rebuilds them)
        const img = mat.map?.image as HTMLCanvasElement | undefined;
        if (img?.width && mat.type !== "ShaderMaterial" && mat.blending !== THREE.MultiplyBlending) cardMeshes.push(m);
        return;
      }
      if (mat.type === "ShaderMaterial" || mat.blending !== THREE.NormalBlending) return; // sky / beams / glow cones: Blender's own
      if ((mat.side === THREE.BackSide && mat.type === "MeshBasicMaterial" && !mat.map) || mat.alphaMap || mat.depthTest === false) return;
      let c: THREE.Object3D;
      if ((m as THREE.InstancedMesh).isInstancedMesh) {
        const im = m as THREE.InstancedMesh, g = new THREE.Group(), M = new THREE.Matrix4();
        for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); const k = new THREE.Mesh(im.geometry, im.material); k.applyMatrix4(new THREE.Matrix4().multiplyMatrices(im.matrixWorld, M)); g.add(k); }
        c = g;
      } else { c = new THREE.Mesh(m.geometry, m.material); c.applyMatrix4(m.matrixWorld); }
      let tag = o.name.startsWith("hs") ? o.name : ""; if (!tag) o.traverseAncestors((a) => { if (!tag && a.name.startsWith("hs")) tag = a.name; });
      let vi = -1; o.traverseAncestors((a) => { const k = vehIdx.get(a); if (k !== undefined) vi = k; }); if (vi >= 0) tag = `V${vi}`; // vehicles Blender rebuilds
      c.name = `s${n++}~${tag.slice(0, 24)}`; out.add(c); // ~tag = the nearest named engine group (Blender swaps some for real VFX)
    });
    for (const m of cardMeshes) {
      const mat = [m.material].flat()[0] as THREE.MeshBasicMaterial, img = mat.map!.image as HTMLCanvasElement, e = fxOf.get(m);
      const kind = !e ? "card" : mat === e.add || mat.blending === THREE.AdditiveBlending ? "glow" : mat === e.soft ? "soft" : "card";
      const hh = Math.min(kind === "card" ? 1400 : 256, img.height), ww = Math.max(1, Math.round((img.width / img.height) * hh));
      cv.width = ww; cv.height = hh; g2.clearRect(0, 0, ww, hh); g2.drawImage(img, 0, 0, ww, hh);
      const slot = `c${cards.length}`, name = `card_${String(f).padStart(4, "0")}_${slot}.png`;
      m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox!;
      cards.push({ slot, kind, key: e?.r?.key ?? "", m: m.matrixWorld.elements.map(r5), box: [bb.min.toArray(), bb.max.toArray()], img: name, tint: mat.color.toArray().map(r5) });
      await save(name, await new Promise<Blob>((r) => cv.toBlob((x) => r(x!), "image/png")));
    }
    const named = new Map<THREE.Material, THREE.Material>();
    const rename = (t: THREE.Material) => {
      const src = ((t as THREE.MeshBasicMaterial).map?.image as HTMLImageElement | undefined)?.src;
      if (!src) return t;
      let c = named.get(t); if (!c) { c = t.clone(); c.name = `${t.name || "m"}@${src.split("/").pop()}`; named.set(t, c); } return c;
    };
    out.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(rename) : rename(m.material); });
    const glb = await new GLTFExporter().parseAsync(out, { binary: true, onlyVisible: false, maxTextureSize: 2048 }) as ArrayBuffer;
    await save(`set_${String(f).padStart(4, "0")}.glb`, glb);
    const shot = STORY.tl.shotOf(id) as { light: string; sunW?: number[]; css?: string };
    await save(`bl_${String(f).padStart(4, "0")}.json`, JSON.stringify({ f, id, take: keyOf(id), light: shot.light, css: shot.css ?? null, sunW: shot.sunW ?? null,
      cam: { m: cam.matrixWorld.elements.map(r5), p: Array.from(cam.projectionMatrix.elements).map(r5), fov: cam.fov }, lights, cards, vehs, why }));
    win.__exp.done++;
  }
  win.__exp.stage = "done";
};
run().catch((e) => { const w = window as unknown as Win; w.__exp = { ...(w.__exp ?? { stage: "", done: 0 }), stage: "error", err: String(e?.stack ?? e) }; throw e; });
