import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { createMetalMaterial, dampMetal, type Finish, type MetalId } from './metals'

/**
 * Material de metal com troca suave de liga: a cor real do material (não uma imagem) caminha
 * até a cor da liga escolhida. `metal` pode ser um valor ou um ref lido a cada frame.
 */
export function useMetal(metal: MetalId | { current: MetalId }, finish: Finish = 'polished') {
  const initial = typeof metal === 'string' ? metal : metal.current
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const mat = useMemo(() => createMetalMaterial(initial, finish), [finish])
  useEffect(() => () => mat.dispose(), [mat])
  useFrame((_, dt) => dampMetal(mat, typeof metal === 'string' ? metal : metal.current, Math.min(dt, 0.05)))
  return mat
}
