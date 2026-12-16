# Modelo Joalheria — website modelo 3D

Website modelo demonstrativo para joalherias. A abertura é um **anel solitário em 3D, renderizado em tempo real**, guiado pela rolagem em quatro capítulos e com a passagem do estúdio escuro para o marfim. Depois vêm as seções editoriais, o catálogo, as páginas de produto e o formulário de atendimento.

A marca "Modelo Joalheria" é fictícia. Produtos, preços e especificações são ilustrativos.

## Como rodar

```bash
npm install
npm run dev        # http://localhost:5176
npm run build      # gera dist/ (inclui 404.html para hospedagens sem reescrita)
npm run preview    # http://localhost:4176
```

`?motion=full` ignora a preferência de "reduzir movimento" do sistema (apenas para testes).
`?quality=high|low` força a qualidade da cena 3D.

## O que tem no site

| Parte | Onde |
|---|---|
| Hero 3D: mouse move luz e perspectiva, arraste gira o anel (com limites; no toque, só o gesto horizontal), seletor de ouro amarelo/branco/rosé troca o material real | `src/components/film/JewelFilm.tsx`, `src/three/scenes/FilmScene.tsx` |
| Capítulos 01 The reveal · 02 The details (macro na pedra e garras) · 03 The craft (órbita parcial) · 04 The signature · transição "From dark to light" | `src/animations/timelines/filmTimeline.ts`, `src/data/film.ts` |
| Crafted with purpose · Categorias · The collection · Signature services · Built with purpose · New collection · Our story · Private appointment | `src/pages/Home.tsx`, `src/data/editorial.ts` |
| Catálogo com filtro por categoria (`/colecao`, `/colecao/aneis` …) | `src/pages/Catalog.tsx` |
| Página de produto (`/joia/aurora` …): galeria, visualizador 3D, metal, tamanho, especificações, cuidados, relacionados, reserva e consulta privada | `src/pages/ProductPage.tsx`, `src/three/scenes/ProductScene.tsx` |
| Políticas e 404 | `src/pages/Policies.tsx`, `src/pages/NotFound.tsx` |

## Joias 3D (todas procedurais, sem modelos de terceiros)

- **Diamante**: lapidação brilhante de 57 facetas gerada por recorte de poliedro convexo (`brilliant.ts`), com shader de traçado de raios analítico (Fresnel, reflexão interna total, dispersão por canal e absorção para safiras e esmeraldas) em `gemMaterial.ts`.
- **Estúdio**: ambiente HDR procedural (softboxes, faixas, rebatedor e pontos de brilho) em `studioEnv.ts`. Nenhum HDRI baixado.
- **Peças**: solitário de seis garras com ombros em catedral, meia aliança, aliança lisa, pingente com aro fechado e corrente, brincos de quatro garras, pulseira riviera e bracelete. Cada peça tem partes nomeadas (`band`, `prong-3`, `stone`, `chain` …).
- **Fallback**: sem WebGL ou com movimento reduzido, o filme vira uma sequência de imagens geradas do mesmo modelo.

## Adaptar para uma joalheria real

1. `src/config/site.ts`: nome, contato, redes sociais, `formEndpoint` (URL que recebe POST JSON do formulário), moeda e exibição de preços.
2. `src/data/catalog.ts`: produtos, categorias, tamanhos, cuidados. Informe `weight` somente com o peso real.
3. `src/data/editorial.ts` e `src/data/film.ts`: textos. **Substitua a história de exemplo** pela história verdadeira da joalheria.
4. Imagens editoriais em `public/assets/jewelry/editorial/`. As fotos `editorial-flatlay`, `editorial-rose`, `editorial-front` e `editorial-diamond` foram fornecidas pelo cliente como referência: **confirme o direito de uso antes de publicar**.
5. Depois de mudar peças ou metais: `npm run dev` e, em outro terminal, `npm run posters` para regenerar as imagens de produto e do filme.

## Formulário

O formulário valida nome, e-mail, telefone (opcional), interesse, data e mensagem. Sem `formEndpoint` configurado, ele avisa que nada foi enviado. Não existe checkout: "Reservar esta joia" abre o atendimento com a peça, o metal e o tamanho já preenchidos.

## Hospedagem

Site estático. Para as rotas (`/joia/…`), use `public/_redirects` (Netlify) ou o `404.html` gerado no build (GitHub Pages e similares).

---
Desenvolvido por TIentrega.
