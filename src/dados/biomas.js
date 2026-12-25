// ===== Biomas: dois andares cada (guardião e depois chefe). Para criar outro, basta incluir aqui. =====
// inimigos: [tipo, peso, aparência, nome, resistências (negativo = fraqueza), comportamento extra]
const BIOMAS = [
  { id: 'catacumbas', nome: 'Catacumbas Esquecidas', fundo: '#07080f', piso: ['#3a3a4a', '#444455', '#32323f'], junta: '#1c1c28', parede: ['#4a4658', '#575266', '#3c394a'], luz: '#ff9a3c', brilho: '#7a5cff', ambiente: '#8f93c0',
    enfeites: ['coluna', 'sarcofago', 'lapide', 'ossos'], perigos: ['espinho'], clima: null, dica: 'Espinhos sobem quando o piso fica vermelho.',
    inimigos: [['esqueleto', 4], ['zumbi', 5], ['morcego', 4], ['slimeP', 3], ['fantasma', 2]], extra: [['mago', 2], ['slimeM', 2]], guardiao: 'carcereiro', chefe: 'leviata' },
  { id: 'floresta', nome: 'Floresta Corrompida', fundo: '#050c0a', piso: ['#2a3a2c', '#324534', '#233125'], junta: '#16211a', parede: ['#3a3226', '#463c2d', '#2e281f'], luz: '#9dff5c', brilho: '#6fd02f', ambiente: '#86b08c',
    enfeites: ['arvore', 'raiz', 'cogumelo', 'arvore'], perigos: ['esporo', 'raiz', 'lodo'], clima: null, dica: 'Esporos envenenam e raízes prendem.',
    inimigos: [['aranha', 4], ['slimeP', 4, 'slimeToxico', 'Slime Tóxico', { veneno: .5, fogo: -.25 }], ['zumbi', 4, 'zumbiInfectado', 'Zumbi Infectado', { veneno: .4 }, 'explode'], ['slimeM', 3, 'mutanteToxico', 'Slime Mutante', { veneno: .5, fogo: -.25 }]],
    extra: [['ogro', 3, 'ogroMusgo', 'Ogro do Musgo', { fogo: -.25 }], ['mago', 2]], guardiao: 'malakor', chefe: 'raiz' },
  { id: 'forja', nome: 'Forja Abandonada', fundo: '#0d0705', piso: ['#3b302e', '#463836', '#302725'], junta: '#1b1211', parede: ['#4b3a36', '#5a4540', '#3a2d2a'], luz: '#ff7a1f', brilho: '#ff5a10', ambiente: '#c08a70',
    enfeites: ['maquina', 'caldeira', 'bigorna', 'coluna'], perigos: ['lava', 'brasa', 'balista'], clima: null, dica: 'Os inimigos da forja resistem ao Fogo. O Gelo os enfraquece.',
    inimigos: [['golem', 4, 'golemLava', 'Golem de Magma', { fogo: .6, gelo: -.3 }], ['esqueleto', 4, 'esqueletoBrasa', 'Esqueleto Fundido', { fogo: .5, gelo: -.25 }], ['morcego', 4, 'morcegoBrasa', 'Morcego de Cinzas', { fogo: .5, gelo: -.25 }], ['slimeP', 3, 'slimeLava', 'Slime de Magma', { fogo: .6, gelo: -.3 }, 'explode']],
    extra: [['ogro', 3, 'ogroForja', 'Ogro Ferreiro', { fogo: .4 }], ['mago', 2, 'magoBrasa', 'Piromante', { fogo: .5 }]], guardiao: 'vaelgor', chefe: 'ignis' },
  { id: 'abismo', nome: 'Abismo Congelado', fundo: '#050a14', piso: ['#35506a', '#3f5d78', '#2c445c'], junta: '#1d3147', parede: ['#46647f', '#557694', '#3a546c'], luz: '#8fdcff', brilho: '#4fc3ff', ambiente: '#9cc4e8',
    enfeites: ['cristal', 'cristal', 'coluna', 'lapide'], perigos: ['escorrega', 'fenda'], clima: 'nevasca', dica: 'O gelo liso faz você escorregar e a nevasca empurra.',
    inimigos: [['fantasma', 4, 'fantasmaGelo', 'Espectro Gélido', { gelo: .6, fogo: -.3 }], ['esqueleto', 4, 'esqueletoGelo', 'Esqueleto Congelado', { gelo: .6, fogo: -.3 }], ['aranha', 4, 'aranhaGelo', 'Aranha Glacial', { gelo: .5, fogo: -.3 }], ['morcego', 3, 'morcegoGelo', 'Morcego da Neve', { gelo: .5, fogo: -.25 }]],
    extra: [['golem', 3, 'golemGelo', 'Golem de Gelo', { gelo: .7, fogo: -.3 }], ['mago', 2, 'magoGelo', 'Bruxo da Nevasca', { gelo: .5 }]], guardiao: 'observador', chefe: 'serafim' },
  { id: 'santuario', nome: 'Santuário Profanado', fundo: '#0b0410', piso: ['#342338', '#402b44', '#2a1c2e'], junta: '#180d1b', parede: ['#43304a', '#523b5a', '#35263b'], luz: '#ff4a6a', brilho: '#c03bff', ambiente: '#b088c0',
    enfeites: ['pilar', 'altarzinho', 'candelabro', 'pilar'], perigos: ['runa', 'silencio', 'espinho'], clima: 'breu', dica: 'Nas zonas de silêncio as magias não saem.',
    inimigos: [['mago', 4, 'cultista', 'Cultista', { veneno: .2 }], ['fantasma', 3, 'fantasmaProfano', 'Alma Profanada', { gelo: .3 }], ['morcego', 4, 'morcegoDemonio', 'Diabrete', { fogo: .4 }], ['esqueleto', 3, 'esqueletoProfano', 'Acólito Morto', {}]],
    extra: [['ogro', 3, 'ogroDemonio', 'Demônio', { fogo: .5, gelo: -.2 }], ['golem', 2, 'golemProfano', 'Gárgula', { raio: -.2 }], ['slimeM', 2]], guardiao: 'arquivista', chefe: 'soberano' },
];
const biomaDo = (n, p = P) => p && p.biomas ? BIOMAS[p.biomas[(n - 1) % p.biomas.length]] : alemDoEclipse(n, p) ? BIOMAS[planoAlem(n, p).b] : BIOMAS[Math.floor((n - 1) / 2) % N_BIOMAS];
