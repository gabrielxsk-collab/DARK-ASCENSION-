// ===== Disparo automático das quatro magias, projéteis e áreas no chão =====
function perto(p, max, ignora) { let b = null, m = max; for (const o of emVolta(p.x, p.y, max)) { if (o.hp <= 0 || o.surge > 0 || ignora && ignora.has(o)) continue; const d = dist(p, o) - o.r; if (d < m) { m = d; b = o; } } return b; }
function projetil(x, y, a, e, op = {}) { if (pr.length < CONFIG.limites.projeteis) pr.push({ x, y, vx: Math.cos(a) * (op.v || 390), vy: Math.sin(a) * (op.v || 390), e, s: { e }, mult: 1, life: 1.4, fura: 0, seen: new Set(), ...op }); }
function fragmento(o, a, mult) { projetil(o.x, o.y, a, 'gelo', { mult, life: .4, fura: grau('gelo', 'cristalizacao') >= 2 ? 1 : 0, sec: 1, seen: new Set([o]) }); }
// zonas iguais e próximas se renovam em vez de empilhar
function zona(tipo, x, y, r, dur, op = {}) { const igual = !op.hostil && zonas.find(z => !z.hostil && z.tipo == tipo && Math.hypot(z.x - x, z.y - y) < r * .7); if (igual) { igual.t = Math.max(igual.t, dur); igual.r = Math.max(igual.r, r); igual.x = x; igual.y = y; return igual; } if (zonas.length >= CONFIG.limites.zonas) zonas.shift(); const z = { tipo, x, y, r, t: dur, tique: .1, ...op }; zonas.push(z); return z; }
function explosao(x, y, prof = 0, menos) {
  const det = grau('fogo', 'detonacao'), r = 52 * raioArea() * (det >= 2 ? 1.4 : 1), alvos = [];
  reagirChao(x, y, r * .7, 'fogo'); area(x, y, r, MAGIAS.fogo.dano * .65 * forca('fogo'), 'fogo', { menos, cada: o => { queimar(o); erguer(o, CONFIG.combate.arremesso.fogo * .8); alvos.push(o); } }); if (cfg.tremor) tremor = Math.max(tremor, .12);
  if (det >= 4 && prof < 2) for (const o of alvos.slice(0, 3)) if (Math.random() < .35) agendar(.14, () => explosao(o.x, o.y, prof + 1, o));
}
function impacto(p, o) {
  const gel = grau('gelo', 'permafrost'), inf = grau('fogo', 'inferno'), alq = grau('veneno', 'alquimia'), cri = grau('gelo', 'cristalizacao');
  if (p.sec) return; reagirChao(o.x, o.y, 14, p.e);
  if (p.e == 'fogo') {
    if (grau('fogo', 'detonacao') >= 1) explosao(o.x, o.y, 0, o); else efeito('explosao_fogo', o.x, o.y, { r: 24, t: .34 });
    const dur = 2.5 * duracao() * (inf >= 2 ? 2 : 1);
    if (inf >= 3 && P.conta.fogo % 3 == 0 && !p.parede) { p.parede = 1; const a = Math.atan2(p.vy, p.vx) + Math.PI / 2; for (let i = -2; i <= 2; i++) zona('fogo', o.x + Math.cos(a) * i * 40, o.y + Math.sin(a) * i * 40, 28 * raioArea(), dur); }
    else if (inf >= 1) zona('fogo', o.x, o.y, 36 * raioArea(), dur);
  }
  if (p.e == 'gelo') {
    efeito('anel_gelo', o.x, o.y, { r: 22, t: .34 });
    if (cri >= 1 && !p.partiu) { p.partiu = 1; const n = cri >= 2 ? 5 : 3, a = Math.atan2(p.vy, p.vx); for (let i = 0; i < n; i++) fragmento(o, a + (i - (n - 1) / 2) * .5, .4); }
    if (gel >= 1) zona('gelo', o.x, o.y, (gel >= 2 ? 74 : 52) * raioArea(), (gel >= 2 ? 4.5 : 3) * duracao());
  }
  if (p.e == 'veneno') {
    if (grau('veneno', 'contagio') >= 3) { efeito('explosao_veneno', o.x, o.y, { r: 62 * raioArea(), t: .45 }); for (const q of vizinhos(o, 80 * raioArea())) envenenar(q, 1, true); }
    if (alq >= 1) zona('nuvem', o.x, o.y, 50 * raioArea(), 3.4 * duracao()); else zona('nuvem', o.x, o.y, 28 * raioArea(), .9 * duracao());
  }
}
const CONJURAR = {
  raio(a) {
    const te = grau('raio', 'tempestade'), so = grau('raio', 'sobrecarga'), m = MAGIAS.raio, saltos = 1 + P.st.proj + (te >= 1 ? 2 : 0), forte = so >= 3 && P.conta.raio % 4 == 0;
    // a descarga cai no primeiro alvo e corre de um inimigo ao outro: cada salto procura o próximo, espera um instante e acerta
    const cor = CONFIG.combate.corrente, vis = new Set([a]), fim = u => { if (te >= 4) area(u.x, u.y, 70 * raioArea(), m.dano * .8 * forca('raio'), 'raio', { menos: u }); };
    efeito('descarga', a.x, a.y, { t: forte ? .42 : .34, forte }); efeito('feixe', P.x, P.y, { a: P, b: a, x2: a.x, y2: a.y, t: .24, fino: 1, cajado: 1 }); acerto(a, 'raio', forte ? 3 : 1); reagirChao(a.x, a.y, 10, 'raio');
    const salto = (de, i, k) => { if (i > saltos) return fim(de); const o = perto(de, te >= 2 ? cor.longe : cor.alcance, vis);
      if (!o) { if (so >= 4 && a.hp > 0) { acerto(a, 'raio', .55 * (saltos - i + 1)); efeito('descarga', a.x, a.y, { t: .3, k: .8 }); } return fim(de); }
      vis.add(o); efeito('feixe', de.x, de.y, { a: de, b: o, x2: o.x, y2: o.y, t: .36, fino: 1 }); acerto(o, 'raio', k, false, de); agendar(cor.intervalo, () => salto(o, i + 1, te < 2 ? k * .8 : k)); };
    agendar(cor.intervalo, () => salto(a, 1, (forte ? 3 : 1) * (te < 2 ? .8 : 1)));
    if (te >= 3 && Math.random() < .3) { const o = rnd(en.filter(o => o.hp > 0 && !(o.surge > 0) && dist(o, P) < 480)); if (o) { efeito('descarga', o.x, o.y, { t: .34 }); acerto(o, 'raio', .9); } }
  },
  fogo(o, a) { leque('fogo', a, {}); }, gelo(o, a) { leque('gelo', a, { fura: 1 + (tem('presa') ? 1 : 0), v: 470 }); }, veneno(o, a) { leque('veneno', a, { guia: 3.2, v: 320, life: 1.8 }); },
};
// --- habilidades 2 a 5 de cada magia ---
// alvo com mais vizinhos em volta: onde uma área rende mais
function grupo(r, alcance) { let b = null, m = -1; const l = emVolta(P.x, P.y, alcance), salto = Math.ceil(l.length / 60); for (let i = Math.random() * salto | 0; i < l.length; i += salto) { const o = l[i]; if (o.hp <= 0 || o.surge > 0 || dist(o, P) - o.r > alcance) continue; let n = o.boss ? 2 : 0; for (const q of emVolta(o.x, o.y, r)) if (q.hp > 0 && !(q.surge > 0) && dist(o, q) < r + q.r) n++; if (n > m) { m = n; b = o; } } return b; }
// ergue: força que joga os corpos leves para o alto
function atingir(x, y, r, e, mult, cada, ergue) { reagirChao(x, y, r * .8, e); for (const o of emVolta(x, y, r)) if (o.hp > 0 && !(o.surge > 0) && Math.hypot(o.x - x, o.y - y) < r + o.r) { acerto(o, e, typeof mult == 'function' ? mult(o) : mult, true, { x, y }, true); if (ergue) erguer(o, ergue); if (cada && o.hp > 0) cada(o); } }
const treme = v => { if (cfg.tremor) tremor = Math.max(tremor, v); };
// golpe de peso: treme, segura o quadro por um instante e aproxima a câmera de leve. A espera evita exagero no meio da horda
const baque = { para: 0, zoom: 0, antes: -9 }; function impactar(v) { treme(v); if (!cfg.tremor || t - baque.antes < CONFIG.combate.golpe.espera && t >= baque.antes) return; baque.antes = t; baque.para = CONFIG.combate.golpe.parada; baque.zoom = 1; }
const USAR = {
  raio: [null,
    h => { const o = perto(P, h.alcance); if (!o) return; const a = Math.atan2(o.y - P.y, o.x - P.x), l = h.alcance * raioArea(), c = Math.cos(a), s = Math.sin(a), x = P.x + c * 18, y = P.y + s * 18; efeito('feixe', x, y, { x2: P.x + c * l, y2: P.y + s * l, t: .45 }); for (let i = 40; i < l; i += 70) reagirChao(P.x + c * i, P.y + s * i, h.largura, 'raio'); for (const q of en) { const u = (q.x - P.x) * c + (q.y - P.y) * s, v = Math.abs((q.y - P.y) * c - (q.x - P.x) * s); if (u > 0 && u < l && v < h.largura + q.r) acerto(q, 'raio', h.dano, true); } return a; },
    h => { const o = grupo(h.raio, h.alcance); if (!o) return; const r = h.raio * raioArea(), { x, y } = o; efeito('estrela', x, y, { r, t: .7 }); agendar(.21, () => { atingir(x, y, r, 'raio', h.dano, null, CONFIG.combate.arremesso.raio * .8); treme(.12); }); return Math.atan2(y - P.y, x - P.x); },
    h => { const o = grupo(h.raio, h.alcance); if (!o) return; zona('eletrico', o.x, o.y, h.raio * raioArea(), h.dura * duracao(), { h }); return Math.atan2(o.y - P.y, o.x - P.x); },
    h => { const o = grupo(h.raio, h.alcance); if (!o) return; const r = h.raio * raioArea(), { x, y } = o; efeito('coluna_raio', x, y, { r, t: .75 }); agendar(.07, () => { atingir(x, y, r, 'raio', h.dano, q => atordoar(q, q.boss ? .6 : .7), CONFIG.combate.arremesso.raio); efeito('residuo', x, y, { r, t: 1.3 }); impactar(.3); }); return Math.atan2(y - P.y, x - P.x); }],
  fogo: [null,
    h => { const o = perto(P, h.alcance); if (!o) return; const r = h.raio * raioArea(), { x, y } = o; efeito('coluna_fogo', x, y, { r, t: 1.05 }); agendar(.32, () => atingir(x, y, r, 'fogo', h.dano, null, CONFIG.combate.arremesso.fogo * 1.1)); return Math.atan2(y - P.y, x - P.x); },
    h => { const o = grupo(h.raio, h.alcance); if (!o) return; const r = h.raio * raioArea(), { x, y } = o; efeito('explosao_fogo', x, y, { r, t: .75 }); atingir(x, y, r, 'fogo', h.dano, null, CONFIG.combate.arremesso.fogo); treme(.2); return Math.atan2(y - P.y, x - P.x); },
    h => { const o = grupo(120, h.alcance); if (!o) return; const r = h.raio * raioArea(), { x, y } = o; efeito('chuva', x, y, { t: .55 }); for (let i = 0; i < h.quantos + P.st.proj; i++) agendar(.1 + i * .17, () => { const v = i % 2 ? rnd(en) : null, perto_ = v && !(v.surge > 0) && Math.hypot(v.x - x, v.y - y) < 170, a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 105, mx = perto_ ? v.x : x + Math.cos(a) * d, my = perto_ ? v.y : y + Math.sin(a) * d; efeito('meteoro', mx, my, { r, t: .8 }); agendar(.44, () => { atingir(mx, my, r, 'fogo', h.dano, null, CONFIG.combate.arremesso.meteoro); impactar(.16); }); }); return Math.atan2(y - P.y, x - P.x); },
    h => { const o = perto(P, h.alcance); if (!o) return; const a = Math.atan2(o.y - P.y, o.x - P.x), r = h.raio * raioArea(), vis = new Set(); efeito('corte', P.x, P.y, { r, ang: a, alc: h.alcance, t: .55 }); for (let i = 0; i < 3; i++) { const x = P.x + Math.cos(a) * (45 + i * 42), y = P.y + Math.sin(a) * (45 + i * 42); agendar(.04 + i * .08, () => { reagirChao(x, y, r * .6, 'fogo'); for (const q of en) if (!vis.has(q) && !(q.surge > 0) && Math.hypot(q.x - x, q.y - y) < r * .8 + q.r) { vis.add(q); acerto(q, 'fogo', h.dano, true); } }); } return a; }],
  gelo: [null,
    h => { const o = perto(P, h.alcance); if (!o) return; const a = Math.atan2(o.y - P.y, o.x - P.x), r = h.raio * raioArea(), vis = new Set(); for (let i = 0; i < h.quantos; i++) { const d = 48 + i * 46, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d; if (Math.abs(x) > S || Math.abs(y) > S) break; agendar(.02 + i * .06, () => { efeito('espinhos_gelo', x, y, { r: r * (1 + i * .1), t: .75, fim: i == h.quantos - 1 }); reagirChao(x, y, r * .7, 'gelo'); for (const q of en) if (!vis.has(q) && !(q.surge > 0) && Math.hypot(q.x - x, q.y - y) < r * (1 + i * .1) + q.r) { vis.add(q); acerto(q, 'gelo', h.dano, true); erguer(q, CONFIG.combate.arremesso.gelo); } }); } return a; },
    h => { const o = grupo(h.raio, h.alcance); if (!o) return; const a = Math.atan2(o.y - P.y, o.x - P.x); zona('tornado', P.x + Math.cos(a) * 60, P.y + Math.sin(a) * 60, h.raio * raioArea(), h.dura * duracao(), { h, anda: 78 }); return a; },
    h => { let o = null; for (const q of en) if (q.hp > 0 && !(q.surge > 0) && !(q.cong > 0) && dist(q, P) - q.r < h.alcance && (!o || (q.boss ? 1e9 : 0) + q.hp > (o.boss ? 1e9 : 0) + o.hp)) o = q; if (!o) return; acerto(o, 'gelo', h.dano, true); if (o.hp > 0) { if (o.boss || o.firme > t) esfriar(o, 2); else congelar(o); } if (!(o.cong > 0 || o.gelando > 0)) efeito('prisao', o.x, o.y, { r: o.r, t: .8 }); for (const q of vizinhos(o, h.raio * raioArea())) esfriar(q, .9); return Math.atan2(o.y - P.y, o.x - P.x); },
    h => { const o = grupo(h.raio, h.alcance); if (!o) return; const r = h.raio * raioArea(), { x, y } = o; efeito('cristais', x, y, { r, t: 1.1 }); agendar(.08, () => atingir(x, y, r, 'gelo', h.dano)); agendar(.66, () => { atingir(x, y, r * 1.15, 'gelo', h.dano, null, CONFIG.combate.arremesso.gelo); impactar(.25); }); return Math.atan2(y - P.y, x - P.x); }],
  veneno: [null,
    h => { const o = grupo(h.raio, h.alcance); if (!o) return; zona('poca', o.x, o.y, h.raio * raioArea(), h.dura * duracao(), { h }); return Math.atan2(o.y - P.y, o.x - P.x); },
    h => { const o = grupo(h.raio, h.alcance); if (!o) return; const r = h.raio * raioArea(), { x, y } = o; efeito('explosao_veneno', x, y, { r, t: .7 }); atingir(x, y, r, 'veneno', q => h.dano * (1 + (q.nv || 0) * .1), null, CONFIG.combate.arremesso.veneno); treme(.16); return Math.atan2(y - P.y, x - P.x); },
    h => { const l = en.filter(o => o.hp > 0 && !(o.surge > 0) && dist(o, P) - o.r < h.alcance).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, h.quantos + P.st.proj); if (!l.length) return; l.forEach((o, i) => { const { x, y } = o, r = h.raio * raioArea() + o.r * .5; agendar(.03 + i * .06, () => { efeito('espinhos_veneno', x, y, { r, t: .75 }); atingir(x, y, r, 'veneno', h.dano, q => envenenar(q, 1, true), CONFIG.combate.arremesso.veneno * .9); }); }); return Math.atan2(l[0].y - P.y, l[0].x - P.x); },
    h => { const o = grupo(h.raio, h.alcance); if (!o) return; zona('redemoinho', o.x, o.y, h.raio * raioArea(), h.dura * duracao(), { h, puxa: 70 }); return Math.atan2(o.y - P.y, o.x - P.x); }],
};
function passoHabilidades(dt) {
  P.esperaH -= dt; const pode = !P.silencio && P.pulo <= 0 && en.length;
  for (const e of magiasAtivas()) for (let i = 1; i < Math.min(5, P.magia[e]); i++) { const c = e + i, h = HABILIDADES[e][i]; P.cdH[c] = (P.cdH[c] ?? .8) - dt; if (!pode || P.cdH[c] > 0 || P.esperaH > 0) continue;
    const a = USAR[e][i](h); if (a == null) { P.cdH[c] = .15; continue; } P.cdH[c] = h.recarga * recargaDe(e) / MAGIAS[e].recarga; P.esperaH = CONFIG.magia.intervalo; P.acao = { n: i > 2 ? 'area' : MAGIAS[e].pose, t: 0, dur: .42, ang: a }; tocar(e); }
}
function leque(e, a, op) { const n = 1 + P.st.proj; for (let i = 0; i < n; i++) projetil(P.x, P.y, a + (i - (n - 1) / 2) * .2, e, op); }
function recargaDe(e) { return MAGIAS[e].recarga * (1 - P.st.recarga) / (1 + P.st.cad + (P.afin == e ? CONFIG.jogador.ritmo : 0)) / (P.parado > .25 ? 1 + CONFIG.jogador.foco + P.st.foco : 1); }
function conjurar(e, livre) {
  const m = MAGIAS[e], o = perto(P, m.alcance); if (!o) return false; const a = Math.atan2(o.y - P.y, o.x - P.x); P.conta[e]++; if (!livre) P.conta.total++;
  CONJURAR[e](o, a); P.acao = { n: m.pose, t: 0, dur: m.pose == 'atacar' ? .38 : .45, ang: a }; tocar(e);
  if (!livre && tem('prisma') && P.conta.total % 12 == 0) { anel(P.x, P.y, 60, '#ffffff'); for (const q of magiasAtivas()) if (q != e) conjurar(q, true); }
  return true;
}
const agenda = []; const agendar = (s, f) => agenda.push({ t: s, f });
function passoMagias(dt) {
  for (const a of agenda) a.t -= dt; for (let i = agenda.length - 1; i >= 0; i--) if (agenda[i].t <= 0) agenda.splice(i, 1)[0].f();
  for (const e of magiasAtivas()) { P.cd[e] -= dt; if (P.cd[e] <= 0 && !P.silencio && P.pulo <= 0 && en.length && conjurar(e)) P.cd[e] = P.cdMax = recargaDe(e); }
  passoHabilidades(dt);
  for (const p of pr) {
    if (p.guia) { const o = perto(p, 220, p.seen); if (o) { const v = Math.hypot(p.vx, p.vy), a = Math.atan2(o.y - p.y, o.x - p.x), k = Math.min(1, dt * p.guia); p.vx += (Math.cos(a) * v - p.vx) * k; p.vy += (Math.sin(a) * v - p.vy) * k; } }
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (Math.abs(p.x) > S + 10 || Math.abs(p.y) > S + 10) p.life = 0;
    if (p.e == 'fogo') for (const z of zonas) if (z.tipo == 'nuvem' && z.t > 0 && dist(z, p) < z.r) { z.t = 0; p.life = 0; const s = SINERGIAS['fogo+veneno']; efeito('combustao', z.x, z.y, { r: z.r * 1.5, t: .75 }); impactar(.2); P.sinergias++; tocar('sinergia'); texto(z, s.nome, s.cor, .9); area(z.x, z.y, z.r * 1.5, 24 * forca('fogo') * (1 + P.st.sinergia), 'fogo', { cor: s.cor, cada: queimar, mudo: 1 }); break; }
    if (p.life <= 0) continue; if (p.e == 'fogo') for (const z of zonas) if (z.tipo == 'esporos' && z.t > 0 && dist(z, p) < z.r * .8) { reagirChao(p.x, p.y, 4, 'fogo'); break; }   // gás solto pega fogo com a bola ainda no ar
    for (const o of emVolta(p.x, p.y, 7)) if (o.hp > 0 && !(o.surge > 0) && !p.seen.has(o) && dist(p, o) < o.r + 7) { p.seen.add(o); acerto(o, p.e, p.mult, p.sec, { x: o.x - p.vx, y: o.y - p.vy }); impacto(p, o); if (p.fura-- <= 0) { p.life = 0; break; } }
  }
  pr = pr.filter(p => p.life > 0);
}
const TOCA = { fogo: 'fogo', gelo: 'gelo', tornado: 'gelo', eletrico: 'raio' };   // magias que ficam no chão também reagem com o que tocam
function passoZonas(dt) {
  for (const z of zonas) { z.t -= dt; z.tique -= dt; z.idade = (z.idade || 0) + dt; if (z.gelada > 0) { if ((z.gelada -= dt) <= 0) { z.idade = 0; z.arma = Math.max(z.arma || .25, .6); } continue; }   // congelada: não fere, não puxa e não anda
    if (z.anda) { const o = perto(z, 400); if (o) { const d = dist(o, z) || 1, v = Math.min(z.anda * dt, d); z.x += (o.x - z.x) / d * v; z.y += (o.y - z.y) / d * v; } }
    if (z.deriva) { const d = dist(z, P) || 1; z.x += (P.x - z.x) / d * z.deriva * dt; z.y += (P.y - z.y) / d * z.deriva * dt; }
    if (z.puxa) for (const o of emVolta(z.x, z.y, z.r * 1.7)) if (!o.boss && o.hp > 0 && !(o.surge > 0)) { const d = dist(o, z); if (d < z.r * 1.7 && d > 12) { o.x += (z.x - o.x) / d * z.puxa * dt; o.y += (z.y - o.y) / d * z.puxa * dt; } }
    if (z.hostil) { const d = dist(z, P); if (z.puxa_ && d < z.r * 1.8 && d > 6 && !(P.intang > 0)) { P.x += (z.x - P.x) / d * z.puxa_ * dt; P.y += (z.y - P.y) / d * z.puxa_ * dt; }
      if (z.cresce && z.r < z.cresce) z.r = Math.min(z.cresce, z.r + z.ritmo * dt); if (P.pulo > 0 || d > z.r || z.idade < (z.arma || .25)) continue; if (z.lento) afetarHeroi({ lento: .25 }, z.x, z.y); if (z.tique <= 0) { z.tique = .35; if (z.d) ferirHeroi(z.d); if (z.praga && !(P.intang > 0)) afetarHeroi({ praga: z.praga }, z.x, z.y); } continue; }
    if (z.tique > 0) continue; z.tique = .5; if (TOCA[z.tipo]) reagirChao(z.x, z.y, z.r * .7, TOCA[z.tipo]);
    for (const o of emVolta(z.x, z.y, z.r)) { if (o.hp <= 0 || o.surge > 0 || dist(z, o) > z.r + o.r) continue;
      if (z.tipo == 'fogo') { ferir(o, 4.5 * forca('fogo'), 'fogo', { dot: true }); queimar(o); }
      if (z.tipo == 'gelo') { o.st.gelo = Math.max(o.st.gelo || 0, 1); if (grau('gelo', 'permafrost') >= 3) esfriar(o, .6); if (grau('gelo', 'permafrost') >= 4) ferir(o, 4 * forca('gelo'), 'gelo', { dot: true }); }
      if (z.tipo == 'nuvem') envenenar(o, 1, true);
      if (z.tipo == 'eletrico') { acerto(o, 'raio', z.h.dano, true, z); atordoar(o, o.boss ? .1 : .22); }
      if (z.tipo == 'tornado') acerto(o, 'gelo', z.h.dano, true, z);
      if (z.tipo == 'poca' || z.tipo == 'redemoinho') { acerto(o, 'veneno', z.h.dano, true, o); if (z.chamas > t && o.hp > 0) queimar(o); } } }   // a toxina corrói sem empurrar
  zonas = zonas.filter(z => z.t > 0);
}
