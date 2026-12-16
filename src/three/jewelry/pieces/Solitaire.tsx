import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { brilliant } from '../brilliant'
import { Gem } from '../Gem'
import { fromTop, smoothstep, sweptBand, taperedTube } from '../geometry'
import type { GemKind } from '../gemMaterial'
import type { MetalId } from '../metals'
import type { Quality } from '../quality'
import { useMetal } from '../useMetal'

/**
 * Anel solitário de seis garras com ombros em catedral (peça principal do hero).
 * Partes nomeadas: band, head-gallery, prong-0..5, stone. Origem no centro do aro; pedra em +Y.
 * Unidade: 1 = 10 mm (aro interno ≈ 17,4 mm, pedra ≈ 6,5 mm).
 */
export const SOLITAIRE = {
  inner: 0.87,
  stoneRadius: 0.325,
  stoneY: 1.6,
  /** Ponto mais baixo do aro (para apoiar no chão). */
  bottom: -(0.87 + 0.17),
  top: 1.6 + 0.325 * 0.34,
}

export function buildSolitaireGeometry() {
  const R = SOLITAIRE.stoneRadius
  const band = sweptBand({
    inner: SOLITAIRE.inner,
    width: (th) => {
      const t = smoothstep(0.15, 1.0, 1 - fromTop(th) / Math.PI)
      return 0.21 - 0.05 * t
    },
    thickness: (th) => {
      // Ombros em catedral: o aro engrossa ao subir até a cabeça
      const k = smoothstep(0.5, 0.92, 1 - fromTop(th) / Math.PI)
      return 0.165 + 0.17 * k * k
    },
    exponent: 2.4,
    comfort: 0.3,
  })

  const b = brilliant()
  const prongs: THREE.BufferGeometry[] = []
  const tipH = b.crownAt(0.93) + 0.08
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6
    const P = (r: number, y: number) => new THREE.Vector3(r * Math.cos(a) * R, SOLITAIRE.stoneY + y * R, r * Math.sin(a) * R)
    const curve = new THREE.CatmullRomCurve3(
      [P(0.32, -1.62), P(0.5, -1.25), P(0.86, -0.62), P(1.06, -0.12), P(1.08, 0.08), P(0.97, tipH)],
      false,
      'centripetal',
    )
    prongs.push(taperedTube(curve, (t) => R * (0.11 - 0.025 * t), 56, 14, [false, true]))
  }

  // Galeria: dois anéis que amarram as garras sob a pedra
  const gallery = [
    new THREE.TorusGeometry(R * 0.86, R * 0.07, 12, 72),
    new THREE.TorusGeometry(R * 0.5, R * 0.065, 12, 64),
  ]
  gallery[0].rotateX(Math.PI / 2).translate(0, SOLITAIRE.stoneY - 0.6 * R, 0)
  gallery[1].rotateX(Math.PI / 2).translate(0, SOLITAIRE.stoneY - 1.24 * R, 0)
  return { band, prongs, gallery }
}

export interface SolitaireProps {
  metal: MetalId | { current: MetalId }
  gem?: GemKind
  quality: Quality
}

export function Solitaire({ metal, gem = 'diamond', quality }: SolitaireProps) {
  const geo = useMemo(buildSolitaireGeometry, [])
  const mat = useMetal(metal)
  useEffect(
    () => () => {
      geo.band.dispose()
      geo.prongs.forEach((g) => g.dispose())
      geo.gallery.forEach((g) => g.dispose())
    },
    [geo],
  )
  return (
    <group name="solitaire">
      <mesh name="band" geometry={geo.band} material={mat} castShadow />
      {geo.prongs.map((g, i) => (
        <mesh key={i} name={`prong-${i}`} geometry={g} material={mat} />
      ))}
      {geo.gallery.map((g, i) => (
        <mesh key={i} name={`head-gallery-${i}`} geometry={g} material={mat} />
      ))}
      <Gem name="stone" kind={gem} quality={quality} radius={SOLITAIRE.stoneRadius} position={[0, SOLITAIRE.stoneY, 0]} rotation={[0, Math.PI / 8, 0]} />
    </group>
  )
}
