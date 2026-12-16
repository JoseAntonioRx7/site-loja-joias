import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { brilliant } from '../brilliant'
import { Gem, GemInstances } from '../Gem'
import { fromTop, smoothstep, sweptBand, taperedTube } from '../geometry'
import type { PieceRenderProps } from './index'
import { useMetal } from '../useMetal'

/**
 * Demais peças da coleção, todas procedurais e com partes nomeadas.
 * Unidade: 1 = 10 mm. Cada peça exporta suas medidas para o enquadramento (pieces/index.tsx).
 */

const UP = new THREE.Vector3(0, 1, 0)
const gemMatrix = (pos: THREE.Vector3, dir: THREE.Vector3, radius: number, spin = 0) => {
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize())
  if (spin) q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, spin))
  return new THREE.Matrix4().compose(pos, q, new THREE.Vector3(radius, radius, radius))
}

function useDispose(...items: (THREE.BufferGeometry | THREE.BufferGeometry[])[]) {
  useEffect(
    () => () => items.flat().forEach((g) => g.dispose()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
}

/** Instâncias de uma geometria de metal (garras, elos, engastes). */
function MetalInstances({ geometry, matrices, material, name }: { geometry: THREE.BufferGeometry; matrices: THREE.Matrix4[]; material: THREE.Material; name: string }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const m = ref.current
    if (!m) return
    matrices.forEach((mx, i) => m.setMatrixAt(i, mx))
    m.instanceMatrix.needsUpdate = true
    m.computeBoundingSphere()
  }, [matrices])
  return <instancedMesh ref={ref} name={name} args={[geometry, material, matrices.length]} frustumCulled={false} />
}

/* ------------------------------------------------------------------ Aliança Essencial */

export const BAND = { inner: 0.87, thickness: 0.17 }

export function PlainBand({ metal }: PieceRenderProps) {
  const geo = useMemo(
    () => sweptBand({ inner: BAND.inner, width: () => 0.26, thickness: () => BAND.thickness, exponent: 2.1, comfort: 0.55 }),
    [],
  )
  useDispose(geo)
  const mat = useMetal(metal)
  return <mesh name="band" geometry={geo} material={mat} />
}

/* ------------------------------------------------------------------ Meia aliança Linha */

export const HALF = { inner: 0.87, thickness: 0.19, stones: 15, stoneR: 0.1, span: 0.82 }

export function HalfEternity({ metal, quality, gem = 'diamond' }: PieceRenderProps) {
  const data = useMemo(() => {
    const band = sweptBand({ inner: HALF.inner, width: () => 0.24, thickness: () => HALF.thickness, exponent: 3.2, comfort: 0.4 })
    const outer = HALF.inner + HALF.thickness
    const gems: THREE.Matrix4[] = []
    const prongs: THREE.Matrix4[] = []
    const b = brilliant()
    const crown = (b.top - 0.026) * HALF.stoneR
    for (let i = 0; i < HALF.stones; i++) {
      const th = Math.PI / 2 - HALF.span + (i / (HALF.stones - 1)) * HALF.span * 2
      const dir = new THREE.Vector3(Math.cos(th), Math.sin(th), 0)
      gems.push(gemMatrix(dir.clone().multiplyScalar(outer + 0.012 - crown * 0.4), dir, HALF.stoneR, Math.PI / 8))
    }
    // Garras compartilhadas entre pedras, nas duas bordas
    for (let i = 0; i <= HALF.stones; i++) {
      const th = Math.PI / 2 - HALF.span - HALF.span / (HALF.stones - 1) + (i / (HALF.stones - 1)) * HALF.span * 2
      const dir = new THREE.Vector3(Math.cos(th), Math.sin(th), 0)
      for (const z of [-0.088, 0.088]) {
        const p = dir.clone().multiplyScalar(outer + 0.03)
        p.z = z
        prongs.push(new THREE.Matrix4().compose(p, new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)))
      }
    }
    const prong = new THREE.SphereGeometry(0.03, 14, 10)
    // Canal: leve rebaixo visual com dois filetes laterais
    const rails = [-0.105, 0.105].map((z) => {
      const curve = new THREE.CatmullRomCurve3(
        Array.from({ length: 24 }, (_, k) => {
          const th = Math.PI / 2 - HALF.span - 0.1 + (k / 23) * (HALF.span * 2 + 0.2)
          return new THREE.Vector3(Math.cos(th) * (outer + 0.008), Math.sin(th) * (outer + 0.008), z)
        }),
      )
      return taperedTube(curve, () => 0.018, 80, 8)
    })
    return { band, gems, prongs, prong, rails }
  }, [])
  useDispose(data.band, data.prong, data.rails)
  const mat = useMetal(metal)
  return (
    <group name="half-eternity">
      <mesh name="band" geometry={data.band} material={mat} />
      {data.rails.map((g, i) => (
        <mesh key={i} name={`rail-${i}`} geometry={g} material={mat} />
      ))}
      <MetalInstances name="prongs" geometry={data.prong} matrices={data.prongs} material={mat} />
      <GemInstances name="stones" kind={gem} quality={quality} matrices={data.gems} />
    </group>
  )
}

