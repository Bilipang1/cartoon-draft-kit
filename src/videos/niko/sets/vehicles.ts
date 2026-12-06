// COPY for the Niko born-lore sets (2026-11-19), imports re-pointed to engine_bornlore. Source: src/videos/heist/vehicles.ts.
// Heist vehicles (2026-11-18), our own designs read off the game refs (out/heist/realrefs/SOURCES.md "World refs"), no badges:
// - truck(): Big Smoke's rig = an American long-hood semi tractor like the game's MTL Packer (red, chrome grille, stacks + tanks,
//   sleeper), real window holes so the driver card shows, a named driver door ("hsTruckDoor") for the lock-in.
// - trailer(): a 53 ft white box trailer (the gold rides in it; the Big Score's Gauntlets drive into truck trailers), its own
//   group so it can be unhooked (kingpin at the origin).
// - copCar(): a black-and-white full-size sedan with a red/blue light bar + push bar (LSPD look, no crest); sedan(): parked cars.
// - armoredVan(): the Securicar-style cash van (the Big Score's gold vans) for the depository loading bay.
// - loco(): a hood-unit diesel after the game's GP38-2 based freight engine (yellow, white rear, black nose stripes, twin horns,
//   roof fans); boxcar(), tankCar(), wellCar() for the yard + the freight consist. Local frames: front = +z, y up, metres.
import * as THREE from "three";
import { std, sm, glow, canvas, ctx2tex, tx, MAT } from "./wkit";
import { HM } from "./hkit";

