// Surface looks (moved from Pudding env.ts 2026-11-12, user-approved in Pudding r3-r5: "I need raytracing", "looking dull"):
// carPaintMat = glossy car paint with a fresnel sky reflection + soft leaf shadows; reflectify(mat, "sky" | "room", k) = the same
// fresnel reflection wrapped onto any twoTone material (glass + metal: "sky"; polished floors: "room"); carEnv(night) switches the
// reflected sky per shot; selfLit(mat, k) = a prop lit by its own print (dark props in dim rooms, Pudding r5c).
import * as THREE from "three";
import { twoTone } from "./shade";

export const CAR_ENV = { uEnvTop: { value: new THREE.Color("#4f8ad8") }, uEnvHor: { value: new THREE.Color("#e4eef8") }, uEnvGnd: { value: new THREE.Color("#3a3c44") }, uEnvK: { value: 0.6 } };
export const carEnv = (night: boolean) => { const E = CAR_ENV; if (night) { E.uEnvTop.value.set("#22346a"); E.uEnvHor.value.set("#4c5c94"); E.uEnvGnd.value.set("#101018"); E.uEnvK.value = 0.7; /* r5 verifier: a lavender horizon washed every night car grey */ } else { E.uEnvTop.value.set("#4f8ad8"); E.uEnvHor.value.set("#e4eef8"); E.uEnvGnd.value.set("#3a3c44"); E.uEnvK.value = 0.8; } };
export const carPaintMat = (tex: THREE.Texture, paint: string) => {
  const m = twoTone(new THREE.MeshPhongMaterial({ map: tex, specular: "#a4a4ae", shininess: 90 }));
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m), u = { value: new THREE.Color(paint) };
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    sh.uniforms.uPaint = u;
    // r3b (user: soften the leaf dapple on the cars): 4x the PCF radius and a 30 % lift of the cast shadow, cars only
    sh.fragmentShader = sh.fragmentShader
      .replace("directionalLightShadow.shadowRadius, vDirectionalShadowCoord", "directionalLightShadow.shadowRadius * 4.0, vDirectionalShadowCoord")
      .replace("directLight.color *= sunVis;", "sunVis = mix( 0.3, 1.0, sunVis ); directLight.color *= sunVis;");
    if (!sh.fragmentShader.includes("shadowRadius * 4.0") || !sh.fragmentShader.includes("mix( 0.3, 1.0, sunVis )")) console.warn("carPaintMat: shadow soften hooks missing (three chunk changed?)");
    Object.assign(sh.uniforms, CAR_ENV);
    sh.fragmentShader = sh.fragmentShader.replace("#include <envmap_fragment>", `#include <envmap_fragment>
{ vec3 nW = inverseTransformDirection( normal, viewMatrix ), vD = normalize( vWPos - cameraPosition ), rf = reflect( vD, nW );
  float fr = 0.2 + 0.8 * pow( 1.0 - clamp( dot( -vD, nW ), 0.0, 1.0 ), 4.0 );
  vec3 env = rf.y > 0.0 ? mix( uEnvHor, uEnvTop, pow( clamp( rf.y, 0.0, 1.0 ), 0.55 ) ) : mix( uEnvHor * 0.55, uEnvGnd, clamp( -rf.y * 4.0, 0.0, 1.0 ) );
  env += uEnvHor * 0.45 * smoothstep( 0.0, 0.05, rf.y ) * ( 1.0 - smoothstep( 0.08, 0.2, rf.y ) );
  env += vec3( 1.5, 1.45, 1.35 ) * uEnvK * smoothstep( 0.62, 0.8, rf.y ) * ( 1.0 - smoothstep( 0.9, 0.98, rf.y ) ); /* verifier r3: a soft top light: glossy roof + hood band */
  outgoingLight = mix( outgoingLight, env, clamp( fr * uEnvK * mix( 1.5, 1.0, carPaintG ), 0.0, 0.92 ) ); }`);
    sh.fragmentShader = "uniform vec3 uPaint;\nuniform vec3 uEnvTop;\nuniform vec3 uEnvHor;\nuniform vec3 uEnvGnd;\nuniform float uEnvK;\nfloat carPaintG = 1.0;\n" + sh.fragmentShader.replace("#include <color_fragment>", `{ vec3 paint = uPaint; carPaintG = diffuseColor.a;
#if defined( USE_INSTANCING_COLOR )
  paint = vColor;
#endif
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * paint, diffuseColor.a); diffuseColor.a = 1.0; }`);
  };
  m.customProgramCacheKey = () => key() + "_paint_soft_env";
  return m;
};

/** r5 (user: "I need raytracing"): the car paint's fresnel reflection as a reusable wrap. "sky" = the CAR_ENV dome (glass, metal;
 *  day/night per take via carEnv), "room" = a bright ceiling over a darker floor (polished interior floors get a grazing sheen).
 *  Marks the material once (shared module-level materials: a second wrap per world build would double it). */
const ROOM_ENV = { uRoomCeil: { value: new THREE.Color(1.05, 1.08, 1.12) }, uRoomLow: { value: new THREE.Color(0.42, 0.45, 0.5) } };
export const reflectify = (m: THREE.Material | undefined, mode: "sky" | "room", k: number) => {
  if (!m || m.userData.reflDone) return; m.userData.reflDone = true;
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    if (!sh.fragmentShader.includes("vWPos") || !sh.fragmentShader.includes("#include <envmap_fragment>")) { console.warn("reflectify: no vWPos/envmap hook"); return; }
    Object.assign(sh.uniforms, CAR_ENV, ROOM_ENV);
    const env = mode === "sky"
      ? "rf.y > 0.0 ? mix( uEnvHor, uEnvTop, pow( clamp( rf.y, 0.0, 1.0 ), 0.55 ) ) : mix( uEnvHor * 0.55, uEnvGnd, clamp( -rf.y * 4.0, 0.0, 1.0 ) )"
      : "mix( uRoomLow, uRoomCeil, smoothstep( -0.05, 0.35, rf.y ) )";
    sh.fragmentShader = "uniform vec3 uEnvTop;\nuniform vec3 uEnvHor;\nuniform vec3 uEnvGnd;\nuniform float uEnvK;\nuniform vec3 uRoomCeil;\nuniform vec3 uRoomLow;\n" + sh.fragmentShader.replace("#include <envmap_fragment>", `#include <envmap_fragment>
{ vec3 nW = inverseTransformDirection( normal, viewMatrix ), vD = normalize( vWPos - cameraPosition ), rf = reflect( vD, nW );
  float fr = 0.06 + 0.94 * pow( 1.0 - clamp( dot( -vD, nW ), 0.0, 1.0 ), 4.0 );
  outgoingLight = mix( outgoingLight, ${env}, clamp( fr * ${k.toFixed(3)}, 0.0, 0.85 ) ); }`);
  };
  m.customProgramCacheKey = () => key() + "_refl_" + mode + k;
  m.needsUpdate = true;
};

/** Pudding r5c (user: "some props are unnecessarily dark"): the material glows with its own texture x k (k ~.3), so a printed
 *  prop reads in a dim room without lighting the room. Without a map it glows its colour x k. */
export const selfLit = <M extends THREE.MeshStandardMaterial | THREE.MeshPhongMaterial | THREE.MeshLambertMaterial>(m: M, k = 0.3): M => {
  if (m.map) { m.emissiveMap = m.map; m.emissive = new THREE.Color(k, k, k); } else m.emissive = m.color.clone().multiplyScalar(k);
  m.needsUpdate = true; return m;
};