/* ------------------------------------------------------------------ Pingente Orbe */

export const PENDANT = { stoneR: 0.35, y: 1.25 }

export function Pendant({ metal, quality, gem = 'sapphire' }: PieceRenderProps) {
  const data = useMemo(() => {
    const R = PENDANT.stoneR
    // Aro fechado (bezel): perfil girado em torno do eixo da pedra
    const prof = [
      [R * 0.96, -0.13],
      [R * 1.16, -0.13],
      [R * 1.19, -0.08],
      [R * 1.19, 0.06],
      [R * 1.14, 0.1],
      [R * 0.95, 0.07],
      [R * 0.94, -0.02],
      [R * 0.96, -0.13],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    const bezel = new THREE.LatheGeometry(prof, 96)
    bezel.computeVertexNormals()
    // Fundo fechado atrás da pedra
    const back = new THREE.CylinderGeometry(R * 1.0, R * 0.55, 0.22, 64, 1, false)
    back.translate(0, -0.24, 0)
    const bail = new THREE.TorusGeometry(0.1, 0.028, 14, 48)
    // Corrente: elos alternados ao longo de duas curvas que sobem em V
    const link = new THREE.TorusGeometry(0.042, 0.011, 8, 20)
    link.scale(1, 1.35, 1)
    const links: THREE.Matrix4[] = []
    const top = new THREE.Vector3(0, R * 1.19 + 0.17, 0)
    for (const side of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        top.clone(),
        new THREE.Vector3(side * 0.18, top.y + 0.6, -0.04),
        new THREE.Vector3(side * 0.6, top.y + 1.8, -0.18),
        new THREE.Vector3(side * 1.25, top.y + 3.6, -0.4),
      ])
      const n = Math.round(curve.getLength() / 0.07)
      for (let i = 1; i < n; i++) {
        const t = i / n
        const p = curve.getPointAt(t)
        const tan = curve.getTangentAt(t)
        const q = new THREE.Quaternion().setFromUnitVectors(UP, tan)
        q.multiply(new THREE.Quaternion().setFromAxisAngle(UP, (i % 2) * (Math.PI / 2)))
        links.push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1)))
      }
    }
    return { bezel, back, bail, link, links, top }
  }, [])
  useDispose(data.bezel, data.back, data.bail, data.link)
  const mat = useMetal(metal)
  const R = PENDANT.stoneR
  return (
    <group name="pendant" position={[0, PENDANT.y, 0]}>
      {/* Mesa voltada para a frente (+Z) */}
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh name="bezel" geometry={data.bezel} material={mat} />
        <mesh name="back" geometry={data.back} material={mat} />
        <Gem name="stone" kind={gem} quality={quality} radius={R} rotation={[0, Math.PI / 8, 0]} />
      </group>
      <mesh name="bail" geometry={data.bail} material={mat} position={[0, R * 1.19 + 0.08, -0.02]} rotation={[0, Math.PI / 2, 0]} />
      <MetalInstances name="chain" geometry={data.link} matrices={data.links} material={mat} />
    </group>
  )
}

/* ------------------------------------------------------------------ Brincos Ponto de Luz */

export const STUDS = { stoneR: 0.25, y: 0.95, gap: 0.5 }

function buildStud() {
  const R = STUDS.stoneR
  const b = brilliant()
  const prongs: THREE.BufferGeometry[] = []
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4
    const P = (r: number, y: number) => new THREE.Vector3(r * Math.cos(a) * R, y * R, r * Math.sin(a) * R)
    const curve = new THREE.CatmullRomCurve3([P(0.45, -1.15), P(0.85, -0.6), P(1.07, -0.08), P(1.06, 0.08), P(0.95, b.crownAt(0.95, a) + 0.1)], false, 'centripetal')
    prongs.push(taperedTube(curve, (t) => R * (0.12 - 0.025 * t), 40, 12, [false, true]))
  }
  const basket = new THREE.TorusGeometry(R * 0.78, R * 0.07, 10, 48)
  basket.rotateX(Math.PI / 2).translate(0, -0.55 * R, 0)
  const post = new THREE.CylinderGeometry(0.035, 0.035, 1.05, 16)
  post.translate(0, -0.52 - 0.3 * R, 0)
  const back = new THREE.TorusGeometry(0.16, 0.05, 12, 40)
  back.rotateX(Math.PI / 2).translate(0, -0.85, 0)
  return { prongs, basket, post, back }
}

