// ===== Golpes de cada família de inimigos (o que cada um faz está em sistemas/golpes.js) =====
// alcance: distância mínima e máxima até o herói | recarga: espera entre um uso e outro | preparo: tempo de aviso | duracao: tempo do golpe
// area: raio ou largura | dano: vezes o dano do inimigo | recupera: tempo parado e exposto depois | andar: a partir de qual andar aparece
// quando: condição extra (ver QUANDO) | peso: preferência | pesado: explosões não interrompem | morte: acontece ao cair | elite: o que muda no inimigo de elite
const GOLPES = {
  slimeP: {
    salto: { nome: 'Salto de impacto', cor: '#4affb0', alcance: [40, 190], recarga: [4, 7], preparo: .6, duracao: .5, area: 42, dano: 1, recupera: .7, altura: 62, gesto: 'salto', elite: { repete: 2, recupera: 1.1 } },
    estouro: { nome: 'Explosão viscosa', cor: '#4affb0', morte: 1, preparo: .7, area: 52, dano: .8, elite: { area: 78 } },
    divisao: { nome: 'Divisão', morte: 1, quantos: 2, elite: { quantos: 4 } },
  },
  morcego: {
    investida: { nome: 'Investida aérea', cor: '#b46aff', alcance: [50, 200], recarga: [2.8, 4.2], preparo: .55, duracao: .36, area: 20, dano: 1, recupera: .35, veloc: 390, gesto: 'recolher', elite: { repete: 1 } },
    mergulho: { nome: 'Mergulho', cor: '#d08aff', alcance: [90, 300], recarga: [5, 8], preparo: .9, duracao: .26, area: 36, dano: 1.1, recupera: .7, altura: 120, andar: 2, gesto: 'recolher', elite: { repete: 1 } },
    bando: { nome: 'Morcegos espectrais', cor: '#9a6aff', alcance: [80, 340], recarga: [8, 12], preparo: .8, area: 0, dano: .6, recupera: .5, veloc: 165, tiros: 3, abre: .7, andar: 4, peso: .7, gesto: 'inchar', elite: { tiros: 5, andar: 1 } },
  },
  zumbi: {
    agarrao: { nome: 'Agarrão', cor: '#a8d06a', alcance: [0, 62], recarga: [4, 6], preparo: .65, duracao: .2, area: 74, abre: .5, dano: .7, recupera: .9, preso: .6, gesto: 'agarrar', elite: { preso: .85, area: 90 } },
    pancada: { nome: 'Golpe pesado', cor: '#ff9a5a', alcance: [0, 60], recarga: [3, 4.6], preparo: .85, duracao: .2, area: 78, abre: 1, dano: 1.15, recupera: .8, gesto: 'golpe', elite: { repete: 1 } },
    cambaleio: { nome: 'Investida cambaleante', cor: '#c8b05a', alcance: [90, 240], recarga: [6, 9], preparo: .6, duracao: 1.1, area: 26, dano: 1, recupera: 1.3, veloc: 195, andar: 2, gesto: 'investir', elite: { veloc: 235, recupera: .8 } },
  },
  esqueleto: {
    osso: { nome: 'Projétil ósseo', cor: '#ffd9a0', alcance: [0, 420], recarga: [2.2, 3], preparo: .55, dano: .85, recupera: .3, veloc: 270, tiros: 1, abre: .25, quando: 'visao', gesto: 'atirar', elite: { tiros: 3 } },
    flechas: { nome: 'Rajada de flechas', cor: '#ffb07a', alcance: [120, 420], recarga: [6, 9], preparo: .75, duracao: .55, fixo: 1, dano: .7, recupera: .7, veloc: 300, tiros: 3, abre: .16, andar: 3, quando: 'visao', gesto: 'atirar', elite: { tiros: 5, abre: .22, andar: 1 } },
    ossada: { nome: 'Explosão de ossos', cor: '#ffe0b0', morte: 1, preparo: .75, area: 46, dano: .8, lascas: 5, elite: { lascas: 10, area: 64 } },
  },
  aranha: {
    teia: { nome: 'Teia', cor: '#d8e4f0', alcance: [110, 360], recarga: [6, 9], preparo: .85, area: 58, dano: 0, recupera: .4, dura: 4, gesto: 'recolher', elite: { quantas: 3 } },
    salto: { nome: 'Salto predatório', cor: '#ff5a4a', alcance: [70, 230], recarga: [3.4, 5], preparo: .55, duracao: .42, area: 40, dano: 1.05, recupera: .6, altura: 78, gesto: 'salto', elite: { repete: 1 } },
    poca: { nome: 'Poça de veneno', cor: '#8be03a', alcance: [60, 280], recarga: [8, 12], preparo: .95, area: 44, dano: .45, recupera: .5, dura: 3.6, andar: 3, peso: .7, gesto: 'inchar', elite: { quantas: 2, andar: 1 } },
  },
  fantasma: {
    desloca: { nome: 'Deslocamento espectral', cor: '#8ae8ff', alcance: [110, 420], recarga: [5, 8], preparo: .25, duracao: .5, area: 0, dano: 0, recupera: .15, veloc: 330, peso: .8, gesto: 'inchar' },
    alma: { nome: 'Alma penada', cor: '#7ae0ff', alcance: [90, 380], recarga: [4, 6], preparo: .65, dano: .8, recupera: .4, veloc: 130, tiros: 1, abre: .8, gesto: 'conjurar', elite: { tiros: 3 } },
    assombra: { nome: 'Teleporte ofensivo', cor: '#c8f4ff', alcance: [80, 340], recarga: [7, 10], preparo: .85, duracao: .2, area: 56, dano: 1.1, recupera: .9, andar: 2, gesto: 'conjurar', elite: { repete: 1 } },
  },
  golem: {
    pancada: { nome: 'Pancada sísmica', cor: '#ffb06a', alcance: [0, 84], recarga: [2.8, 3.8], preparo: .85, duracao: .2, area: 64, dano: 1, recupera: .8, pesado: 1, gesto: 'pancada', elite: { choque: 1 } },
    ondaPedras: { nome: 'Onda de pedras', cor: '#ff9a5a', alcance: [90, 300], recarga: [6, 9], preparo: .85, duracao: .5, area: 40, comp: 300, dano: .9, recupera: .9, pesado: 1, andar: 2, gesto: 'pancada', elite: { linhas: 3, andar: 1 } },
    armadura: { nome: 'Armadura de pedra', cor: '#5aa8ff', alcance: [0, 500], recarga: [7, 9], preparo: .3, duracao: 1.8, recupera: .2, quando: 'ferido', gesto: 'guardar', pesado: 1 },
    lascas: { nome: 'Fragmentos de rocha', cor: '#e0a070', alcance: [130, 360], recarga: [5, 8], preparo: .8, dano: .7, recupera: .7, veloc: 230, tiros: 3, abre: .26, andar: 3, quando: 'visao', gesto: 'arremessar', elite: { tiros: 5, andar: 1 } },
  },
  ogro: {
    pancada: { nome: 'Golpe de área', cor: '#ff8a4a', alcance: [0, 88], recarga: [2.8, 3.8], preparo: .8, duracao: .2, area: 66, dano: 1, recupera: .7, pesado: 1, gesto: 'pancada', elite: { choque: 1 } },
    investida: { nome: 'Investida corporal', cor: '#ff6a4a', alcance: [110, 300], recarga: [6, 9], preparo: .8, duracao: .65, area: 34, dano: 1.1, recupera: 1.1, veloc: 400, empurra: 260, pesado: 1, gesto: 'investir', elite: { repete: 1 } },
    pedra: { nome: 'Arremesso de pedra', cor: '#ffb06a', alcance: [150, 420], recarga: [5, 8], preparo: .6, voo: .7, area: 54, dano: 1, recupera: .6, andar: 3, gesto: 'arremessar', elite: { quantas: 3, andar: 1 } },
    choque: { nome: 'Salto com onda de choque', cor: '#ffa04a', alcance: [80, 240], recarga: [9, 13], preparo: .7, duracao: .6, area: 58, dano: 1.1, recupera: 1.2, altura: 90, choque: 1, andar: 5, peso: .8, pesado: 1, gesto: 'salto', elite: { andar: 2 } },
  },
  mago: {
    arcano: { nome: 'Projéteis arcanos', cor: '#c85cff', alcance: [0, 420], recarga: [2.8, 4], preparo: .7, dano: .75, recupera: .3, veloc: 190, tiros: 2, gesto: 'conjurar', elite: { tiros: 4 } },
    teleporte: { nome: 'Teleporte', cor: '#8a5cff', alcance: [0, 130], recarga: [5, 8], preparo: .3, duracao: .3, area: 0, dano: 0, recupera: .2, peso: 2, gesto: 'conjurar', elite: { campo: 1 } },
    invocar: { nome: 'Invocação', cor: '#b45cff', alcance: [0, 520], recarga: [8, 11], preparo: .9, recupera: .6, quantos: 1, quando: 'cabe', gesto: 'conjurar', elite: { quantos: 2 } },
    campo: { nome: 'Campo sombrio', cor: '#9a3aff', alcance: [60, 380], recarga: [9, 13], preparo: 1, area: 66, dano: .5, recupera: .5, dura: 3.2, andar: 4, peso: .8, gesto: 'conjurar', elite: { andar: 1, puxa: 1 } },
  },
  slimeM: {
    divisao: { nome: 'Divisão', morte: 1 },
    viscosa: { nome: 'Explosão viscosa', cor: '#8affa0', alcance: [0, 74], recarga: [5, 7], preparo: 1.05, duracao: .2, area: 92, dano: 1.1, recupera: 1, pesado: 1, gesto: 'inchar', elite: { gotas: 6 } },
    contamina: { nome: 'Contaminação', cor: '#b0e83a', alcance: [70, 260], recarga: [6, 9], preparo: .8, area: 40, dano: .5, recupera: .5, dura: 3.4, praga: [3, 1.6], gesto: 'inchar', elite: { quantas: 3 } },
    regenera: { nome: 'Regeneração', cor: '#5affc8', alcance: [0, 600], recarga: [99, 99], preparo: .5, duracao: 2.2, area: 0, cura: .3, dano: 0, recupera: .3, quando: 'fraco', vezes: 1, peso: 3, gesto: 'inchar', elite: { vezes: 2 } },
  },
};
