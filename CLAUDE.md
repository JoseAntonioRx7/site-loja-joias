# CLAUDE.md — modelo-joalheria

Leia antes: `../PLAYBOOK-SITES-3D.md` (processo e técnicas) e `../CLAUDE.md` (regras fixas da pasta).

## Arquitetura
- Vite 8 + React 19 + TypeScript estrito, three 0.187 + @react-three/fiber 9 + drei, GSAP ScrollTrigger, Lenis.
- Roteador próprio em `src/router.ts` (History API, sem dependência). Rotas: `/`, `/colecao`, `/colecao/:categoria`, `/joia/:slug`, `/politicas`.
- `src/main.tsx`: `?render=…` abre o estúdio de captura (`src/render/RenderStudio.tsx`); senão carrega `App` sob demanda.
- **three.js só entra pelos componentes `lazy`** (`FilmScene`, `ProductScene`). Dados de interface dos metais ficam em `src/data/metals.ts` (sem three). Não importe nada de `src/three/**` em código de página, exceto `import type`.

## Filme de abertura
- `filmTimeline.ts`: `FilmState` mutável + `KEYFRAMES` desktop/mobile + `buildFilmTimeline` (timeline pausada, ScrollTrigger `scrub: true`).
- `FilmScene.tsx` / `FilmRig` (useFrame prioridade −1) amortece a câmera e o anel em direção ao estado, aplica parallax do mouse, arraste (`FilmInput`), intensidade e rotação do ambiente, tom escuro→marfim (`StageTone.light`).
- "Mobile" = `(max-width: 767px), (max-aspect-ratio: 4/5)`: tablets em retrato usam o enquadramento vertical. O mesmo media query está no CSS do filme.
- Painéis centralizados usam a propriedade CSS `translate` (o GSAP anima `transform`).
- O arraste ignora cliques em `a,button,input,select,textarea,label,fieldset` — sem isso, a captura de ponteiro engole o clique nos seletores.

## Joias
- `src/three/jewelry/`: `brilliant.ts` (lapidação), `gemMaterial.ts` (shader da pedra), `studioEnv.ts` (HDR procedural), `metals.ts`, `geometry.ts` (`sweptBand`, `taperedTube`), `pieces/` (peças e registro `PIECES` com enquadramento e `views` por peça).
- Reflexo no chão = cópia espelhada da peça (`Mirrored`) + chão translúcido. Não use `MeshReflectorMaterial` (veja o playbook).
- Não use `anisotropy` no material de metal: deixa o ouro chapado.

## Testes e imagens
- Imagens de produto/filme/editorial: `npm run posters` com o dev server rodando (porta 5176). Saída em `public/assets/jewelry/`.
- Capturas de teste: Playwright com `channel: 'msedge'`, `reducedMotion: 'no-preference'`, aguardando `.film.is-ready`.
- Teste cada capítulo em 1440×900, 1280×720, 820×1180 e 390×844, mais o fallback com `reducedMotion: 'reduce'`.

## Regras
- Marca fictícia, preços/especificações ilustrativos, sem certificações ou procedência.
- Formulário honesto (avisa quando não há `formEndpoint`). Sem checkout falso.
- "Desenvolvido por TIentrega." e o aviso de site modelo **só no rodapé**.
