// Longyearbyen: the story's other places (PLAN_v1 shots 6-21). Real-world refs: Svalbard Lufthavn terminal (low grey
// terminal, blue SAS-style tail), Longyearbyen sykehus (long pale-yellow two-storey block), the hillside cemetery of
// white wooden crosses, the red-bordered polar-bear sign "Gjelder hele Svalbard", an Indian roadside sugarcane-juice cart.
// Text only on in-world signs. Far-off sets (India, classroom) sit on their own ground patches out at sea.
import * as THREE from "three";
import { Batch, V, lam, boxGeo, quad, tri } from "../../engine/build";
import { ctex, rng } from "../../engine/paint";
import { at } from "../../engine/dress";
import { NOINK } from "../../engine/ink";
import { lyHouse } from "./set";
import { ASSETS } from "./assets";
import { fittedCopy } from "../pudding/env";

const TAU = Math.PI * 2;
export const AIRPORT = { x: 150, z: 70 };
export const SHOP = { x: -17, z: 46 };
export const HOSPITAL = { x: 19, z: 52 };
export const BEARSIGN = { x: 5.6, z: 78 };
export const CEMETERY = { x: -70, z: -30 };
export const INDIA = { x: 2400, z: 0 };
export const ROOM = { x: -2400, z: 0 };
export const SQUARE = { x: 0, z: 40 };

const signTex = (key: string, lines: string[], bg: string, fg: string, w = 1024, h = 256) => ctex(key, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = fg; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((l, i) => { const big = i === 0; g.font = `${big ? 900 : 700} ${big ? h * 0.42 / Math.max(1, lines.length * 0.75) : h * 0.2}px Arial`; g.fillText(l, w / 2, lines.length === 1 ? h / 2 : h * (0.38 + 0.36 * i)); });
});
/** a readable in-world sign: unlit face (side light turns painted signs grey), wooden frame, on posts or a wall */
export const sign = (R: THREE.Object3D, b: Batch, x: number, y: number, z: number, yaw: number, w: number, h: number, key: string, lines: string[], bg: string, fg: string, posts = true) => {
  const wood = lam("plSignWood", () => ({ color: "#4a3d36" }));
  if (posts) for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.14, y + h / 2, 0.14).translate(s * (w / 2 - 0.25), (y + h / 2) / 2, -0.06), wood, at(x, 0, z, yaw));
  b.add(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.08).translate(0, y, -0.06), wood, at(x, 0, z, yaw));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signTex(key, lines, bg, fg, 1024, Math.round(1024 * h / w)) }));
  m.position.set(x, y, z); m.rotation.y = yaw; R.add(m); return m;
};

