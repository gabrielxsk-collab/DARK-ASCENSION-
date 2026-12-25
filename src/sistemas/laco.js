// ===== Laço principal: ordem de atualização dos sistemas =====
const MORTE = 2;
function update(dt) {
  if (P.morto) { P.morto.t += dt; if (P.morto.t >= MORTE && !P.morto.fim) { P.morto.fim = true; if (P.modo) menuFimDesafio(false); else menuDerrota(); } return; }
  if (tr) { passoTransicao(dt); return; }
  if (troca) { passoTroca(dt); return; }
  t += dt; if (chegada && (chegada.some -= dt) <= 0) chegada = null;
  const x = P.x, y = P.y;
  passoJogador(dt); passoMagias(dt); passoAliado(dt); passoNavegacao(dt); passoInimigos(dt); passoTiros(dt); passoZonas(dt); passoPerigos(dt, x, y);
  limitar(P, CONFIG.jogador.raio); passoItens(dt); passoSala(dt);
  if (P.hp <= 0) { morrer(); if (P.morto) return; }
  if (P.xp >= P.need) subirNivel();
  if (filaMenus.length && !paused && !tr && !troca) filaMenus.shift()();
}
let last = 0, falhas = 0;
function loop(n) {
  if (depurar.passo) depurar.passo();
  requestAnimationFrame(loop); const real = Math.max(0, (n - last) / 1000), dt = Math.min(.05, real) * (baque.para > 0 && !paused ? .12 : 1) * (depurar.lento ? .25 : 1); last = n; if (baque.para > 0) baque.para -= real; if (!paused && window.medirQuadro) medirQuadro(real);
  try { if (!paused) { fx = fx.filter(f => (f.t -= dt) > 0); tremor = Math.max(0, tremor - dt * 1.8); if (dt > .034) { update(dt / 2); if (!paused) update(dt / 2); } else update(dt); } draw(); if (depurar.desenhar) depurar.desenhar(); hudPasso(); falhas = 0; }
  catch (e) { console.error(e); if (++falhas > 60 && !paused) { falhas = 0; menu('Algo deu errado', 'O jogo encontrou um erro e pausou: ' + e.message, [{ n: 'Tentar continuar', d: 'Volta à partida', f: resume }, { n: 'Menu inicial', d: 'Encerra a partida', f: titulo }]); } }
}
