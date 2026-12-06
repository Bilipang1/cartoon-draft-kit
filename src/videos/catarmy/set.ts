// Cat Army's sets for the engine world (moved verbatim from the old catarmy/world.ts 2026-11-11): the Egypt sets
// (egypt.ts), camp / city smoke, the shot-4 arrows + streak, and their per-frame posing (gate doors, pennants, smoke, arrows).
import * as THREE from "three";
import { Kit } from "../../engine/build";
import { ctex } from "../../engine/paint";
import { Pen } from "../../engine/toon";
import { NOINK } from "../../engine/ink";
import { buildEgypt, EgyptRefs } from "./egypt";
import { FLIGHTS, doorOpen, arrowAt } from "./story";

const smokeTex = () => ctex("smoke", 256, 256, (g) => {
  const p = new Pen(g);
  for (const [x, y, r, c] of [[90, 150, 60, "#8f8d96"], [150, 120, 70, "#a3a1aa"], [170, 165, 55, "#8f8d96"], [120, 100, 50, "#b4b2ba"]] as const) p.ell(x, y, r, r * 0.85, c, 0);
});

export type CatSet = { eg: EgyptRefs; smoke: { m: THREE.Mesh; mat: THREE.MeshLambertMaterial; top: [number, number, number]; k: number }[]; arrows: THREE.Group[]; trail: THREE.Mesh };

/** same creation order as the old World constructor: egypt, smoke, (foreground: none in Cat Army), arrows, trail */
export const buildSet = (R: THREE.Object3D, kit: Kit): CatSet => {
    const eg = buildEgypt(R, kit);
    const smoke: CatSet["smoke"] = [];
    // smoke from the camp fires and the city behind the wall
    const smokeT = smokeTex();
    for (const [top, n] of [[[-26, 16, -100], 6], [[30, 14, -130], 6], [[-20, 2, 70], 5]] as const)
      for (let k = 0; k < n; k++) {
        const mat = new THREE.MeshLambertMaterial({ map: smokeT, transparent: true, depthWrite: false });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        m.layers.set(NOINK);
        smoke.push({ m, mat, top: top as unknown as [number, number, number], k: k / n }); R.add(m);
      }
    /** r10 shot 4: two 3D arrows (inked like every prop) and a warm streak behind the flying one (sniper bullet grammar) */
    const arrows: THREE.Group[] = [];
    for (let k = 0; k < FLIGHTS.length; k++) { // 1.15 m: props drawn big, like the refs (the real Egyptian reed arrow was ~0.8 m)
      const g = new THREE.Group(), shaft = new THREE.MeshLambertMaterial({ color: "#c9a06a" }), bronze = new THREE.MeshLambertMaterial({ color: "#d9902e" });
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.0, 8).rotateX(Math.PI / 2).translate(0, 0, -0.55), shaft));
      g.add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8).rotateX(Math.PI / 2).translate(0, 0, -0.03), bronze)); // tip at the origin
      for (const [r, c] of [[0, "#d8473a"], [Math.PI / 3 * 2, "#f4efe2"], [Math.PI / 3 * 4, "#f4efe2"]] as const) {
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.24).translate(0.045, 0, 0).rotateX(Math.PI / 2).translate(0, 0, -0.95).rotateZ(r), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
        g.add(fl);
      }
      g.scale.setScalar(1.6); // r10b: read at a glance (verifier: the ride looked like empty sand)
      g.visible = false; arrows.push(g); R.add(g);
    }
    const tt = ctex("arrowTrail", 64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,200,120,.8)"); gr.addColorStop(1, "rgba(255,210,140,0)"); /* canvas top = v 1 = the end nearest the arrow */ g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
      const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.5, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); });
    const trail = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 2.6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ map: tt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    trail.visible = false; trail.layers.set(NOINK); R.add(trail);
    return { eg, smoke, arrows, trail };
};

export const poseSet = (S: CatSet, id: number, f: number, t: number, cam: THREE.PerspectiveCamera) => {
    // ---- gate doors swing inward, pennants ripple ----
    S.eg.gap.visible = id !== 6; // r14: the laughers' stretch of battlement is open in shot 6
    const open = doorOpen(f);
    S.eg.doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * open * 1.75; });
    for (const fl of S.eg.pennants) {
      const p = fl.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const u = (i % 13) / 12, y = i < 13 ? 0.35 : -0.35;
        p.setXYZ(i, u * 3.2, y * (1 - 0.6 * u) + 0.06 * u * Math.sin(t * 4 - u * 3), 0.3 * u * Math.sin(t * 5 - u * 5 + fl.position.x));
      }
      p.needsUpdate = true;
    }
    for (const sm of S.smoke) {
      const u = (t * 0.08 + sm.k) % 1, sz = 4 + u * 12;
      sm.m.position.set(sm.top[0] - u * 14, sm.top[1] + u * 16 + u * u * 4, sm.top[2] + u * 3);
      sm.m.scale.set(sz, sz, 1); sm.m.quaternion.copy(cam.quaternion);
      sm.mat.opacity = 0.7 * (1 - u) ** 1.2;
    }
    // ---- r10 arrows (shot 4 only): tip at the arrow point, pointing along its flight; stuck ones wobble about the tip ----
    S.trail.visible = false;
    S.arrows.forEach((g, k) => {
      const A = arrowAt(k, f);
      g.visible = id === 4 && A.show;
      if (!g.visible) return;
      g.position.set(...A.pos); g.lookAt(A.pos[0] + A.dir[0], A.pos[1] + A.dir[1], A.pos[2] + A.dir[2]); // +z = flight
      if (A.stuck) { g.rotateX(A.wob); g.rotateY(A.wob * 0.6); }
      if (k === 0 && A.flying) { // the streak trails behind, turned about the shaft to face the lens
        const d = new THREE.Vector3(...A.dir), toCam = cam.position.clone().sub(g.position), n = toCam.sub(d.clone().multiplyScalar(toCam.dot(d))).normalize();
        const x = new THREE.Vector3().crossVectors(n, d);
        S.trail.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, d));
        S.trail.position.copy(g.position).addScaledVector(d, -2.75); S.trail.visible = true;
      }
    });
};

export const auditSky = (S: CatSet): THREE.Object3D[] => [...S.smoke.map((s) => s.m), ...S.eg.pennants];