type G = THREE.Group;
const mesh = (g: G, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, name?: string) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (name) o.name = name; g.add(o); return o; };
const B = (g: G, m: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => mesh(g, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
/** a side profile (s = along the length, +s = front; y up) extruded across the width w, edges rounded */
const profile = (pts: [number, number][], w: number, bev = 0.06) => {
  const sh = new THREE.Shape(); pts.forEach(([s, y], i) => (i ? sh.lineTo(s, y) : sh.moveTo(s, y))); sh.closePath();
  return new THREE.ExtrudeGeometry(sh, { depth: w - 2 * bev, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, -(w - 2 * bev) / 2).rotateY(-Math.PI / 2);
};
const tyreM = () => MAT.rubber();
const chrome = () => MAT.chrome();
const glassM = () => sm("hsGlassT", () => new THREE.MeshStandardMaterial({ color: "#2a3846", metalness: 0.6, roughness: 0.06, transparent: true, opacity: 0.42, depthWrite: false }));
const darkM = () => std("hsCabDark", { color: "#1e1c22", roughness: 0.8 });
/** a wheel at (x, r, z) turning about x: tyre + rim + hub nuts, `dual` = twin rears */
export const wheel = (g: G, x: number, z: number, r: number, w: number, rim = "#c8ccd0", dual = false) => {
  const wg = new THREE.Group(); wg.position.set(x, r, z); wg.name = "wheel";
  const t = mesh(wg, new THREE.CylinderGeometry(r, r, w, 22).rotateZ(Math.PI / 2), tyreM());
  const tread = new THREE.TorusGeometry(r - 0.02, 0.035, 6, 22).rotateY(Math.PI / 2); for (const s of [-1, 1]) mesh(wg, tread, tyreM(), s * w * 0.45);
  const side = Math.sign(x) || 1; mesh(wg, new THREE.CylinderGeometry(r * 0.6, r * 0.62, 0.04, 18).rotateZ(Math.PI / 2), std("hsRim" + rim, { color: rim, metalness: 0.85, roughness: 0.25 }), side * (w / 2 + 0.005));
  mesh(wg, new THREE.CylinderGeometry(r * 0.2, r * 0.24, 0.08, 10).rotateZ(Math.PI / 2), chrome(), side * (w / 2 + 0.03));
  if (dual) { const t2 = t.clone(); t2.position.x = -side * (w + 0.02); wg.add(t2); }
  g.add(wg); return wg;
};

// ---------------- Big Smoke's semi tractor ----------------
export const TRUCK = { len: 7.6, w: 2.5, fifthZ: -2.75, cabFloor: 1.25 };
export const truck = (paint = "#b8242a") => {
  const g = new THREE.Group(); g.name = "hsTruck";
  const red = std("hsTruckRed" + paint, { color: paint, metalness: 0.35, roughness: 0.28, envMapIntensity: 1.2 }), frame = MAT.black(), ch = chrome();
  // frame rails + fifth wheel + deck plate
  for (const s of [-1, 1]) B(g, frame, s * 0.45 - 0.08, 0.72, -4.0, s * 0.45 + 0.08, 1.02, 3.3);
  B(g, HM.plate("#8a8e94"), -1.0, 1.02, -4.0, 1.0, 1.08, -2.0); mesh(g, new THREE.CylinderGeometry(0.62, 0.62, 0.12, 24), std("hsFifth", { color: "#2a2a2e", metalness: 0.6, roughness: 0.5 }), 0, 1.18, TRUCK.fifthZ);
  // long hood: narrow bonnet between flared fenders, sloping slightly to the grille
  mesh(g, profile([[3.55, 1.15], [3.55, 1.95], [1.25, 2.12], [1.25, 1.15]], 1.32, 0.08), red);
  for (const s of [-1, 1]) mesh(g, profile([[3.7, 0.92], [3.6, 1.22], [3.0, 1.38], [2.1, 1.38], [1.5, 1.25], [1.3, 0.9], [1.6, 0.88], [2.0, 1.12], [2.95, 1.12], [3.3, 0.9]], 0.62, 0.05), red, s * 0.94);
  // chrome grille (bars) + bumper + headlights on the fenders + cab-top marker lights
  B(g, ch, -0.6, 1.08, 3.55, 0.6, 2.02, 3.66); for (let k = -5; k <= 5; k++) B(g, darkM(), k * 0.1 - 0.02, 1.15, 3.66, k * 0.1 + 0.02, 1.95, 3.68);
  mesh(g, new THREE.BoxGeometry(2.52, 0.3, 0.32), ch, 0, 0.72, 3.78);
  for (const s of [-1, 1]) { mesh(g, new THREE.CylinderGeometry(0.15, 0.15, 0.12, 16).rotateX(Math.PI / 2), ch, s * 0.94, 1.32, 3.48); mesh(g, new THREE.CircleGeometry(0.12, 16), glow("hsHeadlamp", "#fff4d8", 1.6), s * 0.94, 1.32, 3.545); }
  // cab: box with real window holes (windshield split by a post, side windows rolled down), roof visor + 5 amber markers
  const cab = new THREE.Group(); cab.name = "hsCab"; g.add(cab);
  // lower cab up to the beltline; note #43: the passenger side is a real door opening (x 0.85..1.15 hollow: floor, posts, a dark
  // inner wall at the seat's end), so the crew climb in and out through it instead of through solid red
  B(cab, red, 0.85, 1.15, -0.25, 1.15, 1.32, 1.3); B(cab, red, 0.85, 1.15, 1.12, 1.15, 2.1, 1.3); B(cab, red, 0.85, 1.15, -0.25, 1.15, 2.1, -0.18);
  // note #54: the lower cab is a hollow tub (it was one solid box + a black wall at the passenger doorway that swallowed CJ's legs):
  // front, back and driver-side walls, a rubber floor mat at the step-in height (1.25), door trim, a gear hump between the seats
  { const trim = std("hsCabTrim", { color: "#8a6a52", roughness: 0.75 }), matM = std("hsCabMat", { color: "#4a4a54", roughness: 0.9 });
    B(cab, red, -1.15, 1.15, 1.12, 0.85, 2.1, 1.3); B(cab, red, -1.15, 1.15, -0.25, 0.85, 2.1, -0.15); B(cab, red, -1.15, 1.15, -0.15, -1.05, 2.1, 1.12);
    B(cab, matM, -1.05, 1.15, -0.15, 0.85, 1.25, 1.12); B(cab, trim, -1.05, 1.4, -0.15, -1.02, 2.06, 1.12); B(cab, trim, -1.05, 2.04, -0.15, 0.85, 2.1, -0.12);
    B(cab, matM, -0.18, 1.25, 0.55, 0.18, 1.48, 1.12); mesh(cab, new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), ch, 0, 1.68, 0.8).rotation.x = -0.35; mesh(cab, new THREE.SphereGeometry(0.06, 10, 8), darkM(), 0, 1.9, 0.88); }
  for (const s of [-1, 1]) { B(cab, red, s * 1.15 - (s > 0 ? 0.1 : 0), 2.1, -0.25, s * 1.15 + (s > 0 ? 0 : 0.1), 3.05, -0.0); B(cab, red, s * 1.15 - (s > 0 ? 0.1 : 0), 2.1, 1.12, s * 1.15 + (s > 0 ? 0 : 0.1), 3.05, 1.3); }
  B(cab, red, -1.15, 2.95, -0.25, 1.15, 3.12, 1.3); B(cab, red, -0.06, 2.1, 1.22, 0.06, 2.95, 1.3); // roof, centre post
  mesh(cab, new THREE.PlaneGeometry(2.1, 0.85), glassM(), 0, 2.53, 1.27); // windshield (see-through)
  B(cab, red, -1.15, 2.1, -0.25, 1.15, 3.0, -0.12); // back wall to the sleeper
  B(cab, red, -1.2, 3.05, 1.25, 1.2, 3.18, 1.55); for (let k = -2; k <= 2; k++) mesh(cab, new THREE.SphereGeometry(0.05, 8, 6), glow("hsMarker", "#ffa22a", 1.8), k * 0.42, 3.2, 1.5);
  // interior: dash, wheel, two seats (the driver's card sits on the left seat), floor
  B(cab, std("hsDash", { color: "#3c3836", roughness: 0.6 }), -1.05, 1.85, 0.92, 0.85, 2.2, 1.12); for (const gx of [-0.75, -0.55, -0.35]) mesh(cab, new THREE.CircleGeometry(0.05, 14), glow("hsGauge", "#9fe8ff", 0.8), gx, 2.12, 0.915).rotation.y = Math.PI; const sw = mesh(cab, new THREE.TorusGeometry(0.24, 0.03, 8, 24), darkM(), -0.55, 2.3, 0.85); sw.rotation.x = -1.0;
  for (const s of [-1, 1]) { B(cab, std("hsSeatBase", { color: "#2c2a30", roughness: 0.8 }), s * 0.55 - 0.25, 1.25, 0.05, s * 0.55 + 0.25, 1.6, 0.45); B(cab, std("hsSeat", { color: "#5a4a40", roughness: 0.7 }), s * 0.55 - 0.3, 1.6, 0.0, s * 0.55 + 0.3, 1.75, 0.55); B(cab, std("hsSeat", { color: "#5a4a40", roughness: 0.7 }), s * 0.55 - 0.3, 1.75, -0.08, s * 0.55 + 0.3, 2.6, 0.06); }
  // driver door (named, for the lock-in): panel + window frame + handle, hinged at its front edge
  const door = new THREE.Group(); door.name = "hsTruckDoor"; door.position.set(-1.16, 0, 1.12); cab.add(door);
  B(door, red, -0.06, 1.2, -1.3, 0.0, 2.08, 0.0); B(door, red, -0.06, 2.08, -1.3, 0.0, 2.95, -1.2); B(door, red, -0.06, 2.85, -1.3, 0.0, 2.95, 0.0); B(door, red, -0.06, 2.08, -0.1, 0.0, 2.95, 0.0);
  B(door, ch, -0.1, 1.85, -1.15, -0.06, 1.9, -0.95);
  // the passenger door (note #43), the mirror of the driver's, hinged at its front edge: rotation.y -1.4 = open (swung out + forward)
  const pdoor = new THREE.Group(); pdoor.name = "hsTruckDoorP"; pdoor.position.set(1.16, 0, 1.12); cab.add(pdoor);
  B(pdoor, red, 0.0, 1.2, -1.3, 0.06, 2.08, 0.0); B(pdoor, red, 0.0, 2.08, -1.3, 0.06, 2.95, -1.2); B(pdoor, red, 0.0, 2.85, -1.3, 0.06, 2.95, 0.0); B(pdoor, red, 0.0, 2.08, -0.1, 0.06, 2.95, 0.0);
  B(pdoor, darkM(), -0.005, 1.25, -1.25, 0.0, 2.05, -0.05); B(pdoor, ch, 0.06, 1.85, -1.15, 0.1, 1.9, -0.95);
  // note #44: the blinkers the fob flashes (amber lenses on the front fender tips + under the mirrors), off until poseS6 lights them
  for (const s of [-1, 1]) for (const [y, z] of [[1.42, 3.05], [2.26, 1.26]] as [number, number][]) { const m = mesh(g, new THREE.SphereGeometry(0.065, 12, 8), std("hsBlinkOff", { color: "#8a5a1e", roughness: 0.3 }), s * (z > 2 ? 1.22 : 1.48), y, z); m.name = "hsBlinker"; }
  for (const s of [-1, 1]) { mesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), ch, s * 1.45, 2.55, 1.25); B(g, darkM(), s * 1.48 - 0.06, 2.3, 1.2, s * 1.48 + 0.06, 2.75, 1.32); B(g, ch, s * 1.17, 1.85, 1.28, s * 1.17 + s * 0.3, 1.88, 1.3); }
  // sleeper box behind the cab, taller, with a small window + side fairings
  B(g, red, -1.18, 1.15, -2.0, 1.18, 3.3, -0.25); for (const s of [-1, 1]) B(g, darkM(), s * 1.185 - 0.01, 2.6, -1.4, s * 1.185 + 0.01, 2.95, -0.9);
  // stacks behind the sleeper, chrome tanks under the cab, steps, air cleaners
  for (const s of [-1, 1]) { mesh(g, new THREE.CylinderGeometry(0.11, 0.11, 3.4, 14), ch, s * 1.05, 2.9, -2.15); mesh(g, new THREE.CylinderGeometry(0.11, 0.13, 0.25, 14), darkM(), s * 1.05, 4.62, -2.15);
    mesh(g, new THREE.CylinderGeometry(0.32, 0.32, 1.5, 22).rotateX(Math.PI / 2), std("hsTankAlu", { color: "#a4a8ae", metalness: 0.5, roughness: 0.5 }), s * 0.98, 0.78, -0.4); /* note #35: mirror chrome bloomed into a glowing bar */ B(g, HM.plate("#9aa0a8"), s * 1.2 - 0.18, 0.5, 0.45, s * 1.2 + 0.18, 0.56, 1.0); B(g, HM.plate("#9aa0a8"), s * 1.2 - 0.16, 0.86, 0.45, s * 1.2 + 0.16, 0.92, 1.0); /* note #60 verifier: a second step (0.89) so the climb is two short rises, not one 0.69 m lift; hangers tie both to the cab */ for (const hz of [0.45, 0.98]) B(g, darkM(), s * 1.34 - 0.025, 0.48, hz, s * 1.34 + 0.025, 1.2, hz + 0.05);
    mesh(g, new THREE.CylinderGeometry(0.22, 0.22, 0.9, 16), ch, s * 1.12, 2.2, 1.55); }
  // fenders over the rear tandem, mud flaps
  for (const s of [-1, 1]) { mesh(g, new THREE.BoxGeometry(0.62, 0.06, 2.6), frame, s * 0.95, 1.6, -3.25); B(g, std("hsFlap", { color: "#1a1a1e", roughness: 0.9 }), s * 0.95 - 0.3, 0.3, -4.62, s * 0.95 + 0.3, 1.0, -4.6); }
  // wheels: steer axle + rear tandem (duals)
  for (const s of [-1, 1]) { wheel(g, s * 0.98, 2.55, 0.52, 0.3); wheel(g, s * 0.82, -2.55, 0.52, 0.28, "#c8ccd0", true); wheel(g, s * 0.82, -3.85, 0.52, 0.28, "#c8ccd0", true); }
  return g;
};
/** the 53 ft box trailer; origin = the kingpin on the ground (place it at the tractor's fifth wheel) */
export const TRAILER = { len: 16.1, w: 2.6, h: 4.1, deck: 1.25 };
export const trailer = (label = "") => {
  const g = new THREE.Group(); g.name = "hsTrailer";
  const L = TRAILER.len, W = TRAILER.w, z0 = 0.9, z1 = z0 - L; // front wall 0.9 m ahead of the kingpin
  const skin = std("hsTrailerSkin", { color: "#e8e8ea", metalness: 0.12, roughness: 0.5, /* note #35: at 0.4 it mirrored the night sky = a black slab */ map: tx("metal_diff", 0.25), envMapIntensity: 1 });
  const rail = std("hsTrailerRail", { color: "#c4c8ce", metalness: 0.7, roughness: 0.3 });
  B(g, skin, -W / 2, TRAILER.deck, z1, W / 2, TRAILER.h, z0);
  for (let z = z0 - 0.6; z > z1 + 0.3; z -= 0.6) for (const s of [-1, 1]) B(g, rail, s * W / 2 - 0.015, TRAILER.deck + 0.1, z - 0.04, s * W / 2 + 0.015, TRAILER.h - 0.1, z + 0.04); // logistic posts
  for (const y of [TRAILER.deck, TRAILER.h - 0.12]) for (const s of [-1, 1]) B(g, rail, s * W / 2 - 0.03, y, z1, s * W / 2 + 0.03, y + 0.12, z0); // top + bottom rails
  B(g, rail, -W / 2, TRAILER.deck, z1 - 0.06, W / 2, TRAILER.h, z1); B(g, darkM(), -0.02, TRAILER.deck + 0.1, z1 - 0.07, 0.02, TRAILER.h - 0.1, z1 - 0.06); // rear doors + split
  for (const s of [-1, 1]) for (const yy of [1.7, 2.6, 3.5]) B(g, rail, s * 0.62 - 0.03, yy, z1 - 0.1, s * 0.62 + 0.03, yy + 0.4, z1 - 0.06); // lock rods
  B(g, std("hsBumper", { color: "#c62a24", roughness: 0.5 }), -W / 2 + 0.1, 0.5, z1 - 0.1, W / 2 - 0.1, 0.65, z1 + 0.1);
  for (const s of [-1, 1]) { mesh(g, new THREE.CircleGeometry(0.06, 12), glow("hsTail", "#ff2a1a", 1.6), s * 1.0, 1.5, z1 - 0.07).rotation.y = Math.PI; }
  // sub-frame, landing gear legs (folded down), the tandem bogie at the rear, side skirts
  for (const s of [-1, 1]) B(g, MAT.black(), s * 0.5 - 0.08, 1.0, z1 + 0.2, s * 0.5 + 0.08, 1.25, z0 - 0.2);
  for (const s of [-1, 1]) { B(g, MAT.black(), s * 0.85 - 0.06, 0.1, -1.4, s * 0.85 + 0.06, 1.25, -1.28); B(g, MAT.black(), s * 0.85 - 0.15, 0, -1.48, s * 0.85 + 0.15, 0.1, -1.2); }
  for (const s of [-1, 1]) { wheel(g, s * 0.82, z1 + 2.2, 0.52, 0.28, "#c8ccd0", true); wheel(g, s * 0.82, z1 + 3.5, 0.52, 0.28, "#c8ccd0", true); }
  for (const s of [-1, 1]) B(g, std("hsSkirt", { color: "#d8d8dc", metalness: 0.3, roughness: 0.5 }), s * (W / 2 - 0.02) - 0.01, 0.45, z1 + 4.5, s * (W / 2 - 0.02) + 0.01, 1.2, -2.0);
  for (let z = z0 - 0.5; z > z1; z -= 3.2) for (const s of [-1, 1]) mesh(g, new THREE.SphereGeometry(0.045, 8, 6), glow("hsMarker", "#ffa22a", 1.8), s * (W / 2 + 0.02), 1.32, z);
  if (label) for (const s of [-1, 1]) { const p = mesh(g, new THREE.PlaneGeometry(9, 1.4), sm("hsTrLabel" + label, () => new THREE.MeshLambertMaterial({ transparent: true, map: ctx2tex(canvas(1024, 160, (c) => { c.font = "bold 120px Arial"; c.fillStyle = "#c62a24"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, 512, 84); })) })), s * (W / 2 + 0.012), 2.8, (z0 + z1) / 2); p.rotation.y = s * Math.PI / 2; }
  return g;
};

