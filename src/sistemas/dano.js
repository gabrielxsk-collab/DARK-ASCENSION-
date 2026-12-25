// ===== Dano, estados e sinergias elementais =====
const forca = e => (1 + P.st.dano + (P.st['dano_' + e] || 0) + (P.afin == e ? CONFIG.jogador.afinidade : 0)
  + (e == 'raio' && grau('raio', 'sobrecarga') >= 1 ? .25 : 0) + (e == 'fogo' && grau('fogo', 'piromancia') >= 1 ? .25 : 0) + (e == 'veneno' && grau('veneno', 'toxina') >= 1 ? .3 : 0)
  + (tem('coroaE') ? P.seqElem * .06 : 0)) * (1 + Math.max(0, P.magia[e] - 1) * CONFIG.magia.porNivel);
const duracao = () => 1 + P.st.dur, raioArea = () => 1 + P.st.area;
// anéis repetidos no mesmo ponto viram um só: evita clarões que escondem o combate
function anel(x, y, r, c, par) { if (fx.some(f => f.r && f.t > .16 && Math.abs(f.r - r) < 30 && Math.hypot(f.x - x, f.y - y) < 30)) return; fx.push({ x, y, r, c, t: .3, par }); }
function texto(o, n, c, t_ = .6) { fx.push({ x: o.x, y: o.y - (o.r || 10) - 10, c, t: t_, n }); }

const contaNum = { t: -1, n: 0 };
function ferir(o, d, e, { dot = false, cor, seco = false } = {}) {
  if (o.hp <= 0 || o.surge > 0 || o.escudo > t) return 0;
  d *= 1 - (o.res[e] || 0); if (o.guarda > 0) d *= .3;
  if (o.quebra > 0) d *= 1.25; if (o.boss && fazendo(o, 'recupera')) d *= CONFIG.golpes.chefe.exposto;
  if (o.nv > 0) { if (grau('veneno', 'alquimia') >= 2) d *= 1.15; if (grau('veneno', 'toxina') >= 4) d *= 1 + .05 * o.nv; }
  let crit = false;
  if (!dot) {
    if (o.nm) d *= 1 + .12 * o.nm;
    if (o.st.fogo > 0 && grau('fogo', 'piromancia') >= 4) d *= 1.35;
    if (o.cong > 0 && grau('gelo', 'cristalizacao') >= 3) d *= 1.35;
    if (tem('carrasco') && o.hp < o.max * .3) d *= 1.35;
    const chance = P.st.crit + (e == 'raio' ? (P.st.crit_raio || 0) + (grau('raio', 'sobrecarga') >= 2 ? .15 : 0) : 0);
    crit = !seco && Math.random() < chance; if (crit) d *= 1 + P.st.critDano;
    if (P.st.roubo) curar(d * P.st.roubo);
    if (!(o.semFlash > t)) { o.fl = .08; o.semFlash = t + .3; } o.dor = .22; o.golpe = e; if (!o.boss && d > o.max * CONFIG.combate.abalo.limite) { atordoar(o, CONFIG.combate.abalo.tempo); interromper(o); } tocar('acerto'); // sem piscar o tempo todo com dano contínuo
  }
  if (!o.golpe || dot && o.hp - d <= 0) o.golpe = e; o.hp -= d; if (o.piso && o.hp < o.piso) o.hp = o.piso;
  // na multidão, golpes seguidos no mesmo alvo se somam em um número só
  if (en.length > 40 && !crit && o.num && o.num.t > .15 && (!dot || d >= 1)) { o.num.v += d; o.num.n = Math.max(1, Math.round(o.num.v)); }
  else if (!dot || d >= 1) { if (contaNum.t !== t) { contaNum.t = t; contaNum.n = 0; for (const f of fx) if (f.n != null) contaNum.n++; } if (contaNum.n < CONFIG.limites.numeros) { contaNum.n++; const r = o.res[e] || 0; fx.push(o.num = { v: d, x: o.x + entre(-8, 8), y: o.y - o.r, c: cor || (crit ? '#fff3b0' : MAGIAS[e] ? MAGIAS[e].cor : '#fff'), t: crit ? .7 : .5, n: Math.max(1, Math.round(d)) + (crit ? '!' : ''), crit, g: crit ? 1.45 : dot ? .75 : r >= .3 ? .8 : 1, num: 1 }); } }
  return d;
}
const TOXICAS = new Set(['nuvem', 'poca', 'redemoinho']);
const EXPLODE = { raio: 'estrela', fogo: 'explosao_fogo', gelo: 'anel_gelo', veneno: 'explosao_veneno' };
function area(x, y, r, d, e, op = {}) { if (!op.mudo) efeito(EXPLODE[e], x, y, { r, t: .5 }); for (const o of emVolta(x, y, r)) if (o != op.menos && o.hp > 0 && Math.hypot(o.x - x, o.y - y) < r + o.r) { recuar(o, o.x - x, o.y - y, CONFIG.combate.empurrao[e] * CONFIG.combate.empurrao.area); if (ferir(o, d, e, { seco: true, ...op }) > o.max * CONFIG.golpes.interrompe) interromper(o); if (op.cada) op.cada(o); } }
const vizinhos = (o, r, n = 99) => emVolta(o.x, o.y, r).filter(q => q != o && q.hp > 0 && !(q.surge > 0) && dist(q, o) < r + q.r).sort((a, b) => dist(a, o) - dist(b, o)).slice(0, n);

