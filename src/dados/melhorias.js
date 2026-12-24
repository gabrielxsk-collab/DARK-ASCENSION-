// ===== Melhorias básicas (categoria 1), progressão permanente e conquistas =====
// valor por raridade: [comum, incomum, raro]. 'mostra' gera a comparação antes → depois.
const pct = v => Math.round(v * 100) + '%';
const BASICAS = [
  { id: 'dano', nome: 'Poder Arcano', icone: 'espada', desc: v => `+${pct(v)} de dano mágico`, val: [.12, .15, .2], mod: 'dano', mostra: v => pct(1 + v) },
  { id: 'cad', nome: 'Conjuração Rápida', icone: 'raio', desc: v => `+${pct(v)} de velocidade de ataque`, val: [.08, .10, .14], mod: 'cad', mostra: v => pct(1 + v) },
  { id: 'recarga', nome: 'Mente Clara', icone: 'tempo', desc: v => `-${pct(v)} de recarga`, val: [.07, .10, .12], mod: 'recarga', mostra: v => '-' + pct(v) },
  { id: 'dur', nome: 'Persistência', icone: 'tempo', desc: v => `+${pct(v)} de duração dos efeitos`, val: [.15, .2, .3], mod: 'dur', mostra: v => pct(1 + v) },
  { id: 'crit', nome: 'Olhar Preciso', icone: 'olho', desc: v => `+${pct(v)} de chance crítica`, val: [.06, .08, .10], mod: 'crit', mostra: v => pct(v) },
  { id: 'area', nome: 'Amplitude', icone: 'area', desc: v => `+${pct(v)} de área de efeito`, val: [.12, .16, .22], mod: 'area', mostra: v => pct(1 + v) },
  { id: 'vida', nome: 'Vigor', icone: 'coracao', desc: v => `+${v} de vida máxima e cura igual`, val: [18, 25, 35], mod: 'vida', mostra: v => String(CONFIG.jogador.vida + v) },
  { id: 'veloc', nome: 'Passos Leves', icone: 'bota', desc: v => `+${pct(v)} de velocidade de movimento`, val: [.08, .11, .15], mod: 'veloc', mostra: v => pct(1 + v), max: 5, teto: () => CONFIG.jogador.velocMax },
  { id: 'proj', nome: 'Magia Múltipla', icone: 'prisma', desc: () => '+1 projétil ou salto em todas as magias', val: [0, 0, 1], mod: 'proj', mostra: v => String(1 + v), max: 1, soRara: true },
];
const MAX_MAGIA = 5; // nível de cada escola: uma habilidade nova por nível
const PERMANENTES = {
  vida:  { nome: 'Corpo Endurecido', desc: '+5 de vida inicial', max: 4, custo: n => 20 + n * 20, icone: 'coracao', mod: n => ({ vida: 5 * n }) },
  dano:  { nome: 'Estudo Arcano', desc: '+2% de dano', max: 4, custo: n => 25 + n * 25, icone: 'espada', mod: n => ({ dano: .02 * n }) },
  ouro:  { nome: 'Bolso Fundo', desc: 'Começa com +10 de ouro', max: 3, custo: n => 20 + n * 15, icone: 'moeda' },
  troca: { nome: 'Segunda Opinião', desc: '+1 troca de cartas por partida', max: 2, custo: n => 40 + n * 40, icone: 'livro' },
  sorte: { nome: 'Estrela Guia', desc: 'Cartas raras aparecem um pouco mais', max: 3, custo: n => 35 + n * 30, icone: 'olho', mod: n => ({ sorte: .04 * n }) },
};
const CONQUISTAS = {
  chefe1:    { nome: 'Primeiro Sangue', desc: 'Vença um guardião', ok: m => m.guardioes >= 1 },
  andar4:    { nome: 'Além da Floresta', desc: 'Chegue ao andar 4', ok: m => m.melhor >= 4 },
  andar6:    { nome: 'Sopro da Forja', desc: 'Chegue ao andar 6', ok: m => m.melhor >= 6 },
  abates:    { nome: 'Ceifador', desc: 'Derrote 500 inimigos no total', ok: m => m.abates >= 500 },
  sinergias: { nome: 'Alquimista', desc: 'Cause 150 sinergias no total', ok: m => m.sinergias >= 150 },
  vitoria:   { nome: 'Ascensão', desc: 'Vença o Soberano do Eclipse', ok: m => m.vitorias >= 1 },
};
