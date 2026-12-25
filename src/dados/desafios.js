// ===== Desafios da Torre: regras do Desafio do Dia =====
// Cada dia sorteia uma bênção e uma ameaça. mod soma nos atributos do herói; o resto multiplica (elite soma na chance).
const REGRAS = {
  pedra:     { nome: 'Corpo de pedra', desc: '+40 de vida máxima', icone: 'coracao', boa: 1, mod: { vida: 40 } },
  maos:      { nome: 'Mãos rápidas', desc: 'Suas magias recarregam 15% mais rápido', icone: 'tempo', boa: 1, mod: { recarga: .15 } },
  cofre:     { nome: 'Cofre aberto', desc: 'Você começa com 45 de ouro', icone: 'moeda', boa: 1, ouro: 45 },
  heranca:   { nome: 'Herança', desc: 'Você começa com uma relíquia', icone: 'coroa', boa: 1, reliquia: 1 },
  passos:    { nome: 'Passos leves', desc: '+12% de velocidade e esquiva 30% mais rápida', icone: 'bota', boa: 1, mod: { veloc: .12, esquiva: .3 } },
  multidao:  { nome: 'Multidão', desc: 'Hordas com +35% de inimigos, cada um com 20% menos vida', icone: 'caveira', horda: 1.35, vida: .8 },
  vidro:     { nome: 'Vidro', desc: 'Você causa +30% de dano, e os inimigos também', icone: 'espada', mod: { dano: .3 }, dano: 1.3 },
  frenesi:   { nome: 'Frenesi', desc: 'Inimigos andam 18% mais rápido', icone: 'raio', veloc: 1.18 },
  nobreza:   { nome: 'Sangue nobre', desc: 'Muito mais inimigos de elite', icone: 'escudo', elite: .025 },
  coroados:  { nome: 'Chefes coroados', desc: 'Chefes com +30% de vida, mas com uma relíquia a mais', icone: 'coroa', chefe: 1.3, espolio: 1 },
  sede:      { nome: 'Sede', desc: 'Suas curas valem metade', icone: 'veneno', cura: .5 },
  noite:     { nome: 'Noite fechada', desc: 'Todas as arenas ficam às escuras', icone: 'olho', clima: 'breu' },
};
const regra = (k, v = 1) => P && P.regras ? P.regras.reduce((a, id) => a * (REGRAS[id][k] ?? 1), v) : v;
const temRegra = k => !!(P && P.regras) && P.regras.some(id => REGRAS[id][k]);
