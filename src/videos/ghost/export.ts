// Ghost Army -> Blender hand-off export (2026-11-15, user: "do everything that needs to be done before blender").
// The agreed pipeline (out/blender_test/LOG.md): our engine keeps the characters, animation and camera; Blender rebuilds
// the world. This page READS the engine (it edits nothing in src/engine/): it poses every frame exactly as the live page /
// Remotion do (World.update = the same camera incl. the two-point lens shift, the same cards, the same set props) and
// writes per frame: the camera, every visible character card, and the moving set pieces.
// Page: live/ghost_export.html?a=0&b=1610 (bundle: out/live/ghost_export.js, built with the live.mjs esbuild options, see
// out/ghost/blender_export/README.md). Output is POSTed to the page server's /save (one JSON per 100-frame chunk).
import * as THREE from "three";
import { World, loadKit } from "../../engine/world";
import { setPlug } from "../../engine/plug";
import { STORY } from "./plug";
import { loadAssets } from "./assets";
import { TOTAL, bushOpen, bushFade, armyShown } from "./story";
import { GUNS, gunYaw, gunElev, heroPose, deskBreak, receiverAt, boatAt, tankAt, CRATE, CRATE_H, CAFE, PA, HIDE_I } from "./props";
import type { GhostSet } from "./set";
import { halfAt } from "./set";

const W = 1080, H = 1920;
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
type Out = { cams: unknown[]; cards: unknown[]; props: unknown[] };

const run = async () => {
  const win = window as unknown as { __exp?: { done: number; total: number; err?: string } };
  setPlug(STORY);
  const [kit] = await Promise.all([loadKit(), loadAssets()]);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500);
  const world = new World(kit); scene.add(world.root);
  const q = new URLSearchParams(location.search), a = +(q.get("a") ?? 0), b = Math.min(TOTAL, +(q.get("b") ?? TOTAL)), chunk = +(q.get("chunk") ?? 100);
  win.__exp = { done: 0, total: b - a };
  const gset = () => (world as unknown as { set: GhostSet }).set;
  const actors = () => (world as unknown as { actors: { mesh: THREE.Mesh; r: { key: string } | null }[] }).actors;
  const P = new THREE.Vector3(), Qt = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler();
  for (let c0 = a; c0 < b; c0 += chunk) {
    const out: Out & { meta?: unknown } = { cams: [], cards: [], props: [] };
    for (let f = c0; f < Math.min(b, c0 + chunk); f++) {
      const layers = STORY.tl.layersAt(f) as { id: number; alpha: number }[];
      layers.forEach((l, li) => {
        world.update(l.id, f, cam, scene); scene.updateMatrixWorld(true);
        // the camera: world matrix + the projection incl. the lens shift (elements[9]) the engine writes
        out.cams.push({ f, layer: li, id: l.id, alpha: r4(l.alpha), light: STORY.tl.shotOf(l.id).light, fov: r4(cam.fov),
          sun: world.sunNow.toArray().map(r4), // unit vector toward the engine's key light (three.js axes), for the Blender sun
          m: cam.matrixWorld.elements.map(r4), p: cam.projectionMatrix.elements.map(r4) });
        // the character cards (billboards on NOINK): position of the card's base, yaw / pitch / roll, world size; the drawing
        // key names the character (its 2nd field) so a card can be followed across frames
        const cards = actors().filter((ac) => ac.mesh.visible).map((ac) => {
          ac.mesh.matrixWorld.decompose(P, Qt, S); E.setFromQuaternion(Qt, "YXZ");
          const parts = (ac.r?.key ?? "").split("|"), who = parts[2] ?? parts[1] ?? "?"; // the pool key is "<w>x<h>|<F|S|...>|<character>|<pose>"
          return { who, view: parts[1], pos: [r4(P.x), r4(P.y), r4(P.z)], rot: [r4(E.x), r4(E.y), r4(E.z)], scale: [r4(S.x), r4(S.y)] }; // scale x < 0 = mirrored
        });
        out.cards.push({ f, layer: li, id: l.id, cards });
        if (li === 0) out.props.push({ f, id: l.id,
          guns: GUNS.map((_, i) => [r4(gunYaw(i, f)), r4(gunElev(i, f))]),           // per gun: yaw, barrel elevation (rad)
          desk: r4(deskBreak(f)),                                                     // each desk half folds by this (rad)
          heroA: heroPose("A", f).map(r4), heroB: heroPose("B", f).map(r4),           // [x, y, z, yaw, squash y, pitch]
          bushHalves: [-1, 1].map((s) => halfAt(s, bushOpen(l.id, f)).map(r4)), bushHalvesOpacity: r4(bushFade(l.id, f)),
          army: armyShown(l.id, f), receiver: receiverAt(f)?.map(r4) ?? null, boat: boatAt(f).map(r4),
          tanks: (gset().tanks?.at ?? []).map((t, i) => tankAt(i, t, f).map(r4)) });            // every Sherman instance: [x, y, z, yaw]
      });
      win.__exp.done = f - a + 1;
    }
    if (c0 === a) { const g = actors()[0]?.mesh.geometry; g?.computeBoundingBox(); // the card plane at scale 1 (every card shares this body geometry)
      out.meta = { fps: 30, w: W, h: H, total: TOTAL, cardBox: g ? [g.boundingBox!.min.toArray().map(r4), g.boundingBox!.max.toArray().map(r4)] : null,
        static: { guns: GUNS, crate: [...CRATE, CRATE_H], cafe: CAFE, table: PA.TABLE, hideTank: HIDE_I, tankBases: gset().tanks?.at ?? [], army: gset().army.at.map((v) => v.map(r4)) },
        note: "card pos = its feet; rot = YXZ euler (x = lean back toward a high lens, y = yaw to the lens, z = roll); size = cardBox x scale" }; }
    await fetch(`/save?name=ghost_export_${String(c0).padStart(4, "0")}.json`, { method: "POST", body: JSON.stringify(out) });
  }
};
run().catch((e) => { (window as unknown as { __exp?: { err?: string } }).__exp = { ...((window as unknown as { __exp?: object }).__exp ?? {}), err: String(e) } as never; throw e; });