export function Studs({ metal, quality, gem = 'diamond' }: PieceRenderProps) {
  const geo = useMemo(buildStud, [])
  useDispose(geo.prongs, geo.basket, geo.post, geo.back)
  const mat = useMetal(metal)
  return (
    <group name="studs" position={[0, STUDS.y, 0]}>
      {[-1, 1].map((side) => (
        <group key={side} name={side < 0 ? 'stud-left' : 'stud-right'} position={[side * STUDS.gap, 0, side * 0.1]} rotation={[Math.PI / 2 - 0.12, 0, side * 0.08]}>
          {geo.prongs.map((g, i) => (
            <mesh key={i} name={`prong-${i}`} geometry={g} material={mat} />
          ))}
          <mesh name="basket" geometry={geo.basket} material={mat} />
          <mesh name="post" geometry={geo.post} material={mat} />
          <mesh name="back" geometry={geo.back} material={mat} />
          <Gem name="stone" kind={gem} quality={quality} radius={STUDS.stoneR} rotation={[0, Math.PI / 8, 0]} />
        </group>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ Pulseira Rio */

export const TENNIS = { radius: 2.8, stoneR: 0.13, y: 0.16 }

export function Tennis({ metal, quality, gem = 'diamond' }: PieceRenderProps) {
  const data = useMemo(() => {
    const R = TENNIS.stoneR
    const n = Math.floor((Math.PI * 2 * TENNIS.radius) / 0.31)
    const gems: THREE.Matrix4[] = []
    const cups: THREE.Matrix4[] = []
    const prongs: THREE.Matrix4[] = []
    const links: THREE.Matrix4[] = []
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const c = new THREE.Vector3(Math.cos(a) * TENNIS.radius, TENNIS.y, Math.sin(a) * TENNIS.radius)
      const rot = new THREE.Quaternion().setFromAxisAngle(UP, -a)
      gems.push(new THREE.Matrix4().compose(c, rot.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.PI / 8)), new THREE.Vector3(R, R, R)))
      cups.push(new THREE.Matrix4().compose(c.clone().setY(TENNIS.y - 0.075), rot, new THREE.Vector3(1, 1, 1)))
      for (let k = 0; k < 4; k++) {
        const pa = (k / 4) * Math.PI * 2 + Math.PI / 4
        const off = new THREE.Vector3(Math.cos(pa) * R * 1.02, R * 0.12, Math.sin(pa) * R * 1.02).applyQuaternion(rot)
        prongs.push(new THREE.Matrix4().compose(c.clone().add(off), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)))
      }
      const la = ((i + 0.5) / n) * Math.PI * 2
      links.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(Math.cos(la) * TENNIS.radius, TENNIS.y - 0.1, Math.sin(la) * TENNIS.radius),
          new THREE.Quaternion().setFromAxisAngle(UP, -la),
          new THREE.Vector3(1, 1, 1),
        ),
      )
    }
    // Engaste redondo (coroa) com aro superior: superfícies curvas refletem o estúdio como ouro polido
    const cup = new THREE.LatheGeometry(
      [
        [R * 0.55, -0.07],
        [R * 0.8, -0.06],
        [R * 1.08, 0.03],
        [R * 1.14, 0.065],
        [R * 1.06, 0.075],
        [R * 0.98, 0.06],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      32,
    )
    cup.computeVertexNormals()
    const prong = new THREE.SphereGeometry(0.03, 16, 12)
    const link = new THREE.CapsuleGeometry(0.03, 0.09, 6, 12)
    link.rotateX(Math.PI / 2)
    return { gems, cups, prongs, links, cup, prong, link }
  }, [])
  useDispose(data.cup, data.prong, data.link)
  const mat = useMetal(metal)
  return (
    <group name="tennis">
      <MetalInstances name="settings" geometry={data.cup} matrices={data.cups} material={mat} />
      <MetalInstances name="prongs" geometry={data.prong} matrices={data.prongs} material={mat} />
      <MetalInstances name="links" geometry={data.link} matrices={data.links} material={mat} />
      <GemInstances name="stones" kind={gem} quality={quality} matrices={data.gems} />
    </group>
  )
}

/* ------------------------------------------------------------------ Bracelete Arco */

export const BANGLE = { inner: 3.0, thickness: 0.4 }

export function Bangle({ metal }: PieceRenderProps) {
  const geo = useMemo(
    () =>
      sweptBand({
        inner: BANGLE.inner,
        width: (th) => 0.62 - 0.08 * smoothstep(0.3, 1, fromTop(th) / Math.PI),
        thickness: () => BANGLE.thickness,
        exponent: 2.0,
        comfort: 0.3,
        segments: 320,
      }),
    [],
  )
  useDispose(geo)
  const mat = useMetal(metal)
  return <mesh name="bangle" geometry={geo} material={mat} />
}
