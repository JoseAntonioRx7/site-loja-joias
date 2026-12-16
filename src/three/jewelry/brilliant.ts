import * as THREE from 'three'

/**
 * Lapidação brilhante redonda (57 facetas + cintura), gerada por planos.
 * Unidade: raio da cintura = 1. Mesa voltada para +Y, culaça para -Y.
 *
 * Os planos de coroa e pavilhão são calculados a partir das proporções clássicas; o sólido é obtido
 * recortando um cubo por todos os planos (poliedro convexo). Assim cada faceta é exatamente plana e
 * o mesmo conjunto de planos alimenta o shader que traça a luz dentro da pedra.
 */

export interface BrilliantProportions {
  /** Raio dos cantos da mesa (octógono). */
  table: number
  /** Altura da coroa acima da cintura. */
  crown: number
  /** Profundidade do pavilhão abaixo da cintura. */
  pavilion: number
  /** Meia espessura da cintura. */
  girdle: number
  /** Raio das pontas das estrelas. */
  star: number
  /** Raio das pontas das facetas inferiores da cintura. */
  lowerHalf: number
}

export const IDEAL: BrilliantProportions = {
  table: 0.57,
  crown: 0.31,
  pavilion: 0.86,
  girdle: 0.026,
  star: 0.77,
  lowerHalf: 0.24,
}

type Plane = { n: THREE.Vector3; w: number; kind: 'table' | 'crown' | 'pavilion' | 'girdle' }

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const polar = (r: number, a: number, y: number) => V(r * Math.cos(a), y, r * Math.sin(a))

/** Plano por três pontos, com a normal apontando para fora (para longe da origem). */
function planeFrom(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, kind: Plane['kind']): Plane {
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize()
  let w = n.dot(a)
  if (w < 0) {
    n.negate()
    w = -w
  }
  return { n, w, kind }
}

/** Plano que contém o segmento a→b e a direção horizontal `t` (facetas em pipa, simétricas). */
function planeWithTangent(a: THREE.Vector3, b: THREE.Vector3, t: THREE.Vector3, kind: Plane['kind']) {
  return planeFrom(a, b, a.clone().add(t), kind)
}

export function brilliantPlanes(p: BrilliantProportions = IDEAL): Plane[] {
  const planes: Plane[] = []
  const gt = p.girdle
  const yT = gt + p.crown
  const yC = -gt - p.pavilion
  const step = Math.PI / 4
  const half = step / 2

  // Mesa
  planes.push({ n: V(0, 1, 0), w: yT, kind: 'table' })

  for (let i = 0; i < 8; i++) {
    const a = i * step
    const t = V(-Math.sin(a), 0, Math.cos(a))
    const ti = polar(p.table, a, yT)
    const ti1 = polar(p.table, a + step, yT)
    const g0 = polar(1, a, gt)
    // Pipa (bezel): contém a aresta mesa→cintura e é perpendicular ao plano de simetria
    planes.push(planeWithTangent(ti, g0, t, 'crown'))
    // Ponta da estrela: está sobre a pipa i (e, por simetria, sobre a pipa i+1)
    const proj = p.star * Math.cos(half)
    const ys = yT - ((proj - p.table) / (1 - p.table)) * (yT - gt)
    const s = polar(p.star, a + half, ys)
    planes.push(planeFrom(ti, ti1, s, 'crown')) // estrela
    planes.push(planeFrom(s, polar(1, a, gt), polar(1, a + half, gt), 'crown')) // meia faceta superior
    planes.push(planeFrom(s, polar(1, a + half, gt), polar(1, a + step, gt), 'crown'))

    // Pavilhão: faceta principal (pipa do culaça até a cintura)
    const c = V(0, yC, 0)
    const gb = polar(1, a, -gt)
    planes.push(planeWithTangent(c, gb, t, 'pavilion'))
    const projL = p.lowerHalf * Math.cos(half)
    const yl = yC + projL * (p.pavilion)
    const l = polar(p.lowerHalf, a + half, yl)
    planes.push(planeFrom(l, polar(1, a, -gt), polar(1, a + half, -gt), 'pavilion'))
    planes.push(planeFrom(l, polar(1, a + half, -gt), polar(1, a + step, -gt), 'pavilion'))
  }

  // Cintura: 64 facetas verticais (o traçador usa o cilindro exato)
  for (let k = 0; k < 64; k++) {
    const a = (k / 64) * Math.PI * 2
    const n = V(Math.cos(a), 0, Math.sin(a))
    planes.push({ n, w: Math.cos(Math.PI / 64), kind: 'girdle' })
  }
  return planes
}

/* ------------------------------------------------------------------ recorte do poliedro */

type Face = { plane: number; verts: THREE.Vector3[] }

