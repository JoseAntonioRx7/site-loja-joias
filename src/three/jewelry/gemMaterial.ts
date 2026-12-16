import * as THREE from 'three'
import { brilliant } from './brilliant'
import { studioEnvironment } from './studioEnv'

/**
 * Material da pedra: traça a luz DENTRO da lapidação brilhante.
 *  - reflexão de superfície (Fresnel) na faceta de entrada;
 *  - refração com índice do diamante (2,42) e reflexão interna total entre as facetas;
 *  - dispersão: cada canal (R, G, B) usa um índice diferente e percorre seu próprio caminho → "fogo";
 *  - absorção (lei de Beer) para pedras coloridas.
 * As facetas são os mesmos planos que geram a malha (brilliant.ts) — o traçado é exato, sem BVH.
 */

export type GemKind = 'diamond' | 'sapphire' | 'emerald' | 'morganite'

export const GEMS: Record<GemKind, { label: string; ior: number; dispersion: number; absorb: [number, number, number]; tint: string }> = {
  diamond: { label: 'Diamante', ior: 2.42, dispersion: 0.044, absorb: [0.02, 0.02, 0.03], tint: '#ffffff' },
  sapphire: { label: 'Safira azul', ior: 1.77, dispersion: 0.018, absorb: [3.2, 1.9, 0.25], tint: '#2b4fa8' },
  emerald: { label: 'Esmeralda', ior: 1.58, dispersion: 0.014, absorb: [2.8, 0.35, 1.9], tint: '#2f8a5c' },
  morganite: { label: 'Morganita', ior: 1.59, dispersion: 0.014, absorb: [0.2, 0.75, 0.6], tint: '#e8b5a8' },
}

const vertex = /* glsl */ `
  attribute float facet;
  varying vec3 vLocalPos;
  varying vec3 vLocalNormal;
  varying vec3 vLocalCam;
  varying vec3 vW0;
  varying vec3 vW1;
  varying vec3 vW2;
  varying float vFacet;
  void main() {
    mat4 m = modelMatrix;
    #ifdef USE_INSTANCING
      m = modelMatrix * instanceMatrix;
    #endif
    vLocalPos = position;
    vLocalNormal = normal;
    vFacet = facet;
    vLocalCam = (inverse(m) * vec4(cameraPosition, 1.0)).xyz;
    vW0 = normalize(m[0].xyz);
    vW1 = normalize(m[1].xyz);
    vW2 = normalize(m[2].xyz);
    gl_Position = projectionMatrix * viewMatrix * m * vec4(position, 1.0);
  }
`

