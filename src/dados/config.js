// ===== Números gerais do jogo: ajuste o balanceamento aqui =====
const CONFIG = {
  jogador: { vida: 100, velocidade: 205, velocMax: .6, velocMin: -.3, raio: 11, invulneravel: .7, afinidade: .25, ritmo: .35, foco: .2 },   // afinidade e ritmo: dano e velocidade extras da magia inicial
  esquiva: { duracao: .36, velocidade: 430, recarga: 1.7, intangivel: .42 },
  nivel: { base: 34, passo: 40, curva: .5 },
  // níveis do jogador que liberam cada categoria de melhoria
  categoria: { especializacao: 3, avancada: 7 },
  ramosPorEscola: 2,
  escala: { base: .64, vida: 1.58, dano: .27, veloc: .035, cadencia: .05, xp: .1 },         // base: vida geral dos inimigos; vida multiplica a cada andar; dano e xp somam
  dificil: { vida: 1.4, dano: 1.3, ouro: 1.5 },
  ascensao: { vida: .12, dano: .10, fragmentos: .15, maxima: 5 },
  chefe: { vidaBase: 2300, vidaAndar: 1.48, dano: 14, danoAndar: 5.5 },
  elite: { vida: 5.5, dano: 1.25, raio: 1.25 },
  status: { queimadura: 3, queimaDps: 4, lentidao: 2.5, veneno: 4, venenoDps: 3.2, congelar: 5, congelado: 1.4, marca: 5 },
  magia: { porNivel: .05, habilidade: .55, intervalo: .3 },                     // dano por nível da magia; fator geral de dano das habilidades 2 a 5; pausa entre uma habilidade e outra
  sinergia: { espera: 1.1 },
  inicio: { vida: [.58, .77, .9], quantos: [.6, .72, .82, .88, .95], dano: [.42, .5, .6, .7, .85], chefe: [.45, .72, .95] },   // alívio dos primeiros andares, quando ainda há poucas magias
  novaMagia: { nivel: 4, peso: 1.6, foco: .15 },              // cartas de magia nova; foco: dano ganho ao recusar
  // hordas: quantas ondas, de que tamanho, e quantos inimigos ficam vivos ao mesmo tempo
  horda: {
    ondas: 3, ondaAndar: .34, ondasMax: 6, base: 25, andar: 13, sorteio: 6, crescer: .14,   // cada onda da sala é 14% maior que a anterior
    vivosBase: 34, vivosAndar: 25,                               // teto de vivos por andar (nunca passa de limites.inimigos)
    emenda: .55, espera: 11, esperaMin: 7,                       // a próxima onda entra com 55% da atual viva, ou quando o tempo acaba
    pelotao: [5, 10], intervalo: .3,                            // grupos entram um a um
    elite: .012, eliteAndar: .003, capitao: 1,                  // chance por inimigo; capitão na última onda
    salaElite: { ondas: 1, tamanho: 1.05, elites: 2 }, dificil: 1.3, ascensao: .06,
    chefe: { espera: 15, base: 6, andar: .9, vivos: 22 }, longe: 1050,                        // reforços na luta do chefe; quem fica para trás reaparece mais perto
  },
  sala: { combate: [1000, 1150], elite: [1150, 1250], chefe: 950, calma: 420, inicio: 340 },   // meia largura de cada tipo de sala
  surgir: { perto: 430, longe: 620, pressa: 1.5 },
  ouro: { chance: .05, menos: .3, elite: 2, sala: 5 },
  itens: { cura: .02, juntar: 70 },
  // inimigos: máximo na arena; no modo leve (celular) vale inimigosLeve; se o aparelho não acompanhar, o teto desce sozinho até inimigosMinimo
  limites: { inimigos: 300, inimigosLeve: 180, inimigosMinimo: 70, projeteis: 140, tiros: 130, zonas: 60, numeros: 60, nomes: 5, pancadas: 4, miras: 12 },
  andares: 10,
};
const COR_XP = '#35ffc8';   // mesma cor nos cristais do chão e na barra de nível
const RARIDADES = [
  { nome: 'Comum', cor: '#b9b3c9' }, { nome: 'Incomum', cor: '#62cf6b' }, { nome: 'Raro', cor: '#5aa8ff' },
  { nome: 'Épico', cor: '#c06bff' }, { nome: 'Lendário', cor: '#ffb02e' },
];
