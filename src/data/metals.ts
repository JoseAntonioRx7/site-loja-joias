/**
 * Ligas disponíveis — dados de interface (sem three.js, para não carregar o 3D junto com a página).
 * As cores físicas dos materiais ficam em three/jewelry/metals.ts.
 */
export type MetalId = 'yellow' | 'white' | 'rose'

export const METAL_INFO: Record<MetalId, { label: string; short: string; swatch: string }> = {
  yellow: { label: 'Ouro amarelo 18k', short: 'Amarelo', swatch: '#d6b06a' },
  white: { label: 'Ouro branco 18k', short: 'Branco', swatch: '#d9d9db' },
  rose: { label: 'Ouro rosé 18k', short: 'Rosé', swatch: '#e1ab95' },
}

export const METAL_IDS = Object.keys(METAL_INFO) as MetalId[]
