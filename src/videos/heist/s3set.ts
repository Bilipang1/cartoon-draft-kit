// Heist scene 3 (+ the lot pieces scene 4 reuses) set pieces, posed per frame. Street/under-local metres (origin shared); the
// flashback train in the yard group.
import * as THREE from "three";
import { goldSled, floorPlate, hugStack, goldTrain, calendar, plantedShovel, Cal } from "./s3props";
import { goldBar, shovel, lantern } from "./props3d";
import { armRig, LIMB, SKINS } from "../../engine/toon";
import { SU, seedOf } from "../../engine/act";
import { HITLER, CJ } from "./people";
import { propTimber, wheelchair, speechScreen } from "./props3d";
import { RAIL_Y } from "./yard";
import { NOINK } from "../../engine/ink";
import { S3, BREACH, VAULT_Y, HUG_STACK, sledS, tunAt, TDIR, TIMBER_AT, SMOKE_LOT, ss, lerp, CHAIR_Y, S4, lotChairAt, lotChairDir, cuffPose, CUFF, LOT_FWD, STUFFED, hitler3At, cjDrag, C_LANT, H_LANT, C_ROPE, hitlerVault, HUG, hugWrap, hugSqueeze, hugCrouch, HUG_BOX } from "./moves";
type V3 = [number, number, number];
import { cuffRing } from "./props3d";
import { camAt, SHOTS, keyOf } from "./story";

/** scene 4: Hawking's chair at the lot gate (the lookout), typing "B…", "Bi…" when the cops ask */
export const LOT_HAWK: [number, number] = [2.3, 13.6];
export const LOT_TYPED: [number, string][] = [[0, ""], [1164, "B"], [1181, "Bi"]];
export const lotTypedAt = (f: number) => LOT_TYPED.filter(([a]) => f >= a).pop()![1];
export type S3Refs = { bars: THREE.Object3D[]; blade: THREE.Group; crack: THREE.Mesh; lamps: THREE.PointLight[]; rope: THREE.Mesh; sled: THREE.Group; plate: THREE.Group; train: THREE.Group; cal: Cal; timber: THREE.Group; chair: THREE.Group; screens: THREE.Object3D[]; dust: THREE.Mesh; cuffs: THREE.Group; glow: THREE.PointLight; hug: { arm: THREE.Mesh; hand: THREE.Mesh }[]; lant: THREE.Group };
/** the dust geyser reaching the lens: 0..1 (1084-1096 in), clearing in scene 4 (1100-1112) */
export const dustAt = (_f: number) => 0; // note #33: the full-frame dust cover is gone ("random useless frame"); the geyser plays in the aerial