// ---------------- cars ----------------
/** a full-size sedan body (Crown-Victoria-like 3-box): profile extrude + greenhouse with window glass; colours per part */
const sedanBody = (g: G, body: THREE.Material, roof: THREE.Material, doors: THREE.Material | null) => {
  mesh(g, profile([[2.7, 0.42], [2.72, 0.78], [2.45, 0.92], [1.0, 1.0], [-1.6, 1.0], [-2.55, 0.95], [-2.7, 0.8], [-2.7, 0.42]], 1.98, 0.08), body);
  mesh(g, profile([[0.95, 1.0], [0.25, 1.45], [-1.1, 1.45], [-1.65, 1.0]], 1.72, 0.06), roof);
  for (const s of [-1, 1]) { mesh(g, profile([[0.85, 1.04], [0.25, 1.4], [-1.05, 1.4], [-1.5, 1.04]], 0.02, 0), glassM(), s * 0.865); }
  mesh(g, profile([[0.92, 1.02], [0.3, 1.43], [0.27, 1.43], [0.89, 1.02]], 1.6, 0), glassM()); // windshield
  if (doors) for (const s of [-1, 1]) B(g, doors, s * 0.995 - 0.01, 0.45, -1.15, s * 0.995 + 0.01, 0.98, 1.0);
  for (const s of [-1, 1]) { wheel(g, s * 0.82, 1.6, 0.36, 0.24, "#9aa0a8"); wheel(g, s * 0.82, -1.55, 0.36, 0.24, "#9aa0a8");
    mesh(g, new THREE.BoxGeometry(0.3, 0.12, 0.05), glow("hsCarHead", "#fff2d0", 1.4), s * 0.68, 0.72, 2.72); mesh(g, new THREE.BoxGeometry(0.34, 0.14, 0.05), glow("hsCarTail", "#ff2a1a", 1.2), s * 0.7, 0.8, -2.72); }
  mesh(g, new THREE.BoxGeometry(1.9, 0.14, 0.12), chrome(), 0, 0.5, 2.78); mesh(g, new THREE.BoxGeometry(1.9, 0.14, 0.12), chrome(), 0, 0.5, -2.78);
};
export const sedan = (paint: string) => { const g = new THREE.Group(); g.name = "hsSedan"; const m = std("hsCar" + paint, { color: paint, metalness: 0.4, roughness: 0.3 }); sedanBody(g, m, m, null); return g; };
/** a black-and-white police cruiser: black body, white doors + roof, a red/blue light bar, push bar, spotlight; `on` lights */
export const copCar = (on = true) => {
  const g = new THREE.Group(); g.name = "hsCop"; const blk = std("hsCopBlack", { color: "#16161c", metalness: 0.45, roughness: 0.28 }), wht = std("hsCopWhite", { color: "#f2f2f0", metalness: 0.3, roughness: 0.3 });
  sedanBody(g, wht, wht, null);
  B(g, blk, -0.96, 0.99, 1.05, 0.96, 1.035, 2.4); B(g, blk, -0.96, 0.99, -2.5, 0.96, 1.035, -1.7); /* black bonnet + boot tops, the rest white */
  const bar = new THREE.Group(); bar.name = "hsLightBar"; bar.position.set(0, 1.5, -0.4); g.add(bar);
  B(bar, darkM(), -0.62, 0, -0.14, 0.62, 0.08, 0.14);
  const red = on ? glow("hsBarRed", "#ff1a2a", 3) : std("hsBarRedOff", { color: "#7a1218", roughness: 0.2 }), blue = on ? glow("hsBarBlue", "#2a5aff", 3) : std("hsBarBlueOff", { color: "#14246a", roughness: 0.2 });
  mesh(bar, new THREE.BoxGeometry(0.56, 0.1, 0.24), red, -0.31, 0.12, 0).name = "hsBarL"; mesh(bar, new THREE.BoxGeometry(0.56, 0.1, 0.24), blue, 0.31, 0.12, 0).name = "hsBarR";
  for (const s of [-1, 1]) B(g, darkM(), s * 0.55 - 0.05, 0.4, 2.75, s * 0.55 + 0.05, 0.95, 2.95); B(g, darkM(), -0.6, 0.85, 2.85, 0.6, 0.92, 2.95); // push bar
  mesh(g, new THREE.CylinderGeometry(0.07, 0.07, 0.14, 10).rotateX(Math.PI / 2), chrome(), -0.98, 1.08, 0.75);
  for (const s of [-1, 1]) { const st = mesh(g, new THREE.PlaneGeometry(1.4, 0.32), sm("hsCopDoorTxt", () => new THREE.MeshLambertMaterial({ transparent: true, map: ctx2tex(canvas(512, 128, (c) => { c.font = "bold 76px Arial"; c.fillStyle = "#16161c"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("POLICE", 256, 68); })) })), s * 1.008, 0.72, -0.1); st.rotation.y = s * Math.PI / 2; }
  return g;
};
/** the cash / gold van (Securicar-style): a cab + an armoured white box with tiny windows, a rear door, roof vents */
export const armoredVan = () => {
  const g = new THREE.Group(); g.name = "hsVan"; const wht = std("hsVanWhite", { color: "#ecece8", metalness: 0.4, roughness: 0.38 }), trim = std("hsVanTrim", { color: "#3a5a8a", roughness: 0.4 });
  mesh(g, profile([[3.0, 0.55], [3.0, 1.3], [2.5, 2.45], [1.6, 2.55], [1.6, 0.55]], 2.3, 0.07), wht); B(g, wht, -1.2, 0.6, -3.2, 1.2, 2.95, 1.6);
  B(g, trim, -1.21, 1.3, -3.2, 1.21, 1.5, 1.6); mesh(g, profile([[2.95, 1.45], [2.48, 2.35], [2.46, 2.35], [2.93, 1.45]], 2.0, 0), glassM());
  for (const s of [-1, 1]) { B(g, glassM(), s * 1.205, 1.9, 0.7, s * 1.215, 2.2, 1.0); B(g, glassM(), s * 1.205, 1.6, 2.0, s * 1.215, 2.2, 2.45); wheel(g, s * 0.95, 2.2, 0.45, 0.3); wheel(g, s * 0.95, -2.2, 0.45, 0.3, "#c8ccd0", true); }
  B(g, chrome(), -1.15, 0.45, 3.0, 1.15, 0.7, 3.15); B(g, std("hsVanDoor", { color: "#d8d8d4", metalness: 0.4, roughness: 0.4 }), -0.8, 0.8, -3.24, 0.8, 2.7, -3.2);
  for (const z of [-2.2, -0.8, 0.6]) mesh(g, new THREE.CylinderGeometry(0.18, 0.2, 0.15, 14), wht, 0, 3.03, z);
  return g;
};