// ---------- the airport: terminal, runway, a parked twin-jet ----------
export const planeMesh = () => {
  const g = new THREE.Group(), white = lam("plPlaneW", () => ({ color: "#f1f3f6" })), blue = lam("plPlaneB", () => ({ color: "#1f3f7a" })), grey = lam("plPlaneG", () => ({ color: "#9aa3b2" }));
  const add = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.CylinderGeometry(1.0, 1.0, 22, 18).rotateZ(Math.PI / 2), white);
  add(new THREE.SphereGeometry(1.0, 18, 12, 0, TAU, 0, Math.PI / 2).rotateZ(-Math.PI / 2).translate(11, 0, 0), white);
  add(new THREE.ConeGeometry(1.0, 4, 18).rotateZ(Math.PI / 2).translate(-13, 0.25, 0), white);
  add(new THREE.BoxGeometry(5, 0.22, 22).translate(0.5, -0.35, 0), grey);
  add(new THREE.BoxGeometry(2.4, 0.18, 7).translate(-13.5, 0.6, 0), grey);
  const tail = add(new THREE.BoxGeometry(3.4, 4.2, 0.22).translate(-13.6, 2.6, 0), blue); tail.rotation.z = 0;
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.55, 0.55, 2.6, 14).rotateZ(Math.PI / 2).translate(1.8, -0.9, s * 4.2), grey);
  add(new THREE.BoxGeometry(22.2, 0.35, 2.02).translate(0, -0.1, 0), blue); // cheat line
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.42, 0.36, 0.05).translate(8 - i * 1.4, 0.35, s * 1.0), lam("plWin", () => ({ color: "#2b3a5a" })));
  for (const [px, pz] of [[8, 0], [0, 3.2], [0, -3.2]]) add(new THREE.CylinderGeometry(0.28, 0.28, 0.25, 12).rotateX(Math.PI / 2).translate(px, -1.6, pz), lam("plTyre", () => ({ color: "#2a2b30" })));
  return g;
};
const airport = (R: THREE.Object3D, b: Batch) => {
  const { x, z } = AIRPORT, wall = lam("plTerm", () => ({ color: "#c9ced6" })), glass = lam("plGlass", () => ({ color: "#5c7398" })), dark = lam("plTermD", () => ({ color: "#3b4252" }));
  b.add(boxGeo(V(x - 18, 0, z - 8), V(x + 18, 5.2, z + 8)), wall);
  b.add(boxGeo(V(x - 18.4, 5.2, z - 8.4), V(x + 18.4, 5.7, z + 8.4)), dark);
  for (let i = 0; i < 10; i++) b.add(boxGeo(V(x - 16 + i * 3.4, 1.2, z + 8), V(x - 14 + i * 3.4, 4.2, z + 8.05)), glass);
  b.add(boxGeo(V(x - 1.8, 0, z + 8), V(x + 1.8, 3.2, z + 8.06)), glass);
  sign(R, b, x, 6.6, z + 8.5, 0, 12, 1.4, "plAirSign", ["SVALBARD LUFTHAVN"], "#1f3f7a", "#f6f4ee", false);
  passportGate(R, b, x + 1.5, z + 12.5);
  b.add(new THREE.PlaneGeometry(400, 34).rotateX(-Math.PI / 2).translate(x, 0.04, z - 40), lam("plRunway", () => (ASSETS.road ? { map: (() => { const t = ASSETS.road!.clone(); t.repeat.set(40, 4); t.needsUpdate = true; return t; })() } : { color: "#bfc6d2" })));
  for (let i = -18; i < 18; i++) b.add(new THREE.PlaneGeometry(6, 0.6).rotateX(-Math.PI / 2).translate(x + i * 11, 0.06, z - 40), lam("plStripe", () => ({ color: "#f3f5f8" })));
  const node = (n: string) => ASSETS.airport?.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(n));
  const kit = (n: string, px: number, pz: number, yaw = 0) => { const s = node(n); if (!s) return; const o = fittedCopy(s, { k: 1, drop: /COLLIDERS/, opaque: true }); o.position.set(px, 0, pz); o.rotation.y = yaw; R.add(o); };
  kit("04.Hangar", x - 70, z - 18); kit("03.AirplaneStairs", x + 22, z - 14, Math.PI / 2); kit("20.PassengerBus", x - 26, z + 16, 0.2);
  kit("21.1.BaggageTruck", x + 12, z + 15, 0.3); kit("21.2.BaggageTruck", x + 16, z + 17, 0.3);
  if (ASSETS.tower) { const t = fittedCopy(ASSETS.tower, { h: 24 }); t.position.set(x + 34, 0, z + 2); R.add(t); }
  let p: THREE.Object3D;
  if (ASSETS.a340) { p = new THREE.Group(); const a = fittedCopy(ASSETS.a340, { len: 42 }); a.position.y = -1.9; p.add(a); } else p = planeMesh();
  p.position.set(x + 30, 1.9, z - 20); p.rotation.y = Math.PI * 0.1; R.add(p);
  return p;
};

/** the passport check in front of the terminal, standing OPEN (no visa needed): a glass booth, its barrier arm raised */
export const GATE = { dx: 1.5, dz: 12.5 };
const passportGate = (R: THREE.Object3D, b: Batch, x: number, z: number) => {
  const frame = lam("plBoothF", () => ({ color: "#2b3140" })), glass = lam("plBoothG", () => ({ color: "#8fb0d6" })), roof = lam("plBoothR", () => ({ color: "#1f3f7a" }));
  b.add(boxGeo(V(x - 3.2, 0, z - 0.8), V(x - 1.4, 0.95, z + 0.8)), frame); // desk
  b.add(boxGeo(V(x - 3.2, 0.95, z - 0.8), V(x - 1.4, 2.35, z + 0.8)), glass);
  b.add(boxGeo(V(x - 3.35, 2.35, z - 0.95), V(x - 1.25, 2.6, z + 0.95)), roof);
  b.add(boxGeo(V(x - 1.35, 0, z - 0.12), V(x - 1.05, 1.1, z + 0.12)), frame); // barrier post
  const stripes = ctex("plBarrier", 512, 32, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f6f4ee" : "#d8332f"; g.fillRect(i * 64, 0, 64, 32); } });
  const arm = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 0.08).translate(1.7, 0, 0), new THREE.MeshLambertMaterial({ map: stripes }));
  arm.position.set(x - 1.2, 1.05, z); arm.rotation.z = 1.25; R.add(arm); // raised: the way is open
  // a green lamp on the booth roof: go
  const go = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: "#3ee07a", toneMapped: false })); go.position.set(x - 2.3, 2.78, z); R.add(go);
};

