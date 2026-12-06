// The heist world (2026-11-18): four places, each a named group a shot can hide (story.ts PL / GROUP):
//   club.ts    the hideout: the strip-club back office with the heist board (script lines 1-5)
//   street.ts  Power Street: the Union-Depository-style tower + plaza, the construction lot with the shaft + the truck, the cops (6, 9-11)
//   under.ts   right under street.ts: the shaft, the 71 m tunnel, the breach, the vault full of gold (7-9)
//   yard.ts    the train yard: the grade crossing, yard tracks + cars, overpass, river + arch bridge, the freight train (12-15)
import * as THREE from "three";
import type { Kit } from "../../engine/build";
import { NOINK } from "../../engine/ink";
import { PL, GROUP, Place, placeOf, shotOf, TOUR_STATE } from "./story";
import { buildClub, poseClub, ClubRefs } from "./club";
import { buildStreet, poseStreet, StreetRefs } from "./street";
import { buildUnder, UnderRefs } from "./under";
import { buildYard, poseYard, YardRefs } from "./yard";
import { wheelchair, speechScreen } from "./props3d";
import { FILM, YAW_LENS } from "./story";
import { HAWK, CHAIR_Y, TYPED, typedAt, hawkYaw, tipAt, minuteAt, smokeFace, S3 } from "./moves";
import { buildS2, poseS2, S2Refs } from "./s2set";
import { buildS3, poseS3, S3Refs } from "./s3set";
import { buildS5, poseS5, poseCops, S5Refs } from "./s5set";
import { buildS6, poseS6, S6Refs } from "./s6set";
import { buildS1, poseS1, S1Refs } from "./s1set";
import { buildLobby, poseLobby, LobbyRefs } from "./lobby";
export { CHAIR_Y, typedAt };

/** Hawking's chair in the backroom (club-local): seat top at CHAIR_Y, at his mark (moves.ts HAWK); it turns from the door to
 *  the room as Hitler storms past, and CJ spins it to the lens later. One prebuilt speech screen per typed state, shown by frame. */
const buildChair = (R: THREE.Group) => {
  const c = wheelchair("all", ""); const scr0 = c.getObjectByName("screen")!; scr0.removeFromParent();
  const screens = TYPED.map(([, w]) => { const s = speechScreen(w); s.position.copy(scr0.position); s.rotation.copy(scr0.rotation); s.name = "hsScreen" + w; c.add(s); return s; });
  c.position.set(HAWK[0], CHAIR_Y, HAWK[1]); c.name = "hsChair"; c.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); R.add(c);
  return { chair: c, screens };
};

export type HeistSet = { groups: Record<Place, THREE.Group>; lobby: LobbyRefs; club: ClubRefs; street: StreetRefs; under: UnderRefs; yard: YardRefs; hawk?: ReturnType<typeof buildChair>; s2?: S2Refs; s3?: S3Refs; s5?: S5Refs; s6?: S6Refs; s1?: S1Refs; hugStack?: THREE.Object3D; breachTop?: THREE.Object3D; breachRing?: THREE.Object3D; breachPatch?: THREE.Object3D };
const group = (R: THREE.Object3D, p: Place) => { const g = new THREE.Group(); g.name = GROUP[p]; g.position.set(...PL[p]); R.add(g); return g; };

export const buildSet = (R: THREE.Object3D, _kit: Kit): HeistSet => {
  const groups = Object.fromEntries((Object.keys(PL) as Place[]).map((p) => [p, group(R, p)])) as Record<Place, THREE.Group>;
  const lobby = buildLobby(groups.lobby);
  const S: HeistSet = { groups, lobby, club: buildClub(groups.club), street: buildStreet(groups.street), under: buildUnder(groups.under), yard: buildYard(groups.yard) };
  if (FILM) { S.hawk = buildChair(groups.club); S.s2 = buildS2(groups.club, groups.street); S.s3 = buildS3(groups.street, groups.yard); S.s5 = buildS5(groups.street); S.s6 = buildS6(groups.yard); S.s1 = buildS1(groups.street, groups.lobby, S.hawk.chair); S.hugStack = groups.street.getObjectByName("hsHugStack"); S.breachTop = groups.under.getObjectByName("hsBreachTop"); S.breachRing = groups.under.getObjectByName("hsBreachRing"); S.breachPatch = groups.under.getObjectByName("hsBreachPatch"); }
  // self-lit / see-through pieces (neon, lamps, glass, mesh fences, signs' glow) carry no world ink
  for (const g of Object.values(groups)) g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (m && !Array.isArray(m) && (m instanceof THREE.ShaderMaterial || (m instanceof THREE.MeshBasicMaterial && (m.transparent || m.blending === THREE.AdditiveBlending || m.side === THREE.BackSide)) || m.transparent)) o.layers.set(NOINK); });
  return S;
};
export const poseSet = (S: HeistSet, id: number, f: number, _t: number, cam: THREE.PerspectiveCamera) => {
  const p = placeOf(id), night = shotOf(id).light === "night", st = TOUR_STATE[id] ?? {};
  if (p === "club") poseClub(S.club, f, FILM ? tipAt(f) : 0, FILM ? minuteAt(f) : 0, FILM ? Math.atan2(smokeFace(f)[0], smokeFace(f)[1]) : undefined);
  if (S.hawk) { const w = typedAt(f); S.hawk.screens.forEach((s) => { s.visible = s.name === "hsScreen" + w; }); S.hawk.chair.rotation.y = hawkYaw(f, YAW_LENS); }
  if (S.s1 && S.hawk) poseS1(S.s1, f, S.hawk.screens);
  if (p === "lobby") poseLobby(S.lobby, f);
  if (S.hugStack) S.hugStack.visible = f >= 800;
  { const dug = f >= S3.PLATE; if (S.breachTop) S.breachTop.visible = dug; if (S.breachRing) S.breachRing.visible = dug; if (S.breachPatch) S.breachPatch.visible = !dug; } // the breach exists only after the dig // the hook walks down this aisle (notes 2026-11-18): Hitler's gold tower comes with the dig
  if (S.s2) poseS2(S.s2, p === "club", f, cam);
  if (p === "street" || p === "under") poseStreet(S.street, f, night, !!st.cops && (!FILM || f >= 1088)); // note #34: the cruisers only exist once they are on their way in
  if (FILM && st.cops && S.s5) poseCops(S.street, f); // note #35: cruiser 1 swings in nose-first to Hawking, cruiser 2 stops on the road
  S.under.caveIn.visible = !!st.caveIn;
  if (S.s3) { poseS3(S.s3, f, S.under.caveIn, cam); S.s3.plate.visible = f >= S3.PLATE; }
  if (p === "yard") poseYard(S.yard, f, night, (st.train ?? -170) + (f - (st.a ?? f)) * 0.04); /* tour: the nose at st.train, creeping toward the crossing */
  if (S.s5) poseS5(S.s5, S.street, S.yard, f); // film: the rigs + the roadblock + the crossing arms (after poseYard)
  if (S.s6) poseS6(S.s6, S.yard, f, cam); // film: the unhook, the fob blinks, the train, the cab flung, the bowler
};
