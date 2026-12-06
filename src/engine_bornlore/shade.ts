// Stylised two-tone lighting for every world material (lighting.md 9.2, world part): albedo x mix(shadeCol, litCol,
// sunTerm), sunTerm = real shadow-map visibility x a soft N.L terminator. The sun visibility is captured inside three's
// own light loop (LFB), so nothing is computed twice. Character cards (cardShade) live in the CHAR agent's file and
// can import LFB / CHAR from here; world.ts sets every uniform below once per frame from LIGHTS.
import * as THREE from "three";

export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.5, 1.44, 1.32) }, uShadeCol: { value: new THREE.Vector3(0.6, 0.58, 0.86) },
  uShadeLift: { value: new THREE.Vector3() }, uLambert: { value: 0.35 }, uSideK: { value: 0.84 }, uTerm: { value: 0.2 },
  uBounce: { value: new THREE.Vector3() }, // warm bounce on shaded faces turned to the camera (golden only; day = 0)
  uSat: { value: 1 }, // world albedo saturation around its luminance (characters are not twoTone, so unaffected)
  // sky fill by direction (pudding r10): world-axis ambient cube +X -X +Y -Y +Z -Z (the -Y face carries the ground
  // bounce); uSkyMix 0 = off, the shade stays the flat uShadeCol (every other short)
  uSkyCube: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, uSkyMix: { value: 0 },
};
/** character-card uniforms (lighting.md 9.2 cardShade); world.ts keeps them in sync with LIGHTS for cardshade.ts */
export const CHAR = {
  uCharTint: { value: new THREE.Vector3(1, 0.94, 0.92) }, uCharShade: { value: 0.86 }, uGrad: { value: 0.07 },
  uBodyGrad: { value: 0.2 }, uSideTint: { value: new THREE.Vector3(0.92, 0.9, 0.96) },
};

// directional light 0 = the sun = the only shadow caster (three sorts shadow-casting lights first). Only the
// UNROLLED index 0 compiles the shadow block, so sunVis is written once.
export const LFB = THREE.ShaderChunk.lights_fragment_begin
  .replace("directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]",
    "sunVis = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]")
  .replace("vDirectionalShadowCoord[ i ] ) : 1.0;", "vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\tdirectLight.color *= sunVis;");
if (!LFB.includes("directLight.color *= sunVis")) throw new Error("shade.ts: three lights_fragment_begin changed");

const TWO_TONE = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;                               // view space, towards the sun
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float ndl = max( dot( geometryNormal, sunV ), 0.0 );
  float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );                     // 0 = cast/form shadow, 1 = lit
  float skyK = mix( uSideK, 1.0, 0.5 + 0.5 * dot( geometryNormal, upV ) );    // up-facing a bit brighter
  vec3 lit = uLitCol * mix( 1.0, ndl, uLambert );                             // keep some cosine modelling
  float facing = max( dot( geometryNormal, geometryViewDir ), 0.0 );        // 1 = faces the lens
  vec3 alb = max( mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, uSat ), 0.0 );
  // r15 painted surface (textures.md: the reference paints soft drift blotches, a 0.05-0.12 alpha, plus brush grain
  // over every flat fill): world-space value noise, so it never swims with the camera; the small scales fade out with
  // distance before they could alias. Luminance only: the measured palette and hue shares stay where they are.
  vec3 nW = inverseTransformDirection( geometryNormal, viewMatrix );
  float near = 1.0 - smoothstep( 22.0, 70.0, length( vViewPosition ) );
  vec3 n2 = nW * nW, skyFill = n2.x * ( nW.x > 0.0 ? uSkyCube[ 0 ] : uSkyCube[ 1 ] ) + n2.y * ( nW.y > 0.0 ? uSkyCube[ 2 ] : uSkyCube[ 3 ] ) + n2.z * ( nW.z > 0.0 ? uSkyCube[ 4 ] : uSkyCube[ 5 ] );
  vec3 shadeC = mix( uShadeCol, skyFill, uSkyMix );
  // sunlit albedo lands in the Neutral tone map's shoulder (~1.4 linear), which squashes contrast ~3x: lit faces get more
  // r15b (verifier: darkened sand read as mud): floors vary mostly in hue (rose <-> warm, lightness <= +-4 %, none right
  // under the lens), walls and props get the stronger lightness blotches
  float amp = 1.0 + 1.2 * sunTerm, flr = smoothstep( 0.6, 0.9, nW.y );
  float nb = vn3( vWPos * 0.3 ) - 0.5, nm = vn3( vWPos * 1.4 + 7.0 ) - 0.5, ng = vn3( vWPos * 6.0 + 13.0 ) - 0.5;
  float closeK = smoothstep( 3.0, 9.0, length( vViewPosition ) );
  float paint = 1.0 + amp * mix( 0.21 * nb + near * ( 0.13 * nm + 0.08 * ng ), closeK * 0.045 * nb + near * 0.03 * ng, flr );
  alb *= paint * ( 1.0 + flr * closeK * 2.0 * nb * vec3( 0.045, -0.012, 0.035 ) );
  // r15 cinematic light, inside the measured reference (lighting.md 4, i10: walls fall ~15 % toward the floor over
  // ~1 m; no SSAO grime): vertical faces darken softly near the ground, tall faces catch a little more open sky
  float vert = 1.0 - abs( nW.y );
  vec3 occ = vec3( 1.0 ) - vert * ( 1.0 - smoothstep( 0.0, 1.2, vWPos.y ) ) * vec3( 0.22, 0.24, 0.12 ); // ~20 %, violet
  float skyL = 1.0 + 0.04 * smoothstep( 2.0, 16.0, vWPos.y ); // by height only: no step where a thin ledge meets its face
  reflectedLight.directDiffuse = ( alb * ( mix( shadeC, lit, sunTerm ) * skyK + uBounce * facing * clamp( 1.0 - dot( geometryNormal, upV ), 0.0, 1.0 ) * ( 1.0 - sunTerm ) )
    + uShadeLift * LIFT_K * ( 1.0 - sunTerm ) ) * occ * skyL;
  reflectedLight.indirectDiffuse = vec3( 0.0 );                               // hemisphere/fill no longer used here
