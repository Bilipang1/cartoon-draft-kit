// r8 volumetric sunlight (user: "flares and ray tracing are kind of an overlay and not dynamic"): the old god rays
// were a fixed SVG drawn from the top-right corner over every day shot. This pass marches each pixel's view ray
// through the air (up to the surface it hits, or maxDist for sky) and tests every step against the sun's real shadow
// map, adding warm in-scattered light only where the air is sunlit. Walls, towers, the gate and trees carve real
// shafts that move with the camera. A lens flare (ghosts along the sun-centre axis) shows only while the sun itself is
// on screen and not hidden behind geometry. Runs before tone mapping (HDR).
import { BlendFunction, Effect, EffectAttribute } from "postprocessing";
import * as THREE from "three";

const frag = /* glsl */ `
uniform sampler2D sunDepth; // our own RGBA-packed depth of the scene from the sun's shadow camera (see update())
uniform mat4 shadowMatrix;
uniform mat4 invProj;
uniform mat4 camWorld;
uniform vec3 sunDir;
uniform vec3 sunCol;
uniform float strength;
uniform float maxDist;
uniform float hasShadow;
uniform vec2 sunUv;
uniform float flare;
uniform float aspect;

float bayer4(vec2 p) {
  vec2 q = mod(floor(p), 4.0);
  float a = mod(q.x, 2.0), b = mod(q.y, 2.0), c = floor(q.x / 2.0), d = floor(q.y / 2.0);
  return (8.0 * mod(a + b, 2.0) + 4.0 * b + 2.0 * mod(c + d, 2.0) + d + 0.5) / 16.0;
}
float unpackDepth(vec4 v) { return dot(v, vec4(1.0, 1.0 / 255.0, 1.0 / 65025.0, 1.0 / 16581375.0)); }
float ghost(vec2 uv, vec2 c, float r) { vec2 d = (uv - c) * vec2(aspect, 1.0); float x = length(d) / r; return smoothstep(1.0, 0.55, x) * (0.35 + 0.65 * x * x); }

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  vec3 col = inputColor.rgb;
  if (strength > 0.0005) {
    vec4 vp = invProj * vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0); vp /= vp.w;
    vec3 co = camWorld[3].xyz, wp = (camWorld * vec4(vp.xyz, 1.0)).xyz, rd = wp - co;
    float L = length(rd); rd /= max(L, 1e-4);
    float D = depth >= 0.99999 ? maxDist : min(L, maxDist);
    const int N = 40;
    float dt = D / float(N), off = bayer4(gl_FragCoord.xy), acc = 0.0;
    for (int i = 0; i < N; i++) {
      float t = (float(i) + off) * dt;
      vec4 sc = shadowMatrix * vec4(co + rd * t, 1.0); sc.xyz /= sc.w;
      bool inb = hasShadow > 0.5 && sc.x > 0.0 && sc.x < 1.0 && sc.y > 0.0 && sc.y < 1.0 && sc.z < 1.0;
      float lit = inb ? step(sc.z - 0.0015, unpackDepth(texture2D(sunDepth, sc.xy))) : 1.0;
      acc += lit * exp(-t * 0.025);
    }
    acc *= dt;
    float mu = dot(rd, sunDir);
    float phase = 0.1 + 1.3 * pow(max(mu, 0.0), 4.0); // forward scattering: shafts toward the light, little flat wash (r8 Opus: the brothers shot read as a flat wash)
    col += sunCol * acc * phase * strength;
  }
  float vis = 0.0;
  if (flare > 0.002) for (int k = 0; k < 5; k++) { vec2 o = vec2(k == 1 ? 0.012 : k == 2 ? -0.012 : 0.0, k == 3 ? 0.007 : k == 4 ? -0.007 : 0.0); vis += readDepth(sunUv + o) >= 0.99999 ? 0.2 : 0.0; }
  if (flare * vis > 0.002) {
    vec2 axis = vec2(0.5) - sunUv;
    vec3 f = vec3(0.0);
    f += vec3(1.0, 0.82, 0.55) * ghost(uv, sunUv, 0.16) * 0.55;          // the soft bloom round the sun
    f += vec3(0.9, 0.7, 1.0) * ghost(uv, sunUv + axis * 0.7, 0.05) * 0.18;
    f += vec3(1.0, 0.85, 0.5) * ghost(uv, sunUv + axis * 1.25, 0.09) * 0.14;
    f += vec3(0.6, 0.8, 1.0) * ghost(uv, sunUv + axis * 1.6, 0.035) * 0.22;
    f += vec3(1.0, 0.6, 0.4) * ghost(uv, sunUv + axis * 2.05, 0.13) * 0.08;
    col += f * flare * vis;
  }
  outputColor = vec4(col, inputColor.a);
}`;