// ---------------- rail ----------------
const RAILP = { gauge: 1.435, top: 0.92 }; // coupler / deck heights are measured from the rail top
/** locomotive (hood unit, GP38-like): frame + walkway + handrails, long hood with roof fans + radiator grilles, cab, short
 *  sloped nose, 2 B-trucks, fuel tank, pilots, stacked headlights, ditch lights, twin horns. Yellow, white rear, black stripes. */
export const loco = (num = "2004") => {
  const g = new THREE.Group(); g.name = "hsLoco";
  const yel = std("hsLocoYellow", { color: "#e8b21e", metalness: 0.3, roughness: 0.45, map: tx("rust_diff", 0.3), envMapIntensity: 0.8 });
  const wht = std("hsLocoWhite", { color: "#e6e4dc", metalness: 0.25, roughness: 0.5, map: tx("rust_diff", 0.3) }), blk = std("hsLocoBlack", { color: "#1c1c22", metalness: 0.4, roughness: 0.4 });
  const L = 18.0, z0 = -L / 2, deck = 1.62;
  B(g, MAT.black(), -1.55, deck - 0.35, z0, 1.55, deck, z0 + L); // frame + walkway plate
  B(g, yel, -1.56, deck - 0.36, z0 + 0.4, 1.56, deck - 0.1, z0 + L - 0.4); // yellow side sill
  // long hood (rear 2/3): white over the last third, fans + grilles on top
  B(g, yel, -1.05, deck, z0 + 1.2, 1.05, 4.05, z0 + 6.8); B(g, wht, -1.05, deck, z0 + 6.8, 1.05, 4.05, z0 + 11.6); B(g, wht, -1.05, deck, z0 + 0.6, 1.05, 4.05, z0 + 1.2);
  for (let k = 0; k < 3; k++) { mesh(g, new THREE.CylinderGeometry(0.62, 0.62, 0.18, 22), MAT.steel(), 0, 4.14, z0 + 2.0 + k * 1.5); mesh(g, new THREE.CylinderGeometry(0.5, 0.5, 0.2, 22), blk, 0, 4.15, z0 + 2.0 + k * 1.5); }
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) B(g, blk, s * 1.05 - 0.01, 2.9, z0 + 1.4 + k * 0.85, s * 1.05 + 0.01, 3.9, z0 + 1.4 + k * 0.85 + 0.6); // radiator grilles
  for (const s of [-1, 1]) for (let k = 0; k < 7; k++) B(g, yel, s * 1.06 - 0.005, deck + 0.2, z0 + 1.5 + k * 1.45, s * 1.06 + 0.005, 2.6, z0 + 2.7 + k * 1.45); // hood doors
  mesh(g, new THREE.CylinderGeometry(0.16, 0.2, 0.5, 12), blk, 0, 4.3, z0 + 9.5); // exhaust stack
  // cab: wide, windows all round, roof with the twin horns
  const cz0 = z0 + 11.6, cz1 = cz0 + 2.5; B(g, yel, -1.5, deck, cz0, 1.5, 3.4, cz1); B(g, yel, -1.5, 3.4, cz0, -1.38, 4.35, cz1); B(g, yel, 1.38, 3.4, cz0, 1.5, 4.35, cz1);
  B(g, yel, -1.5, 3.4, cz0, 1.5, 4.35, cz0 + 0.12); B(g, yel, -1.55, 4.35, cz0 - 0.05, 1.55, 4.5, cz1 + 0.1); B(g, yel, -0.08, 3.4, cz1 - 0.12, 0.08, 4.35, cz1);
  for (const s of [-1, 1]) { B(g, glassM(), s * 1.495, 3.45, cz0 + 0.3, s * 1.505, 4.25, cz1 - 0.3); }
  mesh(g, new THREE.PlaneGeometry(2.7, 0.85), glassM(), 0, 3.88, cz1 - 0.06);
  B(g, yel, -1.5, 3.4, cz1 - 0.12, -0.08, 3.45, cz1); for (const s of [-1, 1]) { const h = mesh(g, new THREE.ConeGeometry(0.07, 0.5, 10, 1, true).rotateX(Math.PI / 2), chrome(), s * 0.18, 4.65, cz0 + 1.0 + s * 0.2); h.rotation.y = s > 0 ? 0 : Math.PI; }
  // short hood / nose: sloped top, black chevron stripes, two stacked round headlights, number boards
  mesh(g, profile([[cz1, deck], [cz1, 3.2], [cz1 + 2.6, 2.75], [cz1 + 2.75, 2.5], [cz1 + 2.75, deck]], 2.0, 0.06), yel);
  const stripes = sm("hsNoseStripes", () => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.4, map: ctx2tex(canvas(512, 256, (c) => { c.fillStyle = "#1a1a20"; for (let k = -2; k < 6; k++) { c.beginPath(); c.moveTo(k * 110, 256); c.lineTo(k * 110 + 55, 256); c.lineTo(256, 30 + k * 0); c.closePath(); } c.fillRect(0, 200, 512, 26); c.fillStyle = "#1a1a20"; for (let k = 0; k < 6; k++) { c.save(); c.translate(256, 0); c.beginPath(); c.moveTo(-256 + k * 90, 256); c.lineTo(-256 + k * 90 + 45, 256); c.lineTo(0 + (k - 2.5) * 10, 60); c.closePath(); c.fill(); c.restore(); } })) }));
  mesh(g, new THREE.PlaneGeometry(1.95, 1.0), stripes, 0, 2.1, cz1 + 2.765);
  for (const yy of [2.62, 2.9]) { mesh(g, new THREE.CylinderGeometry(0.13, 0.13, 0.1, 16).rotateX(Math.PI / 2), blk, 0, yy, cz1 + 2.72); mesh(g, new THREE.CircleGeometry(0.1, 16), glow("hsLocoLamp", "#fff6d8", 3), 0, yy, cz1 + 2.775); }
  for (const s of [-1, 1]) mesh(g, new THREE.CircleGeometry(0.09, 14), glow("hsLocoLamp", "#fff6d8", 3), s * 1.2, deck - 0.2, z0 + L + 0.02);
  // number boards on the cab sides
  for (const s of [-1, 1]) { const p = mesh(g, new THREE.PlaneGeometry(1.4, 0.45), sm("hsLocoNum" + num, () => new THREE.MeshLambertMaterial({ transparent: true, map: ctx2tex(canvas(512, 160, (c) => { c.font = "bold 120px Arial"; c.fillStyle = "#1a1a20"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(num, 256, 86); })) })), s * 1.512, 2.6, cz0 + 1.25); p.rotation.y = s * Math.PI / 2; }
  // handrails along the walkway (white posts + rails), steps at the four corners
  const hr = std("hsHandrail", { color: "#f0eee6", roughness: 0.5 });
  for (const s of [-1, 1]) { for (let z = z0 + 0.7; z < cz0; z += 1.6) mesh(g, new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), hr, s * 1.45, deck + 0.5, z); mesh(g, new THREE.CylinderGeometry(0.025, 0.025, cz0 - z0 - 0.7, 6).rotateX(Math.PI / 2), hr, s * 1.45, deck + 1.0, (z0 + 0.7 + cz0) / 2); }
  for (const s of [-1, 1]) for (const zz of [z0 + 0.3, z0 + L - 0.3]) { B(g, yel, s * 1.4 - 0.25, 0.55, zz - 0.25, s * 1.4 + 0.25, 0.6, zz + 0.25); B(g, yel, s * 1.4 - 0.25, 0.95, zz - 0.25, s * 1.4 + 0.25, 1.0, zz + 0.25); }
  // trucks (bogies), fuel tank, pilots + couplers
  for (const tz of [z0 + 3.4, z0 + L - 3.4]) { B(g, MAT.black(), -1.25, 0.35, tz - 1.6, 1.25, 1.0, tz + 1.6); for (const a of [-1, 1]) for (const s of [-1, 1]) wheel(g, s * RAILP.gauge / 2, tz + a * 1.0, 0.52, 0.14, "#3a3a40"); }
  mesh(g, new THREE.CylinderGeometry(0.75, 0.75, 4.5, 22).rotateX(Math.PI / 2).scale(1.5, 1, 1), MAT.black(), 0, 0.95, z0 + L / 2);
  for (const e of [-1, 1]) { const ez = e > 0 ? z0 + L : z0; mesh(g, profile([[0, 0.25], [0.35 * e, 0.25], [0.05 * e, 1.25], [0, 1.25]], 3.0, 0.03), yel, 0, 0, ez); B(g, MAT.black(), -0.15, 0.85, ez + e * 0.3, 0.15, 1.05, ez + e * 0.75); }
  return g;
};
const carEnds = (g: G, L: number, m: THREE.Material) => { for (const e of [-1, 1]) { B(g, MAT.black(), -0.15, 0.85, e * L / 2, 0.15, 1.05, e * (L / 2 + 0.55)); } B(g, m, -1.45, 0.95, -L / 2, 1.45, 1.25, L / 2); for (const tz of [-L / 2 + 2.2, L / 2 - 2.2]) { B(g, MAT.black(), -1.1, 0.3, tz - 1.2, 1.1, 0.95, tz + 1.2); for (const a of [-1, 1]) for (const s of [-1, 1]) wheel(g, s * RAILP.gauge / 2, tz + a * 0.85, 0.46, 0.13, "#3a3a40"); } };
/** a 50 ft boxcar: rusty brown, ribbed sides, a sliding door, ladders, roof walk; graffiti panel optional */
export const boxcar = (col = "#8a4a2e", graf = 0) => {
  const g = new THREE.Group(); g.name = "hsBoxcar"; const L = 15.5, m = HM.rust(col);
  carEnds(g, L, MAT.black()); B(g, m, -1.45, 1.25, -L / 2, 1.45, 4.4, L / 2);
  for (let z = -L / 2 + 0.6; z < L / 2; z += 0.7) for (const s of [-1, 1]) B(g, m, s * 1.45 - 0.03, 1.3, z - 0.05, s * 1.45 + 0.03, 4.35, z + 0.05);
  for (const s of [-1, 1]) { B(g, HM.rust("#6a3a26"), s * 1.5 - 0.02, 1.35, -1.6, s * 1.5 + 0.02, 4.2, 1.6); B(g, MAT.steel(), s * 1.53 - 0.02, 4.15, -2.2, s * 1.53 + 0.02, 4.25, 2.2); }
  B(g, m, -1.5, 4.4, -L / 2, 1.5, 4.55, L / 2); B(g, HM.plate("#7a7a80"), -0.3, 4.55, -L / 2, 0.3, 4.6, L / 2);
  if (graf) for (const s of [-1, 1]) { const p = mesh(g, new THREE.PlaneGeometry(5, 1.8), grafM(graf), s * 1.53, 2.4, s * 4.0); p.rotation.y = s * Math.PI / 2; }
  return g;
};
const grafM = (k: number) => sm("hsGraf" + k, () => new THREE.MeshLambertMaterial({ transparent: true, map: ctx2tex(canvas(512, 192, (c, r) => {
  const cols = [["#3ad0e0", "#ff4aa0"], ["#a0e040", "#ff8a2a"], ["#ffffff", "#8a4aff"]][k % 3]; c.font = "italic bold 130px Impact, Arial"; c.textAlign = "center"; c.textBaseline = "middle";
  c.lineWidth = 16; c.strokeStyle = "#141418"; const w = ["SLAB", "KOZE", "REKT"][k % 3]; c.strokeText(w, 256, 100); c.fillStyle = cols[0]; c.fillText(w, 256, 100); c.fillStyle = cols[1]; c.globalAlpha = 0.6; for (let i = 0; i < 30; i++) c.fillRect(60 + r() * 400, 60 + r() * 80, 6, 6);
}, k)) }));
/** a tank car: black barrel, centre dome + walkway, end platforms */
export const tankCar = (col = "#24242a") => {
  const g = new THREE.Group(); g.name = "hsTankCar"; const L = 14.5, m = std("hsTank" + col, { color: col, metalness: 0.4, roughness: 0.45, map: tx("rust_diff", 0.2) });
  carEnds(g, L, MAT.black()); mesh(g, new THREE.CylinderGeometry(1.45, 1.45, L - 1.2, 28).rotateX(Math.PI / 2), m, 0, 2.75, 0);
  for (const e of [-1, 1]) mesh(g, new THREE.SphereGeometry(1.45, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(e * Math.PI / 2).scale(1, 1, 0.35), m, 0, 2.75, e * (L - 1.2) / 2);
  mesh(g, new THREE.CylinderGeometry(0.45, 0.45, 0.4, 16), m, 0, 4.35, 0); B(g, HM.plate("#7a7a80"), -0.5, 4.2, -1.0, 0.5, 4.25, 1.0);
  for (const s of [-1, 1]) B(g, std("hsTankBand", { color: "#d8d4c8", roughness: 0.5 }), s * 1.46 - 0.01, 2.2, -2.5, s * 1.46 + 0.01, 2.6, 2.5);
  return g;
};
/** a container well car with two stacked 40 ft boxes */
export const wellCar = (c1 = "#b83a2a", c2 = "#2a5a9a") => {
  const g = new THREE.Group(); g.name = "hsWellCar"; const L = 18;
  carEnds(g, L, MAT.black());
  const cont = (y: number, col: string) => { const m = HM.rust(col), cg = new THREE.Group(); B(cg, m, -1.22, 0, -6.1, 1.22, 2.6, 6.1); for (let z = -5.8; z < 6; z += 0.36) for (const s of [-1, 1]) B(cg, m, s * 1.22 - 0.025, 0.08, z - 0.06, s * 1.22 + 0.025, 2.52, z + 0.06);
    for (const e of [-1, 1]) B(cg, MAT.black(), -1.25, 0, e * 6.1 - 0.06, 1.25, 2.6, e * 6.1 + 0.06); cg.position.y = y; g.add(cg); };
  cont(1.0, c1); cont(3.62, c2); return g;
};
/** a level-crossing signal: crossbuck, two flashing red lamps (named for poseYard), a bell, a gate arm (named) */
export const crossingSignal = (side: 1 | -1, armLen = 6.5) => {
  const g = new THREE.Group(); g.name = "hsXing"; const pole = std("hsXPole", { color: "#e6e6e4", roughness: 0.5 }), blk = std("hsXBlack", { color: "#18181c", roughness: 0.5 });
  mesh(g, new THREE.CylinderGeometry(0.08, 0.1, 4.6, 10), pole, 0, 2.3, 0); mesh(g, new THREE.BoxGeometry(0.6, 0.6, 0.5), std("hsXBase", { color: "#9a9ea6", roughness: 0.6 }), 0, 0.3, 0);
  const xb = sm("hsXbuck", () => new THREE.MeshBasicMaterial({ map: ctx2tex(canvas(512, 96, (c) => { c.fillStyle = "#f4f4f0"; c.fillRect(0, 0, 512, 96); c.strokeStyle = "#141418"; c.lineWidth = 6; c.strokeRect(3, 3, 506, 90); c.fillStyle = "#141418"; c.font = "bold 62px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("RAILROAD", 256, 52); })) }));
  for (const a of [-1, 1]) { const p = mesh(g, new THREE.PlaneGeometry(1.5, 0.28), xb, 0, 4.0, 0.06); p.rotation.z = a * 0.785; }
  B(g, blk, -0.85, 3.1, -0.05, 0.85, 3.15, 0.05);
  for (const s of [-1, 1]) { const hood = mesh(g, new THREE.CylinderGeometry(0.28, 0.28, 0.08, 18).rotateX(Math.PI / 2), blk, s * 0.65, 3.1, 0.05); hood.castShadow = false;
    const lamp = mesh(g, new THREE.CircleGeometry(0.17, 18), std("hsXLampOff", { color: "#5a1410", roughness: 0.25 }), s * 0.65, 3.1, 0.1, s > 0 ? "hsXLampR" : "hsXLampL"); lamp.castShadow = false; }
  mesh(g, new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), blk, 0, 4.55, 0);
  const arm = new THREE.Group(); arm.name = "hsXArm"; arm.userData.side = side; arm.position.set(0.25 * side, 1.0, 0.15); g.add(arm);
  const stripe = sm("hsXArmStripe", () => new THREE.MeshLambertMaterial({ map: ctx2tex(canvas(512, 32, (c) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? "#e02a22" : "#f4f4f0"; c.fillRect(k * 64, 0, 64, 32); } })) }));
  mesh(arm, new THREE.BoxGeometry(armLen, 0.1, 0.08).translate(side * armLen / 2, 0, 0), stripe); mesh(arm, new THREE.BoxGeometry(0.6, 0.3, 0.3), blk, -side * 0.3, 0, 0);
  return g;
};
export const glowOn = (o: THREE.Mesh, c: string) => { o.material = glow("hsOn" + c, c, 3.5); };
export { RAILP };
