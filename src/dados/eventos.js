// ===== Eventos aleatórios. d e fora podem ser funções, quando dependem do momento da partida. =====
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
  { nome: 'Espelho Partido', texto: 'No reflexo, seus olhos brilham em vermelho.', opcoes: [
    { n: 'Encarar o reflexo', d: 'Enfrenta uma cópia sombria sua e ganha uma relíquia', icone: 'caveira', f: () => enfrentarReflexo() },
    { n: 'Quebrar o espelho', d: () => `Os cacos valem ${valorAndar(12)} de ouro`, icone: 'moeda', f: () => ganharOuro(valorAndar(12)) }] },
  { nome: 'Apostador Encapuzado', texto: 'Ele embaralha as cartas sem olhar para elas.', opcoes: [
    { n: 'Apostar metade do ouro', d: () => `50%: ganha ${metadeDoOuro()}. 50%: perde ${metadeDoOuro()}`, icone: 'moeda', fora: () => P.ouro < 10, f: () => { const v = metadeDoOuro(); if (Math.random() < CONFIG.eventos.aposta) ganharOuro(v); else { P.ouro -= v; avisoTela(`Você perdeu ${v} de ouro`); } } },
    { n: 'Comprar uma dica', d: () => `Custa ${valorAndar(CONFIG.eventos.dica.ouro)} de ouro. O chefe deste andar começa com ${pct(1 - CONFIG.eventos.dica.vida)} menos vida`, icone: 'olho', fora: () => P.dica || P.ouro < valorAndar(CONFIG.eventos.dica.ouro), f: () => { P.ouro -= valorAndar(CONFIG.eventos.dica.ouro); P.dica = 1; avisoTela(`${CHEFES[BIOMAS[TORRE.b][TORRE.n % 2 ? 'guardiao' : 'chefe']].nome} espera por você`); } },
    { n: 'Ir embora', d: 'Nada acontece', icone: 'bota', f: () => {} }] },
  { nome: 'Prisioneiro da Torre', texto: 'Um mago antigo pede ajuda atrás das grades.', opcoes: [
    { n: 'Soltar o prisioneiro', d: 'O barulho atrai uma horda, mas ele luta ao seu lado até o fim do andar', icone: 'elo', f: () => { chamarAliado(); lutarAqui(); avisoTela('O barulho atraiu uma horda!'); } },
    { n: 'Pegar os pertences', d: () => `+${valorAndar(CONFIG.eventos.preso)} de ouro`, icone: 'moeda', f: () => ganharOuro(valorAndar(CONFIG.eventos.preso)) }] },
  { nome: 'Bigorna Esquecida', texto: 'A brasa ainda está acesa. Falta apenas o metal.', opcoes: [
    { n: 'Forjar de novo', d: () => { const k = piorReliquia(); return k ? `Destrói ${RELIQUIAS[k].nome} e escolhe 1 de 2 relíquias melhores` : 'Você precisa de uma relíquia que possa melhorar'; }, icone: 'prisma', fora: () => !piorReliquia(), f: () => { const k = piorReliquia(); perderReliquia(k); pedirReliquia('A bigorna canta', 2, RELIQUIAS[k].rar + 1); } },
    { n: 'Aquecer o cajado', d: '+5% de dano nesta partida', icone: 'chama', f: () => { somar({ dano: .05 }); avisoTela('O cajado brilha mais forte'); } }] },
  { nome: 'Relógio Parado', texto: 'Os ponteiros esperam alguém dar corda.', opcoes: [
    { n: 'Dar corda', d: () => `No próximo andar, você ganha +${pct(CONFIG.eventos.pressa.heroi)} de velocidade e -${pct(CONFIG.eventos.pressa.heroi)} de recarga, mas os inimigos andam ${pct(CONFIG.eventos.pressa.inimigo - 1)} mais rápido`, icone: 'tempo', f: () => { const v = CONFIG.eventos.pressa.heroi; P.pressa = TORRE.n + 1; P.mods.push({ veloc: v, recarga: v, so: TORRE.n + 1 }); avisoTela('O tempo vai correr no próximo andar'); } },
    { n: 'Guardar a engrenagem', d: '+1 troca de cartas', icone: 'prisma', f: () => { P.trocas++; avisoTela('+1 troca de cartas'); } }] },
  { nome: 'Biblioteca em Chamas', texto: 'Só dá tempo de salvar o que você conseguir carregar.', opcoes: [
    { n: 'Entrar no fogo', d: () => `Perde ${pct(CONFIG.eventos.livro)} da vida atual e escolhe duas melhorias`, icone: 'fogo', f: () => { P.hp *= 1 - CONFIG.eventos.livro; pedirCartas('Primeiro livro salvo'); pedirCartas('Segundo livro salvo'); } },
    { n: 'Pegar uma página', d: 'Escolhe uma melhoria', icone: 'livro', f: () => pedirCartas('Página chamuscada') }] },
  { nome: 'Semente Corrompida', texto: 'Ela pulsa na sua mão, como um coração.', opcoes: [
    { n: 'Carregar a semente', d: () => `Suas curas caem pela metade por ${CONFIG.eventos.semente.andares} andares. Depois, ela vira uma relíquia épica ou lendária`, icone: 'folha', fora: () => P.semente, f: () => { P.semente = TORRE.n + CONFIG.eventos.semente.andares; avisoTela('A semente criou raízes em você'); } },
    { n: 'Queimar a semente', d: 'Recupera 20% da vida', icone: 'coracao', f: () => { curar(P.max * .2); tocar('cura'); } }] },
  { nome: 'Banquete dos Mortos', texto: 'A mesa está posta. Ninguém convidou você.', opcoes: [
    { n: 'Comer de tudo', d: () => `Recupera toda a vida, mas perde ${CONFIG.eventos.banquete} de vida máxima`, icone: 'caveira', f: () => { somar({ vida: -CONFIG.eventos.banquete }); P.hp = P.max; tocar('cura'); avisoTela('Você está satisfeito. Eles também'); } },
    { n: 'Provar um pouco', d: 'Recupera 15% da vida', icone: 'coracao', f: () => { curar(P.max * .15); tocar('cura'); } }] },
  { nome: 'Mapa Rasgado', texto: 'Alguém marcou este andar com sangue.', opcoes: [
    { n: 'Seguir a marca', d: 'Abre a sala secreta deste andar, mas há elites guardando o tesouro', icone: 'olho', fora: () => !salaEscondida(), f: () => abrirSecreta() },
    { n: 'Copiar o caminho', d: 'Revela as outras salas do andar no mapa', icone: 'bota', f: () => { for (const s of TORRE.salas.values()) if (s.tipo != 'secreta') s.vista = true; avisoTela('O mapa do andar foi revelado'); } }] },
  { nome: 'Coroa Vazia', texto: 'Ela é pesada demais para uma coroa sem rei.', opcoes: [
    { n: 'Usar a coroa', d: () => `O chefe deste andar ganha +${pct(CONFIG.eventos.coroa.vida - 1)} de vida e +${pct(CONFIG.eventos.coroa.dano - 1)} de dano, mas entrega uma relíquia a mais`, icone: 'coroa', fora: () => P.coroa, f: () => { P.coroa = 1; avisoTela('O chefe sentiu a coroa despertar'); } },
    { n: 'Vender a coroa', d: () => `+${valorAndar(CONFIG.eventos.coroa.ouro)} de ouro`, icone: 'moeda', f: () => ganharOuro(valorAndar(CONFIG.eventos.coroa.ouro)) }] },
];
