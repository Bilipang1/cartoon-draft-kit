// Ghost Army -> Blender composite passes (2026-11-15, user: "the real work and polish in blender"). Same idea as the
// approved Harald benchmark (out/blender_test: pass_full + pass_fgmask), done short-locally like export.ts: this page READS
// the engine (edits nothing in src/engine/). Per frame and crossfade layer it writes
//   full_L<l>_<f>.png = the engine picture with the whole post chain (no subtitles: they are added at the end)
//   mask_L<l>_<f>.png = what stays three.js (character cards, ink fx cards, the army impostors, the river) flat white over
//                       a black world that still occludes them (so a bush or a desk in front cuts the card)
// Composite (Blender side): blender_world x (1 - mask) + full x mask, crossfade layers by cams.json alpha.
// shortcut: soft fx (dust, mist) + contact blobs are left out of the mask (lost over the Blender world), the whip blur and
// the per-shot CSS filter are not drawn here; add them in the composite if a shot needs them.
// Page: live/ghost_passes.html?a=0&b=1610&step=1 (bundle out/live/ghost_passes.js); POSTs PNGs to the page server's /save.
import * as THREE from "three";
import { EffectComposer, EffectPass, RenderPass, Effect, Pass } from "postprocessing";
import { World, loadKit } from "../../engine/world";
import { Pool } from "../../engine/act";
import { setPlug } from "../../engine/plug";
import { ALL_ON, makeFx, poseFrame, postChain } from "../../engine/frame";
import { STORY } from "./plug";
import { loadAssets } from "./assets";
import { TOTAL } from "./story";
import type { GhostSet } from "./set";

const W = 1080, H = 1920;
type Win = { __pass?: { done: number; total: number; err?: string } };

// live.ts buildPasses (mergeMode "auto"), so the post chain merges exactly as the live page / Bridge do
const isConv = (e: Effect) => (e.getAttributes() & 2) === 2;
const mainUv = (e: Effect) => /mainUv/.test(e.getFragmentShader() ?? "");
const buildPasses = (nodes: (Effect | Pass)[], cam: THREE.Camera) => {
  const out: Pass[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (!(n instanceof Effect)) { out.push(n); continue; }
    const fx = [n]; let conv = isConv(n), uv = mainUv(n), next;
    while ((next = nodes[i + 1]) instanceof Effect) {
      const nc = isConv(next), nu = mainUv(next);
      if ((conv && nc) || (conv && nu) || (uv && nc)) break;
      fx.push(next); conv ||= nc; uv ||= nu; i++;
    }
    out.push(new EffectPass(cam, ...fx));
  }
  return out;
};

const BLACK = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false, side: THREE.DoubleSide });
const WHITE = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, side: THREE.DoubleSide });
/** a white twin of a card material: same map + alpha test + the original's own shader edits (the crowd's atlas cell) */
const twins = new Map<THREE.Material, THREE.Material>(), blackTwins = new Map<THREE.Material, THREE.Material>();
/** v = 1 white (stays three.js), v = 0 black: a card that only OCCLUDES (?chars=1: a bottle behind a hand must not reach the mask) */
const whiteTwin = (m: THREE.Material, v: 0 | 1 = 1) => {
  const twins_ = v ? twins : blackTwins;
  let t = twins_.get(m);
  // the card slots swap their drawing every frame (Actor.bind): the twin must carry the CURRENT map
  if (t) { (t as THREE.MeshBasicMaterial).map = (m as THREE.MeshBasicMaterial).map; return t; }
  t = m.clone(); const ob = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey.bind(m);
  t.onBeforeCompile = (s, r) => { ob(s, r); s.fragmentShader = s.fragmentShader.replace(/}\s*$/, `  gl_FragColor = vec4(vec3(${v}.0), 1.0);\n}`); };
  t.customProgramCacheKey = () => "ghostMask" + v + "|" + key();
  (t as THREE.MeshBasicMaterial).fog = false; t.transparent = false; t.blending = THREE.NormalBlending; t.depthWrite = true;
  if (!(t as THREE.MeshBasicMaterial).alphaTest) (t as THREE.MeshBasicMaterial).alphaTest = 0.5;
  twins_.set(m, t); return t;
};