// ---------- town places: the shop, the hospital, the polar-bear sign, the cemetery ----------
const shop = (R: THREE.Object3D, b: Batch) => {
  const { x, z } = SHOP;
  if (ASSETS.trolley) { const t = fittedCopy(ASSETS.trolley, { h: 1.05 }); t.position.set(x + 10.6, 0, z + 1.2); t.rotation.y = -0.6; R.add(t); }
  lyHouse(b, x, z, Math.PI / 2, 12, 16, 5.6, 4, 2);
  sign(R, b, x + 8.06, 4.6, z, Math.PI / 2, 6.5, 1.0, "plShop", ["SVALBARDBUTIKKEN"], "#b8433a", "#f6f4ee", false);
  sign(R, b, x + 11.0, 1.9, z + 4.2, Math.PI / 2, 3.0, 1.4, "plTaxFree", ["TAX FREE", "0 % VAT"], "#2e9a63", "#f6f4ee");
  // crates of goods outside the door, each with a bright label
  const r = rng(9); for (let i = 0; i < 6; i++) {
    const cx = x + 9.2 + (i % 2) * 0.9, cz = z - 3.0 + Math.floor(i / 2) * 0.9, h = 0.45 + r() * 0.3;
    b.add(boxGeo(V(cx - 0.4, 0, cz - 0.4), V(cx + 0.4, h, cz + 0.4)), lam("plCrate" + (i % 3), () => ({ color: ["#c99a5a", "#b8834a", "#d9a76a"][i % 3] })));
    b.add(boxGeo(V(cx - 0.3, h, cz - 0.3), V(cx + 0.3, h + 0.28, cz + 0.3)), lam("plGood" + (i % 4), () => ({ color: ["#2f5e9e", "#d8433b", "#e2ae45", "#6f9a55"][i % 4] })));
  }
};
const hospital = (R: THREE.Object3D, b: Batch) => {
  const { x, z } = HOSPITAL;
  lyHouse(b, x, z, -Math.PI / 2, 11, 24, 6.2, 1, 2);
  sign(R, b, x - 12.06, 5.3, z, -Math.PI / 2, 4.4, 1.0, "plHosp", ["SYKEHUS"], "#f6f4ee", "#b8433a", false);
  const cross = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: ctex("plCross", 128, 128, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#d8332f"; g.fillRect(44, 12, 40, 104); g.fillRect(12, 44, 104, 40); }) }));
  cross.position.set(x - 12.07, 5.3, z - 3.2); cross.rotation.y = -Math.PI / 2; R.add(cross);
};
const bearSignTex = () => ctex("plBearSign", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); g.lineJoin = "round";
  const tri = (r: number) => { g.beginPath(); g.moveTo(256, 256 - r); g.lineTo(256 + r * 0.95, 256 + r * 0.62); g.lineTo(256 - r * 0.95, 256 + r * 0.62); g.closePath(); };
  g.fillStyle = "#c9372e"; tri(240); g.fill(); g.fillStyle = "#fbfaf6"; tri(178); g.fill();
  g.save(); g.translate(262, 352); g.scale(0.34, 0.34); g.fillStyle = "#1c1f1e"; bearPath(g); g.fill(); g.restore();
});
/** the polar bear silhouette, side view facing left, feet on y = 0 (canvas units ~ 900 wide) */
export const bearPath = (g: CanvasRenderingContext2D) => {
  g.beginPath();
  g.moveTo(-170, -110); g.bezierCurveTo(-120, -90, 150, -85, 290, -100); g.bezierCurveTo(360, -110, 392, -200, 352, -272);
  g.bezierCurveTo(322, -322, 200, -332, 80, -322); g.bezierCurveTo(-20, -314, -120, -302, -190, -272); g.bezierCurveTo(-250, -246, -300, -216, -340, -206);
  g.bezierCurveTo(-382, -200, -420, -190, -450, -170); g.bezierCurveTo(-470, -160, -468, -140, -448, -134); g.bezierCurveTo(-410, -128, -370, -140, -340, -150);
  g.bezierCurveTo(-300, -150, -250, -140, -220, -130); g.closePath();
  for (const [x0, x1, top] of [[-244, -168, -170], [-150, -86, -150], [190, 262, -170], [230, 306, -230]] as [number, number, number][]) { g.moveTo(x0, top); g.lineTo(x1, top); g.lineTo(x1, 0); g.lineTo(x0, 0); g.closePath(); }
};
const bearSign = (R: THREE.Object3D, b: Batch) => {
  const { x, z } = BEARSIGN;
  b.add(new THREE.CylinderGeometry(0.06, 0.06, 3.0, 8).translate(0, 1.5, -0.04), lam("plPost", () => ({ color: "#8b9097" })), at(x, 0, z));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: bearSignTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  m.position.set(x, 2.85, z); m.rotation.y = Math.PI; R.add(m);
  sign(R, b, x, 1.75, z - 0.01, Math.PI, 1.3, 0.45, "plGjelder", ["Gjelder hele", "Svalbard"], "#f4f1e7", "#2a2d35", false);
};
const cemetery = (R: THREE.Object3D, b: Batch) => {
  const { x, z } = CEMETERY, cross = lam("plCrossW", () => ({ color: "#f4f2ec" }));
  // the slope: a tilted snow mound the crosses stand on, rows climbing it
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, Math.PI / 2).scale(34, 7, 22);
  b.add(hill, lam("lySnowM", () => ({ color: "#eef2f7" })), at(x, -3, z));
  const r = rng(4);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
    const cx = x - 9 + i * 3.3 + r() * 0.5, cz = z + 12 - row * 4.2;
    const dy = Math.max(0, 7 * Math.sqrt(Math.max(0, 1 - ((cx - x) / 34) ** 2 - ((cz - z) / 22) ** 2)) - 3) - 0.05;
    b.add(boxGeo(V(cx - 0.07, dy, cz - 0.07), V(cx + 0.07, dy + 1.5, cz + 0.07)), cross);
    b.add(boxGeo(V(cx - 0.45, dy + 1.0, cz - 0.06), V(cx + 0.45, dy + 1.16, cz + 0.06)), cross);
  }
  for (let i = -6; i <= 6; i++) b.add(boxGeo(V(x + i * 1.6 - 0.05, 0, z + 17.5), V(x + i * 1.6 + 0.05, 1.1, z + 17.6)), lam("plFence", () => ({ color: "#5a4a3e" })));
  b.add(boxGeo(V(x - 10, 0.9, z + 17.5), V(x + 10, 1.0, z + 17.6)), lam("plFence", () => ({ color: "#5a4a3e" })));
  sign(R, b, x + 1.5, 1.6, z + 18.3, 0, 2.6, 0.9, "plClosed", ["STENGT", "NO NEW GRAVES"], "#f6f4ee", "#b8433a");
};

