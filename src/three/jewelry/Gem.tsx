import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { brilliant } from './brilliant'
import { createGemMaterial, type GemKind } from './gemMaterial'
import { envRotationMatrix } from './studioEnv'
import type { Quality } from './quality'

/** Mantém o shader da pedra alinhado com o ambiente da cena (rotação e intensidade). */
function useGemMaterial(kind: GemKind, quality: Quality) {
  const mat = useMemo(() => createGemMaterial({ kind, quality }), [kind, quality])
  const scene = useThree((s) => s.scene)
  useEffect(() => () => mat.dispose(), [mat])
  useFrame(() => {
    envRotationMatrix(scene.environmentRotation, mat.uniforms.uEnvRot.value)
    mat.uniforms.uEnvIntensity.value = scene.environmentIntensity * 0.85
  })
  return mat
}

export interface GemProps {
  kind?: GemKind
  quality: Quality
  /** Raio da cintura (unidades da cena). */
  radius: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  name?: string
}

/** Uma pedra lapidada (brilhante redondo). Mesa para +Y. */
export function Gem({ kind = 'diamond', quality, radius, position, rotation, name = 'gem' }: GemProps) {
  const mat = useGemMaterial(kind, quality)
  return <mesh name={name} geometry={brilliant().geometry} material={mat} scale={radius} position={position} rotation={rotation} />
}

export interface GemSet {
  /** Matrizes locais (posição, rotação, raio) de cada pedra. */
  matrices: THREE.Matrix4[]
}

/** Muitas pedras pequenas (pavê, tennis) em uma única chamada de desenho. */
export function GemInstances({ kind = 'diamond', quality, matrices, name = 'gems' }: { kind?: GemKind; quality: Quality; matrices: THREE.Matrix4[]; name?: string }) {
  const mat = useGemMaterial(kind, quality)
  const ref = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const m = ref.current
    if (!m) return
    matrices.forEach((mx, i) => m.setMatrixAt(i, mx))
    m.instanceMatrix.needsUpdate = true
    m.computeBoundingSphere()
  }, [matrices])
  return <instancedMesh ref={ref} name={name} args={[brilliant().geometry, mat, matrices.length]} frustumCulled={false} />
}
