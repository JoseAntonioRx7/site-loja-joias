import { useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Solitaire, SOLITAIRE } from '../jewelry/pieces/Solitaire'
import { JewelryStage, Mirrored, StudioEnvironment, type StageTone } from './JewelryStage'
import type { FilmState } from '../../animations/timelines/filmTimeline'
import type { Quality } from '../jewelry/quality'
import type { MetalId } from '../jewelry/metals'

/** Interação do visitante: ponteiro (luz e perspectiva) e arraste (rotação do anel). */
export interface FilmInput {
  /** Ponteiro normalizado (-1..1). */
  px: number
  py: number
  /** Rotação acumulada pelo arraste (radianos). */
  yaw: number
  pitch: number
  dragging: boolean
}

interface RigProps {
  state: FilmState
  input: React.RefObject<FilmInput>
  tone: StageTone
  reflection: boolean
  onReady?: () => void
  children: React.ReactNode
}

const LIFT = -SOLITAIRE.bottom

/** Aplica o estado da timeline (+ interação) à câmera, ao anel e ao ambiente, com amortecimento por frame. */
function FilmRig({ state, input, tone, reflection, onReady, children }: RigProps) {
  const ring = useRef<THREE.Group>(null)
  const mirror = useRef<THREE.Group>(null)
  const key = useRef<THREE.SpotLight>(null)
  const { camera, scene } = useThree()
  const cur = useRef<FilmState>({ ...state })
  const look = useRef(new THREE.Vector3())
  const user = useRef({ yaw: 0, pitch: 0, px: 0, py: 0 })
  const ready = useRef(false)

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05)
    const c = cur.current
    ;(Object.keys(state) as (keyof FilmState)[]).forEach((k) => {
      c[k] = THREE.MathUtils.damp(c[k], state[k], 5.5, d)
    })
    const inp = input.current
    const u = user.current
    // Ponteiro: amortecido e discreto
    u.px = THREE.MathUtils.damp(u.px, inp?.px ?? 0, 3, d)
    u.py = THREE.MathUtils.damp(u.py, inp?.py ?? 0, 3, d)
    // Arraste: vale no hero; ao entrar nos capítulos volta suavemente para o roteiro
    const free = c.free
    if (inp && free < 0.5 && !inp.dragging) {
      inp.yaw = THREE.MathUtils.damp(inp.yaw, 0, 2.5, d)
      inp.pitch = THREE.MathUtils.damp(inp.pitch, 0, 2.5, d)
    }
    u.yaw = THREE.MathUtils.damp(u.yaw, inp?.yaw ?? 0, 8, d)
    u.pitch = THREE.MathUtils.damp(u.pitch, inp?.pitch ?? 0, 8, d)

    const cam = camera as THREE.PerspectiveCamera
    cam.position.set(c.camX + u.px * 0.18, c.camY - u.py * 0.1, c.camZ)
    look.current.set(c.tgtX, c.tgtY, c.tgtZ)
    cam.lookAt(look.current)
    if (Math.abs(cam.fov - c.fov) > 0.01) {
      cam.fov = c.fov
      cam.updateProjectionMatrix()
    }

    const intro = c.intro
    const rx = c.rotX + u.pitch + u.py * 0.05
    const ry = c.rotY + u.yaw + u.px * 0.1 - (1 - intro) * 0.9
    const g = ring.current
    if (g) {
      g.position.set(c.posX, c.posY + LIFT + (1 - intro) * 0.25, 0)
      g.rotation.set(rx, ry, c.rotZ)
    }
    const m = mirror.current
    if (m && g) {
      m.position.copy(g.position)
      m.rotation.copy(g.rotation)
      m.visible = Math.abs(rx) < 0.25 && c.light < 0.98
    }
    // A luz acompanha o ponteiro: o ambiente gira e os reflexos mudam de forma coerente
    scene.environmentIntensity = c.reveal * (0.2 + 0.8 * intro)
    scene.environmentRotation.set(u.py * 0.12, c.env + u.px * 0.55, 0)
    tone.light.value = c.light
    if (key.current) {
      key.current.position.set(-3 + u.px * 4, 7 - u.py * 2, 4)
      key.current.intensity = 18 * c.reveal * intro
    }

    if (!ready.current) {
      ready.current = true
      onReady?.()
    }
  }, -1)

  return (
    <>
      <spotLight ref={key} position={[-3, 7, 4]} angle={0.35} penumbra={1} intensity={0} color="#fff3e0" distance={30} decay={1.2} />
      <group ref={ring}>{children}</group>
      {reflection && (
        <Mirrored>
          <group ref={mirror}>{children}</group>
        </Mirrored>
      )}
    </>
  )
}

export interface FilmSceneProps {
  state: FilmState
  quality: Quality
  active: boolean
  metal: { current: MetalId }
  input: React.RefObject<FilmInput>
  onReady?: () => void
}

/** Canvas do filme (carregado sob demanda). */
export default function FilmScene({ state, quality, active, metal, input, onReady }: FilmSceneProps) {
  const high = quality === 'high'
  const tone = useRef<StageTone>({ light: { value: 0 } }).current

  return (
    <Canvas
      className="film__canvas"
      frameloop={active ? 'always' : 'never'}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      camera={{ fov: 26, near: 0.05, far: 80, position: [0, 1.55, 9.2] }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      aria-hidden="true"
    >
      <color attach="background" args={['#090909']} />
      <fog attach="fog" args={['#090909', 12, 28]} />
      <StudioEnvironment intensity={0.2} />
      <JewelryStage tone={tone} reflection={high} />
      <FilmRig state={state} input={input} tone={tone} reflection={high} onReady={onReady}>
        <Solitaire metal={metal} quality={quality} />
      </FilmRig>
    </Canvas>
  )
}
