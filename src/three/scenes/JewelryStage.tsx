import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { studioEnvironment } from '../jewelry/studioEnv'

/** Ambiente HDR procedural aplicado à cena (metal e pedras). */
export function StudioEnvironment({ intensity = 1 }: { intensity?: number }) {
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const tex = studioEnvironment()
    scene.environment = tex
    scene.environmentIntensity = intensity
    return () => {
      scene.environment = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene])
  return null
}

export const DARK = new THREE.Color('#090909')
export const IVORY = new THREE.Color('#f3efe6')

/**
 * Tom do palco: 0 = estúdio preto, 1 = marfim. Fundo, neblina, chão e brilho de fundo seguem o mesmo valor,
 * por isso a passagem do escuro para o claro é contínua.
 */
export interface StageTone {
  light: { value: number }
}

const backdropVS = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
const backdropFS = /* glsl */ `
  uniform float uLight;
  uniform vec3 uDark;
  uniform vec3 uIvory;
  uniform vec2 uCenter;
  varying vec2 vUv;
  void main() {
    // Halo só na metade de cima: na linha do horizonte ele já é zero (sem emenda com o chão)
    vec2 p = (vUv - uCenter) * vec2(1.6, 1.0);
    float glow = exp(-dot(p, p) * 6.0) * smoothstep(0.42, 0.85, vUv.y);
    vec3 base = mix(uDark, uIvory, uLight);
    vec3 warmDark = vec3(0.075, 0.058, 0.04);
    vec3 warmLight = vec3(1.0, 0.985, 0.955);
    vec3 col = base + mix(warmDark * 0.22, (warmLight - uIvory) * 0.9, uLight) * glow;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

/** Fundo que acompanha a câmera (nunca mostra bordas) com um halo suave atrás da joia. */
function Backdrop({ tone }: { tone: StageTone }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: backdropVS,
        fragmentShader: backdropFS,
        uniforms: { uLight: tone.light, uDark: { value: DARK.clone() }, uIvory: { value: IVORY.clone() }, uCenter: { value: new THREE.Vector2(0.5, 0.82) } },
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    [tone],
  )
  const mesh = useMemo(() => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat), [mat])
  const { camera } = useThree()
  const dir = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    // Plano a 30 unidades atrás do alvo, sempre de frente para a câmera
    camera.getWorldDirection(dir)
    mesh.position.copy(camera.position).addScaledVector(dir, 30)
    mesh.quaternion.copy(camera.quaternion)
    const cam = camera as THREE.PerspectiveCamera
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 30 * 1.05
    mesh.scale.set(h * cam.aspect, h, 1)
  })
  useEffect(
    () => () => {
      mesh.geometry.dispose()
      mat.dispose()
    },
    [mesh, mat],
  )
  return <primitive object={mesh} renderOrder={-10} />
}

/**
 * Chão: plano translúcido da cor do fundo, desenhado por cima do reflexo (a peça espelhada em y < 0).
 * Ele se dissolve com a distância (alphaMap radial), então não há linha de horizonte: o fundo aparece por trás.
 */
function Floor({ tone, reflection }: { tone: StageTone; reflection: boolean }) {
  const alpha = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grad.addColorStop(0, '#fff')
    grad.addColorStop(0.35, '#fff')
    grad.addColorStop(1, '#000')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: DARK.clone(), alphaMap: alpha, transparent: true, depthWrite: false, toneMapped: false, fog: false }),
    [alpha],
  )
  useEffect(
    () => () => {
      alpha.dispose()
      mat.dispose()
    },
    [alpha, mat],
  )
  useFrame(() => {
    const l = tone.light.value
    mat.color.copy(DARK).lerp(IVORY, l)
    // Quanto do reflexo aparece: mais no estúdio preto, quase nada no marfim
    mat.opacity = reflection ? THREE.MathUtils.lerp(0.8, 0.95, l) : 1
  })
  return (
    <mesh name="floor" rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mat} renderOrder={2}>
      <circleGeometry args={[16, 64]} />
    </mesh>
  )
}

/** Reflexo exato: os mesmos objetos espelhados abaixo do chão. */
export function Mirrored({ children }: { children: React.ReactNode }) {
  return <group scale={[1, -1, 1]}>{children}</group>
}

/** Fundo da cena e neblina acompanham o tom do palco. */
function ToneSync({ tone }: { tone: StageTone }) {
  const scene = useThree((s) => s.scene)
  const c = useMemo(() => new THREE.Color(), [])
  useFrame(() => {
    if (scene.background === scene.environment) return
    c.copy(DARK).lerp(IVORY, tone.light.value)
    if (scene.background instanceof THREE.Color) scene.background.copy(c)
    else scene.background = c.clone()
    if (scene.fog) scene.fog.color.copy(c)
  })
  return null
}

export function JewelryStage({ tone, reflection = true, floor = true }: { tone: StageTone; reflection?: boolean; floor?: boolean }) {
  return (
    <>
      <ToneSync tone={tone} />
      <Backdrop tone={tone} />
      {floor && <Floor tone={tone} reflection={reflection} />}
    </>
  )
}

/** Sombra de contato barata: textura borrada num plano (o ContactShadows escureceu um quadrado no projeto anterior). */
export function ContactBlob({ width = 1.6, depth = 0.5, opacity = 0.75, y = 0.002 }: { width?: number; depth?: number; opacity?: number; y?: number }) {
  const tex = useMemo(() => {
    const W = 256
    const H = 128
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d')!
    g.filter = 'blur(16px)'
    g.fillStyle = 'rgba(0,0,0,0.5)'
    g.beginPath()
    g.ellipse(W / 2, H / 2, W * 0.36, H * 0.26, 0, 0, Math.PI * 2)
    g.fill()
    g.filter = 'blur(5px)'
    g.fillStyle = 'rgba(0,0,0,0.75)'
    g.beginPath()
    g.ellipse(W / 2, H / 2, W * 0.26, H * 0.12, 0, 0, Math.PI * 2)
    g.fill()
    return new THREE.CanvasTexture(c)
  }, [])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} renderOrder={1}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}
