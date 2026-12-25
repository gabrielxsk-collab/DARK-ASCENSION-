// ===== Números gerais do jogo: ajuste o balanceamento aqui =====
const CONFIG = {
  jogador: { vida: 100, velocidade: 205, velocMax: .6, velocMin: -.3, raio: 11, invulneravel: .7, afinidade: .25, ritmo: .35, foco: .2 },   // afinidade e ritmo: dano e velocidade extras da magia inicial
  esquiva: { duracao: .36, velocidade: 430, recarga: 1.7, intangivel: .42 },
  nivel: { base: 34, passo: 40, curva: .5 },
  // níveis do jogador que liberam cada categoria de melhoria
  categoria: { especializacao: 3, avancada: 7 },
  ramosPorEscola: 2,
  escala: { base: .64, vida: 1.58, dano: .27, veloc: .035, cadencia: .05, xp: .1 },         // base: vida geral dos inimigos; vida multiplica a cada andar; dano e xp somam
  // efeitos dos eventos: pressa vale no andar seguinte, semente dura dois andares, coroa e dica valem no próximo chefe
  eventos: { reflexo: { vida: .16, dano: 1.15 }, aposta: .5, dica: { ouro: 10, vida: .88 }, preso: 15, pressa: { heroi: .15, inimigo: 1.15 }, livro: .3, semente: { andares: 2, cura: .5 }, banquete: 15, coroa: { vida: 1.35, dano: 1.15, ouro: 25 }, aliado: { dano: 9, porAndar: 3, recarga: 1.1, alcance: 330 } },
  // objetivos das salas de combate: chance de aparecer e regras de cada um. Quem falha perde só o prêmio e termina a sala lutando
  objetivos: { chance: .45, chanceInicio: .35, ouro: 12, xp: .6,   // xp: parte da experiência das ondas que não chegaram a entrar
    ritual: { altares: 3, tempo: 60, parar: 2.2, raio: 78, elites: 3 },
    protecao: { vida: 100, dano: .95, juntos: 7, atraidos: .4, espera: 3.2 },
    resistencia: { tempo: 45, ondas: 12, tamanho: .5 },
    escolta: { vida: 100, dano: 1.8, juntos: 8, atraidos: .4, veloc: 66, perto: 170 },
    cacada: { vida: .24, acorda: 430 } },
  dificil: { vida: 1.4, dano: 1.3, ouro: 1.5 },
  ascensao: { vida: .12, dano: .10, fragmentos: .15, maxima: 5 },
  chefe: { vidaBase: 2300, vidaAndar: 1.48, dano: 14, danoAndar: 5.5 },
  elite: { vida: 5.5, dano: 1.25, raio: 1.25 },
  status: { queimadura: 3, queimaDps: 4, lentidao: 2.5, veneno: 4, venenoDps: 3.2, congelar: 5, congelado: 1.4, marca: 5 },
  magia: { porNivel: .05, habilidade: .55, intervalo: .3 },                     // dano por nível da magia; fator geral de dano das habilidades 2 a 5; pausa entre uma habilidade e outra
  sinergia: { espera: 1.1 },
  // combate: reação dos corpos, corrente elétrica e combinações
  combate: {
    corrente: { intervalo: .075, alcance: 150, longe: 210 },     // raio em cadeia: pausa entre um impacto e o próximo e distância máxima de cada salto
    empurrao: { raio: 45, fogo: 85, gelo: 60, veneno: 28, area: 1.7, espera: .4, atrito: 7, max: 260, chefe: .05 },   // força por magia; em área empurra mais; corpos grandes recuam menos
    abalo: { limite: .2, tempo: .18 },                           // golpe que tira mais de 20% da vida interrompe o inimigo
    congelando: .45,                                             // segundos entre começar a congelar e virar gelo
    combos: {
      'gelo+raio': { alvo: .5, dano: .7, alvos: 3, alcance: 170 },
      'fogo+veneno': { raio: 60, porDose: 6, dano: .5, danoDose: .16 },
      'gelo+veneno': { dano: 1 },
      'fogo+gelo': { alvo: .75, vapor: .22, raio: 58, quebra: 5 },
      'raio+veneno': { alvo: .3, dano: .75, alvos: 6, alcance: 190, intervalo: .06 },
      'fogo+raio': { alvo: .7 },
    },
    // o que acontece quando uma magia toca uma área do chão; danos multiplicam o dano da magia, tempos em segundos
    chao: { combustao: .9, conducao: .35, espera: 1.4, gelada: 3.5, chamas: 1.6, poda: 1.6, perigo: 5 },
    arremesso: { min: 130, max: 330, peso: 950, espera: 2.2, queda: .12, fogo: 330, meteoro: 380, raio: 350, gelo: 320, veneno: 290 },   // força que joga os leves para o alto e quanto tempo até poder repetir
    restos: { gelo: { raio: 62, alvos: 4, dano: .25, frio: .6 }, veneno: { raio: 66, alvos: 4, doses: 3, dano: .35 } },
    ruptura: 1.4,                                                // raio em alvo totalmente congelado: quebra o gelo e fere mais
    golpe: { parada: .05, espera: .5, zoom: .028 },              // pausa curtíssima e aproximação da câmera nos golpes fortes
  },
  // golpes dos inimigos e dos chefes: multiplicadores gerais (1 = como está em dados/golpes.js) e regras de justiça
  golpes: {
    dano: .9, recarga: 1.1, preparo: 1, alcance: 1, area: 1, veloc: 1, duracao: 1, projeteis: 1, efeitos: 1,
    juntos: { base: 4, andar: .8, max: 12 }, familia: .5, ritmo: .16,   // quantos preparam golpes ao mesmo tempo, quanto disso cabe a uma mesma família, e a pausa entre um começo e outro
    pensar: [.18, .4],                                           // de quanto em quanto tempo cada inimigo decide
    avisoMin: .55,                                               // nenhum golpe com dano avisa por menos tempo que isto
    interrompe: .1,                                              // explosão que tira mais de 10% da vida desfaz o preparo de um inimigo comum
    estouro: { raio: 62, aviso: .9, dano: .9, juntos: 3 },       // inimigos que explodem ao morrer: quantos ao mesmo tempo, para a horda não cobrir o chão
    morte: .14,                                                  // chance de um inimigo comum ter golpe de morte (elites sempre têm)
    chefe: { recarga: 1, dano: 1, folga: 1, exposto: 1.12 },     // exposto: dano a mais que o chefe leva enquanto se recupera
    // resistência a controle: cada atordoamento cansa o próximo; no limite, fica imune por um tempo
    controle: { comum: { fator: 1, max: 1.6, cansa: .35, volta: .45, imune: 0 }, elite: { fator: .7, max: .9, cansa: .9, volta: .22, imune: 2 }, chefe: { fator: .4, max: .3, cansa: 2.2, volta: .1, imune: 6 } },
    heroi: { preso: .85, folga: 2.6, lento: 2 },                 // tempo máximo preso, folga até poder ser preso de novo, tempo máximo lento
  },
  inicio: { golpes: [.4, .55, .7, .8, .9], vida: [.58, .77, .9], quantos: [.6, .72, .82, .88, .95], dano: [.42, .5, .6, .7, .85], chefe: [.45, .72, .95] },   // alívio dos primeiros andares, quando ainda há poucas magias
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
  balista: { alcance: 430, aviso: .65, recarga: 3.4 },        // torres da forja: miram, travam a mira e só então atiram
  surgir: { perto: 430, longe: 620, pressa: 1.5 },
  ouro: { chance: .05, menos: .3, elite: 2, sala: 5 },
  itens: { cura: .02, juntar: 70 },
  // inimigos: máximo na arena; no modo leve (celular) vale inimigosLeve; se o aparelho não acompanhar, o teto desce sozinho até inimigosMinimo
  limites: { inimigos: 300, inimigosLeve: 180, inimigosMinimo: 70, projeteis: 140, tiros: 130, zonas: 60, ataques: 70, numeros: 34, nomes: 3, miras: 12 },
  andares: 10,
  // Além do Eclipse (andar 11 em diante): crescimento por andar, chefes em dupla a cada tantos andares e fragmentos por andar
  alem: { vida: 1.17, chefe: 1.15, dano: 1.07, horda: .3, duplo: 5, duploVida: .58, frag: 6 },
  // Desafios da Torre. corrida: nível no primeiro chefe, níveis por chefe vencido e ajuste de vida e dano de cada um dos dez
  desafios: {
    corrida: { andares: 10, nivel: 6, porChefe: 3, heroi: { vida: 80 }, vida: [1.35, 1.35, 1.1, 1.2, 1.35, 1, .98, .9, .8, .58], dano: [.85, .8, .62, .66, .66, .57, .52, .47, .42, .39], fragChefe: 7, fragVitoria: 30 },
    dia: { andares: 4, fragChefe: 14, fragVitoria: 15, fragPrimeira: 20, pontos: { abate: 2, chefe: 400, perfeita: 60, dificil: 250, vitoria: 1000, limite: 1500, segundo: 1 } },
  },
};
const COR_XP = '#35ffc8';   // mesma cor nos cristais do chão e na barra de nível
const RARIDADES = [
  { nome: 'Comum', cor: '#b9b3c9' }, { nome: 'Incomum', cor: '#62cf6b' }, { nome: 'Raro', cor: '#5aa8ff' },
  { nome: 'Épico', cor: '#c06bff' }, { nome: 'Lendário', cor: '#ffb02e' },
];