// ---------- India (shot 8): a Bodo village lane in Assam, the sugarcane-juice cart at its roadside ----------
// Refs (rural Bodoland): low plastered houses painted cream / ochre / pale green / sky blue, corrugated tin gable roofs,
// a front verandah on posts, areca-nut palms and banana plants between the houses, a laterite lane. The cart: a painted
// wooden box on two spoked wheels, the steel crusher with its big flywheel + handle, a bundle of cane, a glass of juice.
export const CART = { x: INDIA.x + 3.0, z: 9 };
const tex = (t: THREE.Texture | undefined, rx: number, ry: number) => t ? (() => { const c = t.clone(); c.repeat.set(rx, ry); c.needsUpdate = true; return c; })() : undefined;
const bodoHouse = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, col: string, k: number) => {
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), h = 2.7, hw = w / 2, hd = d / 2, rise = 1.25;
  const wall = lam("bvWall" + k, () => ({ color: col, ...(ASSETS.plaster ? { map: tex(ASSETS.plaster, 1, 1) } : {}) }));
  const tin = lam("bvTin" + (k % 2), () => ({ color: k % 2 ? "#c9ccd2" : "#b9866a", side: THREE.DoubleSide, ...(ASSETS.tin ? { map: tex(ASSETS.tin, 2, 1) } : {}) }));
  const wood = lam("bvWood", () => ({ color: "#8a6a4e", ...(ASSETS.planks ? { map: tex(ASSETS.planks, 1, 1) } : {}) }));
  const plinth = lam("bvPlinth", () => ({ color: "#b9a58c" }));
  b.add(boxGeo(V(-hw, 0, -hd), V(hw, 0.35, hd)), plinth, m); // raised mud plinth
  b.add(boxGeo(V(-hw, 0.35, -hd), V(hw, h, hd)), wall, m);
  // gable ends + the tin roof (ridge along local x), the front slope running down over the verandah (+z)
  for (const s of [-1, 1]) b.add(tri(V(s * hw, h, hd), V(s * hw, h, -hd), V(s * hw, h + rise, 0)), wall, m);
  b.add(quad(V(-hw - 0.4, h - 0.15, -hd - 0.5), V(hw + 0.4, h - 0.15, -hd - 0.5), V(hw + 0.4, h + rise, 0), V(-hw - 0.4, h + rise, 0)), tin, m);
  b.add(quad(V(hw + 0.4, h - 0.45, hd + 1.4), V(-hw - 0.4, h - 0.45, hd + 1.4), V(-hw - 0.4, h + rise, 0), V(hw + 0.4, h + rise, 0)), tin, m);
  for (const px of [-hw + 0.3, -hw / 3, hw / 3, hw - 0.3]) b.add(boxGeo(V(px - 0.07, 0.3, hd + 1.2), V(px + 0.07, h - 0.4, hd + 1.34)), wood, m); // verandah posts
  b.add(boxGeo(V(-hw, 0, hd), V(hw, 0.3, hd + 1.4)), plinth, m);
  b.add(boxGeo(V(-0.5, 0.35, hd), V(0.5, 2.2, hd + 0.04)), wood, m); // door
  for (const wx of [-hw * 0.6, hw * 0.6]) { b.add(boxGeo(V(wx - 0.45, 1.1, hd), V(wx + 0.45, 1.9, hd + 0.03)), lam("bvWin", () => ({ color: "#3b4a5c" })), m); b.add(boxGeo(V(wx - 0.55, 1.0, hd + 0.03), V(wx + 0.55, 1.08, hd + 0.08)), wood, m); }
};
const arecaPalm = (b: Batch, x: number, z: number, h: number, r: () => number) => {
  const trunk = lam("bvTrunk", () => ({ color: "#9a8f7a" })), leaf = lam("bvFrond", () => ({ color: "#4f8a3a", side: THREE.DoubleSide }));
  b.add(new THREE.CylinderGeometry(0.11, 0.15, h, 8).translate(0, h / 2, 0), trunk, at(x, 0, z));
  for (let i = 0; i < 9; i++) { // drooping fronds: long narrow leaves arching out of the crown
    const a = (i / 9) * Math.PI * 2 + r() * 0.3, L = 2.4 + r() * 0.6, g = new THREE.PlaneGeometry(L, 0.42, 6, 1), p = g.getAttribute("position");
    for (let k = 0; k < p.count; k++) { const u = (p.getX(k) + L / 2) / L; p.setXYZ(k, u * L, -0.9 * u * u + 0.3 * u, p.getY(k) * (1 - 0.7 * u)); }
    g.computeVertexNormals(); b.add(g, leaf, new THREE.Matrix4().makeRotationY(a).setPosition(x, h, z));
  }
};
const banana = (b: Batch, x: number, z: number, r: () => number) => {
  const leaf = lam("bvBanana", () => ({ color: "#6fae45", side: THREE.DoubleSide }));
  b.add(new THREE.CylinderGeometry(0.12, 0.16, 1.6, 8).translate(0, 0.8, 0), lam("bvBStem", () => ({ color: "#8fae5a" })), at(x, 0, z));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + r(), g = new THREE.PlaneGeometry(1.7, 0.55).translate(0.85, 0, 0).rotateX(-Math.PI / 2).rotateZ(0.35 + r() * 0.3); b.add(g, leaf, new THREE.Matrix4().makeRotationY(a).setPosition(x, 1.55, z)); }
};
const juiceCart = (R: THREE.Object3D, b: Batch) => {
  const { x, z } = CART, paint = lam("plCart", () => ({ color: "#2f8a5a", ...(ASSETS.planks ? { map: tex(ASSETS.planks, 1, 1) } : {}) }));
  const steel = lam("plSteel", () => ({ color: "#c3c8d0" })), dark = lam("plWheel", () => ({ color: "#3a2a22" })), red = lam("plFly", () => ({ color: "#d8433b" }));
  b.add(boxGeo(V(x - 1.3, 0.62, z - 0.6), V(x + 1.3, 1.12, z + 0.6)), paint); // the box
  b.add(boxGeo(V(x - 1.36, 1.12, z - 0.66), V(x + 1.36, 1.17, z + 0.66)), steel); // steel top
  for (const s of [-1, 1]) { // two spoked cart wheels
    const wm = at(x + s * 0.75, 0.48, z + 0.68);
    b.add(new THREE.TorusGeometry(0.44, 0.045, 6, 28), dark, wm);
    for (let i = 0; i < 6; i++) b.add(new THREE.BoxGeometry(0.03, 0.86, 0.03).rotateZ((i * Math.PI) / 6), dark, wm);
  }
  b.add(boxGeo(V(x + 0.15, 1.17, z - 0.35), V(x + 0.85, 1.75, z + 0.25)), steel); // crusher housing
  const fly = at(x + 0.5, 1.95, z + 0.33); // the big flywheel on the crusher's face, with its crank handle
  b.add(new THREE.TorusGeometry(0.42, 0.04, 6, 32), red, fly);
  for (let i = 0; i < 4; i++) b.add(new THREE.BoxGeometry(0.035, 0.84, 0.035).rotateZ((i * Math.PI) / 4), red, fly);
  b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8).rotateX(Math.PI / 2).translate(0.3, 0.3, 0.15), steel, fly);
  for (let i = 0; i < 9; i++) b.add(new THREE.CylinderGeometry(0.04, 0.045, 2.4, 6).rotateZ(1.25 + i * 0.015).translate(x - 0.65, 1.32 + i * 0.05, z - 0.42 + i * 0.07), lam("plCane" + (i % 3 ? "A" : "B"), () => ({ color: i % 3 ? "#a9c254" : "#8a9a3a" })));
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.2, 16), new THREE.MeshLambertMaterial({ color: "#b9d64a" })); glass.position.set(x - 0.35, 1.27, z + 0.38); R.add(glass);
  // the price tag over the cart, on a thin pole: only the number and the tax
  b.add(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6).translate(x - 1.15, 1.75, z + 0.5), lam("plPost", () => ({ color: "#8b9097" })));
  sign(R, b, x - 0.62, 2.3, z + 0.52, 0, 1.15, 0.44, "plJuiceSign", ["₹30 + GST"], "#f6e7b8", "#b8433a", false);
};
const india = (R: THREE.Object3D, b: Batch) => {
  const { x } = INDIA, r = rng(17);
  b.add(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2).translate(x, 0.08, 0), lam("plDust", () => (ASSETS.dust ? { map: tex(ASSETS.dust, 140, 140) } : { color: "#d9b88f" }))); // wide enough that the sea never shows
  b.add(new THREE.PlaneGeometry(4.2, 60).rotateX(-Math.PI / 2).translate(x, 0.1, -10), lam("plLane", () => ({ color: "#e2d6c6", ...(ASSETS.dust ? { map: tex(ASSETS.dust, 2, 28) } : {}) }))); // the trodden lane
  const cols = ["#efe3c4", "#e6b866", "#bcd6a8", "#a9cbe0", "#f0d2b0", "#d9c2e0"];
  for (const s of [-1, 1]) for (let i = 0, z = 10; i < 6; i++) {
    const w = 6.5 + r() * 1.5, d = 4.6 + r() * 0.8;
    bodoHouse(b, x + s * (6.2 + d / 2), z, s < 0 ? Math.PI / 2 : -Math.PI / 2, w, d, cols[(i * 2 + (s > 0 ? 1 : 0)) % cols.length], i + (s > 0 ? 6 : 0));
    arecaPalm(b, x + s * (4.6 + r() * 1.2), z - w / 2 - 0.9, 8 + r() * 3.5, r); arecaPalm(b, x + s * (11 + r() * 3), z - 1, 9 + r() * 3, r);
    if (i % 2 === 0) banana(b, x + s * (4.3 + r() * 0.5), z + w / 2 - 0.6, r);
    z -= w + 2.4 + r() * 1.5;
  }
  for (let i = 0; i < 14; i++) arecaPalm(b, x - 30 + i * 4.4 + r() * 2, -68 - r() * 10, 10 + r() * 4, r); // the palm line closing the lane
  juiceCart(R, b);
};

