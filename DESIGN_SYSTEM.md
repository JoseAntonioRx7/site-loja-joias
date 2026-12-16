# Design system — Modelo Joalheria

Abertura em preto de estúdio, loja em marfim. O dourado é acento, nunca fundo.

## Cores (`src/styles/tokens.css`)

| Token | Hex | Uso |
|---|---|---|
| `--ivory` | #F3EFE6 | fundo principal da loja |
| `--bone` | #E8E1D5 | fundo de imagens e da seção de atendimento |
| `--champagne` | #C5A46D | acentos sobre fundo escuro (números, citações) |
| `--gold` | #A98A55 | foco, filetes |
| `--stone` | #C9C1B4 | detalhes neutros |
| `--charcoal` | #24231F | texto, faixa de serviços, botões |
| `--black` | #090909 | filme 3D, rodapé |
| `--ink-soft` | #5C574D | texto secundário sobre marfim (6.3:1) |
| `--gold-text` | #7D6539 | dourado legível sobre marfim (4.8:1) |
| `--ivory-dim` | #B9B2A5 | texto secundário sobre preto (9.5:1) |

O ouro do 3D não usa essas cores: cada liga tem refletância física própria em `src/three/jewelry/metals.ts`. As amostras do seletor (`--swatch`) ficam em `src/data/metals.ts`.

## Tipografia
- **Bodoni Moda** (variável): títulos e nomes de joias. Peso 400, entreletra −0.025em, contraste alto, como gravação em metal. Hero em caixa alta.
- **Manrope** (variável): texto, interface e números.
- Escala: `--fs-d-sm` 1.6–2.1rem · `--fs-d-md` 2–3rem · `--fs-d-lg` 2.6–4.8rem · `--fs-d-xl` 3–7rem · `--fs-hero` 3.4–10.5rem.
- Títulos editoriais em inglês com ponto final ("The collection."), corpo em pt-BR.

## Layout
- Grade de 12 colunas, container de 1320px, gutter fluido de 1.25 a 3.5rem.
- Composições assimétricas (estilo editorial): coleção em duas colunas desencontradas, categorias com alturas alternadas, "New collection" com cartões sobrepostos à faixa escura.
- Números (01–04) apenas onde há sequência real: capítulos do filme, serviços e etapas do processo.

## Componentes
- Botões em pílula: `btn--dark`, `btn--light`, `btn--ghost`; link sublinhado `link-line`.
- Seletor de metal (`MetalPicker`): grupo de rádio com amostras de 44px.
- Tamanhos: pílulas de rádio. Filtros do catálogo: links em pílula com contagem.
- Formulário: campos sublinhados, erro abaixo do campo (`aria-invalid` + `aria-describedby`), aviso honesto de envio não configurado.

## Movimento
- Interface: 150/200/300 ms, `--ease-out` na entrada.
- Revelação editorial única de 700 ms (`Reveal`).
- Filme 3D: guiado pela rolagem (scrub), entrada de 2.6 s ao carregar.
- `prefers-reduced-motion`: filme estático em imagens, sem animações de interface.

## Acessibilidade
- Contraste AA em todos os textos (índice inativo do processo: 3.3:1, texto grande).
- Foco visível (`--focus` dourado), alvos de 44px, link "Pular para o conteúdo", `aria-current` em navegação e capítulos.
