// ===== Golpes de cada família de inimigos (o que cada um faz está em sistemas/golpes.js) =====
// alcance: distância mínima e máxima até o herói | recarga: espera entre um uso e outro | preparo: tempo de aviso | duracao: tempo do golpe
// area: raio ou largura | dano: vezes o dano do inimigo | recupera: tempo parado e exposto depois | andar: a partir de qual andar aparece
// quando: condição extra (ver QUANDO) | pesado: explosões não interrompem | elite: o que muda no inimigo de elite
const GOLPES = {
  morcego: {
    investida: { nome: 'Investida aérea', cor: '#b46aff', alcance: [50, 200], recarga: [2.8, 4.2], preparo: .55, duracao: .36, area: 20, dano: 1, recupera: .35, veloc: 390, gesto: 'recolher', elite: { repete: 1 } },
  },
  aranha: {
    investida: { nome: 'Bote', cor: '#ff5a4a', alcance: [50, 200], recarga: [3, 4.4], preparo: .6, duracao: .36, area: 30, dano: 1, recupera: .5, veloc: 390, gesto: 'recolher', elite: { repete: 1 } },
  },
  esqueleto: {
    osso: { nome: 'Projétil ósseo', cor: '#ffd9a0', alcance: [0, 420], recarga: [2.2, 3], preparo: .55, dano: .85, recupera: .3, veloc: 270, tiros: 1, abre: .25, quando: 'visao', gesto: 'atirar', elite: { tiros: 3 } },
  },
  golem: {
    pancada: { nome: 'Pancada sísmica', cor: '#ffb06a', alcance: [0, 84], recarga: [2.8, 3.8], preparo: .85, duracao: .2, area: 64, dano: 1, recupera: .8, pesado: 1, gesto: 'pancada', elite: { choque: 1 } },
    armadura: { nome: 'Armadura de pedra', cor: '#5aa8ff', alcance: [0, 500], recarga: [7, 9], preparo: .3, duracao: 1.8, recupera: .2, quando: 'ferido', gesto: 'guardar', pesado: 1 },
  },
  ogro: {
    pancada: { nome: 'Golpe de área', cor: '#ff8a4a', alcance: [0, 88], recarga: [2.8, 3.8], preparo: .8, duracao: .2, area: 66, dano: 1, recupera: .7, pesado: 1, gesto: 'pancada', elite: { choque: 1 } },
  },
  mago: {
    arcano: { nome: 'Projétil arcano', cor: '#c85cff', alcance: [0, 420], recarga: [2.4, 3.4], preparo: .6, dano: .85, recupera: .3, veloc: 185, tiros: 1, abre: .3, quando: 'visao', gesto: 'conjurar', elite: { tiros: 3 } },
    invocar: { nome: 'Invocação', cor: '#b45cff', alcance: [0, 520], recarga: [8, 11], preparo: .9, recupera: .6, quantos: 1, quando: 'cabe', gesto: 'conjurar', elite: { quantos: 2 } },
  },
};