// ---------- the classroom (shot 15): a desk lamp as the sun, the school globe tilted 23.5° ----------
const LL: [number, number][][] = [ // rough continents (lon, lat) for the painted globe
  [[-168, 66], [-140, 70], [-95, 72], [-65, 60], [-55, 52], [-75, 38], [-81, 26], [-97, 26], [-97, 18], [-83, 9], [-105, 20], [-117, 32], [-124, 48], [-150, 60]],
  [[-78, 8], [-62, 10], [-50, 0], [-35, -6], [-48, -28], [-65, -55], [-74, -40], [-71, -18], [-80, -2]],
  [[-10, 36], [-9, 43], [2, 51], [8, 55], [5, 62], [14, 68], [25, 71], [40, 68], [60, 70], [100, 77], [140, 72], [180, 66], [160, 58], [142, 50], [127, 35], [120, 22], [105, 10], [92, 22], [77, 8], [66, 25], [50, 30], [55, 22], [43, 13], [32, 31], [26, 40], [12, 44], [3, 42]],
  [[-17, 21], [-5, 36], [10, 37], [32, 31], [43, 12], [51, 12], [40, -15], [28, -33], [19, -35], [12, -15], [9, -2], [-8, 5], [-15, 10]],
  [[113, -22], [130, -12], [142, -11], [153, -26], [150, -37], [131, -31], [115, -34]],
  [[-55, 60], [-44, 60], [-20, 70], [-18, 78], [-30, 83], [-60, 82], [-70, 78], [-58, 70]],
];
const globeTex = () => ctex("plGlobe", 2048, 1024, (g) => {
  const W = 2048, H = 1024, P = (lo: number, la: number): [number, number] => [((lo + 180) / 360) * W, ((90 - la) / 180) * H];
  const oc = g.createLinearGradient(0, 0, 0, H); oc.addColorStop(0, "#3d77c4"); oc.addColorStop(0.5, "#4f8fd6"); oc.addColorStop(1, "#3d77c4"); g.fillStyle = oc; g.fillRect(0, 0, W, H);
  for (const poly of LL) { g.beginPath(); poly.forEach(([lo, la], i) => { const [px, py] = P(lo, la); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); g.fillStyle = "#6fb36a"; g.fill(); g.lineWidth = 5; g.strokeStyle = "#241726"; g.stroke(); }
  g.fillStyle = "#f4f6fa"; g.fillRect(0, 0, W, P(0, 80)[1]); g.fillRect(0, P(0, -68)[1], W, H);
  // Svalbard + a red pin dot on Longyearbyen
  g.beginPath(); [[12, 77], [20, 77], [26, 79], [20, 80.5], [11, 79.5]].forEach(([lo, la], i) => { const [px, py] = P(lo, la); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); g.fillStyle = "#f4f6fa"; g.fill(); g.stroke();
  const [lx, ly] = P(15.6, 78.2); g.fillStyle = "#d8332f"; g.beginPath(); g.arc(lx, ly, 13, 0, TAU); g.fill();
  g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 2; for (let la = -60; la <= 60; la += 30) { const y = P(0, la)[1]; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
});
export type GlobeRefs = { spin: THREE.Object3D; tilt: THREE.Object3D };
const classroom = (R: THREE.Object3D, b: Batch): GlobeRefs => {
  const { x, z } = ROOM, wall = lam("plRoomWall", () => ({ color: "#e6dcc6" })), floor = lam("plRoomFloor", () => (ASSETS.tiles ? { map: (() => { const t = ASSETS.tiles!.clone(); t.repeat.set(6, 6); t.needsUpdate = true; return t; })() } : { color: "#b98a5a" }));
  if (ASSETS.desk) { const d = fittedCopy(ASSETS.desk, { k: 0.001 }); d.position.set(x - 3.6, 0, z - 2.6); d.rotation.y = 0.4; R.add(d); }
  b.add(boxGeo(V(x - 6, -0.1, z - 5), V(x + 6, 0, z + 6)), floor);
  b.add(boxGeo(V(x - 6, 0, z - 5.2), V(x + 6, 4.2, z - 5)), wall);
  b.add(boxGeo(V(x - 6.2, 0, z - 5), V(x - 6, 4.2, z + 6)), wall);
  b.add(boxGeo(V(x + 6, 0, z - 5), V(x + 6.2, 4.2, z + 6)), wall);
  b.add(boxGeo(V(x - 6, 4.2, z - 5), V(x + 6, 4.3, z + 6), 0, true), wall);
  sign(R, b, x - 1.8, 2.2, z - 4.95, 0, 4.6, 1.8, "plBoard", ["23.5°"], "#2f4a3a", "#f4f2ec", false);
  // windows in the back wall: polar night outside
  for (const wx of [2.6, 4.6]) b.add(boxGeo(V(x + wx - 0.7, 1.4, z - 5.01), V(x + wx + 0.7, 3.2, z - 4.99)), lam("plNightWin", () => ({ color: "#1b2a5a" })));
  // the desk, the lamp (the sun), the globe
  const desk = lam("plDesk", () => ({ color: "#8a5a3a" }));
  b.add(boxGeo(V(x - 1.6, 0.74, z - 0.9), V(x + 1.6, 0.82, z + 0.9)), desk);
  for (const [dx, dz] of [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]]) b.add(boxGeo(V(x + dx - 0.05, 0, z + dz - 0.05), V(x + dx + 0.05, 0.74, z + dz + 0.05)), desk);
  const lampM = lam("plLamp", () => ({ color: "#d8433b" }));
  b.add(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 16).translate(x - 1.1, 0.85, z), lampM);
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8).translate(x - 1.1, 1.1, z), lampM);
  b.add(new THREE.ConeGeometry(0.18, 0.22, 16, 1, true).rotateZ(Math.PI / 2 + 0.5).translate(x - 1.0, 1.36, z), lampM);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff3c4", toneMapped: false })); bulb.position.set(x - 0.92, 1.33, z); bulb.layers.set(NOINK); R.add(bulb);
  const L = new THREE.PointLight(new THREE.Color(1, 0.9, 0.7), 3.2, 6, 1.5); L.position.set(x - 0.9, 1.33, z); R.add(L);
  const base = new THREE.Group(); base.position.set(x + 0.55, 0.82, z); R.add(base);
  const metal = lam("plGlobeStand", () => ({ color: "#c9a24a" }));
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 18), metal); foot.position.y = 0.03; base.add(foot);
  const tilt = new THREE.Group(); tilt.position.y = 0.42; tilt.rotation.z = -23.5 * Math.PI / 180; base.add(tilt);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.012, 6, 40, Math.PI), metal); arc.rotation.z = Math.PI / 2; tilt.add(arc);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8), metal); stem.position.y = -0.21; base.add(stem); stem.position.y = 0.21;
  const spin = new THREE.Mesh(new THREE.SphereGeometry(0.3, 48, 32), lam("plGlobeM", () => ({ map: globeTex() }))); tilt.add(spin);
  return { spin, tilt };
};

export type Places = { plane: THREE.Object3D; globe: GlobeRefs; india: THREE.Group; room: THREE.Group };
export const buildPlaces = (R: THREE.Object3D, b: Batch): Places => {
  const plane = airport(R, b); shop(R, b); hospital(R, b); bearSign(R, b); cemetery(R, b);
  sign(R, b, SQUARE.x - 5.0, 2.0, SQUARE.z + 4, Math.PI / 2, 2.8, 1.3, "plPop", ["2,500"], "#f6f4ee", "#1f3f7a");
  const india = new THREE.Group(); india.name = "plIndia"; R.add(india); const ib = new Batch(); indiaB(india, ib); ib.build(india);
  const room = new THREE.Group(); room.name = "plRoom"; R.add(room); const rb = new Batch(); const globe = classroom(room, rb); rb.build(room);
  return { plane, globe, india, room };
};
const indiaB = (R: THREE.Object3D, b: Batch) => india(R, b);
