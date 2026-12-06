// Scene 1 v2 set pieces (user notes #1-#5, 2026-11-18): Hawking's own chair for the vault hook + the street crime cutaway (one
// chair in the street group: the vault sits under the street with the same origin), and the laptop on his club chair.
import * as THREE from "three";
import { wheelchair, laptop } from "./props3d";
import { CHAIR_Y, TYPED, typedAt, v1At, V1Y, LAPTOP, crimeChair, S1C, WALK_Y } from "./moves";

export type S1Refs = { chair: THREE.Group; lobbyChair: THREE.Group; lap: ReturnType<typeof laptop> };

export const buildS1 = (street: THREE.Group, lobby: THREE.Group, clubChair: THREE.Group): S1Refs => {
  const chair = wheelchair("all", ""); chair.getObjectByName("screen")?.removeFromParent(); chair.name = "hsS1Chair";
  chair.traverse((o) => { o.castShadow = true; }); street.add(chair);
  const lap = laptop(TYPED.map(([, w]) => w)); lap.g.position.set(0, 0.2, 0.46); clubChair.add(lap.g); // chair-local: on his lap, in front of the card
  const lobbyChair = wheelchair("all", ""); lobbyChair.getObjectByName("screen")?.removeFromParent(); lobbyChair.name = "hsLobbyChair"; lobbyChair.traverse((o) => { o.castShadow = true; }); lobby.add(lobbyChair);
  return { chair, lobbyChair, lap };
};
/** where Hawking's chair stands: lobby-local down the banking hall's runner for the hook (f < 200), street-local on the sidewalk for the crime */
export const s1Chair = (f: number): { x: number; y: number; z: number; yaw: number } => {
  if (f < 200) { const [x, , z] = v1At("hawking", f); return { x, y: V1Y + CHAIR_Y, z, yaw: Math.PI }; } // rolling -z down the runner
  const [x, z] = crimeChair(f); return { x, y: WALK_Y + CHAIR_Y, z, yaw: -Math.PI / 2 }; // -x along the sidewalk
};
export const poseS1 = (R: S1Refs, f: number, clubScreens: THREE.Object3D[]) => {
  const c = s1Chair(f), L = f < 200 ? R.lobbyChair : R.chair; L.position.set(c.x, c.y, c.z); L.rotation.y = c.yaw;
  R.lobbyChair.visible = f < 200; R.chair.visible = f >= S1C.A - 10 && f < S1C.END + 10;
  const lapOn = f >= LAPTOP[0] && f < LAPTOP[1], w = typedAt(f);
  R.lap.g.visible = lapOn; R.lap.screens.forEach((s) => { s.visible = s.name === "hsLaptop" + w; });
  if (lapOn) clubScreens.forEach((s) => { s.visible = false; }); // his speech goes to the laptop while he holds it
};
