// ===== Guardiões (andares ímpares) e chefes (andares pares) =====
// As mecânicas ficam em sistemas/chefes.js. Resistência negativa = fraqueza.
const CHEFES = {
  carcereiro: { nome: 'Carcereiro Enferrujado', visual: 'carcereiro', r: 32, v: 55, forca: .85, golpes: ['leque'], res: { veneno: .3, raio: -.25 }, furia: 'Correntes Partidas', reliquia: 'corrente' },
  leviata:    { nome: 'Leviatã de Ossos', visual: 'leviata', r: 34, v: 50, forca: .8, golpes: ['invocar', 'leque'], res: { gelo: .4, raio: -.3 }, furia: 'Maré Alta', reliquia: 'presa' },
  malakor:    { nome: 'Malakor, Senhor da Praga', visual: 'malakor', r: 36, v: 48, forca: .9, golpes: ['invocar', 'anel'], res: { veneno: .6, fogo: -.3 }, furia: 'Praga Viva', reliquia: 'frasco' },
  raiz:       { nome: 'Rainha Raiz-Mãe', visual: 'raiz', r: 34, v: 55, forca: 1, golpes: ['leque'], res: { veneno: .4, fogo: -.3 }, furia: 'Florada Negra', reliquia: 'semente' },
  vaelgor:    { nome: 'General Vaelgor', visual: 'vaelgor', r: 46, v: 78, forca: .9, golpes: ['investida'], res: { fogo: .4, gelo: -.25 }, furia: 'Desmontado', reliquia: 'devoradora' },
  ignis:      { nome: 'Ignis, o Ferreiro Eterno', visual: 'ignis', r: 36, v: 50, forca: 1.05, golpes: ['investida', 'anel'], res: { fogo: .7, gelo: -.35 }, furia: 'Forja Desperta', reliquia: 'magma' },
  observador: { nome: 'O Observador Abissal', visual: 'observador', r: 34, v: 55, forca: .9, golpes: ['anel'], res: { gelo: .4, raio: -.25 }, furia: 'Olhar Aberto', reliquia: 'olhoAbismo' },
  serafim:    { nome: 'Serafim Corrompido', visual: 'serafim', r: 34, v: 58, forca: 1, golpes: ['investida', 'leque', 'anel'], res: { gelo: .5, fogo: -.3 }, furia: 'Em Voo', reliquia: 'pluma' },
  arquivista: { nome: 'O Arquivista Cego', visual: 'arquivista', r: 33, v: 55, forca: .9, golpes: ['anel', 'leque'], res: { raio: .3, veneno: -.25 }, furia: 'Página Final', reliquia: 'tomo' },
  soberano:   { nome: 'Soberano do Eclipse', visual: 'solar', r: 36, v: 55, forca: 1.35, golpes: ['anel', 'investida', 'leque'], res: { fogo: .3, gelo: -.2 }, furia: 'Forma Lunar', reliquia: 'eclipse' },
};
