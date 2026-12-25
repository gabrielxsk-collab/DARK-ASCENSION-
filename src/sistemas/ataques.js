// ===== Ataques no chão: aviso, colisão e efeito no herói. Serve a todos os inimigos e chefes =====
// Um ataque passa por três momentos: aviso (t > 0, só o desenho no chão), golpe (dura) e rastro (some).
// formas: circulo (r) | linha (ang, comp, larg) | cone (ang, abre, r) | anel (cresce até r; vaos são as passagens) | rastro (cabeça que persegue)
const angulo = a => Math.atan2(Math.sin(a), Math.cos(a));
const DENTRO = {
  circulo: (a, p, m) => { const d = Math.hypot(p.x - a.x, p.y - a.y); return d < a.r + m && !(a.dentro && d < a.dentro); },
  linha: (a, p, m) => { const c = Math.cos(a.ang), s = Math.sin(a.ang), x = p.x - a.x, y = p.y - a.y, u = x * c + y * s; return u > -m && u < a.comp + m && Math.abs(y * c - x * s) < a.larg / 2 + m; },
  cone: (a, p, m) => { const x = p.x - a.x, y = p.y - a.y, d = Math.hypot(x, y); return d < a.r + m && (d < m + 6 || Math.abs(angulo(Math.atan2(y, x) - a.ang)) < a.abre + m / d); },
  anel: (a, p, m) => { const x = p.x - a.x, y = p.y - a.y; if (Math.abs(Math.hypot(x, y) - a.raio) > a.larg / 2 + m) return false; const g_ = Math.atan2(y, x); return !(a.vaos || []).some(v => Math.abs(angulo(g_ - v)) < (a.vao || .42)); },
  rastro: (a, p, m) => { if (Math.hypot(p.x - a.x, p.y - a.y) < a.larg + m) return true; if (a.pontos && a.corpo) for (let i = a.pontos.length - 1, n = Math.max(0, i - a.corpo); i >= n; i -= 2) if (Math.hypot(p.x - a.pontos[i][0], p.y - a.pontos[i][1]) < a.larg * .8 + m) return true; return false; },
};
// op: aviso, dura, d (dano), arte (desenho), cor, some, segue (0 a 1: por quanto do aviso acompanha o herói), junto (anda com o dono),
// chao (pular evita), solto (continua mesmo se o dono cair ou for interrompido), apos (na hora do golpe), acertou (quando pega o herói), mexe (a cada passo), efeito
function ataque(o, forma, op) {
  if (ataques.length >= CONFIG.limites.ataques && !(o && o.boss)) return null;
  const c = CONFIG.golpes, a = { dono: o, forma, x: o ? o.x : 0, y: o ? o.y : 0, ang: 0, r: 40, larg: 24, comp: 100, abre: .5, d: 0, dura: 0, some: .35, cor: '#ff6a4a', s: Math.random() * 50, idade: 0, ...op };
  a.aviso = Math.max(op.aviso || 0, a.d && !op.continua ? c.avisoMin : 0); a.t = a.tt = Math.max(.001, a.aviso); if (forma == 'anel') a.raio = a.de || 10; if (forma == 'rastro') a.pontos = [[a.x, a.y]]; ataques.push(a); return a;
}
// efeitos no herói: preso e lento têm teto e uma folga, para ninguém ficar travado em sequência
function afetarHeroi(e, x, y) {
  if (!e || P.morto) return; const h = CONFIG.golpes.heroi;
  if (e.preso && !(P.solto > t)) { P.preso = Math.max(P.preso, Math.min(h.preso, e.preso)); P.solto = t + P.preso + h.folga; P.presoPor = e.por || 'raiz'; }
  if (e.lento) P.lento = Math.max(P.lento, Math.min(h.lento, e.lento));
  if (e.empurra) { const d = Math.hypot(P.x - x, P.y - y) || 1; P.ex = (P.ex || 0) + (P.x - x) / d * e.empurra; P.ey = (P.ey || 0) + (P.y - y) / d * e.empurra; }
  if (e.praga) P.praga = { t: Math.max(P.praga ? P.praga.t : 0, e.praga[0]), d: Math.max(P.praga ? P.praga.d : 0, e.praga[1]) };
}
function golpear(a) {
  if (a.uma && a.bateu || a.chao && P.pulo > 0 || !(a.d || a.efeito || a.acertou) || !DENTRO[a.forma](a, P, 3)) return;
  if (a.d ? !ferirHeroi(a.d, a) : P.intang > 0 || a.idade - (a.ultima ?? -9) < .3) return;
  a.bateu = true; a.ultima = a.idade; afetarHeroi(a.efeito, a.x, a.y); if (a.acertou) a.acertou(a);
}
function passoAtaques(dt) {
  for (const a of ataques) {
    const o = a.dono;
    if (o && o.hp <= 0 && !a.solto && (a.t > 0 || a.junto || a.idade < a.dura)) { a.fim = 1; continue; }
    if (a.junto && o) { a.x = o.x; a.y = o.y; }
    if (a.t > 0) {
      if (o && !a.solto && (o.stun > 0 || o.cong > 0)) continue;           // quem foi atordoado não termina o golpe antes da hora
      if (a.segue && a.t > a.tt * (1 - a.segue)) { if (a.forma == 'linha' || a.forma == 'cone') a.ang += angulo(Math.atan2(P.y - a.y, P.x - a.x) - a.ang) * Math.min(1, dt * 9); else { a.x = P.x; a.y = P.y; } if (a.seguiu) a.seguiu(a); }
      if ((a.t -= dt) > 0) continue; a.t = 0; if (a.som) tocar(a.som); if (a.treme) treme(a.treme); if (a.apos) a.apos(a); if (!a.dura) golpear(a); continue;
    }
    a.idade += dt;
    if (a.idade < a.dura) {
      if (a.forma == 'anel') { a.raio += a.v * dt; if (a.raio > a.r) { a.idade = Math.max(a.idade, a.dura); } }
      if (a.forma == 'rastro' && !a.parou) { a.ang += lim(angulo(Math.atan2(P.y - a.y, P.x - a.x) - a.ang), -a.giro * dt, a.giro * dt); a.x += Math.cos(a.ang) * a.v * dt; a.y += Math.sin(a.ang) * a.v * dt; const u = a.pontos[a.pontos.length - 1]; if (Math.hypot(a.x - u[0], a.y - u[1]) > 9) { a.pontos.push([a.x, a.y]); if (a.pontos.length > (a.cauda || 60)) a.pontos.shift(); } if (Math.abs(a.x) > S || Math.abs(a.y) > S) a.parou = 1; }
      if (a.mexe) a.mexe(a, dt); golpear(a);
    } else if (a.idade > a.dura + a.some) a.fim = 1; else if (!a.acabou) { a.acabou = 1; if (a.depois) a.depois(a); }
  }
  ataques = ataques.filter(a => !a.fim);
  // empurrões e contaminação no herói
  if (P.ex || P.ey) { P.x += P.ex * dt; P.y += P.ey * dt; const k = Math.exp(-dt * 6); P.ex *= k; P.ey *= k; if (Math.abs(P.ex) + Math.abs(P.ey) < 4) P.ex = P.ey = 0; }
  if (P.praga) { P.praga.t -= dt; if (P.praga.t <= 0) P.praga = null; else if (!(P.intang > 0) && P.hp > 1) P.hp = Math.max(1, P.hp - P.praga.d * dt); }
}
// pedra, gosma ou teia que voa em arco e cai no ponto marcado
function arremesso(o, x, y, op) { return ataque(o, 'circulo', { x: lim(x, -S, S), y: lim(y, -S, S), solto: 1, voa: { x: o.x, y: o.y, h: o.r * 1.6 }, ...op }); }
