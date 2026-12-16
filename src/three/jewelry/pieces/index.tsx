import type { ComponentType } from 'react'
import type { GemKind } from '../gemMaterial'
import type { MetalId } from '../metals'
import type { Quality } from '../quality'
import { Solitaire, SOLITAIRE } from './Solitaire'
import { BAND, BANGLE, Bangle, HALF, HalfEternity, Pendant, PENDANT, PlainBand, Studs, STUDS, Tennis, TENNIS } from './Collection'

export type PieceId = 'solitaire' | 'halfEternity' | 'band' | 'pendant' | 'studs' | 'tennis' | 'bangle'

export interface PieceRenderProps {
  metal: MetalId | { current: MetalId }
  gem?: GemKind
  quality: Quality
}

/** [azimute°, elevação°, distância × tamanho] */
export type ViewSpec = [number, number, number]
export type ViewAngle = 'hero' | 'front' | 'side' | 'top' | 'detail' | 'low'

export interface PieceDef {
  Component: ComponentType<PieceRenderProps>
  /** Deslocamento vertical para apoiar a peça no chão (y = 0). */
  lift: number
  /** Centro visual (após o deslocamento) e tamanho aproximado, para enquadrar a câmera. */
  center: [number, number, number]
  size: number
  /** Ponto de interesse do ângulo de detalhe. */
  focus: [number, number, number]
  /** Rotação de repouso da peça no palco. */
  rest: [number, number, number]
  /** Ajustes de câmera por peça. */
  views?: Partial<Record<ViewAngle, ViewSpec>>
}

export const DEFAULT_VIEWS: Record<ViewAngle, ViewSpec> = {
  hero: [-28, 15, 3.3],
  front: [0, 6, 3.2],
  side: [-88, 8, 3.2],
  top: [-20, 62, 3.0],
  detail: [-30, 30, 0.75],
  low: [-35, -2, 3.0],
}

const ringH = (inner: number, t: number) => inner + t

export const PIECES: Record<PieceId, PieceDef> = {
  solitaire: {
    Component: Solitaire,
    lift: -SOLITAIRE.bottom,
    center: [0, (SOLITAIRE.top - SOLITAIRE.bottom) / 2, 0],
    size: 2.9,
    focus: [0, SOLITAIRE.stoneY - SOLITAIRE.bottom, 0],
    rest: [0, -0.95, 0],
  },
  halfEternity: {
    Component: HalfEternity,
    lift: ringH(HALF.inner, HALF.thickness),
    center: [0, ringH(HALF.inner, HALF.thickness), 0],
    size: 2.5,
    focus: [0, 2 * ringH(HALF.inner, HALF.thickness), 0],
    rest: [0, -1.05, 0],
    views: { detail: [-25, 32, 0.55] },
  },
  band: {
    Component: PlainBand,
    lift: ringH(BAND.inner, BAND.thickness),
    center: [0, ringH(BAND.inner, BAND.thickness), 0],
    size: 2.45,
    focus: [0, 2 * ringH(BAND.inner, BAND.thickness) - 0.2, 0],
    rest: [0, -1.05, 0],
    views: { detail: [-30, 25, 0.6] },
  },
  pendant: {
    Component: Pendant,
    lift: 0,
    center: [0, PENDANT.y + 0.35, 0],
    size: 1.9,
    focus: [0, PENDANT.y, 0],
    rest: [0, -0.25, 0],
    views: { hero: [-18, 8, 2.9], detail: [-15, 12, 0.85], top: [-10, 30, 2.6] },
  },
  studs: {
    Component: Studs,
    lift: 0,
    center: [0, STUDS.y, 0],
    size: 1.6,
    focus: [-STUDS.gap, STUDS.y, 0],
    rest: [0, -0.1, 0],
    views: { hero: [-20, 10, 2.6], detail: [-15, 14, 1.35], top: [-15, 40, 2.6] },
  },
  tennis: {
    Component: Tennis,
    lift: 0,
    center: [0, TENNIS.y, 0],
    size: 6.4,
    focus: [0, TENNIS.y, TENNIS.radius],
    rest: [0, 0, 0],
    views: { hero: [-20, 38, 2.45], front: [0, 30, 2.45], side: [-80, 30, 2.45], top: [-10, 72, 2.2], detail: [-10, 30, 0.22], low: [-30, 18, 2.35] },
  },
  bangle: {
    Component: Bangle,
    lift: ringH(BANGLE.inner, BANGLE.thickness),
    center: [0, ringH(BANGLE.inner, BANGLE.thickness), 0],
    size: 7.6,
    focus: [0, 2 * ringH(BANGLE.inner, BANGLE.thickness) - 0.3, 0],
    rest: [0, -1.0, 0],
    views: { detail: [-30, 20, 0.35] },
  },
}
