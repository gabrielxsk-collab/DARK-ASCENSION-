// ===== Movimento, esquiva e estados do jogador =====
const PULO = CONFIG.esquiva.duracao;
function passoJogador(dt) {
  P.inv -= dt; P.intang = Math.max(0, P.intang - dt); P.cdPulo -= dt; P.pulo = Math.max(0, P.pulo - dt); P.escudo -= dt; P.preso = Math.max(0, P.preso - dt);
  if (P.acao && (P.acao.t += dt) >= P.acao.dur) P.acao = null;
  if (P.st.regen) curar(P.st.regen * dt); if (P.fonteCura > 0) { const v = Math.min(P.fonteCura, 1.6 * dt); P.fonteCura -= v; curar(v); }
  let [x, y] = direcao(); const l = Math.hypot(x, y); P.anda = l > (joy ? .12 : .09) && !(P.preso > 0) ? 1 : 0; /* sempre a mesma velocidade: basta arrastar uns 5 px */ if (P.anda) P.dir = Math.atan2(y, x); P.parado = P.anda || P.pulo > 0 ? 0 : P.parado + dt;
  if (keys[' '] && P.cdPulo <= 0 && !(P.preso > 0)) { P.pulo = PULO; P.cdPulo = P.cdPuloMax = CONFIG.esquiva.recarga / (1 + P.st.esquiva); P.intang = CONFIG.esquiva.intangivel; P.angPulo = P.dir; P.rastroT = 0; tocar('esquiva'); if (tem('corrente')) { anel(P.x, P.y, 90, '#cfcbe0'); for (const o of en) if (dist(o, P) < 90 + o.r && !(o.surge > 0)) o.stun = Math.max(o.stun, o.boss ? .2 : .9); } }
  if (P.pulo > 0) { P.x += Math.cos(P.angPulo) * CONFIG.esquiva.velocidade * dt; P.y += Math.sin(P.angPulo) * CONFIG.esquiva.velocidade * dt; if (tem('passo') && (P.rastroT -= dt) <= 0) { P.rastroT = .07; zona('fogo', P.x, P.y, 30, 2 * duracao()); } }
  else if (P.anda) { const v = CONFIG.jogador.velocidade * (1 + P.st.veloc) * dt; P.x += Math.cos(P.dir) * v; P.y += Math.sin(P.dir) * v; }
}
function morrer() { if (tem('fenix') && !P.renasceu) { P.renasceu = true; P.hp = P.max * .5; P.inv = 2.5; anel(P.x, P.y, 160, '#ffb02e'); for (const o of en) if (dist(o, P) < 160) ferir(o, 60 * forca('fogo'), 'fogo'); texto(P, 'A Fênix queima!', '#ffb02e', 1.8); tocar('reliquia'); return; }
  P.hp = 0; P.morto = { t: 0 }; keys = {}; joy = null; tocar('queda'); }
