import * as THREE from 'three'
import { METAL_INFO, type MetalId } from '../../data/metals'

export type { MetalId }
export { METAL_IDS } from '../../data/metals'

const lin = (r: number, g: number, b: number) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace)

/** Refletância aproximada de ligas 18k (espaço linear). `swatch` é a cor do seletor na interface. */
export const METALS: Record<MetalId, { label: string; short: string; color: THREE.Color; swatch: string }> = {
  yellow: { ...METAL_INFO.yellow, color: lin(0.96, 0.7, 0.34) },
  white: { ...METAL_INFO.white, color: lin(0.8, 0.8, 0.82) },
  rose: { ...METAL_INFO.rose, color: lin(0.92, 0.54, 0.42) },
}

export type Finish = 'polished' | 'satin'

export function createMetalMaterial(metal: MetalId, finish: Finish = 'polished') {
  return new THREE.MeshPhysicalMaterial({
    color: METALS[metal].color.clone(),
    metalness: 1,
    roughness: finish === 'polished' ? 0.12 : 0.34,
    envMapIntensity: 1,
  })
}

/** Aproxima a cor atual do material da cor do metal escolhido (transição suave na troca). */
export function dampMetal(mat: THREE.MeshPhysicalMaterial, metal: MetalId, dt: number, lambda = 7) {
  const t = METALS[metal].color
  const k = 1 - Math.exp(-lambda * dt)
  mat.color.r += (t.r - mat.color.r) * k
  mat.color.g += (t.g - mat.color.g) * k
  mat.color.b += (t.b - mat.color.b) * k
}
