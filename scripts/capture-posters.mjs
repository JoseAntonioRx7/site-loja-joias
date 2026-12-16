/**
 * Gera as imagens estáticas a partir dos próprios modelos 3D (sem fotos de terceiros):
 *  - produtos: três quartos em cada metal, vista superior, detalhe e fundo escuro → public/assets/jewelry/products/
 *  - quadros do filme para a versão sem WebGL / movimento reduzido               → public/assets/jewelry/film/
 *  - imagens editoriais "Design" (malha) e "Craftsmanship" (garras)             → public/assets/jewelry/editorial/
 *
 * Uso:
 *   1. npm run dev                (em outro terminal, porta 5176)
 *   2. npm run posters            (usa o Microsoft Edge/Chrome instalado; ou defina BROWSER_CHANNEL)
 *      npm run posters -- aurora  (só os arquivos cujo nome contém "aurora")
 */
import { chromium } from 'playwright'
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public/assets/jewelry')
const BASE = process.env.RENDER_URL ?? 'http://localhost:5176'
const channel = process.env.BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chrome')

// Mantém em sincronia com src/data/catalog.ts
const PRODUCTS = [
  ['aurora', 'solitaire', 'yellow', 'diamond'],
  ['linha', 'halfEternity', 'white', 'diamond'],
  ['essencial', 'band', 'yellow', ''],
  ['orbe', 'pendant', 'yellow', 'sapphire'],
  ['ponto-de-luz', 'studs', 'white', 'diamond'],
  ['rio', 'tennis', 'yellow', 'diamond'],
  ['arco', 'bangle', 'yellow', ''],
]
const METALS = ['yellow', 'white', 'rose']

/** [pasta/arquivo, query, largura, altura] — capturado com deviceScaleFactor 1.25 */
const JOBS = []
for (const [slug, piece, metal, gem] of PRODUCTS) {
  const g = gem ? `&gem=${gem}` : ''
  for (const m of METALS) JOBS.push([`products/${slug}-hero-${m}`, `render=piece&piece=${piece}&metal=${m}${g}&angle=hero&tone=ivory`, 800, 1000])
  JOBS.push([`products/${slug}-hero`, `render=piece&piece=${piece}&metal=${metal}${g}&angle=hero&tone=ivory`, 800, 1000])
  JOBS.push([`products/${slug}-top`, `render=piece&piece=${piece}&metal=${metal}${g}&angle=top&tone=ivory`, 800, 1000])
  JOBS.push([`products/${slug}-detail`, `render=piece&piece=${piece}&metal=${metal}${g}&angle=detail&tone=ivory`, 800, 1000])
  JOBS.push([`products/${slug}-dark`, `render=piece&piece=${piece}&metal=${metal}${g}&angle=hero&tone=dark`, 800, 1000])
}
for (const f of [0, 1, 2, 3, 4, 5]) JOBS.push([`film/film-0${f}`, `render=film&frame=${f}&wait=3500`, 1280, 800])
JOBS.push(['editorial/render-design', 'render=piece&piece=solitaire&angle=hero&tone=ivory&wire=1', 960, 720])
JOBS.push(['editorial/render-craft', 'render=piece&piece=solitaire&metal=yellow&angle=detail&tone=dark', 960, 720])

const only = process.argv.slice(2)
await mkdir(join(OUT, 'products'), { recursive: true })
await mkdir(join(OUT, 'film'), { recursive: true })
await mkdir(join(OUT, 'editorial'), { recursive: true })
const browser = await chromium.launch({ channel, args: ['--ignore-gpu-blocklist', '--enable-gpu'] })

for (const [name, query, w, h] of JOBS) {
  if (only.length && !only.some((o) => name.includes(o))) continue
  process.stdout.write(`→ ${name} … `)
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1.25, reducedMotion: 'no-preference' })
  page.on('pageerror', (e) => console.error('\n  erro na página:', e.message))
  await page.goto(`${BASE}/?${query}`)
  await page.waitForFunction('window.__renderReady === true', null, { timeout: 120_000 })
  const png = await page.screenshot()
  await sharp(png).webp({ quality: 80, effort: 5 }).toFile(join(OUT, `${name}.webp`))
  await page.close()
  console.log('ok')
}
await browser.close()
