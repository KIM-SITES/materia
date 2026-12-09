export const products = [
  {
    id: 'fluir', name: 'Fluir', category: 'Óleo de limpeza facial', amount: '100 ml',
    material: 'Óleo', action: 'Limpar', feel: 'Fluido e dourado',
    description: 'Um fio dourado escorre pela palma. O ritual começa com a leveza do óleo.',
    package: 'Vidro âmbar translúcido com válvula pump.', detail: 'A luz atravessa o frasco e desenha reflexos de mel no vidro.',
    gesture: 'O óleo encontra a pele em movimentos largos.',
    alt: 'Frasco de vidro âmbar com válvula escura e inscrição MATÉRIA FLUIR.',
    macro: 'Lâmina de óleo dourado com curvas finas e reflexos de luz.'
  },
  {
    id: 'essencia', name: 'Essência', category: 'Sérum facial', amount: '30 ml',
    material: 'Sérum', action: 'Aplicar', feel: 'Viscoso e translúcido',
    description: 'Uma gota se alonga antes de cair. Entre os dedos, o sérum guarda por um instante a sua forma.',
    package: 'Vidro rosado translúcido com conta-gotas.', detail: 'O conta-gotas acompanha o gesto curto e preciso desta etapa.',
    gesture: 'A ponta dos dedos conduz a gota.',
    alt: 'Frasco rosado com conta-gotas escuro e inscrição MATÉRIA ESSÊNCIA.',
    macro: 'Gotas sobrepostas de sérum rosado, com pequenas bolhas suspensas.'
  },
  {
    id: 'manto', name: 'Manto', category: 'Creme hidratante facial', amount: '50 g',
    material: 'Creme', action: 'Hidratar', feel: 'Denso e macio',
    description: 'O creme cede devagar ao toque. Na superfície marfim fica marcado o caminho dos dedos.',
    package: 'Pote marfim fosco com tampa de rosca no mesmo tom.', detail: 'O perfil baixo do pote acompanha as curvas largas e densas do creme.',
    gesture: 'O creme acompanha o último movimento das mãos.',
    alt: 'Pote baixo de acabamento marfim fosco com inscrição MATÉRIA MANTO.',
    macro: 'Dobras de creme marfim com sulcos delicados de espátula.'
  }
] as const;
export const number = (i: number) => String(i + 1).padStart(2, '0');