export const buildS3 = (street: THREE.Group, yard: THREE.Group): S3Refs => {
  const yaw = Math.atan2(TDIR[0], TDIR[1]);
  const planted = plantedShovel(); planted.position.set(...tunAt(1.6, 0.35, 0)); planted.rotation.y = yaw; street.add(planted);
  const cal = calendar(); cal.g.position.set(...tunAt(18, -0.84, 1.35)); cal.g.rotation.y = yaw + Math.PI / 2; street.add(cal.g);
  const plate = floorPlate(); street.add(plate);
  const stack = hugStack(); stack.position.set(...HUG_STACK); street.add(stack);
  const sled = goldSled(); sled.rotation.y = yaw; street.add(sled);
  const train = goldTrain(); train.rotation.y = Math.PI / 2; train.position.set(-40, RAIL_Y, 0); yard.add(train);
  const timber = propTimber(); timber.scale.setScalar(1.5); street.add(timber);
  const c = wheelchair("all", ""); const scr0 = c.getObjectByName("screen")!; scr0.removeFromParent();
  // note #38: the screen sat 6 cm in front of his card (it read as stuck inside him): on its swing arm out beside his right
  // shoulder (chair-local -x), clear of the body, turned up to his face and out toward the street lenses
  const screens = LOT_TYPED.map(([, w]) => { const s = speechScreen(w); s.position.set(-0.55, 0.3, 0.38); s.rotation.set(-0.62, 0.55, 0); /* note #53: down at lap height, further out and tilted up, so the overhead lens sees its lit face and his leaning card never reaches it */ s.name = "hsLotScreen" + w; c.add(s); return s; });
  c.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry.type === "TubeGeometry" && m.parent === c) { m.geometry.dispose();
    m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.29, 0.24, 0.16), new THREE.Vector3(-0.41, 0.26, 0.26), new THREE.Vector3(-0.52, 0.28, 0.34)]), 20, 0.012, 8); } });
  c.position.set(LOT_HAWK[0], CHAIR_Y, LOT_HAWK[1]); c.rotation.y = Math.atan2(LOT_FWD[0], LOT_FWD[1]); c.name = "hsLotChair"; c.traverse((o) => { o.castShadow = true; }); street.add(c);
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; { const g = cv.getContext("2d")!; const gr = g.createRadialGradient(128, 128, 10, 128, 128, 190); gr.addColorStop(0, "#c8a888"); gr.addColorStop(1, "#8a6a52"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) { const x = (Math.sin(i * 12.9) * 0.5 + 0.5) * 256, y = (Math.sin(i * 78.2) * 0.5 + 0.5) * 256, r = 14 + 26 * (Math.sin(i * 4.1) * 0.5 + 0.5); const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(220,196,170,0.6)"); q.addColorStop(1, "rgba(220,196,170,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const dust = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: true, toneMapped: false, fog: false }));
  dust.renderOrder = 50; dust.frustumCulled = false; dust.layers.set(NOINK); dust.visible = false; dust.name = "hsDustCover"; street.add(dust);
  // note #40: two hinged cuffs + a 4-link chain, posed per frame (poseS3) from moves.cuffPose + the lens
  const cuffs = new THREE.Group(); cuffs.name = "cuffs"; street.add(cuffs);
  for (let i = 0; i < 2; i++) { const c1 = cuffRing(); c1.name = "cuffs" + i; cuffs.add(c1); }
  { const lm = new THREE.MeshStandardMaterial({ color: "#eef2f6", metalness: 0.15, roughness: 0.3, emissive: "#6a7280" }); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.005, 6, 12), lm); l.name = "cuffsLink" + i; l.castShadow = true; cuffs.add(l); } }
  const glow = new THREE.PointLight("#ffc860", 0, 7, 1.5); glow.position.set(HUG_STACK[0] + 0.6, HUG_STACK[1] + 1.9, HUG_STACK[2] + 1.3); street.add(glow); // the gold's warm glow on the hug
  planted.visible = false; cal.g.visible = false; train.visible = false; // note #24: no tunnel fly, no flashback
  // ---- note #24: the bars Hitler stuffs into his mouth / waistband / pockets / arms (posed onto his card each frame), the shovel blade
  // punching up through the vault floor, the crack web spreading round the breach, the two lanterns' lights, the sled's hauling rope
  const bars = STUFFED.map(() => { const b = goldBar(); b.visible = false; street.add(b); return b; });
  const blade = new THREE.Group(); { const sv = shovel(false); sv.rotation.x = Math.PI; blade.add(sv); blade.visible = false; street.add(blade); }
  const ccv = document.createElement("canvas"); ccv.width = ccv.height = 512;
  { const g = ccv.getContext("2d")!; g.strokeStyle = "rgba(20,16,18,1)"; g.lineCap = "round"; let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let k = 0; k < 11; k++) { let x = 256, y = 256, a = (k / 11) * 6.283 + r() * 0.4; g.lineWidth = 11; g.beginPath(); g.moveTo(x, y);
      for (let j = 0; j < 9; j++) { a += (r() - 0.5) * 0.8; x += Math.cos(a) * 26; y += Math.sin(a) * 26; g.lineTo(x, y); g.lineWidth = 11 - j; }
      g.stroke(); } }
  const ctex = new THREE.CanvasTexture(ccv); ctex.colorSpace = THREE.SRGBColorSpace;
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: ctex, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  crack.position.set(BREACH[0], VAULT_Y + 0.025, BREACH[1]); crack.renderOrder = 2; crack.visible = false; crack.name = "hsCrack"; street.add(crack);
  const lamps = [0, 1].map(() => { const L = new THREE.PointLight("#ffb860", 0, 6.5, 1.4); street.add(L); return L; });
  const rope = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: "#c8a870", roughness: 0.9 })); rope.castShadow = true; rope.name = "hsSledRope"; street.add(rope);
  sled.children.filter((o) => (o as THREE.Mesh).geometry?.type === "TubeGeometry").forEach((o) => { o.visible = false; }); // the old fixed rope
  // note #28: Hitler's own arms in 3D for the hug: ink-stick tubes (the card's limb navy, unlit like the drawn limbs) from his card's
  // shoulders round the tower's sides onto its front face, dot hands; the card's drawn arms tuck behind his body meanwhile
  const limbM = new THREE.MeshBasicMaterial({ color: LIMB }), handM = new THREE.MeshBasicMaterial({ color: SKINS[0] });
  const hug = [0, 1].map(() => { const arm = new THREE.Mesh(new THREE.BufferGeometry(), limbM), hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 10), handM);
    arm.visible = hand.visible = false; arm.name = "hsHugArm"; hand.name = "hsHugHand"; street.add(arm, hand); return { arm, hand }; });
  // note #33: CJ sets his lantern down at the portal when he drops the rope (both hands for the ladder)
  const lant = lantern(); lant.visible = false; lant.name = "hsCjLantern"; street.add(lant);
  return { bars, blade, crack, lamps, rope, sled, plate, train, cal, timber, chair: c, screens, dust, cuffs, glow, hug, lant };
};

