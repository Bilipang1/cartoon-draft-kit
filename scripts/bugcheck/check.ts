// Bug gate page (pipeline v2, 2026-11-20). Loads a short's REAL world exactly like the live page (engine/live.ts) and walks its
// frames WITHOUT drawing anything: no WebGL, no card drawings. Each frame it tests the cast against the set's actual meshes:
//   CLIP   a body card passes through a set surface (wall, door, table, truck) or stands inside a closed mesh
//   SUNK   feet below a floor / ground / step surface (any height, not only y = 0)
//   FLOAT  standing / walking feet more than 15 cm above the surface under them (planned air time: mark it in PLAN.md)
//   HAND   a hand inside a set mesh, or the arm passing through one
//   TWITCH a hand jittering on screen (velocity flips sign 3+ frames running, >= 2 px/f at 1080)
//   judge: TOUCH a small prop (< 0.6 m) crossing a body (held props are fine, loose ones are not), RIDE a sitter inside a
//   closed mesh (a driver in a cab is fine), HIDDEN the main framed face blocked by a set mesh, LOOSE a small set mesh in
//   frame with nothing under or beside it (a floating bottle / rocket)
// The runner (scripts/bugcheck.mjs) bundles a short's live.ts with this file standing in for engine/live.ts, so the short's
// own plug + preload are used unchanged. Engine files are imported, never edited.
import * as THREE from "three";
import { World, loadKit } from "../../src/engine/world";
import { Pool, SU } from "../../src/engine/act";
import { StoryPlug, setPlug } from "../../src/engine/plug";
import { armRig } from "../../src/engine/toon";
import { computeBoundsTree, acceleratedRaycast } from "three-mesh-bvh";

// ray tests through a bounding-volume tree per geometry (three-mesh-bvh, checker only): a merged city costs microseconds, not seconds
(THREE.BufferGeometry.prototype as unknown as { computeBoundsTree: typeof computeBoundsTree }).computeBoundsTree = computeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;
const treeVer = new WeakMap<THREE.BufferGeometry, number>();
/** build (or rebuild after an edit) the tree of a geometry */
const ensureTree = (g: THREE.BufferGeometry) => { const v = g.attributes.position?.version ?? 0; if (treeVer.get(g) === v || !g.attributes.position) return;
  (g as unknown as { computeBoundsTree: () => void }).computeBoundsTree(); treeVer.set(g, v); };

export type LiveExtras = { preload?: () => Promise<unknown>; filter?: unknown; overlay?: unknown };

type Hit = { k: string; f: number; who: string; note: string };
const W = 1080, H = 1920;
const DUMMY_TEX = new THREE.Texture();
// no card drawings: every request gets a dummy texture (the checker never renders)
(Pool.prototype as unknown as { flush: () => void }).flush = function (this: { reqs: { tex?: THREE.Texture }[] }) {
  for (const r of this.reqs) r.tex = DUMMY_TEX;
  this.reqs = [];
};

const poseOf = (key: string): Record<string, unknown> => { const j = key.indexOf("{"); try { return j < 0 ? {} : JSON.parse(key.slice(j)); } catch { return {}; } };
const whoOf = (key: string) => { const s = key.split("|"); return s[1] && !s[1].startsWith("{") ? s[1] : s[0]; };
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((d) => new THREE.Vector3(...d));
const NO_FLOOR_MODES = new Set(["sit", "fall", "swing", "push"]);
const rad = (d: number) => (d * Math.PI) / 180;
type ArmP = { h: [number, number]; e?: [number, number]; front?: boolean; abs?: boolean };
type PlaceLite = { x: number; y: number; z: number; scale?: number; mirror?: boolean; sx?: number; sy?: number; pull?: number };
/** a posed arm's shoulder / elbow / hand in WORLD space on the card plane, mirroring how engine/toon.ts bodyFront draws it
 *  (posed0 + turnArm: the turn swings a front-held hand round the body, the lens height lifts it; seat / crouch drop the
 *  shoulders; tilt rotates about the hips; mirror, sx / sy squash, pull = the homothety about the lens in world.ts).
 *  shortcut: adult build only (fat / stout shoulders sit a few cm wider) and no walk sway; good to ~5 cm at the hand. */
