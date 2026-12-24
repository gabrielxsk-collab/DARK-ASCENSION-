// ===== As quatro escolas e suas ramificações =====
// Cada ramo tem 4 graus. 'cat' 2 = especialização, 3 = evolução avançada.
const ESCOLAS = ['raio', 'fogo', 'gelo', 'veneno'];
const MAGIAS = {
  raio: { nome: 'Raio', cor: '#6cbcff', dano: 13, recarga: 1.25, alcance: 380, pose: 'projetil', tag: 'Precisão e dano explosivo',
    desc: 'Um raio cai no inimigo mais próximo e salta para outro.', efeito: 'Eletriza',
    ramos: {
      tempestade: { nome: 'Tempestade', graus: [
        ['Mais Saltos', 'O raio salta para mais 2 inimigos', 2], ['Corrente Viva', 'Os saltos não perdem força e vão mais longe', 2],
        ['Descarga Errante', '30% de chance de um raio extra', 2], ['Olho da Tormenta', 'O último alvo explode em eletricidade', 3]] },
      sobrecarga: { nome: 'Sobrecarga', graus: [
        ['Alta Tensão', '+25% de dano de Raio', 2], ['Arco Crítico', '+15% de crítico com Raio', 2],
        ['Raio Concentrado', 'A cada 4 disparos, um causa o triplo', 2], ['Fulminar', 'Saltos sem alvo viram dano no alvo principal', 3]] },
      condutor: { nome: 'Condutor', graus: [
        ['Marca Elétrica', 'Cada marca aumenta em 12% o dano recebido, até 3', 2], ['Indução', 'As marcas passam para um vizinho', 2],
        ['Paralisia', '20% de chance de paralisar', 2], ['Descarga Total', 'A terceira marca detona', 3]] } } },
  fogo: { nome: 'Fogo', cor: '#ff7a2e', dano: 15, recarga: 1.15, alcance: 430, pose: 'atacar', tag: 'Dano contínuo e explosões',
    desc: 'Uma bola de fogo atinge o alvo e deixa queimadura.', efeito: 'Queima',
    ramos: {
      piromancia: { nome: 'Piromancia', graus: [
        ['Chama Intensa', '+25% de dano de Fogo', 2], ['Brasa Lenta', 'A queimadura dura 60% mais', 2],
        ['Combustão Lenta', 'A queimadura acumula até 5 vezes', 2], ['Coração em Chamas', 'Inimigos em chamas recebem +35% de dano', 3]] },
      detonacao: { nome: 'Detonação', graus: [
        ['Explosão', 'A bola de fogo explode ao acertar', 2], ['Pólvora', 'Explosões 40% maiores', 2],
        ['Pira', 'Quem morre queimando explode', 2], ['Reação em Cadeia', 'Explosões podem gerar outras', 3]] },
      inferno: { nome: 'Inferno', graus: [
        ['Solo Ardente', 'O impacto deixa fogo no chão', 2], ['Chama Persistente', 'O fogo no chão dura o dobro', 2],
        ['Muralha', 'A cada 3 disparos, ergue uma parede de fogo', 2], ['Incêndio', 'O fogo passa de um inimigo a outro', 3]] } } },
  gelo: { nome: 'Gelo', cor: '#a6ecff', dano: 14, recarga: 1.3, alcance: 430, pose: 'atacar', tag: 'Lentidão e congelamento',
    desc: 'Uma lança de gelo atravessa um inimigo e reduz a velocidade.', efeito: '45% de lentidão',
    ramos: {
      glacial: { nome: 'Glacial', graus: [
        ['Frio Cortante', 'A lentidão dura 60% mais', 2], ['Geada', 'O frio acumula muito mais rápido', 2],
        ['Toque Gélido', '15% de chance de congelar na hora', 2], ['Era do Gelo', 'Congelar um inimigo congela os vizinhos', 3]] },
      cristalizacao: { nome: 'Cristalização', graus: [
        ['Estilhaços', 'A lança se parte em 3 fragmentos', 2], ['Prisma', '+2 fragmentos, que atravessam um inimigo', 2],
        ['Fratura', 'Congelados recebem +35% de dano', 2], ['Explosão de Cristais', 'Congelados explodem ao descongelar ou morrer', 3]] },
      permafrost: { nome: 'Permafrost', graus: [
        ['Zona Fria', 'O impacto cria uma área congelada', 2], ['Frente Fria', 'A área fica maior e dura mais', 2],
        ['Chão de Gelo', 'A área também congela', 2], ['Zero Absoluto', 'Congelados e áreas frias causam dano contínuo', 3]] } } },
  veneno: { nome: 'Veneno', cor: '#7dff3a', dano: 10, recarga: 1.2, alcance: 430, pose: 'projetil', tag: 'Dano progressivo e contaminação',
    desc: 'Um projétil tóxico persegue o alvo e solta uma nuvem.', efeito: 'Acumula até 5',
    ramos: {
      toxina: { nome: 'Toxina', graus: [
        ['Dose Forte', '+30% de dano de Veneno', 2], ['Ação Prolongada', 'O veneno dura 50% mais', 2],
        ['Dose Letal', 'Acumula até 10 vezes', 2], ['Sistema Falido', '+5% de dano recebido por acúmulo', 3]] },
      contagio: { nome: 'Contágio', graus: [
        ['Transmissão', 'O acerto envenena 2 vizinhos', 2], ['Último Suspiro', 'Envenenados liberam uma nuvem ao morrer', 2],
        ['Surto', 'O projétil infecta uma área', 2], ['Pandemia', 'Ao morrer, passa todos os acúmulos aos vizinhos', 3]] },
      alquimia: { nome: 'Alquimia Sombria', graus: [
        ['Névoa Densa', 'A nuvem do impacto fica bem maior e dura mais', 2], ['Corrosão', 'Envenenados recebem +15% de dano', 2],
        ['Mistura Instável', 'Com 5 acúmulos, o veneno explode', 2], ['Transmutação', 'Parte do dano de veneno vira cura', 3]] } } },
};
const SINERGIAS = {
  'gelo+raio': { nome: 'Supercondução', cor: '#bff4ff', desc: 'Raio em alvo gelado solta descargas extras.' },
  'fogo+veneno': { nome: 'Combustão', cor: '#ffb02e', desc: 'Fogo inflama o veneno e as nuvens tóxicas.' },
  'gelo+veneno': { nome: 'Necrose', cor: '#6fe3b0', desc: 'Envenenados sofrem dano quando o gelo termina.' },
  'fogo+gelo': { nome: 'Choque Térmico', cor: '#ffd0e0', desc: 'Calor e frio juntos quebram a armadura.' },
  'raio+veneno': { nome: 'Condução Tóxica', cor: '#d8ff5c', desc: 'A descarga corre entre os envenenados.' },
  'fogo+raio': { nome: 'Plasma', cor: '#ff8ad8', desc: 'Raio em alvo em chamas causa dano extra.' },
};
