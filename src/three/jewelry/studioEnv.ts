import * as THREE from 'three'

/**
 * Ambiente de estúdio de joalheria gerado por código (HDR, equiretangular). Nenhum arquivo externo.
 *
 * Fundo preto com faixas de luz estreitas — é o contraste entre faixas claras e "bandeiras" pretas
 * que faz o ouro polido parecer ouro — mais pontos muito intensos que geram o brilho do diamante.
 * O mesmo mapa ilumina o metal (scene.environment) e é lido pelo shader da pedra.
 */

interface Softbox {
  /** Direção do centro (azimute em graus a partir de +X, elevação em graus). */
  az: number
  el: number
  /** Meia largura / meia altura (em tangente do ângulo). */
  w: number
  h: number
  intensity: number
  color: string
  /** Suavidade da borda (0 = dura). */
  soft?: number
}

const LIGHTS: Softbox[] = [
  // Teto da tenda de luz: área grande e suave (base do brilho do ouro e da mesa da pedra)
  { az: 100, el: 78, w: 0.9, h: 0.7, intensity: 1.7, color: '#fff8ee', soft: 0.35 },
  // Softbox grande à esquerda, quente
  { az: 185, el: 22, w: 0.5, h: 0.55, intensity: 3.6, color: '#ffeccc', soft: 0.22 },
  // Softbox à direita, neutro e um pouco mais fraco
  { az: 10, el: 26, w: 0.42, h: 0.48, intensity: 2.4, color: '#ffffff', soft: 0.2 },
  // Rebatedor frontal baixo (lado da câmera)
  { az: 115, el: 6, w: 0.8, h: 0.14, intensity: 1.3, color: '#ffe9cf', soft: 0.15 },
  // Contraluz alto atrás (recorte no topo do aro)
  { az: 285, el: 28, w: 0.7, h: 0.07, intensity: 6, color: '#ffffff', soft: 0.04 },
  // Rebatimento do tampo (abaixo do horizonte): dá corpo ao pavilhão da pedra e à parte de baixo do aro
  { az: 120, el: -14, w: 0.9, h: 0.16, intensity: 0.9, color: '#ffe8cc', soft: 0.2 },
  { az: 300, el: -10, w: 0.6, h: 0.12, intensity: 0.7, color: '#ffffff', soft: 0.2 },
  { az: 60, el: -30, w: 0.018, h: 0.018, intensity: 35, color: '#ffffff', soft: 0.01 },
  { az: 190, el: -22, w: 0.018, h: 0.018, intensity: 35, color: '#ffffff', soft: 0.01 },
  // Faixas verticais estreitas (arestas nítidas)
  { az: 150, el: 12, w: 0.035, h: 1.0, intensity: 9, color: '#ffffff', soft: 0.015 },
  { az: 55, el: 12, w: 0.03, h: 1.0, intensity: 8, color: '#fff3e2', soft: 0.015 },
  // Pontos intensos para o fogo do diamante
  { az: 120, el: 40, w: 0.022, h: 0.022, intensity: 70, color: '#ffffff', soft: 0.01 },
  { az: 40, el: 52, w: 0.02, h: 0.02, intensity: 60, color: '#fffaf0', soft: 0.01 },
  { az: 160, el: 64, w: 0.02, h: 0.02, intensity: 55, color: '#ffffff', soft: 0.01 },
  { az: 300, el: 48, w: 0.02, h: 0.02, intensity: 50, color: '#ffffff', soft: 0.01 },
  { az: 230, el: 34, w: 0.018, h: 0.018, intensity: 50, color: '#fff4e6', soft: 0.01 },
  { az: 75, el: 33, w: 0.02, h: 0.02, intensity: 45, color: '#ffffff', soft: 0.01 },
  { az: 200, el: 55, w: 0.018, h: 0.018, intensity: 45, color: '#ffffff', soft: 0.01 },
  { az: 345, el: 18, w: 0.018, h: 0.018, intensity: 40, color: '#ffffff', soft: 0.01 },
]

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

let cached: THREE.DataTexture | null = null

export function studioEnvironment(width = 1024): THREE.DataTexture {
  if (cached) return cached
  const W = width
  const H = width / 2
  const data = new Uint16Array(W * H * 4)
  const lights = LIGHTS.map((l) => {
    const az = THREE.MathUtils.degToRad(l.az)
    const el = THREE.MathUtils.degToRad(l.el)
    const c = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az))
    const r = new THREE.Vector3(0, 1, 0).cross(c).normalize()
    const u = c.clone().cross(r).normalize()
    return { ...l, c, r, u, col: new THREE.Color(l.color) }
  })
  const d = new THREE.Vector3()
  for (let j = 0; j < H; j++) {
    const theta = ((j + 0.5) / H - 0.5) * Math.PI
    for (let i = 0; i < W; i++) {
      const phi = ((i + 0.5) / W - 0.5) * Math.PI * 2
      d.set(Math.cos(theta) * Math.cos(phi), Math.sin(theta), Math.cos(theta) * Math.sin(phi))
      // Base: preto com um leve degradê quente para cima e chão quase preto
      const up = d.y * 0.5 + 0.5
      let r = 0.004 + 0.02 * up * up
      let g = 0.0035 + 0.016 * up * up
      let b = 0.003 + 0.012 * up * up
      for (const l of lights) {
        const z = d.dot(l.c)
        if (z <= 0) continue
        const x = Math.abs(d.dot(l.r) / z)
        const y = Math.abs(d.dot(l.u) / z)
        const s = l.soft ?? 0.05
        const k = (1 - smooth(l.w - s, l.w + s, x)) * (1 - smooth(l.h - s, l.h + s, y))
        if (k <= 0) continue
        r += l.col.r * l.intensity * k
        g += l.col.g * l.intensity * k
        b += l.col.b * l.intensity * k
      }
      const o = (j * W + i) * 4
      data[o] = THREE.DataUtils.toHalfFloat(r)
      data[o + 1] = THREE.DataUtils.toHalfFloat(g)
      data[o + 2] = THREE.DataUtils.toHalfFloat(b)
      data[o + 3] = THREE.DataUtils.toHalfFloat(1)
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType)
  tex.mapping = THREE.EquirectangularReflectionMapping
  tex.colorSpace = THREE.LinearSRGBColorSpace
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearFilter
  tex.wrapS = THREE.RepeatWrapping
  tex.generateMipmaps = false
  tex.needsUpdate = true
  cached = tex
  return tex
}

/** Mesma rotação que o three.js aplica a scene.environmentRotation (para o shader da pedra). */
export function envRotationMatrix(euler: THREE.Euler, target = new THREE.Matrix3()) {
  const e = new THREE.Euler(-euler.x, -euler.y, -euler.z, euler.order)
  return target.setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(e))
}
