# MATÉRIA

Site de portfólio de Joaquim Moura para uma marca fictícia de skincare. A página apresenta FLUIR, ESSÊNCIA e MANTO em um percurso editorial, com seleção direta dos produtos, atlas de texturas e ritual de cuidado.

## Executar

Ambiente utilizado: Node.js 24.19.0 e npm 11.17.0.

```sh
npm ci
npm run dev
```

## Produção e verificação

```sh
npm run check
npm run build
npm run preview
```

O build estático fica em `dist/`. A Vercel utiliza o preset Astro e a configuração de `vercel.json`. Em produção, a imagem Open Graph recebe o endereço de `VERCEL_PROJECT_PRODUCTION_URL`. Para utilizar um domínio próprio na prévia social, defina `SITE_URL` com a origem completa no build.

```sh
npx playwright install chromium firefox webkit
npm test
```

Os testes iniciam um servidor de prévia em loopback, verificam o build, gravam as capturas e encerram o servidor. [Registro de verificação](verificacao/REVISAO.md) · [Resultados automatizados](verificacao/resultado.json)

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `src/pages/index.astro` | Página, navegação, metadados e conteúdo semântico |
| `src/data/products.ts` | Nomes, volumes, descrições e textos alternativos |
| `src/styles/site.css` | Cores, tipografia, composição e versões responsivas |
| `src/scripts/experience.ts` | Seleção, rolagem, máscaras e comportamento do menu |
| `public/imagens/` | Fotografias de campanha geradas, macros e recortes WebP com transparência |
| `public/modelos/` | Três modelos conceituais GLB, disponíveis nas fichas de embalagem |
| `scripts/modelos.mjs` | Geometria, materiais e serigrafia dos modelos. Regerar com `node scripts/modelos.mjs` |
| `public/licencas/` | Licenças das fontes locais |
| `tests/verify.mjs` | Verificações de interface, acessibilidade e ativos 3D |
| `verificacao/capturas/` | Primeira dobra nas seis resoluções e cenas internas em desktop e celular |

## Direção e implementação

A logotipia serifada dialoga com a impressão direta nos frascos. Instrument Serif compõe os títulos e o itálico, enquanto DM Sans identifica produtos, volumes e controles. A paleta parte de marfim e cacau, ganha luz dourada com FLUIR, passa ao rosado de ESSÊNCIA e retorna ao marfim de MANTO.

Astro entrega HTML estático e TypeScript controla a coreografia com rolagem nativa. A posição de leitura determina a abertura das máscaras, o deslocamento das embalagens e a mistura de cores. O visitante pode percorrer as cenas nos dois sentidos ou abrir um produto pela âncora. Em movimento reduzido e sem JavaScript, as fichas mostram as embalagens em sequência. Os modelos 3D são carregados somente por download.

A identidade e os ativos foram produzidos para este projeto. As imagens usam a ferramenta integrada de geração e permanecem locais. [Direção das imagens e prompts](verificacao/IMAGENS.md)

A pesquisa de direção tomou como referência o palco persistente de produto do BARRIER+, a narrativa de materiais da Biotherm e o contraste editorial do Black Cream. [New Game+ Studio](https://ngplus.studio/works/barrier-plus) · [Studio Mirage](https://studiomirage.io/works/biotherm) · [Undream Studio](https://www.undreamstudio.com/projects/black-cream/)