const fragment = /* glsl */ `
  #include <common>
  #define NPLANES 0
  uniform vec4 uPlanes[NPLANES];
  uniform sampler2D uEnv;
  uniform mat3 uEnvRot;
  uniform float uEnvIntensity;
  uniform vec3 uIor;
  uniform vec3 uAbsorb;
  uniform float uFire;
  uniform float uOpacity;
  varying vec3 vLocalPos;
  varying vec3 vLocalNormal;
  varying vec3 vLocalCam;
  varying vec3 vW0;
  varying vec3 vW1;
  varying vec3 vW2;
  varying float vFacet;

  vec3 envSample(vec3 dl) {
    vec3 w = normalize(vW0 * dl.x + vW1 * dl.y + vW2 * dl.z);
    w = uEnvRot * w;
    vec2 uv = vec2(atan(w.z, w.x) * RECIPROCAL_PI2 + 0.5, asin(clamp(w.y, -1.0, 1.0)) * RECIPROCAL_PI + 0.5);
    return texture2D(uEnv, uv).rgb * uEnvIntensity;
  }

  float fresnel(float cosi, float n1, float n2) {
    float f0 = (n1 - n2) / (n1 + n2);
    f0 *= f0;
    return f0 + (1.0 - f0) * pow(1.0 - clamp(cosi, 0.0, 1.0), 5.0);
  }

  // Saída do raio de dentro do sólido: menor t entre os planos (e o cilindro da cintura).
  void exitHit(vec3 p, vec3 d, out float tMin, out vec3 nOut) {
    tMin = 1e5;
    nOut = vec3(0.0, 1.0, 0.0);
    for (int k = 0; k < NPLANES; k++) {
      vec4 P = uPlanes[k];
      float dn = dot(P.xyz, d);
      if (dn > 1e-4) {
        float t = (P.w - dot(P.xyz, p)) / dn;
        if (t < tMin) { tMin = t; nOut = P.xyz; }
      }
    }
    // Cintura: cilindro x² + z² = 1
    float a = dot(d.xz, d.xz);
    if (a > 1e-6) {
      float b = dot(p.xz, d.xz);
      float c = dot(p.xz, p.xz) - 1.0;
      float t = (-b + sqrt(max(b * b - a * c, 0.0))) / a;
      if (t > 0.0 && t < tMin) { tMin = t; nOut = normalize(vec3(p.x + d.x * t, 0.0, p.z + d.z * t)); }
    }
    tMin = max(tMin, 0.0);
  }

  // Radiância que sai da pedra para um canal com índice n.
  vec3 traceInside(vec3 p, vec3 d, float n) {
    vec3 acc = vec3(0.0);
    vec3 T = vec3(1.0);
    for (int b = 0; b < BOUNCES; b++) {
      float t; vec3 nn;
      exitHit(p, d, t, nn);
      p += d * t;
      T *= exp(-uAbsorb * t);
      vec3 o = refract(d, -nn, n);
      if (dot(o, o) < 1e-6) {
        d = reflect(d, -nn);
        continue;
      }
      float F = fresnel(dot(d, nn), n, 1.0);
      acc += T * (1.0 - F) * envSample(o);
      T *= F;
      d = reflect(d, -nn);
    }
    acc += T * envSample(d) * 0.6;
    return acc;
  }

  void main() {
    vec3 n = normalize(vLocalNormal);
    vec3 v = normalize(vLocalPos - vLocalCam);
    if (dot(v, n) > 0.0) n = -n;
    float cosi = dot(-v, n);
    vec3 col = vec3(0.0);
    vec3 refl = envSample(reflect(v, n));
    vec3 p = vLocalPos - n * 1e-4;
    #if CHANNELS == 3
      float Fr = fresnel(cosi, 1.0, uIor.r);
      float Fg = fresnel(cosi, 1.0, uIor.g);
      float Fb = fresnel(cosi, 1.0, uIor.b);
      col.r = (1.0 - Fr) * traceInside(p, refract(v, n, 1.0 / uIor.r), uIor.r).r;
      col.g = (1.0 - Fg) * traceInside(p, refract(v, n, 1.0 / uIor.g), uIor.g).g;
      col.b = (1.0 - Fb) * traceInside(p, refract(v, n, 1.0 / uIor.b), uIor.b).b;
      col += refl * Fg;
    #else
      float F = fresnel(cosi, 1.0, uIor.g);
      col = (1.0 - F) * traceInside(p, refract(v, n, 1.0 / uIor.g), uIor.g) + refl * F;
    #endif
    // Leve variação por faceta (cintilação ao girar)
    col *= 0.92 + 0.16 * fract(sin(vFacet * 12.9898) * 43758.5453);
    col *= uFire;
    gl_FragColor = vec4(col, uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export interface GemOptions {
  kind?: GemKind
  quality?: 'high' | 'low'
}

export function createGemMaterial({ kind = 'diamond', quality = 'high' }: GemOptions = {}) {
  const g = GEMS[kind]
  const planes = brilliant().tracePlanes
  const spread = g.dispersion * 1.6
  const mat = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment.replace('#define NPLANES 0', `#define NPLANES ${planes.length}`),
    defines: { CHANNELS: quality === 'high' ? 3 : 1, BOUNCES: quality === 'high' ? 6 : 4 },
    uniforms: {
      uPlanes: { value: planes },
      uEnv: { value: studioEnvironment() },
      uEnvRot: { value: new THREE.Matrix3() },
      uEnvIntensity: { value: 1 },
      uIor: { value: new THREE.Vector3(g.ior - spread * 0.5, g.ior, g.ior + spread * 0.5) },
      uAbsorb: { value: new THREE.Vector3(...g.absorb) },
      uFire: { value: 1 },
      uOpacity: { value: 1 },
    },
    toneMapped: true,
  })
  return mat
}