const armWorld = (p: PlaceLite, pose: Record<string, unknown>, right: THREE.Vector3, cam: THREE.Camera) => {
  const arms = pose.arms as Record<string, ArmP> | undefined; if (!arms) return {};
  const rig = armRig({} as never, 1), HH = rig.HH, u = HH / 100, Ta = (rig.S(1)[0] - 300) / 0.85, mode = String(pose.mode ?? "stand");
  const facing = Number(pose.facing ?? 0), fSg = Math.sign(facing) || 1, asn = (Math.asin(Math.min(1, Math.abs(facing) / 1.5)) * 180) / Math.PI;
  const th = typeof pose.turn === "number" ? Math.max(-180, Math.min(180, pose.turn)) : fSg * (pose.back ? 180 - asn : asn);
  const E = Number(pose.elDeg ?? 0), dE = Math.cos(rad(E - Math.max(0, E - 25) * (90 / 65))), Ek = Math.cos(rad(E)) / dE, Em = Math.sin(rad(E)) / dE;
  const bS = Math.sin(rad(th)), bC = Math.cos(rad(th)), tcx = 300 + 5 * u * 1.5 * bS;
  const drop = mode === "sit" ? (1.4 - (typeof pose.seat === "number" ? pose.seat : 0.2)) * HH : Math.max(0, Math.min(2, Number(pose.crouch ?? 0))) * 0.32 * HH;
  const A = rad(Number(pose.tilt ?? 0)), hipY = rig.hipY + drop, sc = p.scale ?? 1;
  const rot = (q: [number, number]): [number, number] => !A ? q : [300 + (q[0] - 300) * Math.cos(A) - (q[1] - hipY) * Math.sin(A), hipY + (q[0] - 300) * Math.sin(A) + (q[1] - hipY) * Math.cos(A)];
  const D = cam.position.distanceTo(new THREE.Vector3(p.x, p.y, p.z)), ps = p.pull ? Math.max(0.2, (D - p.pull) / D) : 1;
  const toW = (d: [number, number]) => { const dx = ((p.mirror ? 600 - d[0] : d[0]) - 300) * SU * sc * (p.sx ?? 1);
    const v = new THREE.Vector3(p.x + right.x * dx, p.y + (975 - d[1]) * SU * sc * (p.sy ?? 1), p.z + right.z * dx);
    return ps === 1 ? v : v.sub(cam.position).multiplyScalar(ps).add(cam.position); };
  const out: Record<string, { S: THREE.Vector3; E: THREE.Vector3; H: THREE.Vector3 }> = {};
  for (const sd of ["l", "r"] as const) {
    const a = arms[sd]; if (!a || !Array.isArray(a.h)) continue;
    const side = sd === "l" ? -1 : 1, Sh: [number, number] = [tcx + side * 0.85 * Ta, rig.S(side)[1] + drop];
    let pts: [number, number][];
    if (a.abs) pts = [Sh, [(Sh[0] + a.h[0]) / 2, (Sh[1] + a.h[1]) / 2], a.h]; // h is absolute (cast.ts already undid the tilt): no rot
    else {
      pts = [Sh, [Sh[0] + (a.e?.[0] ?? a.h[0] / 2) * HH, Sh[1] + (a.e?.[1] ?? a.h[1] / 2) * HH], [Sh[0] + a.h[0] * HH, Sh[1] + a.h[1] * HH]];
      if (Math.abs(th) >= 0.5 || Math.abs(Em) >= 1e-3) { const zs = [0, a.front ? 0.45 * Ta : -0.15 * Ta, a.front ? 0.95 * Ta : 0.2 * Ta];
        pts = pts.map((q, i) => { const X = q[0] - tcx; return [tcx + X * bC + zs[i] * bS, q[1] + ((zs[i] * bC - X * bS) * Em) / Math.max(0.05, Ek)] as [number, number]; }); }
      pts = pts.map(rot);
    }
    out[sd] = { S: toW(pts[0]), E: toW(pts[1]), H: toW(pts[2]) };
  }
  return out;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const mountLive = async (P: StoryPlug<any>, x: LiveExtras = {}) => {
  const win = window as unknown as Record<string, unknown>;
  try {
    setPlug(P);
    Pool.res = 0.02;
    const [kit] = await Promise.all([loadKit(), x.preload?.()]);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500);
    const world = new World(kit); scene.add(world.root);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const wa = world as any;
    const rc = new THREE.Raycaster(); rc.layers.enableAll(); (rc as unknown as { firstHitOnly: boolean }).firstHitOnly = true;
    const localBox = new Map<THREE.Mesh, THREE.Box3>();
    const worldBox = new Map<THREE.Mesh, { sig: number; b: THREE.Box3; diag: number }>();
    const proxies = new Map<THREE.InstancedMesh, THREE.Mesh[]>();
    const PROF: Record<string, number> = {}; win.__prof = PROF;
    const mI = new THREE.Matrix4();
    const sided = new WeakSet<THREE.Material>();

    let far: { m: THREE.Mesh; b: THREE.Box3; diag: number }[] = []; // set meshes beyond 40 m this frame (SHOWN only)
    /** visible solid meshes of the set this frame + their world boxes */
    const solids = () => {
      const skip = new Set<THREE.Object3D>([...wa.actors, ...wa.wides, ...wa.fxs].map((a: { mesh: THREE.Object3D }) => a.mesh));
      for (const o of [wa.sky, wa.sunDisc, wa.sunHalo, ...(wa.nightFx ?? []), ...(wa.clouds ?? [])]) if (o) skip.add(o);
      const out: { m: THREE.Mesh; b: THREE.Box3; diag: number }[] = []; far = [];
      const meshes: THREE.Mesh[] = [];
      world.root.traverseVisible((o) => {
        if (skip.has(o) || !(o as THREE.Mesh).isMesh) return;
        const im = o as THREE.InstancedMesh;
        if (!im.isInstancedMesh) { meshes.push(o as THREE.Mesh); return; }
        // instanced (forests, crowds of props): one proxy mesh per copy, so a test near one tree does not ray-test thousands
        let px = proxies.get(im);
        if (!px) { px = []; proxies.set(im, px); }
        while (px.length < im.count) { const q = new THREE.Mesh(im.geometry, im.material); q.name = im.name; q.matrixAutoUpdate = false; q.parent = im.parent; px.push(q); }
        for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, mI); px[i].matrixWorld.multiplyMatrices(im.matrixWorld, mI); meshes.push(px[i]); }
      });
      for (const m of meshes) {
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        if (mats.some((mt) => !mt || (mt.transparent && mt.opacity < 0.95) || mt.blending === THREE.AdditiveBlending || mt.depthWrite === false || !mt.visible)) continue;
        if (/shadow|blob|glow|halo|beam|shaft|haze|smoke|fog|cone|decal|sky/i.test(m.name)) continue;
        for (const mt of mats) if (!sided.has(mt)) { mt.side = THREE.DoubleSide; sided.add(mt); } // never rendered: safe
        let lb = localBox.get(m);
        if (!lb) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); lb = m.geometry.boundingBox!.clone(); localBox.set(m, lb); }
        // the world box is re-made only when the mesh moved (most of a set stands still)
        const e = m.matrixWorld.elements, sig = e[0] + 3 * e[5] + 7 * e[10] + 11 * e[12] + 13 * e[13] + 17 * e[14] + 19 * e[1] + 23 * e[8];
        let wb = worldBox.get(m);
        if (!wb || wb.sig !== sig) { const b = lb.clone().applyMatrix4(m.matrixWorld); wb = { sig, b, diag: b.getSize(new THREE.Vector3()).length() }; worldBox.set(m, wb); }
        if (!isFinite(wb.b.min.x)) continue;
        // only what is near the lens matters (the cast is checked within 25 m)
        // (2026-11-21: far ones are kept apart for SHOWN, so a burst 445 m up is "found", not MISSING)
        if (wb.b.distanceToPoint(cam.position) > 40) { far.push({ m, b: wb.b, diag: wb.diag }); continue; }
        ensureTree(m.geometry);
        out.push({ m, b: wb.b, diag: wb.diag });
      }
      return out;
    };
    const nW = new THREE.Vector3();
    const normalOf = (h: THREE.Intersection) => {
      nW.copy(h.face!.normal);
      if (h.instanceId !== undefined && (h.object as THREE.InstancedMesh).isInstancedMesh) { (h.object as THREE.InstancedMesh).getMatrixAt(h.instanceId, mI); nW.transformDirection(mI); }
      return nW.transformDirection(h.object.matrixWorld);
    };
    /** P inside the closed mesh M: 5+ of 6 axis rays hit one of its back faces first */
    const insideOf = (P: THREE.Vector3, m: THREE.Mesh) => {
      const t0 = performance.now();
      let back = 0;
      for (const d of DIRS) { rc.set(P, d); rc.far = 40; const h = rc.intersectObject(m, false)[0]; if (h?.face && normalOf(h).dot(d) > 0) back++; }
      PROF[m.name || m.parent?.name || m.uuid.slice(0, 6)] = (PROF[m.name || m.parent?.name || m.uuid.slice(0, 6)] ?? 0) + performance.now() - t0;
      return back >= 5;
    };
    /** first set surface on the segment A -> B (or null) */
    const crossOf = (A: THREE.Vector3, B: THREE.Vector3, S: ReturnType<typeof solids>) => {
      const t0 = performance.now(); try {
      const seg = new THREE.Box3().setFromPoints([A, B]).expandByScalar(0.01), d = B.clone().sub(A), L = d.length();
      const cand = S.filter((s) => s.b.intersectsBox(seg)).map((s) => s.m);
      if (!cand.length || L < 1e-4) return null;
      rc.set(A, d.normalize()); rc.far = L;
      const h = rc.intersectObjects(cand, false)[0];
      return h ? { m: h.object as THREE.Mesh, p: h.point } : null;
      } finally { PROF.__cross = (PROF.__cross ?? 0) + performance.now() - t0; }
    };
    /** how deep a segment A->B that crosses mesh m goes into it: the middle of its inside part, measured toward and away from
     *  the lens (min of the two). A body only grazing a barrel front reads as touching it; one through a door's middle does not. */
    const depthOf = (A: THREE.Vector3, B: THREE.Vector3, m: THREE.Mesh, toLensDir: THREE.Vector3) => {
      const d = B.clone().sub(A), L = d.length(); d.normalize();
      rc.set(A, d); rc.far = L; const h1 = rc.intersectObject(m, false)[0];
      rc.set(B, d.clone().negate()); rc.far = L; const h2 = rc.intersectObject(m, false)[0];
      const a = h1 ? h1.point : A, b = h2 ? h2.point : B, q = a.clone().lerp(b, 0.5);
      let best = 9;
      for (const dir of [toLensDir, toLensDir.clone().negate()]) { rc.set(q, dir); rc.far = 9; const h = rc.intersectObject(m, false)[0]; best = Math.min(best, h ? h.distance : 9); }
      return best;
    };
    const nameOf = (m: THREE.Object3D) => { const n: string[] = []; let o: THREE.Object3D | null = m; while (o && n.length < 2) { if (o.name) n.push(o.name); o = o.parent; } return n.join("<") || m.type; };

    // ---- SHOWN (bunker pilot 2026-11-20: the wall map sat inside the wall lining three times and every gate passed): per
    // PLAN row, is each thing its `on screen` cell names (a cast name, or a mesh / group name) really in the picture? The
    // runner hands the rows over as window.__rows; shownReport() gives, per row + word, the frames it was found and seen.
    // shortcut: set meshes farther than 40 m from the lens are not in the solids list, so a far city is "no such name", not unseen.
    const shown = new Map<string, { shot: string; tok: string; n: number; found: number; seen: number; what: string }>();
    const lname = new WeakMap<THREE.Object3D, string>();
    const lnameOf = (m: THREE.Object3D) => { let s = lname.get(m); if (s === undefined) { s = nameOf(m).toLowerCase(); lname.set(m, s); } return s; };
    win.shownReport = () => [...shown.values()];

    /** walk frames a..b (step), return every hit */
    win.bugcheck = (a = 0, b = P.TOTAL, step = 1) => {
      const hits: Hit[] = [];
      const handTrack = new Map<string, { f: number; x: number; y: number; vx: number; vy: number; flips: number; tid: number }>();
      for (let f = a; f < Math.min(b, P.TOTAL); f += step) {
        const layers = P.tl.layersAt(f).filter((l: { alpha: number }) => l.alpha >= 0.5);
        for (const L of layers.length ? layers : [P.tl.layersAt(f)[0]]) {
          const id = L.id;
          world.update(id, f, cam, scene);
          scene.updateMatrixWorld(true);
          const S = solids();
          const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); right.y = 0; right.normalize();
          const toLens = (x0: number, z0: number) => { const t = new THREE.Vector3(cam.position.x - x0, 0, cam.position.z - z0); return t.normalize(); };
          const st = P.stage(id, f, { pos: cam.position, right: new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0) });
          const frust = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
          let main: { who: string; span: number; head: THREE.Vector3 } | null = null;
          const seenWho = new Set<string>(), fronts: string[] = [];
          // every body card's screen box + distance: a point behind a nearer card is hidden from the viewer
          const boxes = st.places.filter((p: { geo?: string }) => p.geo !== "wide").map((p: { x: number; y: number; z: number; scale?: number }) => {
            const sc = p.scale ?? 1, a = new THREE.Vector3(p.x, p.y, p.z).addScaledVector(right, -0.28 * sc).project(cam), b = new THREE.Vector3(p.x, p.y + 1.8 * sc, p.z).addScaledVector(right, 0.28 * sc).project(cam);
            return { x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y), d: cam.position.distanceTo(new THREE.Vector3(p.x, p.y + 1, p.z)), z: a.z };
          });
          const behindCard = (P0: THREE.Vector3) => { const q = P0.clone().project(cam), d = cam.position.distanceTo(P0);
            return boxes.some((b: { x0: number; x1: number; y0: number; y1: number; d: number; z: number }) => b.z < 1 && b.d < d - 0.4 && q.x > b.x0 && q.x < b.x1 && q.y > b.y0 && q.y < b.y1); };
          for (const p of st.places) {
            if (p.geo === "wide") continue;
            const sc = p.scale ?? 1, who = whoOf(p.key), pose = poseOf(p.key), mode = String(pose.mode ?? "stand");
            if (sc < 0.6 || /cat|held/i.test(who)) continue;
            const root = new THREE.Vector3(p.x, p.y, p.z), dist = cam.position.distanceTo(root.clone().setY(p.y + 1));
            if (dist > 25 || !frust.intersectsSphere(new THREE.Sphere(root.clone().setY(p.y + 0.9 * sc), 1.0 * sc))) continue;
            const crown = new THREE.Vector3(p.x, p.y + 1.78 * sc, p.z).project(cam), feet = root.clone().project(cam), span = (crown.y - feet.y) / 2;
            if (span < 0.08) continue; // too small to read
            // only characters the viewer can SEE: one of head / chest / hips inside the frame and not blocked from the lens
            const seenPt = (P0: THREE.Vector3) => { const q = P0.clone().project(cam);
              if (q.z > 1 || Math.abs(q.x) > 0.98 || Math.abs(q.y) > 0.98) return false;
              const nearEnd = P0.clone().lerp(cam.position, 0.35 / Math.max(0.35, P0.distanceTo(cam.position)));
              return !crossOf(cam.position.clone(), nearEnd, S) && !behindCard(P0); };
            if (![1.55, 1.15, 0.8].some((hh) => seenPt(new THREE.Vector3(p.x, p.y + hh * sc, p.z)))) continue;
            seenWho.add(who);
            // ---- CARDROLL (user note bunker #5: "card lying flat"): a card rolled over while it walks, stands or dives. Only a
            // fall or a sitter tipping over may roll (heist granny off the bench, the motion test falls).
            const roll = Number((p as { roll?: number }).roll ?? 0);
            if (Math.abs(roll) > 0.6 && !NO_FLOOR_MODES.has(mode)) hits.push({ k: "CARDROLL", f, who, note: `card rolled ${((roll * 180) / Math.PI).toFixed(0)} deg in mode "${mode}" (a card never rolls to dive or climb: use a pose)` });
            // ---- LENSSTARE (user note bunker #6): drawn square-on to the lens; the runner keeps it when it lasts with others in shot
            { const fa = Number(pose.facing ?? 0), asn = (Math.asin(Math.min(1, Math.abs(fa) / 1.5)) * 180) / Math.PI;
              const th = typeof pose.turn === "number" ? pose.turn : (Math.sign(fa) || 1) * (pose.back ? 180 - asn : asn);
              if (Math.abs(th) < 12) fronts.push(who); }
            const R = 0.22 * sc * (p.sx ?? 1), Hh = 1.72 * sc * (p.sy ?? 1), sit = mode === "sit";
            // ---- CLIP: horizontal lines across the body in the card plane, + body points inside closed meshes
            const bands = sit ? [0.62, 0.72, 0.8] : [0.08, 0.25, 0.45, 0.62, 0.75, 0.88];
            for (const hb of bands) {
              // the drawn body's half width at this height: stick legs ~0.4 R, hips 0.8 R, torso R, head 0.8 R
              const Rb = R * (hb < 0.4 ? 0.4 : hb < 0.55 ? 0.8 : hb < 0.8 ? 1 : 0.8);
              const yb = p.y + hb * Hh, A = root.clone().setY(yb).addScaledVector(right, -Rb), B = root.clone().setY(yb).addScaledVector(right, Rb);
              const c = crossOf(A, B, S);
              if (c) { const s = S.find((q) => q.m === c.m)!, dep = depthOf(A, B, c.m, toLens(p.x, p.z));
                hits.push({ k: s.diag < 0.6 || dep < 0.12 ? "TOUCH" : "CLIP", f, who, note: `${nameOf(c.m)} @${hb.toFixed(2)}h ${(dep * 100).toFixed(0)} cm deep at ${c.p.toArray().map((v) => v.toFixed(1)).join(",")} (${dist.toFixed(1)} m from lens)` }); break; }
              for (const off of [-Rb, 0, Rb]) {
                const Pt = root.clone().setY(yb).addScaledVector(right, off);
                const box = S.find((q) => q.diag >= 0.6 && q.diag < 30 && q.b.containsPoint(Pt) && insideOf(Pt, q.m)); // a merged city / sky dome: the crossing test covers it (6 rays at a whole merged city cost 10 s a frame)
                if (box) { hits.push({ k: sit ? "RIDE" : "CLIP", f, who, note: `inside ${nameOf(box.m)} @${hb.toFixed(2)}h` }); break; }
              }
            }
            // ---- SUNK / FLOAT: the surface under the feet
            /* planned off-ground time (climbs, a window, a blast): the short's plug may export airOf(id, f, who); the runner hands it over */
            const airOf = win.__airOf as ((id: number, f: number, who: string) => boolean) | undefined;
            if (!NO_FLOOR_MODES.has(mode) && !pose.lift && !airOf?.(id, f, who)) {
              const down = new THREE.Vector3(0, -1, 0);
              const under = S.filter((q) => q.b.min.x <= p.x && q.b.max.x >= p.x && q.b.min.z <= p.z && q.b.max.z >= p.z);
              const col = under.filter((q) => q.diag >= 0.6).map((q) => q.m);
              rc.set(new THREE.Vector3(p.x, p.y + 0.3 * sc, p.z), down); rc.far = 0.3 * sc - 0.04;
              const top = col.length ? rc.intersectObjects(col, false)[0] : undefined;
              /* the feet (or the surface they vanish into) must be on screen and unblocked: hidden feet can't read as sunk / floating */
              const footSeen = seenPt(new THREE.Vector3(p.x, (top ? top.point.y : p.y) + 0.05, p.z));
              if (top) { if (footSeen) hits.push({ k: "SUNK", f, who, note: `${nameOf(top.object)} ${(top.point.y - p.y).toFixed(2)} m over the soles` }); }
              else if (footSeen) {
                /* any solid counts as ground, small ones too; from 12 cm up (soles a few cm inside a step plate stand ON it); centre +
                 *  both feet: one foot on a step's edge is standing (heist cab step f1258, 2026-11-20) */
                let g: THREE.Intersection | undefined, gap = Infinity;
                for (const off of [0, -0.12 * sc, 0.12 * sc]) {
                  const Q = new THREE.Vector3(p.x, p.y + 0.12, p.z).addScaledVector(right, off);
                  const cand = S.filter((q) => q.b.min.x <= Q.x && q.b.max.x >= Q.x && q.b.min.z <= Q.z && q.b.max.z >= Q.z).map((q) => q.m);
                  rc.set(Q, down); rc.far = 6;
                  const h = cand.length ? rc.intersectObjects(cand, false)[0] : undefined, gp = h ? p.y - h.point.y : p.y;
                  if (gp < gap) { gap = gp; g = h; }
                }
                if (gap > 0.15 && (g || Math.abs(p.y) > 0.15)) /* 2026-11-20: 13 cm (rocket wife / Churchill) could not be seen */ hits.push({ k: "FLOAT", f, who, note: `${gap.toFixed(2)} m over ${g ? nameOf(g.object) : "nothing"}` });
              }
            }
            // ---- HAND: the arm as drawn (armWorld: shoulder -> elbow -> hand on the card plane). A flat card can only show an arm
            // in a set mesh one way: the hand vanishes into it while the shoulder is in plain view. A hand that still shows (the
            // arm only passes behind an edge) or a shoulder that is hidden too (the whole card is behind / in the mesh: CLIP, RIDE
            // and HIDDEN cover the body) is not reported. Calibrated 2026-11-20 on bell / rocket / heist: see HANDOFF step 3.
            const AW = armWorld(p, pose, right, cam);
            if (pose.arms) {
              /* the first set mesh between the lens and P (2 cm short of P), or null */
              const blockOf = (P0: THREE.Vector3) => crossOf(cam.position.clone(), P0.clone().lerp(cam.position, 0.02 / Math.max(0.02, P0.distanceTo(cam.position))), S);
              /* one object: the same mesh, its parent / child or a sibling part (hsCab of hsTruck) */
              const kin = (x: THREE.Object3D, y: THREE.Object3D) => x === y || x.parent === y || y.parent === x || (!!x.parent && x.parent === y.parent && x.parent !== world.root);
              for (const sd of ["l", "r"] as const) {
                const aw = AW[sd]; if (!aw) continue;
                const { S: sW, E: eW, H: hW } = aw;
                const hq = hW.clone().project(cam), px = (hq.x + 1) * 540, py = (1 - hq.y) * 960;
                if (hq.z > 1 || Math.abs(hq.x) > 0.98 || Math.abs(hq.y) > 0.98 || behindCard(hW)) continue;
                const handBack = hW.clone().lerp(eW, 0.06 / Math.max(0.06, hW.distanceTo(eW))); // the last 6 cm (a hand resting ON a surface) is fine
                const c = crossOf(sW, eW, S) ?? crossOf(eW, handBack, S);
                const m = c && S.find((q) => q.m === c.m)!.diag >= 0.3 ? c.m : S.find((q) => q.diag >= 0.3 && q.diag < 30 && q.b.containsPoint(hW) && insideOf(hW, q.m))?.m;
                const hb = m ? blockOf(handBack) : null;
                if (m && hb && kin(hb.m, m) && !blockOf(sW)) {
                  const hold = String((pose.arms as Record<string, { hold?: string }>)[sd]?.hold ?? "fist");
                  hits.push({ k: "HAND", f, who, note: `${sd} hand (${hold}) vanishes into ${nameOf(m)} at ${px.toFixed(0)},${py.toFixed(0)} px` });
                }
                // ---- TWITCH: the hand's screen track relative to its shoulder (camera kicks and body bob move both: not a twitch)
                const sq = sW.clone().project(cam), rx = px - (sq.x + 1) * 540, ry = py - (1 - sq.y) * 960, key = `${who}#${String(pose.seed ?? "")}|${sd}`;
                const prev = handTrack.get(key);
                if (step === 1 && prev && prev.f === f - 1 && prev.tid === id) {
                  const vx = rx - prev.x, vy = ry - prev.y;
                  const flip = (Math.abs(vx) >= 2 && Math.abs(prev.vx) >= 2 && Math.sign(vx) !== Math.sign(prev.vx)) || (Math.abs(vy) >= 2 && Math.abs(prev.vy) >= 2 && Math.sign(vy) !== Math.sign(prev.vy));
                  const flips = flip ? prev.flips + 1 : 0;
                  if (flips >= 2) hits.push({ k: "TWITCH", f, who, note: `${sd} hand ${vx.toFixed(1)},${vy.toFixed(1)} px/f` });
                  handTrack.set(key, { f, x: rx, y: ry, vx, vy, flips, tid: id });
                } else handTrack.set(key, { f, x: rx, y: ry, vx: 0, vy: 0, flips: 0, tid: id });
              }
            }
            if (!main || span > main.span) main = { who, span, head: new THREE.Vector3(p.x, p.y + 1.55 * sc, p.z) };
          }
          if (seenWho.size >= 2) for (const w of fronts) hits.push({ k: "LENSSTARE", f, who: w, note: "square-on to the lens with someone else in shot" });
          for (const r of ((win.__rows as { shot: string; a: number; b: number; toks: string[] }[] | undefined) ?? [])) {
            if (f < r.a || f > r.b) continue;
            for (const tok of r.toks) {
              const k = r.shot + "|" + tok, e = shown.get(k) ?? { shot: r.shot, tok, n: 0, found: 0, seen: 0, what: "" }; shown.set(k, e); e.n++;
              const cast = (st.places as { key: string; geo?: string }[]).filter((p) => p.geo !== "wide" && whoOf(p.key).toLowerCase().includes(tok));
              if (cast.length) { e.found++; e.what = "cast"; if (cast.some((p) => seenWho.has(whoOf(p.key)))) e.seen++; continue; }
              const ms = [...S, ...far].filter((s) => lnameOf(s.m).includes(tok)).sort((p, q) => q.diag - p.diag).slice(0, 4);
              if (!ms.length) { // effects (transparent / additive cards, glows, arrows) are not solids: found by name, seen = in frame
                const fx: THREE.Object3D[] = []; world.root.traverseVisible((o) => { if (fx.length < 4 && (o as THREE.Mesh).isMesh && lnameOf(o).includes(tok)) fx.push(o); });
                if (fx.length) { e.found++; e.what = lnameOf(fx[0]) + " (effect)";
                  if (fx.some((o) => { const b = new THREE.Box3().setFromObject(o); return isFinite(b.min.x) && frust.intersectsBox(b); })) e.seen++; }
                continue;
              }
              e.found++; e.what = lnameOf(ms[0].m);
              // seen = the lens is inside it (a room), or one of 7 points of its box (middle + the 6 face middles pulled in) is in
              // frame with the thing itself as the first surface on the way from the lens (a table under a model still shows its sides)
              if (ms.some((s) => { if (s.b.containsPoint(cam.position)) return true;
                const c = s.b.getCenter(new THREE.Vector3()), hs = s.b.getSize(new THREE.Vector3()).multiplyScalar(0.4);
                return [new THREE.Vector3(), ...DIRS].some((d) => { const q = c.clone().add(d.clone().multiply(hs)); if (!frust.containsPoint(q)) return false;
                  const h = crossOf(cam.position.clone(), q, S); return !h || lnameOf(h.m).includes(tok); }); })) e.seen++; // no slack: a map 2 cm inside the wall lining is not seen
            }
          }
          // ---- HIDDEN: the main framed face blocked by a set mesh between it and the lens
          if (main && main.span >= 0.2) {
            const c = crossOf(cam.position.clone(), main.head.clone().lerp(cam.position, 0.25 / Math.max(0.25, main.head.distanceTo(cam.position))), S);
            if (c && S.find((q) => q.m === c.m)!.diag >= 0.6) hits.push({ k: "HIDDEN", f, who: main.who, note: `behind ${nameOf(c.m)}` });
          }
          // ---- LOOSE: small meshes in frame with nothing under or beside them (checked every 15 f: slow)
          if (f % 15 === 0) for (const s of S) {
            if (s.diag > 1.6 || s.diag < 0.08) continue;
            const c0 = s.b.getCenter(new THREE.Vector3()); if (cam.position.distanceTo(c0) > 14 || !frust.containsPoint(c0)) continue;
            const others = S.filter((q) => q !== s && q.b.clone().expandByScalar(0.06).intersectsBox(s.b));
            if (!others.length && s.b.min.y > 0.06) hits.push({ k: "LOOSE", f, who: "-", note: `${nameOf(s.m)} ${s.b.min.y.toFixed(2)} m up, touches nothing` });
          }
        }
      }
      return hits;
    };
    /** debug: where the checker thinks each character's head / hands are on screen (px at 1080x1920) */
    win.__probe = (f: number) => {
      const id = P.tl.layersAt(f)[0].id; world.update(id, f, cam, scene); scene.updateMatrixWorld(true);
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); right.y = 0; right.normalize();
      const st = P.stage(id, f, { pos: cam.position, right: new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0) });
      const px = (v: THREE.Vector3) => { const q = v.clone().project(cam); return [Math.round((q.x + 1) * 540), Math.round((1 - q.y) * 960)]; };
      return st.places.filter((p: { geo?: string }) => p.geo !== "wide").map((p: { key: string; x: number; y: number; z: number; scale?: number; mirror?: boolean }) => {
        const sc = p.scale ?? 1, pose = poseOf(p.key), arms = pose.arms, AW = armWorld(p, pose, right, cam);
        const hands: Record<string, number[][]> = {}; // [shoulder, elbow, hand] px
        for (const sd of ["l", "r"]) { const a = AW[sd]; if (a) hands[sd] = [px(a.S), px(a.E), px(a.H)]; }
        return { who: whoOf(p.key), key: p.key, mode: pose.mode, seat: pose.seat, mirror: p.mirror, feet: px(new THREE.Vector3(p.x, p.y, p.z)), head: px(new THREE.Vector3(p.x, p.y + 1.55 * sc, p.z)), hands, arms };
      });
    };
    /** locks (pipeline v2, build-order item 2): what the user approved in frames a..b, one record per frame: the layers (shot
     *  ids + dissolve alpha), the lens (position, forward, up, fov) and where each body in frame stands. bugcheck.mjs stores it
     *  once and compares later runs against it, so a fix elsewhere cannot quietly move an approved shot. */
    win.lockSnap = (a: number, b: number) => {
      const r = (v: number, k = 1000) => Math.round(v * k) / k, out: unknown[] = [];
      for (let f = a; f <= Math.min(b, P.TOTAL - 1); f++) {
        const L = P.tl.layersAt(f), id = L[0].id;
        world.update(id, f, cam, scene); cam.updateMatrixWorld(true);
        const fw = cam.getWorldDirection(new THREE.Vector3()), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
        const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
        const frust = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
        const seen = new Map<string, number>(), cast: unknown[] = [];
        for (const p of P.stage(id, f, { pos: cam.position, right }).places as { key: string; geo?: string; x: number; y: number; z: number; scale?: number }[]) {
          if (p.geo === "wide" || !frust.intersectsSphere(new THREE.Sphere(new THREE.Vector3(p.x, p.y + 0.9 * (p.scale ?? 1), p.z), 0.9 * (p.scale ?? 1)))) continue;
          const w = whoOf(p.key), n = seen.get(w) ?? 0; seen.set(w, n + 1);
          cast.push([n ? `${w}#${n}` : w, r(p.x, 100), r(p.y, 100), r(p.z, 100)]);
        }
        out.push({ f, L: L.map((l: { id: number; alpha: number }) => [l.id, r(l.alpha, 100)]), cam: [...cam.position.toArray(), ...fw.toArray(), ...up.toArray(), cam.fov].map((v) => r(v)), cast });
      }
      return out;
    };
    /** the shot (frame span) a note at frame f sits in */
    win.shotSpan = (f: number) => { const s = P.tl.shotAt(f); return [s.a, s.b - 1]; };
    win.__TOTAL = P.TOTAL;
    win.READY = true;
  } catch (e) {
    win.__vhError = e instanceof Error ? e.message + "\n" + e.stack : String(e);
    throw e;
  }
};
