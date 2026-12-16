import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { DEFAULT_VIEWS, PIECES, type PieceId, type ViewAngle, type ViewSpec } from '../jewelry/pieces'
import type { MetalId } from '../jewelry/metals'
import type { GemKind } from '../jewelry/gemMaterial'
import type { Quality } from '../jewelry/quality'
import { ContactBlob, JewelryStage, Mirrored, StudioEnvironment, type StageTone } from './JewelryStage'

function EnvBackground() {
  const scene = useThree((s) => s.scene)
  useFrame(() => {
    scene.background = scene.environment
  })
  return null
}

export type { ViewAngle }

function viewPosition(spec: ViewSpec, center: THREE.Vector3, size: number) {
  const [az, el, d] = spec
  const a = THREE.MathUtils.degToRad(az)
  const e = THREE.MathUtils.degToRad(el)
  const r = d * size
  return new THREE.Vector3(center.x + r * Math.cos(e) * Math.sin(a), center.y + r * Math.sin(e), center.z + r * Math.cos(e) * Math.cos(a))
}

function CameraRig({ spec, center, size, controls }: { spec: ViewSpec; center: THREE.Vector3; size: number; controls: React.RefObject<OrbitControlsImpl | null> }) {
  const { camera } = useThree()
  const moving = useRef(true)
  const goal = useMemo(() => viewPosition(spec, center, size), [spec, center, size])
  useEffect(() => {
    moving.current = true
  }, [goal])
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const stop = () => (moving.current = false)
    c.addEventListener('start', stop)
    return () => c.removeEventListener('start', stop)
  }, [controls])
  useFrame((_, dt) => {
    const c = controls.current
    if (!moving.current) return
    const k = 1 - Math.exp(-4 * Math.min(dt, 0.05))
    camera.position.lerp(goal, k)
    if (c) {
      c.target.lerp(center, k)
      c.update()
    } else camera.lookAt(center)
    if (camera.position.distanceTo(goal) < 0.002) moving.current = false
  })
  return null
}

export interface ProductSceneProps {
  piece: PieceId
  metal: MetalId
  gem?: GemKind
  angle?: ViewAngle
  tone?: 'dark' | 'ivory'
  quality: Quality
  active?: boolean
  interactive?: boolean
  capture?: boolean
  /** Malha de arame (imagem editorial "Design"). */
  wire?: boolean
  zoom?: boolean
  className?: string
}

/** Troca os materiais da peça por arame grafite: mostra a malha 3D por trás da joia. */
function Wireframe({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useEffect(() => {
    const mat = new THREE.MeshBasicMaterial({ color: '#7d6539', wireframe: true, transparent: true, opacity: 0.3, fog: false })
    const id = window.setTimeout(() => {
      ref.current?.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.isMesh) m.material = mat
      })
    }, 50)
    return () => {
      window.clearTimeout(id)
      mat.dispose()
    }
  }, [])
  return <group ref={ref}>{children}</group>
}

export default function ProductScene({ piece, metal, gem, angle = 'hero', tone = 'ivory', quality, active = true, interactive = true, capture = false, wire = false, zoom = false, className }: ProductSceneProps) {
  const def = PIECES[piece]
  const high = quality === 'high'
  const controls = useRef<OrbitControlsImpl | null>(null)
  const stageTone = useMemo<StageTone>(() => ({ light: { value: tone === 'ivory' ? 1 : 0 } }), [tone])
  const center = useMemo(() => new THREE.Vector3(...(angle === 'detail' ? def.focus : def.center)), [def, angle])
  const spec = def.views?.[angle] ?? DEFAULT_VIEWS[angle]
  const start = useMemo(() => viewPosition(spec, center, def.size), [spec, center, def.size])
  const metalRef = useRef(metal)
  metalRef.current = metal
  const bg = tone === 'ivory' ? '#f3efe6' : '#090909'

  return (
    <Canvas
      className={className}
      frameloop={active ? 'always' : 'never'}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      camera={{ fov: 26, near: 0.05, far: 80, position: start.toArray() }}
      gl={{ antialias: true, alpha: false, stencil: false, preserveDrawingBuffer: capture }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = tone === 'ivory' ? 1.0 : 1.05
      }}
      aria-hidden="true"
    >
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, spec[2] * def.size + def.size * 0.8, spec[2] * def.size + def.size * 3.5]} />
      <StudioEnvironment />
      {new URLSearchParams(window.location.search).has('bgenv') && <EnvBackground />}
      <JewelryStage tone={stageTone} reflection={tone === 'dark' && high} />
      {wire ? (
        <Wireframe>
          <group position={[0, def.lift, 0]} rotation={def.rest}>
            <def.Component metal={metalRef} gem={gem} quality={quality} />
          </group>
        </Wireframe>
      ) : (
        <group position={[0, def.lift, 0]} rotation={def.rest}>
          <def.Component metal={metalRef} gem={gem} quality={quality} />
        </group>
      )}
      {tone === 'dark' && high && !wire && (
        <Mirrored>
          <group position={[0, def.lift, 0]} rotation={def.rest}>
            <def.Component metal={metalRef} gem={gem} quality={quality} />
          </group>
        </Mirrored>
      )}
      {tone === 'ivory' && !wire && <ContactBlob width={def.size * 1.6} depth={def.size * 0.5} opacity={0.55} />}
      <CameraRig spec={spec} center={center} size={def.size} controls={controls} />
      {interactive && (
        <OrbitControls
          ref={controls}
          target={center}
          enablePan={false}
          enableZoom={zoom}
          enableDamping
          dampingFactor={0.08}
          minDistance={def.size * 1.2}
          maxDistance={def.size * 4.2}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI / 2 - 0.02}
          rotateSpeed={0.7}
          zoomSpeed={0.6}
        />
      )}
    </Canvas>
  )
}
