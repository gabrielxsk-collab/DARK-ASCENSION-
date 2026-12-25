// ===== Golpes exclusivos de cada chefe (o que cada um faz está em sistemas/golpes_chefes.js) =====
// Os campos são os mesmos de dados/golpes.js. A mais:
// fases: em quais fases aparece | gosta: situação do herói em que o chefe prefere este golpe (perto, longe, parado, andando, borda)
// depois: o que ele emenda em seguida a partir da fase 2 | abre: primeiro golpe da fase | grita: mostra o nome sempre
const GOLPES_CHEFE = {
  carcereiro: {
    perseguidoras: { nome: 'Correntes perseguidoras', cor: '#ff9a5a', alcance: [0, 700], recarga: [8, 10], preparo: .8, duracao: .3, dano: .8, recupera: .8, gosta: 'longe', gesto: 'arremessar', quantas: [2, 3], veloc: 178, giro: 2, vida: 2.5 },
    prisao: { nome: 'Prisão de correntes', cor: '#ffb06a', alcance: [0, 700], recarga: [9, 12], preparo: 1.25, area: 104, dano: .75, recupera: .7, preso: .7, gosta: 'parado', gesto: 'conjurar', depois: ['execucao'] },
    puxao: { nome: 'Puxão', cor: '#ff7a4a', alcance: [60, 520], recarga: [11, 14], preparo: .8, duracao: 1.7, fixo: 1, area: 124, dano: 1.1, recupera: 1.2, puxa: 105, gosta: 'longe', gesto: 'puxar' },
    atravessam: { nome: 'Correntes da arena', cor: '#ff8a5a', alcance: [0, 900], recarga: [8, 11], preparo: 1.05, duracao: .4, area: 34, dano: .9, recupera: .8, quantas: [3, 5], gosta: 'andando', gesto: 'pancada' },
    execucao: { nome: 'Execução', cor: '#ff4a3a', fases: [2], abre: 1, grita: 1, alcance: [0, 460], recarga: [16, 20], preparo: .85, duracao: 1.75, fixo: 1, area: 150, comp: 440, dano: 1.1, recupera: 1.5, gosta: 'perto', gesto: 'golpe' },
  },
  leviata: {
    mare: { nome: 'Maré de ossos', cor: '#9ae4ff', alcance: [0, 900], recarga: [8, 10], preparo: .85, duracao: .4, area: 620, dano: .6, recupera: .9, quantas: [2, 3], veloc: 205, gesto: 'conjurar' },
    espinhos: { nome: 'Espinhos do fundo', cor: '#e8f4ff', alcance: [0, 700], recarga: [7, 9], preparo: .7, duracao: 1.4, fixo: 1, area: 36, dano: .8, recupera: .7, quantas: [5, 8], gosta: 'andando', gesto: 'pancada', depois: ['fragmentos'] },
    fragmentos: { nome: 'Estilhaços de osso', cor: '#ffe8c0', alcance: [60, 700], recarga: [6, 8], preparo: .75, duracao: .7, fixo: 1, dano: .65, recupera: .6, tiros: 7, abre: .22, veloc: 225, gosta: 'longe', gesto: 'golpe' },
    chamado: { nome: 'Chamado dos afogados', cor: '#6ad0ff', alcance: [0, 900], recarga: [15, 19], preparo: 1, dano: 0, recupera: .7, quantos: 3, quando: 'poucos', gesto: 'conjurar' },
    tempestade: { nome: 'Tempestade óssea', cor: '#c8f0ff', fases: [2], abre: 1, grita: 1, alcance: [0, 900], recarga: [17, 21], preparo: 1.2, duracao: 4, fixo: 1, area: 40, dano: .6, recupera: 1.8, veloc: 140, gesto: 'girar' },
  },
  malakor: {
    tentaculos: { nome: 'Tentáculos tóxicos', cor: '#b0e04a', alcance: [0, 700], recarga: [9, 12], preparo: 1, area: 38, dano: .75, recupera: .7, quantas: [3, 5], comp: 150, gosta: 'parado', gesto: 'inchar' },
    esporos: { nome: 'Nuvens de esporos', cor: '#c8e86a', alcance: [80, 700], recarga: [10, 13], preparo: .8, area: 54, dano: .35, recupera: .5, quantas: [2, 3], dura: 6, gosta: 'longe', gesto: 'inchar' },
    pocas: { nome: 'Poças contaminadas', cor: '#8be03a', alcance: [0, 700], recarga: [7, 9], preparo: .7, area: 50, dano: .5, recupera: .5, quantas: [3, 5], dura: 6, gosta: 'andando', gesto: 'inchar', depois: ['quimica'] },
    quimica: { nome: 'Reação química', cor: '#e0ff5a', grita: 1, alcance: [0, 900], recarga: [9, 12], preparo: 1.1, area: 1.55, dano: 1, recupera: 1, quando: 'contaminado', peso: 2.2, gesto: 'conjurar' },
    corrupcao: { nome: 'Campo de corrupção', cor: '#9ac82a', abre: 1, grita: 1, alcance: [0, 900], recarga: [18, 23], preparo: 1.1, area: 210, dano: .45, recupera: 1.2, dura: 8, peso: 1.4, gesto: 'inchar' },
  },
  raiz: {
    espelhos: { nome: 'Qual é a verdadeira?', cor: '#a8ff7a', abre: 1, grita: 1, alcance: [0, 900], recarga: [999, 999], preparo: .9, dano: 0, recupera: .4, peso: 4, gesto: 'conjurar' },
    perseguidoras: { nome: 'Raízes perseguidoras', cor: '#a8d86a', alcance: [0, 700], recarga: [8, 11], preparo: .8, duracao: .3, dano: .75, recupera: .7, quantas: [2, 4], veloc: 168, giro: 2.3, vida: 2.9, gosta: 'longe', gesto: 'pancada' },
    espinheiro: { nome: 'Espinhos subterrâneos', cor: '#c8f06a', alcance: [0, 700], recarga: [7, 10], preparo: 1.1, duracao: .35, area: 42, dano: .7, recupera: .7, preso: .6, quantas: [2, 3], comp: 640, gosta: 'andando', gesto: 'pancada' },
    flores: { nome: 'Flores carnívoras', cor: '#ff6ab0', alcance: [0, 700], recarga: [13, 16], preparo: .9, area: 64, dano: .85, recupera: .6, quantas: [2, 3], dura: 6.5, gesto: 'conjurar' },
    prisao: { nome: 'Prisão de raízes', cor: '#8ac04a', alcance: [0, 600], recarga: [12, 15], preparo: .95, duracao: 1.6, fixo: 1, area: 100, dano: 1, recupera: 1, gosta: 'parado', gesto: 'pancada', depois: ['espinheiro'] },
    floresta: { nome: 'Floresta corrompida', cor: '#7ad03a', fases: [2], grita: 1, alcance: [0, 900], recarga: [17, 22], preparo: 1.2, area: 130, dano: .5, recupera: 1.2, quantas: [3, 3], dura: 8, peso: 1.5, gesto: 'conjurar' },
  },
  vaelgor: {
    investida: { nome: 'Investida militar', cor: '#ff6a4a', fases: [1], alcance: [30, 800], recarga: [5, 7], preparo: .85, duracao: .62, fixo: 1, area: 48, dano: 1.1, recupera: .7, veloc: 540, empurra: 320, repete: 1, gosta: 'longe', gesto: 'investir' },
    corte: { nome: 'Golpe em arco', cor: '#ffb08a', alcance: [0, 150], recarga: [5, 7], preparo: .75, duracao: .2, area: 165, abre: 1.15, dano: 1, recupera: .7, gosta: 'perto', gesto: 'golpe', depois: ['escudo'] },
    escudo: { nome: 'Impacto de escudo', cor: '#8ab8ff', alcance: [0, 110], recarga: [7, 9], preparo: .8, duracao: .2, area: 160, abre: .7, dano: .8, recupera: .8, veloc: 420, empurra: 420, gosta: 'perto', gesto: 'agarrar' },
    sequencia: { nome: 'Sequência do general', cor: '#ff5a3a', fases: [2], grita: 1, alcance: [0, 260], recarga: [9, 12], preparo: .7, duracao: 2.5, fixo: 1, area: 150, abre: 1.05, dano: .85, recupera: 1.6, peso: 1.5, gesto: 'golpe' },
    ruptura: { nome: 'Ruptura', cor: '#ff8a3a', fases: [2], abre: 1, grita: 1, alcance: [80, 700], recarga: [12, 15], preparo: .9, duracao: .75, fixo: 1, area: 105, altura: 170, dano: 1.2, recupera: 1.5, comp: 380, quantas: [6, 6], gosta: 'longe', gesto: 'salto' },
    carga: { nome: 'Avanço', cor: '#ff6a4a', fases: [2], alcance: [60, 700], recarga: [5, 7], preparo: .6, duracao: .42, fixo: 1, area: 34, dano: .9, recupera: .25, veloc: 560, gosta: 'longe', gesto: 'investir', depois: ['corte'] },
  },
  ignis: {
    martelo: { nome: 'Martelo sísmico', cor: '#ff8a2a', alcance: [0, 260], recarga: [5, 7], preparo: 1.05, duracao: .25, area: 96, dano: 1.2, recupera: 1, dura: 6, gosta: 'perto', gesto: 'pancada', depois: ['ondas'] },
    chuva: { nome: 'Chuva de metal', cor: '#ffb04a', alcance: [0, 900], recarga: [9, 12], preparo: .8, duracao: 1.3, fixo: 1, area: 40, dano: .8, recupera: .7, quantas: [8, 13], gosta: 'longe', gesto: 'conjurar' },
    colunas: { nome: 'Colunas de magma', cor: '#ff6a1a', alcance: [80, 700], recarga: [7, 10], preparo: .8, duracao: .8, fixo: 1, area: 46, dano: 1, recupera: .7, quantas: [6, 6], leques: [1, 3], gosta: 'andando', gesto: 'pancada' },
    ondas: { nome: 'Ondas de lava', cor: '#ff5a1a', alcance: [0, 900], recarga: [10, 13], preparo: .9, duracao: .4, area: 560, dano: .8, recupera: .9, quantas: [1, 3], veloc: 175, gesto: 'pancada' },
    forja: { nome: 'Explosão de forja', cor: '#ffc04a', grita: 1, abre: 1, alcance: [0, 400], recarga: [13, 17], preparo: 1.4, duracao: 1.1, fixo: 1, area: 140, dano: 1.2, recupera: 1.6, gosta: 'perto', gesto: 'inchar' },
  },
  observador: {
    feixe: { nome: 'Feixe ocular', cor: '#b08aff', alcance: [0, 700], recarga: [8, 11], preparo: 1.1, duracao: 1.7, fixo: 1, area: 30, comp: 760, dano: .95, recupera: 1.1, giro: [.5, .72], peso: 1.3, gosta: 'andando', gesto: 'mirar' },
    campo: { nome: 'Campo gravitacional', cor: '#7a5cff', alcance: [0, 800], recarga: [9, 12], preparo: 1, area: 48, dano: .7, recupera: .6, dura: 4, puxa: 82, quantas: [1, 2], gosta: 'andando', gesto: 'conjurar', depois: ['fendas'] },
    mare: { nome: 'Atração e repulsão', cor: '#ff8ad8', alcance: [0, 480], recarga: [10, 13], preparo: .9, duracao: 1.9, fixo: 1, area: 165, dano: 1.1, recupera: 1.1, puxa: 105, gosta: 'perto', gesto: 'inchar' },
    fendas: { nome: 'Distorção espacial', cor: '#5ad8ff', alcance: [0, 800], recarga: [8, 11], preparo: .6, duracao: .4, area: 24, comp: 460, dano: .85, recupera: .8, quantas: [3, 5], gosta: 'parado', gesto: 'conjurar' },
    colapso: { nome: 'Colapso gravitacional', cor: '#c85cff', fases: [2], abre: 1, grita: 1, alcance: [0, 800], recarga: [19, 24], preparo: 2.3, duracao: .4, area: 138, dano: 1.4, recupera: 1.7, puxa: 92, peso: 1.4, gesto: 'inchar' },
  },
  serafim: {
    laminas: { nome: 'Lâminas aladas', cor: '#ffe08a', alcance: [60, 800], recarga: [6, 8], preparo: .8, duracao: .9, fixo: 1, dano: .8, recupera: .7, veloc: 255, quantas: [3, 4], gosta: 'longe', gesto: 'abrirAsas' },
    mergulho: { nome: 'Mergulho', cor: '#ffd86a', alcance: [60, 800], recarga: [7, 10], preparo: 1.15, duracao: .3, area: 78, altura: 190, dano: 1.15, recupera: 1.1, vezes: [1, 3], gosta: 'andando', gesto: 'recolher' },
    bombardeio: { nome: 'Bombardeio', cor: '#fff0b0', alcance: [0, 800], recarga: [9, 12], preparo: .9, duracao: 1.2, fixo: 1, area: 48, dano: .85, recupera: .8, faixas: [1, 2], gesto: 'abrirAsas' },
    penas: { nome: 'Penas negras', cor: '#b07aff', alcance: [0, 800], recarga: [6, 8], preparo: .7, duracao: 1, fixo: 1, dano: .6, recupera: .6, veloc: 235, tiros: 7, abre: .2, gosta: 'perto', gesto: 'abrirAsas', depois: ['mergulho'] },
    tempestade: { nome: 'Tempestade celestial', cor: '#ffc84a', fases: [2], abre: 1, grita: 1, alcance: [0, 900], recarga: [17, 21], preparo: 1.3, duracao: 4, fixo: 1, area: 24, comp: 430, dano: .9, recupera: 1.8, giro: .42, peso: 1.4, gesto: 'abrirAsas' },
  },
  arquivista: {
    runas: { nome: 'Runas perseguidoras', cor: '#c79bff', alcance: [0, 800], recarga: [7, 9], preparo: .8, dano: .7, recupera: .6, veloc: 158, quantas: [4, 6], gosta: 'longe', gesto: 'conjurar' },
    paginas: { nome: 'Páginas cortantes', cor: '#f0dcae', alcance: [0, 800], recarga: [6, 8], preparo: .75, duracao: .5, fixo: 1, dano: .7, recupera: .7, veloc: 230, tiros: 9, abre: .24, gosta: 'perto', gesto: 'golpe', depois: ['runas'] },
    selos: { nome: 'Selos mágicos', cor: '#e8b84a', alcance: [0, 800], recarga: [8, 11], preparo: .6, duracao: .5, area: 62, dano: .95, recupera: .8, quantas: [4, 6], gosta: 'andando', gesto: 'conjurar' },
    prisao: { nome: 'Prisão arcana', cor: '#a87aff', alcance: [0, 700], recarga: [12, 15], preparo: 1, duracao: 2, fixo: 1, area: 112, dano: .8, recupera: 1, gosta: 'parado', gesto: 'conjurar' },
    passos: { nome: 'Reescreve seus passos', cor: '#8a6aff', grita: 1, alcance: [0, 900], recarga: [10, 13], preparo: .7, duracao: 1.2, fixo: 1, area: 44, dano: .85, recupera: .9, peso: 1.3, gosta: 'andando', gesto: 'conjurar' },
    citacao: { nome: 'Citação', cor: '#d8a8ff', fases: [2], abre: 1, alcance: [0, 900], recarga: [8, 11], preparo: .5, dano: 0, recupera: .1, peso: 1.5, gesto: 'conjurar' },
  },
  soberano: {
    laminasSol: { nome: 'Lâminas solares', cor: '#ffc84a', fases: [1], alcance: [0, 900], recarga: [6, 8], preparo: .8, duracao: .8, fixo: 1, dano: .75, recupera: .7, veloc: 235, quantas: [5, 5], ondas: 2, gosta: 'longe', gesto: 'golpe' },
    ondasSol: { nome: 'Ondas de energia', cor: '#ffb02e', fases: [1], alcance: [0, 900], recarga: [9, 11], preparo: .9, duracao: .4, area: 620, dano: .7, recupera: .8, quantas: [3, 3], veloc: 215, gesto: 'conjurar' },
    clarao: { nome: 'Explosões luminosas', cor: '#fff0a0', fases: [1], alcance: [0, 900], recarga: [8, 10], preparo: .8, duracao: .9, fixo: 1, area: 66, dano: .95, recupera: .9, quantas: [7, 7], gosta: 'andando', gesto: 'conjurar' },
    luas: { nome: 'Projéteis lunares', cor: '#a8d0ff', fases: [2], alcance: [0, 900], recarga: [7, 9], preparo: .8, dano: .7, recupera: .7, veloc: 170, quantas: [6, 6], gosta: 'longe', gesto: 'conjurar' },
    mareLua: { nome: 'Distorção gravitacional', cor: '#8ab0ff', fases: [2], abre: 1, alcance: [0, 700], recarga: [11, 14], preparo: .9, duracao: 1.8, fixo: 1, area: 150, dano: 1.1, recupera: 1, puxa: 105, gosta: 'perto', gesto: 'puxar' },
    cortes: { nome: 'Cortes sombrios', cor: '#6a7aff', fases: [2], alcance: [0, 900], recarga: [7, 10], preparo: .9, duracao: .9, fixo: 1, area: 30, comp: 820, dano: .9, recupera: .8, quantas: [5, 5], gosta: 'andando', gesto: 'golpe' },
    alinhamento: { nome: 'Alinhamento', cor: '#ff6a8a', fases: [3], grita: 1, alcance: [0, 900], recarga: [8, 11], preparo: .95, duracao: 1.4, fixo: 1, area: 30, comp: 820, dano: .8, recupera: .9, quantas: [4, 4], veloc: 200, gesto: 'conjurar' },
    coroa: { nome: 'Campo do eclipse', cor: '#ff4a6a', fases: [3], abre: 1, grita: 1, alcance: [0, 900], recarga: [20, 25], preparo: 1.3, duracao: 4.2, fixo: 1, area: 26, comp: 460, dano: .9, recupera: 1.6, giro: .4, gesto: 'conjurar' },
    ruptura: { nome: 'Ruptura espacial', cor: '#d05cff', fases: [3], grita: 1, alcance: [0, 900], recarga: [12, 15], preparo: 2, duracao: .5, area: 130, dano: 1.3, recupera: 1.3, puxa: 85, comp: 420, quantas: [6, 6], gosta: 'parado', gesto: 'inchar' },
    sentenca: { nome: 'Sentença final', cor: '#ff3b5c', fases: [3], grita: 1, alcance: [0, 700], recarga: [10, 13], preparo: .8, duracao: 2.6, fixo: 1, area: 130, dano: 1, recupera: 1.6, veloc: 620, vezes: [3, 3], peso: 1.5, gosta: 'andando', gesto: 'investir', depois: ['alinhamento'] },
  },
};
// recursos secundários: os golpes simples de antes continuam existindo, mas com pouca frequência
const GOLPES_SIMPLES = {
  leque: { nome: 'Leque', cor: '#ff6b8a', alcance: [80, 700], recarga: [9, 13], preparo: .75, dano: .7, recupera: .6, tiros: 7, abre: .2, veloc: 210, peso: .4, gesto: 'golpe' },
  anel: { nome: 'Anel', cor: '#ff6b8a', alcance: [0, 700], recarga: [10, 14], preparo: .75, dano: .7, recupera: .6, tiros: 14, veloc: 150, peso: .4, gesto: 'conjurar' },
  investida: { nome: 'Investida', cor: '#ff6b6b', alcance: [120, 700], recarga: [9, 12], preparo: .8, duracao: .5, area: 30, dano: 1, recupera: .7, veloc: 480, peso: .45, gesto: 'investir' },
  invocar: { nome: 'Reforços', cor: '#b45cff', alcance: [0, 900], recarga: [18, 24], preparo: .9, dano: 0, recupera: .5, quantos: 3, quando: 'poucos', peso: .5, gesto: 'conjurar' },
};
