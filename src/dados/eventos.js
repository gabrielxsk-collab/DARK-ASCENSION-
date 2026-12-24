// ===== Eventos aleatórios. Cada opção devolve o texto do resultado. =====
const EVENTOS = [
  { nome: 'Altar de Sangue', texto: 'A pedra está quente e pede uma oferta.', opcoes: [
    { n: 'Oferecer sangue', d: 'Perde 25% da vida atual e escolhe uma melhoria rara', icone: 'coracao', f: () => { P.hp *= .75; pedirCartas('Dádiva do altar', { minRar: 2 }); } },
    { n: 'Ir embora', d: 'Nada acontece', icone: 'bota', f: () => {} }] },
  { nome: 'Fonte Turva', texto: 'A água brilha, mas o cheiro é estranho.', opcoes: [
    { n: 'Beber', d: '60%: cura 50% da vida. 40%: perde 15%', icone: 'veneno', f: () => { if (Math.random() < .6) { curar(P.max * .5); avisoTela('A água curou suas feridas'); } else { P.hp = Math.max(1, P.hp - P.max * .15); avisoTela('A água estava envenenada'); } } },
    { n: 'Lavar o cajado', d: '+6% de dano nesta partida', icone: 'espada', f: () => { somar({ dano: .06 }); avisoTela('O cajado brilha mais forte'); } }] },
  { nome: 'Estátua do Desafio', texto: 'Os olhos da estátua acompanham você.', opcoes: [
    { n: 'Aceitar o desafio', d: 'Enfrenta elites e ganha uma relíquia', icone: 'caveira', f: () => desafio() },
    { n: 'Recusar', d: 'Nada acontece', icone: 'bota', f: () => {} }] },
  { nome: 'Livro Acorrentado', texto: 'As páginas viram sozinhas.', opcoes: [
    { n: 'Ler em voz alta', d: 'Sobe uma ramificação aleatória, mas perde 12 de vida máxima', icone: 'livro', f: () => { const g = ramoAleatorio(); if (g) { somar({ vida: -12 }); avisoTela('Aprendeu: ' + g); } else avisoTela('O livro não tem mais nada a ensinar'); } },
    { n: 'Arrancar uma página', d: '+1 troca de cartas', icone: 'prisma', f: () => { P.trocas++; avisoTela('+1 troca de cartas'); } }] },
  { nome: 'Pacto Sombrio', texto: 'Uma voz oferece poder em troca de vida.', opcoes: [
    { n: 'Aceitar o pacto', d: '+20% de dano e -20 de vida máxima', icone: 'chama', f: () => { somar({ dano: .2, vida: -20 }); avisoTela('O pacto foi selado'); } },
    { n: 'Negar', d: 'A voz deixa 12 de ouro para trás', icone: 'moeda', f: () => { P.ouro += 12; avisoTela('+12 de ouro'); } }] },
];