export const poseS3 = (R: S3Refs, f: number, caveIn: THREE.Group, cam?: THREE.PerspectiveCamera) => {
  // the dust cover: a NOINK plane 0.6 m in front of the lens filling the frame (sized from the frame corners), fading with dustAt
  { const a = dustAt(f); R.dust.visible = !!cam && a > 0.01; if (cam && R.dust.visible) { cam.updateMatrixWorld(); const inv = cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); void inv;
      const at = (x: number, y: number) => new THREE.Vector3(x, y, -1).unproject(cam).sub(cam.position).multiplyScalar(4).add(cam.position);
      const c00 = at(-1, -1), c10 = at(1, -1), c01 = at(-1, 1), mid = at(0, 0); R.dust.position.copy(mid); R.dust.quaternion.copy(cam.quaternion); R.dust.scale.set(c00.distanceTo(c10) * 1.3, c00.distanceTo(c01) * 1.3, 1);
      (R.dust.material as THREE.MeshBasicMaterial).opacity = a; } }
  // ---- the vault break-in: the crack web spreads with the thumps, the blade punches up, the slab bursts (S3.PLATE), flips, lands
  { const k = ss(f, S3.CRACK[0], S3.CRACK[1]), th = S3.THUMPS.reduce((a, t) => a + (f >= t && f < t + 4 ? 1 - (f - t) / 4 : 0), 0);
    R.crack.visible = f >= S3.CRACK[0] && f < S3.DRAG[0]; R.crack.scale.setScalar(0.25 + 0.75 * k + 0.03 * th); }
  { const on = f >= S3.BLADE[0] && f < S3.PLATE + 2, j = Math.max(0, Math.sin((f - S3.BLADE[0]) * 0.9)); R.blade.visible = on;
    R.blade.position.set(BREACH[0] + 0.1, VAULT_Y - 0.95 + 0.85 * ss(f, S3.BLADE[0], S3.BLADE[0] + 3) + 0.12 * j, BREACH[1] - 0.05); R.blade.rotation.z = 0.15 * Math.sin(f * 1.3); }
  { const g = f - S3.PLATE, u = ss(f, S3.PLATE, S3.PLATE + 16), shake = f < S3.PLATE && f >= S3.CRACK[0] ? S3.THUMPS.reduce((a, t) => a + (f >= t && f < t + 5 ? 0.02 * (1 - (f - t) / 5) : 0), 0) : 0;
    R.plate.position.set(lerp(BREACH[0], BREACH[0] - 1.3, u), g < 0 ? VAULT_Y - 0.11 + shake : VAULT_Y - 0.11 + 1.6 * Math.sin(Math.min(1, g / 16) * Math.PI) + 0.11 * u, lerp(BREACH[1], BREACH[1] - 1.0, u)); // flips AWAY from the lens
    R.plate.rotation.set(g < 0 ? 0 : -3.1 * u, 0, g < 0 ? 0 : 0.4 * u); }
  // the sled: mid-tunnel for the drag, at the shaft foot for the climb
  { R.sled.position.set(...tunAt(sledS(f), 0, 0.01)); } // note #33: it stays where they stopped, by the portal
  R.glow.intensity = f >= S3.HUG - 6 && f < S3.DRAG[0] ? 7 : 0;
  // ---- the stuffed bars + lanterns, placed on the cards from the lens (cards stand parallel to the image plane): canvas units -> world
  if (cam) { cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, rl = Math.hypot(e[0], e[2]) || 1, RX = e[0] / rl, RZ = e[2] / rl;
    const lens = (P: V3) => { const lx = cam.position.x - P[0], lz = cam.position.z - P[2], ll = Math.hypot(lx, lz) || 1; return new THREE.Vector3(lx / ll, 0, lz / ll); };
    const onCard = (P: V3, cx: number, cy: number, toward: number): THREE.Vector3 => { const L = lens(P);
      return new THREE.Vector3(P[0] + RX * (cx - 300) * SU + L.x * toward, P[1] + (975 - cy) * SU, P[2] + RZ * (cx - 300) * SU + L.z * toward); };
    const H = hitler3At(f), rig = armRig(HITLER, seedOf(1)), right = new THREE.Vector3(RX, 0, RZ), up = new THREE.Vector3(0, 1, 0);
    const inScene = false; // notes #29/#30: the stuffed bars are drawn on Hitler's card (goldfx.ts), never floating 3D copies
    STUFFED.forEach((st, i) => { const b = R.bars[i]; b.visible = inScene && f >= st.at && !(st.spot === "arms" && f >= S3.DRAG[0]) && !(st.spot === "mouth" && f >= S3.LOT); if (!b.visible) return;
      const L = lens(H), y0 = st.spot === "mouth" ? rig.chin - 0.1 * rig.HH : st.spot === "waist" ? rig.hipY - 0.02 * rig.HH : st.spot === "pocket" ? rig.chin + 0.42 * rig.HH : rig.chin + 0.62 * rig.HH;
      const pop = Math.max(0, 1 - (f - st.at) / 5), pos = onCard(H, 300 + st.dx * rig.HH, y0 + st.dy * rig.HH, st.spot === "mouth" ? 0.1 : st.spot === "arms" ? 0.2 : 0.0);
      // long axis: across him (mouth, arms) or standing up out of the waistband / pocket, leaned toward the lens so its lower half
      // goes behind the card plane (the card draws over it = tucked in)
      let ax: THREE.Vector3;
      if (st.spot === "mouth" || st.spot === "arms") ax = right.clone().applyAxisAngle(L, st.roll);
      else { const tilt = st.spot === "waist" ? 0.62 : 0.5; ax = up.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(L, Math.sin(tilt)).applyAxisAngle(L, st.roll).normalize(); }
      const side = new THREE.Vector3().crossVectors(ax, st.spot === "mouth" || st.spot === "arms" ? L : right).normalize(), ay = new THREE.Vector3().crossVectors(side, ax).normalize();
      b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, ay, new THREE.Vector3().crossVectors(ax, ay)));
      b.position.copy(pos).addScaledVector(up, 0.06 * pop); b.scale.setScalar(st.spot === "pocket" ? 0.8 : st.spot === "mouth" ? 0.72 : 1); });
    // lanterns (drag + the shaft foot): CJ's in his left fist, Hitler's in his right; the light sits in the globe ~0.24 m under the fist
    const dragOn = f >= S3.DRAG[0] && f < S3.CAVE + 4, C = cjDrag(f), crig = armRig(CJ, seedOf(3));
    const handOn = (P: V3, rg: ReturnType<typeof armRig>, side: 1 | -1, h: [number, number]) => { const S = rg.S(side); return onCard(P, S[0] + side * Math.abs(h[0]) * rg.HH, S[1] + h[1] * rg.HH, 0.04); };
    const lc = handOn(C, crig, -1, C_LANT), lh = handOn(H, rig, 1, H_LANT);
    const LANT_DOWN = new THREE.Vector3(...tunAt(0.15, -0.75, 0)); R.lant.visible = f >= S3.LOT && f < S3.CAVE + 40; R.lant.position.copy(LANT_DOWN);
    R.lamps[0].visible = dragOn; R.lamps[0].intensity = 3.2 + 0.25 * Math.sin(f * 0.9); if (f < S3.LOT) R.lamps[0].position.copy(lc).addScaledVector(up, -0.24); else R.lamps[0].position.copy(LANT_DOWN).add(new THREE.Vector3(0, 0.22, 0));
    R.lamps[1].visible = dragOn; R.lamps[1].intensity = 3.2 + 0.25 * Math.sin(f * 1.1 + 2); R.lamps[1].position.copy(lh).addScaledVector(up, -0.24);
    // the hauling rope: from the sled's front lip to CJ's fist over his right shoulder, sagging a little
    R.rope.visible = f >= S3.DRAG[0] && f < S3.CAVE + 40; if (R.rope.visible && f >= S3.LOT) { const a = new THREE.Vector3(...tunAt(sledS(f) - 0.8, 0, 0.1)), k = ss(f, S3.LOT, S3.LOT + 5), h0 = handOn(cjDrag(S3.LOT), crig, 1, C_ROPE), h1 = new THREE.Vector3(...tunAt(-0.15, -0.35, 0.03)), h = h0.clone().lerp(h1, k), m = a.clone().lerp(h, 0.5).add(new THREE.Vector3(0, -0.12 * (1 - k), 0));
      if (k < 1 || !R.rope.userData.down) { R.rope.geometry.dispose(); R.rope.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, h]), 20, 0.016, 6); R.rope.userData.down = k >= 1; } }
    else if (R.rope.visible) { R.rope.userData.down = false; const a = new THREE.Vector3(...tunAt(sledS(f) - 0.8, 0, 0.1)), h = handOn(C, crig, 1, C_ROPE), m = a.clone().lerp(h, 0.5).add(new THREE.Vector3(0, -0.12, 0));
      R.rope.geometry.dispose(); R.rope.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, h]), 20, 0.016, 6); } }
  // ---- note #28: the hug arms (869-897), from the card's shoulders (crouch-dropped) round the tower's sides onto its front face
  { const on = f >= HUG.WRAP[0] && f < HUG.OPEN[1] && !!cam; R.hug.forEach((h) => { h.arm.visible = h.hand.visible = on; });
    if (on && cam) { cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, rl = Math.hypot(e[0], e[2]) || 1, RX = e[0] / rl, RZ = e[2] / rl, H = hitlerVault(f), rig = armRig(HITLER, seedOf(1));
      const drop = (hugCrouch(f) * rig.HH) / 3, w = Math.max(0, hugWrap(f)), sq = hugSqueeze(f), T = HUG_STACK, top = T[1] + HUG_BOX.top;
      const W = (cx: number, cy: number) => new THREE.Vector3(H[0] + RX * (cx - 300) * SU, H[1] + (975 - cy) * SU, H[2] + RZ * (cx - 300) * SU);
      ([-1, 1] as const).forEach((side, i) => { const S = rig.S(side), sh = W(S[0], S[1] + drop);
        // open: where the card's flung arms had their hands (hugArms in cast.ts: 1.0 HH out, 0.3 HH down); wrapped: on the front face
        const open = W(S[0] + side * 1.0 * rig.HH, S[1] + 0.3 * rig.HH + drop), sx = side * RX >= 0 ? 1 : -1; // which side of the tower (world x) this arm goes round
        const hand = new THREE.Vector3(T[0] + sx * (0.17 - 0.025 * sq), top - 0.13 - 0.02 * sq + 0.015 * Math.sin(f * 0.9 + i * 2), T[2] + HUG_BOX.hz + 0.035);
        const elbW = new THREE.Vector3(T[0] + sx * (HUG_BOX.hx + 0.075 - 0.02 * sq), top - 0.24, T[2] - 0.02), elbO = sh.clone().lerp(open, 0.5).add(new THREE.Vector3(0, -0.06, 0));
        const Pn = open.clone().lerp(hand, w), En = elbO.clone().lerp(elbW, Math.min(1, w)).add(new THREE.Vector3(sx * 0.12 * Math.sin(Math.min(1, w) * Math.PI), 0.04 * Math.sin(Math.min(1, w) * Math.PI), 0));
        const g = R.hug[i]; g.arm.geometry.dispose(); g.arm.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([sh, sh.clone().lerp(En, 0.55), En, En.clone().lerp(Pn, 0.5), Pn]), 24, 0.017, 7); g.hand.position.copy(Pn); }); } }
  // the brace timber across the shaft mouth; Big Smoke yanks it out (1066-1074) and drops it beside him
  { const y = ss(f, S3.YANK - 3, S3.YANK + 5), drop = ss(f, S3.YANK + 5, S3.YANK + 14); R.timber.position.set(lerp(TIMBER_AT[0], SMOKE_LOT[0] + 0.5, y), lerp(0.25, 1.05, y) - 0.8 * drop, lerp(TIMBER_AT[2], SMOKE_LOT[1] + 0.15, y));
    R.timber.rotation.set(lerp(1.45, 0.4, y) + 1.1 * drop, lerp(1.2, 0.6, y), 0.2 * drop); }
  // the cave-in: the lumps drop down the shaft (1072-1088)
  caveIn.visible = f >= S3.CAVE && f < 2400; const fall = 1 - ss(f, S3.CAVE, S3.CAVE + 16);
  caveIn.children.forEach((c, i) => { c.userData.y0 ??= c.position.y; c.position.y = Math.min(c.userData.y0 + fall * (2.5 + (i % 3)), -0.6); });
  // the lot chair's screen
  const w = lotTypedAt(f); R.screens.forEach((s) => { s.visible = s.name === "hsLotScreen" + w; });
  { const [x, z] = lotChairAt(f), d = lotChairDir(f); R.chair.position.set(x, CHAIR_Y, z); R.chair.rotation.y = Math.atan2(d[0], d[1]);
    R.cuffs.visible = f >= CUFF.SHOW && lotId() > 0; if (R.cuffs.visible) poseCuffs(R.cuffs, f); }
};