// --- estados ---
function envenenar(o, n = 1, sec = false) {
  const max = (grau('veneno', 'toxina') >= 3 ? 10 : 5) + (tem('frasco') ? 3 : 0);
  o.st.veneno = CONFIG.status.veneno * duracao() * (grau('veneno', 'toxina') >= 2 ? 1.5 : 1); o.nv = Math.min(max, (o.nv || 0) + n);
  if (!sec) { const q = (grau('veneno', 'contagio') >= 1 ? 2 : 0) + (tem('calice') ? 1 : 0); for (const v of vizinhos(o, 115, q)) { envenenar(v, 1, true); fx.push({ x: o.x, y: o.y, x2: v.x, y2: v.y, c: '#7dff3a', t: .18, fio: 1 }); } }
  if (grau('veneno', 'alquimia') >= 3 && o.nv >= 5 && !(o.ferve > t)) { o.ferve = t + 3; o.nv = Math.max(1, o.nv - 3); area(o.x, o.y, 72 * raioArea(), 16 * forca('veneno'), 'veneno'); }
}
function queimar(o) { if (!(o.st.fogo > 0)) o.agonia = t + .9; o.st.fogo = CONFIG.status.queimadura * duracao() * (grau('fogo', 'piromancia') >= 2 ? 1.6 : 1); o.nq = Math.min(grau('fogo', 'piromancia') >= 3 ? 5 : 1, (o.nq || 0) + 1); }
const frioPreciso = o => (CONFIG.status.congelar - (tem('inverno') ? 2 : 0)) * (o.boss ? 3 : o.elite ? 1.5 : 1);
function esfriar(o, frio = 1) {
  o.st.gelo = CONFIG.status.lentidao * duracao() * (grau('gelo', 'glacial') >= 1 ? 1.6 : 1); if (o.cong > 0 || o.gelando > 0 || o.firme > t) return;
  o.frio = (o.frio || 0) + frio * (grau('gelo', 'glacial') >= 2 ? 1.7 : 1);
  const precisa = frioPreciso(o);
  if (o.frio >= precisa || !o.boss && frio >= 1 && grau('gelo', 'glacial') >= 3 && Math.random() < .15) congelar(o);
}
function congelar(o, sec) {
  if (o.cong > 0 || o.gelando > 0) return; o.frio = 0; o.gelando = CONFIG.combate.congelando; o.tempoGelo = CONFIG.status.congelado * duracao() * (o.boss ? .45 : 1); o.firme = t + o.gelando + o.tempoGelo + (o.boss ? 5 : 2); o.st.gelo = Math.max(o.st.gelo || 0, o.gelando + .1);   // o corpo endurece aos poucos: ver passoReacoes
  if (!sec && grau('gelo', 'glacial') >= 4) for (const q of vizinhos(o, 95)) if (!(q.cong > 0) && !(q.firme > t)) congelar(q, true);
}
function cristais(o) { efeito('estilhaco', o.x, o.y, { r: 66 * raioArea(), t: .45 }); area(o.x, o.y, 80 * raioArea(), 20 * forca('gelo'), 'gelo', { menos: o }); for (let i = 0; i < 6; i++) fragmento(o, i * TAU / 6, .35); }
function descongelar(o) {
  if (grau('gelo', 'cristalizacao') >= 4) cristais(o);
  if (o.nv > 0) sinergia(o, 'gelo+veneno', 9 + o.nv * 6);
}
// --- sinergias ---
function sinergia(o, par, d) {
  o.sin = o.sin || {}; if (o.sin[par] > t || o.hp <= 0 || !par.split('+').every(aprendida)) return false;   // só com as duas magias aprendidas
  o.sin[par] = t + CONFIG.sinergia.espera;
  const s = SINERGIAS[par]; d *= 1 + P.st.sinergia; P.sinergias++; tocar('sinergia'); const altura = fx.filter(f => f.combo && Math.hypot(f.x - o.x, f.y0 - o.y) < 60).length; if (altura < 3 && fx.filter(f => f.combo).length < CONFIG.limites.nomes) fx.push({ x: o.x, y: o.y - o.r - 22 - altura * 20, y0: o.y, combo: 1, c: s.cor, t: .9, n: s.nome, g: 1.05 }); anel(o.x, o.y, o.r + 26, s.cor, par);
  const op = { cor: s.cor, seco: true }, c = CONFIG.combate.combos[par];
  // gelo + raio: os cristais do corpo estouram e a descarga pula para os vizinhos
  if (par == 'gelo+raio') { if (o.cong > .1) { d *= CONFIG.combate.ruptura; o.cong = .05; efeito('estilhaco', o.x, o.y, { r: o.r + 34, t: .45 }); treme(.12); } efeito('supercond', o.x, o.y, { r: o.r + 30, t: .5 }); ferir(o, d * c.alvo, 'raio', op); for (const q of vizinhos(o, c.alcance, c.alvos)) { efeito('feixe', o.x, o.y, { a: o, b: q, x2: q.x, y2: q.y, t: .32, fino: 1, c: '#a8ecff' }); ferir(q, d * c.dano, 'raio', op); recuar(q, q.x - o.x, q.y - o.y, 60); } }
  // fogo + veneno: a toxina no corpo pega fogo e explode; quanto mais doses, maior
  if (par == 'fogo+veneno') { const n = o.nv || 1, r = (c.raio + n * c.porDose) * raioArea(); o.nv = 0; o.st.veneno = 0; efeito('combustao', o.x, o.y, { r, t: .75 }); area(o.x, o.y, r, d * (c.dano + n * c.danoDose), 'fogo', { cor: s.cor, cada: queimar, mudo: 1 }); }
  if (par == 'gelo+veneno') { efeito('necrose', o.x, o.y, { r: o.r + 14, t: .5 }); ferir(o, d * c.dano * forca('veneno'), 'veneno', op); }
  // fogo + gelo: o choque de temperatura solta vapor, empurra e racha a armadura
  if (par == 'fogo+gelo') { const r = c.raio * raioArea(); efeito('vapor', o.x, o.y, { r, t: .9 }); ferir(o, d * c.alvo, 'fogo', op); o.quebra = c.quebra; for (const q of vizinhos(o, r)) { ferir(q, d * c.vapor, 'fogo', op); recuar(q, q.x - o.x, q.y - o.y, 110); } }
  // raio + veneno: a descarga corre um a um entre os contaminados e entre quem está no mesmo campo tóxico
  if (par == 'raio+veneno') { ferir(o, d * c.alvo, 'raio', op); const vis = new Set([o]), toxico = q => q.nv > 0 || zonas.some(z => TOXICAS.has(z.tipo) && dist(z, q) < z.r + q.r); for (const z of zonas) if (TOXICAS.has(z.tipo) && dist(z, o) < z.r + o.r) z.carga = t + .6;
    const corre = (de, n) => { if (n >= c.alvos) return; let q = null, m = c.alcance; for (const k of emVolta(de.x, de.y, c.alcance)) if (!vis.has(k) && k.hp > 0 && !(k.surge > 0) && dist(k, de) < m && toxico(k)) { m = dist(k, de); q = k; } if (!q) return; vis.add(q); efeito('feixe', de.x, de.y, { a: de, b: q, x2: q.x, y2: q.y, t: .32, fino: 1, c: '#a8ff4a' }); ferir(q, d * c.dano, 'raio', op); if (!q.boss) atordoar(q, .12); agendar(c.intervalo, () => corre(q, n + 1)); }; agendar(c.intervalo, () => corre(o, 0)); }
  if (par == 'fogo+raio') { efeito('plasma', o.x, o.y, { r: o.r + 26, t: .4 }); ferir(o, d * c.alvo, 'raio', op); }
  return true;
}
// --- acerto de uma magia ---
// de: de onde veio o golpe (para onde o corpo recua); emArea: explosões empurram mais
function acerto(o, e, mult = 1, sec = false, de = P, emArea) {
  if (o.hp <= 0 || o.surge > 0) return; recuar(o, o.x - de.x, o.y - de.y, CONFIG.combate.empurrao[e] * (emArea ? CONFIG.combate.empurrao.area : 1)); const d = MAGIAS[e].dano * forca(e) * mult, gelado = o.st.gelo > 0 || o.cong > 0;
  if (P.elem != e) { P.elem = e; P.seqElem = Math.min(5, P.seqElem + 1); }
  if (e == 'raio') { if (gelado) sinergia(o, 'gelo+raio', d); if (o.nv > 0) sinergia(o, 'raio+veneno', d); if (o.st.fogo > 0) sinergia(o, 'fogo+raio', d); }
  if (e == 'fogo') { if (o.nv > 0) sinergia(o, 'fogo+veneno', d); if (gelado) sinergia(o, 'fogo+gelo', d); }
  if (e == 'gelo' && o.st.fogo > 0) sinergia(o, 'fogo+gelo', d);
  ferir(o, d, e); if (faiscas.length < 24) faiscas.push({ x: o.x, y: o.y, e, forte: o.hp <= 0 }); if (o.hp <= 0) return;
  if (e == 'fogo') queimar(o);
  if (e == 'gelo') esfriar(o, sec ? .5 : 1);
  if (e == 'veneno') envenenar(o, 1, sec);
  if (e == 'raio') { o.st.raio = 1.2; const c = grau('raio', 'condutor'); if (!o.boss) atordoar(o, .12);
    if (c >= 1) { o.nm = Math.min(3, (o.nm || 0) + 1); o.tm = CONFIG.status.marca * duracao(); if (c >= 2) { const q = vizinhos(o, 130, 1)[0]; if (q) { q.nm = Math.min(3, (q.nm || 0) + 1); q.tm = CONFIG.status.marca; } }
      if (c >= 3 && Math.random() < .2) { atordoar(o, 1); efeito('jaula', o.x, o.y, { r: o.r, t: .6 }); } if (c >= 4 && o.nm >= 3) { o.nm = 0; area(o.x, o.y, 60 * raioArea(), d * 1.8, 'raio'); } } }
}
// --- dano recebido pelo jogador ---
function ferirHeroi(d, fonte) {
  if (P.inv > 0 || P.intang > 0 || P.morto || tr || troca) return false;
  if (tem('escudo') && P.escudo <= 0) { P.escudo = 14; P.inv = .6; anel(P.x, P.y, 44, '#8fb8ff'); texto(P, 'Bloqueado', '#8fb8ff'); return false; }
  P.hp -= d; P.inv = CONFIG.jogador.invulneravel; P.seqElem = 0; P.dorSala = true; tremor = Math.max(tremor, .35); anel(P.x, P.y, 30, '#f44'); tocar('dor'); return true;
}