export class VolumetricEffect extends Effect {
  // r8: three r186 binds the PCF shadow map with compare mode on, and a post pass can't sample it (sampler mismatch,
  // blank frame), so the pass renders its own 1024^2 depth of the scene (layer 0: buildings, trees, props; character
  // cards live on NOINK and are left out) from its own ortho camera along the shaft light, RGBA-packed for a sampler2D
  private rt = new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: true });
  private depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  private sunCam = new THREE.OrthographicCamera();
  private scene: THREE.Scene | null = null;
  constructor() {
    super("VolumetricEffect", frag, {
      blendFunction: BlendFunction.NORMAL, attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION, // its own EffectPass, like the lens blur
      uniforms: new Map<string, THREE.Uniform>([
        ["sunDepth", new THREE.Uniform(null)], ["shadowMatrix", new THREE.Uniform(new THREE.Matrix4())],
        ["invProj", new THREE.Uniform(new THREE.Matrix4())], ["camWorld", new THREE.Uniform(new THREE.Matrix4())],
        ["sunDir", new THREE.Uniform(new THREE.Vector3(0, 1, 0))], ["sunCol", new THREE.Uniform(new THREE.Color(1, 0.8, 0.55))],
        ["strength", new THREE.Uniform(0)], ["maxDist", new THREE.Uniform(45)], ["hasShadow", new THREE.Uniform(0)],
        ["sunUv", new THREE.Uniform(new THREE.Vector2(0.5, 0.5))], ["flare", new THREE.Uniform(0)], ["aspect", new THREE.Uniform(9 / 16)],
      ]),
    });
    this.uniforms.get("sunDepth")!.value = this.rt.texture;
  }
  /** per frame: the camera (after world.ts set its lens shift), the sun light + its direction, the strengths */
  setFrame(scene: THREE.Scene, cam: THREE.PerspectiveCamera, center: THREE.Vector3, sunDir: THREE.Vector3, col: THREE.ColorRepresentation, strength: number, flareOn: boolean) {
    const u = this.uniforms;
    this.scene = scene;
    u.get("aspect")!.value = cam.aspect;
    // the shaft light's own ortho camera: 140 m square round the shot's fixed centre, looking along -sunDir
    const fc = center, oc = this.sunCam;
    oc.left = -70; oc.right = 70; oc.top = 70; oc.bottom = -70; oc.near = 5; oc.far = 600; oc.updateProjectionMatrix();
    oc.position.copy(fc).addScaledVector(sunDir, 260); oc.lookAt(fc); oc.layers.set(0); oc.updateMatrixWorld(true);
    (u.get("invProj")!.value as THREE.Matrix4).copy(cam.projectionMatrix).invert();
    (u.get("camWorld")!.value as THREE.Matrix4).copy(cam.matrixWorld);
    (u.get("sunDir")!.value as THREE.Vector3).copy(sunDir);
    (u.get("sunCol")!.value as THREE.Color).set(col);
    u.get("strength")!.value = strength;
    // the flare: the sun's screen position; only while it is in front of the lens and on screen
    const p = sunPos.copy(cam.position).addScaledVector(sunDir, 900).project(cam), uv = u.get("sunUv")!.value as THREE.Vector2;
    uv.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5);
    const front = cam.getWorldDirection(fw).dot(sunDir) > 0, on = front && Math.abs(p.x) < 1 && Math.abs(p.y) < 1;
    u.get("flare")!.value = flareOn && on ? 1 : 0; // the shader hides it when geometry covers the sun (depth test at sunUv)
  }
  /** EffectPass calls this before drawing: renders the scene's depth from the shaft light */
  update(renderer: THREE.WebGLRenderer) {
    const u = this.uniforms, sc = this.scene;
    if (!sc || (u.get("strength")!.value as number) <= 0) { u.get("hasShadow")!.value = 0; return; }
    (u.get("shadowMatrix")!.value as THREE.Matrix4).set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(this.sunCam.projectionMatrix).multiply(this.sunCam.matrixWorldInverse);
    const prevRT = renderer.getRenderTarget(), prevOv = sc.overrideMaterial, prevBg = sc.background, prevFog = sc.fog, prevAC = renderer.autoClear;
    renderer.getClearColor(cc); const ca = renderer.getClearAlpha();
    sc.overrideMaterial = this.depthMat; sc.background = null; sc.fog = null; renderer.autoClear = true;
    renderer.setClearColor(0xffffff, 1); renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(sc, this.sunCam);
    renderer.setRenderTarget(prevRT); renderer.setClearColor(cc, ca); renderer.autoClear = prevAC;
    sc.overrideMaterial = prevOv; sc.background = prevBg; sc.fog = prevFog;
    u.get("hasShadow")!.value = 1;
  }
}
const sunPos = new THREE.Vector3(), fw = new THREE.Vector3(), cc = new THREE.Color();