/** note #40: the cuffs each frame: both rings face the lens (they read as rings round the drawn wrists), each turned so its lock
 *  box points along the chain to the other; the jaw swings shut on its click; the chain links strung between the lock boxes */
let LOT_ID_: number | null = null; const lotId = () => (LOT_ID_ ??= SHOTS.findIndex((s) => keyOf(s.id) === "dragLot") + 1);
const _q = new THREE.Quaternion(), _v = new THREE.Vector3();
const poseCuffs = (G: THREE.Group, f: number) => {
  const c = camAt(lotId(), f), dx = c.look[0] - c.pos[0], dz = c.look[2] - c.pos[2], l = Math.hypot(dx, dz) || 1, P = cuffPose(f, [-dz / l, dx / l]);
  const cam = new THREE.Vector3(c.pos[0], c.pos[1], c.pos[2]), pts = [P.a, P.b].map((p) => new THREE.Vector3(p[0], p[1], p[2])), jaws = [P.jawA, P.jawB];
  const box: THREE.Vector3[] = []; 
  pts.forEach((p, i) => { const g = G.getObjectByName("cuffs" + i)!, other = pts[1 - i]; g.position.copy(p); g.quaternion.identity(); g.lookAt(cam);
    _q.copy(g.quaternion).invert(); _v.copy(other).sub(p).applyQuaternion(_q); g.rotateZ(Math.atan2(_v.y, _v.x));
    g.getObjectByName("jaw")!.rotation.z = jaws[i]; g.updateMatrix(); box.push(new THREE.Vector3(0.08, -0.006, 0).applyMatrix4(g.matrix)); });
  for (let k = 0; k < 4; k++) { const m = G.getObjectByName("cuffsLink" + k) as THREE.Mesh, u = (k + 0.5) / 4, q = box[0].clone().lerp(box[1], u);
    q.y -= 0.025 * Math.sin(u * Math.PI) * Math.min(1, box[0].distanceTo(box[1]) / 0.1); m.position.copy(q); m.lookAt(k % 2 ? cam : box[1]); }
};
