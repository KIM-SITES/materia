# Revisão da entrega

Build estático verificado em 9 de dezembro de 2026, em Windows, com Node.js 24.19.0 e Astro 7.4.14.

| Verificação | Evidência |
| --- | --- |
| Tipagem | `npm run check` terminou com zero erros, avisos ou sugestões |
| Produção | `npm run build` gerou a página e seus ativos em `dist/` |
| Navegação e responsividade | Playwright percorreu as seis resoluções, selecionou os três produtos, abriu e fechou as fichas e verificou a largura do documento |
| Rolagem | O teste percorreu as cenas nos dois sentidos, enviou eventos de roda do mouse e comparou a mistura visual ao retornar à mesma coordenada |
| Redimensionamento | A troca de celular para desktop preservou ESSÊNCIA como produto ativo. A seleção seguinte abriu MANTO |
| Teclado e conteúdo estático | Link de salto, menu com Enter e Escape e fichas nativas. As três embalagens e seus detalhes ficaram acessíveis com movimento reduzido e com JavaScript desligado |
| Acessibilidade automatizada | axe-core, regras WCAG 2.0 e 2.1 A/AA, zero violações detectadas na página inicial a 1440 e 390 px |
| Outros motores | Firefox 159.0 e WebKit 27.2 percorreram menu, seleção de produto e abertura de ficha com toque simulado |
| Recursos locais | Os testes verificaram a decodificação das imagens e as âncoras. Os fluxos terminaram sem exceções de página, erros de console ou respostas HTTP de erro |
| Modelos | Download dos três GLB pelo controle real da ficha. O validador glTF encontrou zero erros e zero avisos |
| Entrega | Prévia HTTP local do build respondeu 200. Configuração da Vercel presente |

## Inspeção visual e correções

A primeira rodada mostrou o recorte do pump e do conta-gotas no palco móvel. O alinhamento passou a usar a altura disponível, o palco ganhou mais espaço vertical e o teste passou a comparar os limites da embalagem com os do palco em todas as resoluções.

A legenda sobre a fotografia saiu da composição móvel para liberar a base do frasco. As amostras do índice ganharam área de toque, e o tablet recebeu navegação e espaçamento próprios. Na transição, a saída da serigrafia foi antecipada para que as duas inscrições não disputem a leitura.

Foram inspecionadas as capturas da campanha, das três embalagens, da transição intermediária, do atlas, do ritual e do encerramento. A verificação utilizou navegadores automatizados em Windows e emulação de viewport e toque. As medições não incluem testes em aparelhos físicos nem auditoria assistiva com leitor de tela.

## Capturas da primeira dobra

[1440 × 900](capturas/inicio-1440x900.png) · [1920 × 1080](capturas/inicio-1920x1080.png) · [1280 × 800](capturas/inicio-1280x800.png) · [768 × 1024](capturas/inicio-768x1024.png) · [390 × 844](capturas/inicio-390x844.png) · [360 × 800](capturas/inicio-360x800.png)

[Transição em desktop](capturas/transicao-1440.png) · [Transição em celular](capturas/transicao-390.png) · [Todas as capturas](capturas/) · [Saída automatizada](resultado.json)