#if NUM_POINT_LIGHTS > 0
  // r6 fire light (user: "the night has very little light sources", ref 11's warm lamp pools): each point light adds a
  // soft warm pool, radius = light.distance, (1 - (d/R)^2)^2 falloff, half-wrapped N.L so heaps glow round their sides
  for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
    vec3 lv = pointLights[ i ].position - geometryPosition; float d = length( lv );
    float w = clamp( 1.0 - ( d * d ) / ( pointLights[ i ].distance * pointLights[ i ].distance ), 0.0, 1.0 );
    reflectedLight.directDiffuse += alb * pointLights[ i ].color * w * w * clamp( 0.3 + 0.7 * dot( geometryNormal, lv / d ), 0.0, 1.0 );
  }
#endif
}
#endif
`;
const NOISE = /* glsl */ `
varying vec3 vWPos;
float h13( vec3 p ) { p = fract( p * 0.1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
float vn3( vec3 x ) {
  vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( mix( h13( i ), h13( i + vec3( 1, 0, 0 ) ), f.x ), mix( h13( i + vec3( 0, 1, 0 ) ), h13( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
              mix( mix( h13( i + vec3( 0, 0, 1 ) ), h13( i + vec3( 1, 0, 1 ) ), f.x ), mix( h13( i + vec3( 0, 1, 1 ) ), h13( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}
`;
const DECL = NOISE + "#include <common>\nuniform vec3 uLitCol; uniform vec3 uShadeCol; uniform vec3 uShadeLift; uniform float uLambert; uniform float uSideK; uniform float uTerm; uniform vec3 uBounce; uniform float uSat; uniform vec3 uSkyCube[ 6 ]; uniform float uSkyMix;";

/** Lambert (or Phong: its specular term is kept, masked by the shadow) -> two-tone. Call once per material. */
export function twoTone<T extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(m: T, liftK = 1): T {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TONE);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWPos;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n#ifdef USE_INSTANCING\nvWPos = ( modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz;\n#else\nvWPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;\n#endif");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL + `\n#define LIFT_K ${liftK.toFixed(3)}`)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + TWO_TONE);
  };
  m.customProgramCacheKey = () => "twoTone8_" + liftK.toFixed(3);
  return m;
}

// ---------------- tone-map inversion ----------------
// The composer ends in PBR-Neutral tone mapping, so a colour written to the scene buffer is NOT what lands on screen
// (toe: -0.04 linear offset, shoulder above 0.76). Self-lit things whose on-screen colour is a measured target (sky,
// fog, river) are written as untone(target): the linear value that the Neutral curve maps onto the target.
const neutral = (c: number[]) => {
  const x = Math.min(c[0], c[1], c[2]), off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  const v = c.map((k) => k - off), peak = Math.max(v[0], v[1], v[2]), S = 0.76;
  if (peak < S) return v;
  const d = 1 - S, np = 1 - (d * d) / (peak + d - S), g = 1 - 1 / (0.15 * (peak - np) + 1);
  return v.map((k) => (k * np) / peak * (1 - g) + np * g);
};
/** linear input that the Neutral tone map turns into the given on-screen colour (hex or THREE.Color, sRGB target) */
export const untone = (target: THREE.ColorRepresentation, out = new THREE.Color()) => {
  const t = new THREE.Color(target); // linear working space
  const tt = [t.r, t.g, t.b].map((k) => Math.min(k, 0.985));
  let c = tt.slice();
  for (let i = 0; i < 60; i++) { const y = neutral(c); c = c.map((k, j) => Math.max(0, k + (tt[j] - y[j]))); }
  return out.setRGB(c[0], c[1], c[2]);
};
