// ===== Além do Eclipse: a torre infinita depois do andar 10 =====
// As cores do eclipse tomam conta dos cinco biomas. Entram no fim da lista: os andares 1 a 10 e o Desafio do Dia usam só os cinco primeiros.
const N_BIOMAS = BIOMAS.length;
{
  const mescla = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  for (const b of BIOMAS.slice(0, N_BIOMAS)) BIOMAS.push({ ...b, eclipse: 1, nome: b.nome.split(' ')[0] + ' do Eclipse', fundo: '#0a0208', piso: b.piso.map((c, i) => mescla(c, ['#3a1238', '#4a1640', '#2a0c2c'][i], .62)), junta: mescla(b.junta, '#120414', .7), parede: b.parede.map((c, i) => mescla(c, ['#5a1a3c', '#6e2246', '#3e1230'][i], .62)), luz: '#ff4a5e', brilho: '#ffb04a', ambiente: mescla(b.ambiente, '#d86a9a', .6), dica: 'As leis do eclipse que você aceitou valem até o fim.' });
}
// Leis: valem até o fim da partida e se acumulam. Usam os mesmos campos das regras do Desafio do Dia.
Object.assign(REGRAS, {
  l_mare:    { lei: 1, nome: 'Maré negra', desc: 'Hordas com +15% de inimigos', icone: 'caveira', horda: 1.15 },
  l_sangue:  { lei: 1, nome: 'Sangue espesso', desc: 'Inimigos com +18% de vida', icone: 'coracao', vida: 1.18 },
  l_furia:   { lei: 1, nome: 'Fúria lunar', desc: 'Inimigos e chefes causam +12% de dano', icone: 'espada', dano: 1.12 },
  l_vento:   { lei: 1, nome: 'Vento do vazio', desc: 'Inimigos andam 7% mais rápido', icone: 'raio', veloc: 1.07 },
  l_nobres:  { lei: 1, unica: 1, nome: 'Corte sombria', desc: 'Muito mais inimigos de elite', icone: 'escudo', elite: .025 },
  l_coroa:   { lei: 1, nome: 'Coroa partida', desc: 'Chefes com +25% de vida', icone: 'coroa', chefe: 1.25 },
  l_fome:    { lei: 1, nome: 'Fome', desc: 'Suas curas valem 20% menos', icone: 'veneno', cura: .8 },
  l_breu:    { lei: 1, unica: 1, nome: 'Sol apagado', desc: 'Todas as arenas ficam às escuras', icone: 'olho', clima: 'breu' },
});
// Dádivas: o que você leva por aceitar a lei. Recebidas ao chegar no andar novo
const DADIVAS = {
  relicario: { nome: 'Relicário', desc: 'Escolhe uma relíquia rara ou melhor', icone: 'coroa', f: () => pedirReliquia('Dádiva do eclipse', 3, 2) },
  vigor:     { nome: 'Vigor', desc: '+30 de vida máxima e cura completa', icone: 'coracao', f: () => { somar({ vida: 30 }); P.hp = P.max; } },
  poder:     { nome: 'Poder', desc: '+12% de dano', icone: 'espada', f: () => somar({ dano: .12 }) },
  precisao:  { nome: 'Precisão', desc: '+8% de chance crítica', icone: 'olho', f: () => somar({ crit: .08 }) },
  passo:     { nome: 'Passo leve', desc: '+6% de velocidade e a esquiva recarrega 20% mais rápido', icone: 'bota', f: () => somar({ veloc: .06, esquiva: .2 }) },
  destino:   { nome: 'Destino', desc: '+3 trocas de cartas', icone: 'livro', f: () => { P.trocas += 3; } },
};