const run = async () => {
  const win = window as unknown as Win;
  setPlug(STORY);
  const [kit] = await Promise.all([loadKit(), loadAssets()]);
  const gl = new THREE.WebGLRenderer({ powerPreference: "high-performance", antialias: false, alpha: true, stencil: false, preserveDrawingBuffer: true });
  gl.setPixelRatio(1); gl.setSize(W, H, false);
  gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.NoToneMapping;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  Pool.res = Math.min(1, (1080 / 1440) * 1.1); // live.ts "sharp" cards at dpr 1
  // two views (base + crossfade), as live.ts builds them
  const views = [0, 1].map(() => {
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500);
    const world = new World(kit); scene.add(world.root);
    const fx = makeFx(scene, cam, ALL_ON);
    const composer = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    composer.addPass(new RenderPass(scene, cam)); composer.setSize(W, H, false);
    for (const p of buildPasses(postChain(fx, ALL_ON), cam)) composer.addPass(p);
    return { scene, cam, world, fx, composer, target: new THREE.Vector3() };
  });
  const q = new URLSearchParams(location.search), a = +(q.get("a") ?? 0), b = Math.min(TOTAL, +(q.get("b") ?? TOTAL)), step = +(q.get("step") ?? 1);
  const only = q.get("frames")?.split(",").map(Number); // or an explicit frame list
  const frames = only ?? Array.from({ length: Math.ceil((b - a) / step) }, (_, i) => a + i * step);
  win.__pass = { done: 0, total: frames.length };
  const wantShadows = q.get("shadows") === "1", sc2 = document.createElement("canvas"), g2 = sc2.getContext("2d")!;
  // 2026-11-16 (user: "the characters should be imported to blender as well as the motions"): ?chars=1 writes every visible
  // card's drawing at cardh px tall for BOTH layers (ch_L<l>_<slot>_<f>.png + chars_L<l>_<f>.json: slot, matrix, plane box)
  // and leaves the cards OUT of the mask (they are drawn by Blender now; ink fx, hand props, cord, shell, army stay white)
  const wantChars = q.get("chars") === "1", cardH = +(q.get("cardh") ?? 1024);
  // 2026-11-16 02:15 (user: "the water has weird bugs and blurry random shapes"): ?nowater=1 leaves the river OUT of the mask
  // (Blender draws it, with its own reflections + depth blur); ?maskonly=1 writes only mask_L<l>_<f>.png (re-masking done frames)
  const noWater = q.get("nowater") === "1", maskOnly = q.get("maskonly") === "1", charMask = q.get("charmask") === "1";
  // ?norecv=1 (user 2026-11-16 "a blue colour bar ... looks like a leftover render" at the desk break): the radio's handset +
  // cord stay three.js, but in Blender the radio now falls with the desk physics, so after the slam the pasted handset hung
  // in the air on the general's chest. Leave them out of the mask (Blender's radio has its own) while the desk is broken.
  const noRecv = q.get("norecv") === "1";
  const save = async (name: string) => {
    const blob = await new Promise<Blob>((r) => gl.domElement.toBlob((x) => r(x!), "image/png"));
    await fetch(`/save?name=${name}`, { method: "POST", body: blob });
  };
  for (const f of frames) {
    const layers = STORY.tl.layersAt(f) as { id: number; alpha: number }[];
    for (let li = 0; li < layers.length; li++) {
      const V = views[li], id = layers[li].id;
      poseFrame(V.world, V.fx, ALL_ON, V.target, id, f, V.cam, V.scene);
      // always render once: the cards billboard + the hand props follow them during this render, so a ?maskonly=1 run without
      // it drew the props from the previous frame's card pose (rifles upside down + off the hands, user 2026-11-16)
      V.composer.render(1 / 30);
      if (!maskOnly) await save(`full_L${li}_${String(f).padStart(4, "0")}.png`);
      // the mask: swap materials, draw plainly, swap back
      const w = V.world as unknown as { actors: { mesh: THREE.Mesh }[]; wides: { mesh: THREE.Mesh }[]; fxs: { mesh: THREE.Mesh; mat: THREE.Material }[]; set: GhostSet };
      const cardMeshes = new Set<THREE.Object3D>([...w.actors, ...w.wides].map((x) => x.mesh));
      const fg = new Set<THREE.Object3D>(wantChars ? [] : cardMeshes);
      const inkFx = new Set<THREE.Object3D>(w.fxs.filter((e) => e.mesh.material === e.mat).map((e) => e.mesh));
      const otherFx = new Set<THREE.Object3D>(w.fxs.map((e) => e.mesh));
      fg.add(w.set.army.mesh);
      // the moving bits that stay three.js (export_set.ts leaves them out of the Blender set): hand props, receiver + cord, shell
      { const P = w.set.props; [...Object.values(P.pool).flat(), P.receiver, P.cord, P.shell].forEach((g) => g.traverse((c) => fg.add(c))); }
      const water = new Set<THREE.Object3D>([w.set.water]);
      // + the general's coffee mug: from 210 it rides the ENGINE desk's fold (cast.ts handProps), so it floated next to the
      // Blender physics desk after the slam (user: "the cup is floating as well")
      const recv = new Set<THREE.Object3D>(); [w.set.props.receiver, w.set.props.cord, ...(w.set.props.pool.mug ?? [])].forEach((g) => g.traverse((x) => recv.add(x)));
      // ?charmask=1 (user 2026-11-16 "characters need a bit more saturation to stand out in the green"): a 2nd plain draw,
      // cm_L<l>_<f>.png = the character cards white, everything else black (props in front still hide them); gb_comp
      // lifts the saturation there, so no Blender re-render is needed
      for (const kind of (charMask ? ["mask", "cm"] : ["mask"]) as ("mask" | "cm")[]) {
      const saved = new Map<THREE.Object3D, { m: THREE.Material | THREE.Material[]; v: boolean }>();
      const fog = V.scene.fog, bg = V.scene.background;
      V.scene.fog = null; V.scene.background = new THREE.Color(0, 0, 0);
      V.world.root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!(m.isMesh || (o as THREE.Sprite).isSprite)) return;
        saved.set(o, { m: m.material, v: o.visible });
        if ((o as THREE.Sprite).isSprite || w.set.foam.includes(m)) { o.visible = false; return; }
        if (noRecv && recv.has(o)) { o.visible = false; return; }
        if (kind === "cm") {
          if (cardMeshes.has(o)) { m.material = whiteTwin([m.material].flat()[0], 1); return; }
          if (fg.has(o) || inkFx.has(o)) { m.material = whiteTwin([m.material].flat()[0], 0); return; }
        }
        if (wantChars && cardMeshes.has(o)) { m.material = whiteTwin([m.material].flat()[0], 0); return; } // Blender draws the characters; they still hide what is behind them (user 2026-11-16: "the bottles are buggy")
        if (fg.has(o) || inkFx.has(o)) { m.material = whiteTwin([m.material].flat()[0]); return; }
        if (otherFx.has(o)) { o.visible = false; return; }
        if (water.has(o)) { m.material = noWater || kind === "cm" ? BLACK : WHITE; return; }
        // sky domes + engine sky pieces are unlit basic / shader materials far out: drop them, the black clear stands in
        const mt = [m.material].flat()[0] as THREE.Material;
        if (w.set.engineSky.includes(o) || o === w.set.sky || (mt.type === "ShaderMaterial" && !m.receiveShadow)) { o.visible = false; return; }
        m.material = BLACK;
      });
      const camMask = V.cam.layers.mask; V.cam.layers.enableAll();
      gl.setRenderTarget(null); gl.render(V.scene, V.cam);
      V.cam.layers.mask = camMask;
      for (const [o, s] of saved) { (o as THREE.Mesh).material = s.m; o.visible = s.v; }
      V.scene.fog = fog; V.scene.background = bg;
      await save(`${kind === "cm" ? "cm" : "mask"}_L${li}_${String(f).padStart(4, "0")}.png`);
      }
      // ?shadows=1: each visible card's silhouette (alpha, 256 px tall) + its world matrix + plane box, for the Blender
      // shadow-only cards (Harald bl_shadows.py recipe: real Blender shadows from our characters). Layer 0 only.
      if (wantShadows && li === 0 && !maskOnly) {
        const rows: { slot: string; m: number[]; box: number[][] }[] = [];
        const slots: [string, { mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial }][] = [
          ...(w.actors as unknown as { mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial }[]).map((a, i) => [`a${i}`, a] as [string, typeof a]),
          ...(w.wides as unknown as { mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial }[]).map((a, i) => [`w${i}`, a] as [string, typeof a])];
        for (const [slot, a] of slots) {
          if (!a.mesh.visible || !a.mat.map?.image) continue;
          const src = a.mat.map.image as HTMLCanvasElement, hh = 256, ww = Math.max(1, Math.round((src.width / src.height) * hh));
          sc2.width = ww; sc2.height = hh; g2.clearRect(0, 0, ww, hh); g2.drawImage(src, 0, 0, ww, hh);
          const blob = await new Promise<Blob>((r) => sc2.toBlob((x) => r(x!), "image/png"));
          await fetch(`/save?name=card_${slot}_${String(f).padStart(4, "0")}.png`, { method: "POST", body: blob });
          a.mesh.geometry.computeBoundingBox(); const bb = a.mesh.geometry.boundingBox!;
          rows.push({ slot, m: a.mesh.matrixWorld.elements.map((v) => Math.round(v * 1e5) / 1e5), box: [bb.min.toArray(), bb.max.toArray()] });
        }
        await fetch(`/save?name=cards_${String(f).padStart(4, "0")}.json`, { method: "POST", body: JSON.stringify(rows) });
      }
      if (wantChars && !maskOnly && q.get("nocards") !== "1") { // ?nocards=1: full + masks only (the card drawings are unchanged)
        const rows: { slot: string; m: number[]; box: number[][] }[] = [], ff = String(f).padStart(4, "0");
        const slots = [...w.actors.map((a, i) => [`a${i}`, a] as const), ...w.wides.map((a, i) => [`w${i}`, a] as const)] as
          unknown as [string, { mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial }][];
        for (const [slot, a] of slots) {
          if (!a.mesh.visible || !a.mat.map?.image) continue;
          const src = a.mat.map.image as HTMLCanvasElement, hh = Math.min(cardH, src.height), ww = Math.max(1, Math.round((src.width / src.height) * hh));
          sc2.width = ww; sc2.height = hh; g2.clearRect(0, 0, ww, hh); g2.drawImage(src, 0, 0, ww, hh);
          const blob = await new Promise<Blob>((r) => sc2.toBlob((x) => r(x!), "image/png"));
          await fetch(`/save?name=ch_L${li}_${slot}_${ff}.png`, { method: "POST", body: blob });
          a.mesh.geometry.computeBoundingBox(); const bb = a.mesh.geometry.boundingBox!;
          rows.push({ slot, m: a.mesh.matrixWorld.elements.map((v) => Math.round(v * 1e5) / 1e5), box: [bb.min.toArray(), bb.max.toArray()] });
        }
        await fetch(`/save?name=chars_L${li}_${ff}.json`, { method: "POST", body: JSON.stringify(rows) });
      }
    }
    win.__pass.done++;
  }
};
run().catch((e) => { const w = window as unknown as Win; w.__pass = { ...(w.__pass ?? { done: 0, total: 0 }), err: String(e) }; throw e; });
