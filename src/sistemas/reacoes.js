// ===== Reações dos inimigos: recuo, abalo, congelamento em etapas e estados =====
// empurra o corpo para longe do golpe; quanto maior o inimigo, menor o recuo
function recuar(o, dx, dy, forca_) {
  const c = CONFIG.combate.empurrao, l = Math.hypot(dx, dy) || 1; o.gx = dx / l; o.gy = dy / l;          // direção do último golpe: a morte também usa
  if (o.hp <= 0 || o.cong > 0 || o.clone || !(forca_ > 0)) return;
  const massa = Math.pow(o.r / 12, 1.6) * (o.elite ? 1.8 : 1), v = Math.min(c.max, forca_ / massa * (o.boss ? c.chefe : 1) * (o.recuo > t ? .25 : 1));   // golpes seguidos não prendem ninguém no lugar
  o.kx = (o.kx || 0) * .5 + dx / l * v; o.ky = (o.ky || 0) * .5 + dy / l * v; if (!(o.recuo > t)) o.recuo = t + c.espera;
}
// roda uma vez por passo para cada inimigo, antes das decisões dele
function passoReacoes(o, dt) {
  passoArremesso(o, dt);
  if (o.dor > 0) o.dor -= dt; if (o.cansado > 0) o.cansado = Math.max(0, o.cansado - dt * CONFIG.golpes.controle[o.boss ? 'chefe' : o.elite ? 'elite' : 'comum'].volta);
  if (o.kx || o.ky) { o.x += o.kx * dt; o.y += o.ky * dt; const k = Math.exp(-dt * CONFIG.combate.empurrao.atrito); o.kx *= k; o.ky *= k; if (Math.abs(o.kx) + Math.abs(o.ky) < 3) o.kx = o.ky = 0; }
  if (o.gelando > 0 && (o.gelando -= dt) <= 0) { o.gelando = 0; o.cong = o.tempoGelo; interromper(o, true); o.prep = 0; o.dash = 0; o.mira = null; o.kx = o.ky = 0; efeito('prisao', o.x, o.y, { r: o.r, t: o.cong + .1, a: o }); }
  // gv: quanto do corpo já virou gelo, de 0 a 1; sobe e desce devagar, nunca de uma vez
  const alvo = o.cong > 0 ? 1 : o.gelando > 0 ? 1 - .35 * o.gelando / CONFIG.combate.congelando : o.st.gelo > 0 ? Math.min(.6, .2 + .4 * (o.frio || 0) / frioPreciso(o)) : 0, v = o.gv || 0;
  o.gv = v < alvo ? Math.min(alvo, v + dt * 2.6) : Math.max(alvo, v - dt * 1.3);
}
const fazendo = (o, f) => o.hp > 0 && !!o.ia && o.ia.fase == f, andando = o => o.hp > 0 && !(o.surge > 0 || o.cong > 0 || o.stun > 0 || o.prep > 0 || o.dash > 0 || o.mira != null) && (!o.ia || o.ia.fase == 'anda');
// estados independentes: um inimigo pode estar em vários ao mesmo tempo
const ESTADOS_INIMIGO = {
  Dead: o => o.hp <= 0, Frozen: o => o.cong > 0, Stunned: o => o.stun > 0, Knockback: o => Math.hypot(o.kx || 0, o.ky || 0) > 18, TakingDamage: o => o.dor > 0,
  Burning: o => o.st.fogo > 0, Poisoned: o => o.nv > 0, Telegraphing: o => o.prep > 0 || o.mira != null || fazendo(o, 'prepara'), Attacking: o => o.dash > 0 || fazendo(o, 'golpe'), Recovering: o => fazendo(o, 'recupera'),
  Positioning: o => andando(o) && !!(o.ia && o.ia.rodeia), Pursuing: o => andando(o) && !(o.ia && o.ia.rodeia),
};
function estadosDe(o) { const l = Object.keys(ESTADOS_INIMIGO).filter(k => ESTADOS_INIMIGO[k](o)); return l.length ? l : ['Idle']; }
