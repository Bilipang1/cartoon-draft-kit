// Thief bell -> Blender look stills (2026-11-18, user: "blender run ... one frame each per scene, lighting and all").
// Short-local, reads the engine (edits nothing in src/engine/). Per frame in ?frames=: the WHOLE posed set as one GLB (so every
// prop, door, glass and cuff sits where the engine has it on that frame), plus bl_<f>.json = camera (matrix + projection incl.
// the two-point lens shift), the set's lights (point / spot / the engine sun) and every visible card (characters + fx) with its
// world matrix, plane box and drawing (card_<f>_<slot>.png). Characters stay our 2D cards: Blender lights them in its world.
// shortcut: one GLB per frame (sizes ~tens of MB), fine for a handful of look stills; a full-video pass needs the Ghost split
// (static set once + movers per frame, src/videos/ghost/export_set.ts).
// Page: live/bell_export.html?frames=20,160 (bundle out/live/bell_export.js); driver scripts in out/bell/blender/.
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { World, loadKit } from "../../engine/world";
import { Pool } from "../../engine/act";
import { NOINK } from "../../engine/ink";
import { setPlug } from "../../engine/plug";
import { STORY } from "./plug";
import { loadBell } from "./props3d";
import type { BellSet } from "./set";

type Win = { __exp?: { stage: string; done: number; err?: string } };
const W = 1080, H = 1920;
const r5 = (v: number) => Math.round(v * 1e5) / 1e5;

