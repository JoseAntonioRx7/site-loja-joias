# Status — Modelo Joalheria

Versão 1.0 entregue em 15/12/2026.

## Pronto
- Anel solitário 3D em tempo real: diamante de 57 facetas com traçado de raios, seis garras, ombros em catedral, estúdio HDR procedural, reflexo no tampo.
- Hero interativo: luz e perspectiva seguem o mouse, arraste gira o anel com limites (toque: gesto horizontal), troca real de material entre ouro amarelo, branco e rosé.
- Filme de rolagem: 01 The reveal, 02 The details, 03 The craft, 04 The signature e a transição "From dark to light", reversível nos dois sentidos.
- Seções editoriais, catálogo com filtro e sete páginas de produto com visualizador 3D, seleção de metal e tamanho, especificações, cuidados, relacionados e consulta privada para peças de alto valor.
- Formulário de atendimento com validação, pré-preenchimento a partir da joia e aviso honesto de envio não configurado.
- Fallback sem WebGL / com movimento reduzido. three.js carregado só quando a cena 3D aparece.

## Testado (Playwright + Microsoft Edge)
- 1440×900, 1280×720, 820×1180 (retrato) e 390×844: todos os capítulos, seções, catálogo e produto.
- Interações: troca de metal no hero e no produto, arraste, validação de tamanho, reserva → formulário preenchido, erros do formulário, aviso de endpoint, voltar do navegador, 404, filtro de categoria.
- Sem rolagem horizontal; nenhum erro no console; build de produção testado no `vite preview`.

## Pendências para uma joalheria real
- Configurar `formEndpoint` e os contatos reais em `src/config/site.ts`.
- Substituir a história de exemplo e os textos das políticas.
- Confirmar o direito de uso das quatro fotos editoriais fornecidas como referência (ou trocá-las por fotos próprias).
- Cadastrar as peças reais: pesos, medidas e preços.
- As skills "react-best-practices" e "web-design-guidelines" da Vercel citadas no briefing não estão instaladas neste computador. O projeto seguiu as práticas equivalentes (code splitting, imagens preguiçosas, contraste, foco, alvos de toque).