function clipConvex(planes: Plane[]): Face[] {
  const B = 3
  const box: Plane[] = [
    { n: V(1, 0, 0), w: B, kind: 'girdle' },
    { n: V(-1, 0, 0), w: B, kind: 'girdle' },
    { n: V(0, 1, 0), w: B, kind: 'girdle' },
    { n: V(0, -1, 0), w: B, kind: 'girdle' },
    { n: V(0, 0, 1), w: B, kind: 'girdle' },
    { n: V(0, 0, -1), w: B, kind: 'girdle' },
  ]
  const corners = (pl: Plane) => {
    // Quadrado grande sobre o plano da caixa
    const n = pl.n
    const u = Math.abs(n.y) < 0.9 ? V(0, 1, 0).cross(n).normalize() : V(1, 0, 0).cross(n).normalize()
    const v = n.clone().cross(u)
    const c = n.clone().multiplyScalar(pl.w)
    return [
      c.clone().addScaledVector(u, -B).addScaledVector(v, -B),
      c.clone().addScaledVector(u, B).addScaledVector(v, -B),
      c.clone().addScaledVector(u, B).addScaledVector(v, B),
      c.clone().addScaledVector(u, -B).addScaledVector(v, B),
    ]
  }
  let faces: Face[] = box.map((pl) => ({ plane: -1, verts: corners(pl) }))

  planes.forEach((pl, idx) => {
    const next: Face[] = []
    const cap: THREE.Vector3[] = []
    const dist = (p: THREE.Vector3) => pl.n.dot(p) - pl.w
    for (const f of faces) {
      const out: THREE.Vector3[] = []
      const vs = f.verts
      for (let i = 0; i < vs.length; i++) {
        const a = vs[i]
        const b = vs[(i + 1) % vs.length]
        const da = dist(a)
        const db = dist(b)
        if (da <= 1e-9) out.push(a)
        if ((da < -1e-9 && db > 1e-9) || (da > 1e-9 && db < -1e-9)) {
          const p = a.clone().lerp(b, da / (da - db))
          out.push(p)
          cap.push(p)
        } else if (Math.abs(da) <= 1e-9) cap.push(a)
      }
      if (out.length >= 3) next.push({ plane: f.plane, verts: out })
    }
    const uniq: THREE.Vector3[] = []
    cap.forEach((p) => {
      if (!uniq.some((q) => q.distanceToSquared(p) < 1e-14)) uniq.push(p)
    })
    if (uniq.length >= 3) {
      const center = uniq.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / uniq.length)
      const u = uniq[0].clone().sub(center).normalize()
      const v = pl.n.clone().cross(u)
      uniq.sort((p, q) => {
        const dp = p.clone().sub(center)
        const dq = q.clone().sub(center)
        return Math.atan2(dp.dot(v), dp.dot(u)) - Math.atan2(dq.dot(v), dq.dot(u))
      })
      next.push({ plane: idx, verts: uniq })
    }
    faces = next
  })
  return faces
}

export interface BrilliantData {
  geometry: THREE.BufferGeometry
  /** Planos usados pelo traçador: xyz = normal externa, w = distância. Sem a cintura (cilindro). */
  tracePlanes: THREE.Vector4[]
  /** Altura da mesa e do culaça (unidades do raio). */
  top: number
  bottom: number
  /** Altura da coroa / pavilhão num raio r (para posicionar garras). */
  crownAt: (r: number, a?: number) => number
  pavilionAt: (r: number, a?: number) => number
  facets: number
}

let cache: BrilliantData | null = null

export function brilliant(): BrilliantData {
  if (cache) return cache
  const planes = brilliantPlanes()
  const faces = clipConvex(planes)
  const pos: number[] = []
  const nor: number[] = []
  const facetId: number[] = []
  faces.forEach((f, fi) => {
    if (f.plane < 0) return
    const n = planes[f.plane].n
    for (let i = 1; i < f.verts.length - 1; i++) {
      const a = f.verts[0]
      let b = f.verts[i]
      let c = f.verts[i + 1]
      const cr = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a))
      if (cr.dot(n) < 0) [b, c] = [c, b]
      for (const p of [a, b, c]) {
        pos.push(p.x, p.y, p.z)
        nor.push(n.x, n.y, n.z)
        facetId.push(fi)
      }
    }
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  geometry.setAttribute('facet', new THREE.Float32BufferAttribute(facetId, 1))
  geometry.computeBoundingSphere()
  geometry.computeBoundingBox()

  const crownPl = planes.filter((p) => p.kind === 'crown' || p.kind === 'table')
  const pavPl = planes.filter((p) => p.kind === 'pavilion')
  const used = new Set(faces.map((f) => f.plane))
  const tracePlanes = planes
    .filter((p, i) => p.kind !== 'girdle' && used.has(i))
    .map((p) => new THREE.Vector4(p.n.x, p.n.y, p.n.z, p.w))

  // Altura da superfície num ponto radial (direção x): min dos planos da coroa / max do pavilhão
  const along = (p: Plane, r: number, a: number) => (p.w - (p.n.x * Math.cos(a) + p.n.z * Math.sin(a)) * r) / p.n.y
  const crownAt = (r: number, a = 0) => Math.min(...crownPl.map((p) => along(p, r, a)))
  const pavilionAt = (r: number, a = 0) => Math.max(...pavPl.map((p) => along(p, r, a)))

  cache = {
    geometry,
    tracePlanes,
    top: IDEAL.girdle + IDEAL.crown,
    bottom: -IDEAL.girdle - IDEAL.pavilion,
    crownAt,
    pavilionAt,
    facets: faces.filter((f) => f.plane >= 0).length,
  }
  return cache
}