const run = async () => {
  const win = window as unknown as Win; win.__exp = { stage: "load", done: 0 };
  setPlug(STORY);
  Pool.res = 1; // full-size card drawings (designed for the 1440-wide final)
  // shortcut (as ghost/export_set.ts): the engine lam() cache is module-private; while the set builds, every string-keyed
  // Map.set of a material names that material by its key, so Blender can re-material by key. Restored after the first pose.
  const mset = Map.prototype.set;
  Map.prototype.set = function (k: unknown, v: unknown) { if (typeof k === "string" && v instanceof THREE.Material && !v.name) v.name = k; return mset.call(this, k, v); };
  const [kit] = await Promise.all([loadKit(), loadBell()]);
  const gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
  gl.setPixelRatio(1); gl.setSize(W / 4, H / 4, false); gl.shadowMap.enabled = true;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500);
  const world = new World(kit); scene.add(world.root);
  const frames = (new URLSearchParams(location.search).get("frames") ?? "0").split(",").map(Number);
  const save = (name: string, body: BodyInit) => fetch(`/save?name=${name}`, { method: "POST", body });
  const shown = (o: THREE.Object3D) => { let v = o.visible; o.traverseAncestors((a) => { if (!a.visible) v = false; }); return v; };
  const isNoInk = (o: THREE.Object3D) => (o.layers.mask & (1 << NOINK)) !== 0 && (o.layers.mask & 1) === 0;
  const cv = document.createElement("canvas"), g2 = cv.getContext("2d")!;
  for (const f of frames) {
    win.__exp.stage = `frame ${f}`;
    const id = (STORY.tl.layersAt(f) as { id: number }[])[0].id;
    world.update(id, f, cam, scene);
    gl.render(scene, cam);
    Map.prototype.set = mset; // the cards billboard + hand props follow them during a render
    scene.updateMatrixWorld(true);
    const out = new THREE.Scene(), cards: { slot: string; m: number[]; box: number[][]; img: string }[] = [];
    const lights: Record<string, unknown>[] = [], cardMeshes: THREE.Mesh[] = [];
    let n = 0;
    const P = new THREE.Vector3(), T = new THREE.Vector3();
    const S = (world as unknown as { set: BellSet }).set, heroes = new Set<THREE.Object3D>([S.boxClean, S.boxDirty, S.boxShow]);
    world.root.traverse((o) => {
      const L = o as THREE.Light;
      if (L.isLight && shown(o)) {
        o.getWorldPosition(P);
        const t = (L as THREE.SpotLight).target; if (t) t.getWorldPosition(T);
        lights.push({ type: L.type, pos: P.toArray().map(r5), target: t ? T.toArray().map(r5) : null, color: "#" + L.color.getHexString(), i: L.intensity,
          d: (L as THREE.PointLight).distance ?? 0, decay: (L as THREE.PointLight).decay ?? 2, angle: (L as THREE.SpotLight).angle ?? 0,
          penumbra: (L as THREE.SpotLight).penumbra ?? 0, ground: (L as THREE.HemisphereLight).groundColor ? "#" + (L as THREE.HemisphereLight).groundColor.getHexString() : null, shadow: !!L.castShadow });
        return;
      }
      const m = o as THREE.Mesh;
      if (!m.isMesh || !shown(o)) return;
      const mat = [m.material].flat()[0] as THREE.MeshBasicMaterial;
      if (isNoInk(o)) { // a card (character or fx) if it carries a drawing; sky, clouds, sun sprites drop out
        const img = mat.map?.image as HTMLCanvasElement | undefined;
        // contact blobs (multiply blending) + additive glints drop out: Blender casts real shadows
        if (img?.width && mat.type !== "ShaderMaterial" && mat.blending === THREE.NormalBlending) cardMeshes.push(m);
        return;
      }
      if (mat.type === "ShaderMaterial" || mat.blending !== THREE.NormalBlending) return; // sky / beams / glow cones: Blender's own
      // the props' inverted-hull ink (plain BackSide colour), alpha-mapped beams + vignette planes, screen overlays: three.js only
      if ((mat.side === THREE.BackSide && mat.type === "MeshBasicMaterial" && !mat.map) || mat.alphaMap || mat.depthTest === false) return;
      let c: THREE.Object3D;
      if ((m as THREE.InstancedMesh).isInstancedMesh) {
        const im = m as THREE.InstancedMesh, g = new THREE.Group(), M = new THREE.Matrix4();
        for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); const k = new THREE.Mesh(im.geometry, im.material); k.applyMatrix4(new THREE.Matrix4().multiplyMatrices(im.matrixWorld, M)); g.add(k); }
        c = g;
      } else { c = new THREE.Mesh(m.geometry, m.material); c.applyMatrix4(m.matrixWorld); }
      let hero = false; o.traverseAncestors((a) => { if (heroes.has(a)) hero = true; });
      c.name = `${hero ? "hero" : "s"}${n++}`; out.add(c); // hero = the crank box (any version): Blender gives it its own key + rim
    });
    for (const m of cardMeshes) {
      const img = ([m.material].flat()[0] as THREE.MeshBasicMaterial).map!.image as HTMLCanvasElement;
      const hh = Math.min(1400, img.height), ww = Math.max(1, Math.round((img.width / img.height) * hh));
      cv.width = ww; cv.height = hh; g2.clearRect(0, 0, ww, hh); g2.drawImage(img, 0, 0, ww, hh);
      const slot = `c${cards.length}`, name = `card_${String(f).padStart(4, "0")}_${slot}.png`;
      m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox!;
      cards.push({ slot, m: m.matrixWorld.elements.map(r5), box: [bb.min.toArray(), bb.max.toArray()], img: name });
      await save(name, await new Promise<Blob>((r) => cv.toBlob((x) => r(x!), "image/png")));
    }
    // material name = "<key>@<source image file>" (the photo set's _diff.jpg: Blender adds its _nor / _rough siblings)
    const named = new Map<THREE.Material, THREE.Material>();
    const rename = (t: THREE.Material) => {
      const src = ((t as THREE.MeshBasicMaterial).map?.image as HTMLImageElement | undefined)?.src;
      if (!src) return t;
      let c = named.get(t); if (!c) { c = t.clone(); c.name = `${t.name || "m"}@${src.split("/").pop()}`; named.set(t, c); } return c;
    };
    out.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(rename) : rename(m.material); });
    const glb = await new GLTFExporter().parseAsync(out, { binary: true, onlyVisible: false, maxTextureSize: 2048 }) as ArrayBuffer;
    await save(`set_${String(f).padStart(4, "0")}.glb`, glb);
    const shot = STORY.tl.shotOf(id);
    await save(`bl_${String(f).padStart(4, "0")}.json`, JSON.stringify({ f, id, light: shot.light, place: shot.place, sunW: shot.sunW ?? null,
      cam: { m: cam.matrixWorld.elements.map(r5), p: Array.from(cam.projectionMatrix.elements).map(r5), fov: cam.fov }, lights, cards }));
    win.__exp.done++;
  }
  win.__exp.stage = "done";
};
run().catch((e) => { const w = window as unknown as Win; w.__exp = { ...(w.__exp ?? { stage: "", done: 0 }), stage: "error", err: String(e?.stack ?? e) }; throw e; });
