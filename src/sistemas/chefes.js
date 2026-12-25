// ===== Golpes e mecânicas exclusivas de cada chefe =====
const chefe = () => en.find(o => o.boss);
const avisar = (o, n) => fx.push({ x: o.x, y: o.y - o.r - 30, c: '#ffd76a', t: 1.8, n, g: 1.2 });
const onda = (o, vao, frio) => ondas.push({ x: o.x, y: o.y, r: o.r, vao, frio, d: o.dm * .55 });
const chuva = (o, n, raio) => { for (let i = 0; i < n; i++) marca(lim(P.x + entre(-raio, raio) / 2, -S, S), lim(P.y + entre(-raio, raio) / 2, -S, S), 45, .9 + i * .08, o.dm * .7); };
// o chefe aparece do lado oposto à porta, mas perto o bastante para ser visto
const lugarChefe = () => { const d = Math.hypot(P.x, P.y) || 1, k = Math.min(d, 460); return { x: P.x - P.x / d * k, y: P.y - P.y / d * k }; };
function invocarChefe(id) {
  const c = CHEFES[id], n = TORRE.n, dif = P.dif ? CONFIG.dificil : { vida: 1, dano: 1 }, a = CONFIG.ascensao;
  const hp = CONFIG.chefe.vidaBase * Math.pow(CONFIG.chefe.vidaAndar, n - 1) * aliviar('chefe') * c.forca * dif.vida * (1 + P.asc * a.vida);
  const o = { boss: true, id, nome: c.nome, visual: c.visual, ...lugarChefe(), r: c.r, v: c.v, hp, max: hp, dm: (CONFIG.chefe.dano + (n - 1) * CONFIG.chefe.danoAndar) * dif.dano * (1 + P.asc * a.dano), xp: 14 * (1 + n * CONFIG.escala.xp), res: { ...c.res }, faz: [], golpes: [...c.golpes], furia: c.furia,
    st: {}, stun: 0, fl: 0, fase: 1, fases: id == 'soberano' ? 3 : 2, passo: 0, cd: 2.6, prep: 0, dash: 0, pulso: 0, m: 3, n: 0, surge: 1.4, rotulo: id == 'vaelgor' ? 'Montado' : id == 'soberano' ? 'Forma Solar' : '' };
  if (id == 'soberano') o.piso = hp * .66; en.push(o); tocar('chefe'); return o;
}
function golpe(o, tipo) {
  const a = mirar(o), f = o.fase > 1;
  if (tipo == 'leque') for (let i = -3; i <= 3; i++) tiro(o, a + i * .2, 210);
  if (tipo == 'anel') { const n = 14 + (f ? 4 : 0); for (let i = 0; i < n; i++) tiro(o, i * TAU / n, 150); }
  if (tipo == 'investida') { o.dash = .5; o.ang = o.mira ?? a; }
  if (tipo == 'invocar' && en.length < 30) for (let i = 0; i < 3; i++) criarInimigo(rnd(BIOMAS[TORRE.b].inimigos), o.x + Math.cos(i * 2.1) * 70, o.y + Math.sin(i * 2.1) * 70, { filho: true });
}
// mecânica principal; roda sempre que o.m chega a zero
const MECANICAS = {
  carcereiro(o) { o.m = 5; const lados = o.fase > 1 ? [-.45, 0, .45] : [0]; avisar(o, 'Correntes!');
    for (const k of lados) { const a = mirar(o) + k, L = Math.min(dist(o, P) + 80, 460); for (let d = 50; d < L; d += 42) marca(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d, 24, 1, 0);
      marcas[marcas.length - 1].apos = () => { const rx = P.x - o.x, ry = P.y - o.y, ao = rx * Math.cos(a) + ry * Math.sin(a), lado = Math.abs(ry * Math.cos(a) - rx * Math.sin(a)); if (ao > 0 && ao < L && lado < 36 && ferirHeroi(o.dm)) { fx.push({ x: o.x, y: o.y, x2: P.x, y2: P.y, c: '#cfcbe0', t: .4, fio: 1 }); P.x = o.x + Math.cos(a) * 75; P.y = o.y + Math.sin(a) * 75; } }; } },
  leviata(o) { o.m = 4.5; avisar(o, 'Maré!'); const v = Math.random() * TAU; onda(o, v); agendar(.85, () => onda(o, v + 2)); if (o.fase > 1) agendar(1.7, () => onda(o, v + 4)); },
  malakor(o) { o.m = o.fase > 1 ? 3.4 : 4.6; if (!nevoa) { nevoa = S * 1.35; avisar(o, 'A praga fecha a sala!'); return; } for (let i = 0; i < o.fase; i++) { const x = P.x + (i ? entre(-120, 120) : 0), y = P.y + (i ? entre(-120, 120) : 0); marca(x, y, 60, .9, o.dm * .4, () => zona('praga', x, y, 60, 4, { hostil: 1, d: o.dm * .45 })); } },
  raiz(o) { o.m = 4.4; if (o.clones < o.fase) { o.clones++; avisar(o, 'Qual é a verdadeira?'); const pos = embaralhar([0, 1, 2, 3].map(i => ({ x: lim(P.x + Math.cos(i * 1.571 + .4) * 210, -S + 40, S - 40), y: lim(P.y + Math.sin(i * 1.571 + .4) * 210, -S + 40, S - 40) }))); Object.assign(o, pos[0]);
      for (const q of pos.slice(1)) en.push({ ...o, ...q, boss: false, clone: true, faz: ['atira'], tipo: 'mago', hp: o.max * .03, max: o.max * .03, piso: 0, st: {}, nv: 0, nq: 0, ia: null, gesto: null, cd: entre(1, 3), v: 50, dm: o.dm * .7 }); return; }
    avisar(o, 'Vinhas!'); const a = Math.random() * TAU, px = P.x, py = P.y; for (const k of o.fase > 1 ? [a, a + 1.047, a + 2.094] : [a, a + 1.571]) for (let d = -300; d <= 300; d += 55) marca(px + Math.cos(k) * d, py + Math.sin(k) * d, 30, 1.1, o.dm * .55, q => { if (dist(q, P) < q.r && !(P.intang > 0)) P.preso = .8; }); },
  vaelgor(o) { if (o.fase == 1) { o.m = 3; o.dash = .55; o.ang = mirar(o); } else { o.m = 2.3; const a = mirar(o); for (const d of [60, 125]) for (const k of [-.8, -.4, 0, .4, .8]) marca(o.x + Math.cos(a + k) * d, o.y + Math.sin(a + k) * d, 38, .75, o.dm); } },
  ignis(o) { o.m = o.fase > 1 ? 3 : 4; avisar(o, 'Martelo!'); for (let i = 0; i < o.fase; i++) { const x = lim(P.x + (i ? entre(-140, 140) : 0), -S, S), y = lim(P.y + (i ? entre(-140, 140) : 0), -S, S); marca(x, y, 88, 1.15, o.dm * 1.2, () => { anel(x, y, 120, '#ff7a1f'); tremor = Math.max(tremor, .4); arm.push({ tipo: 'lava', x, y, f: 0, r: 50, chefe: 1 }); const l = arm.filter(a => a.chefe); if (l.length > 6) arm.splice(arm.indexOf(l[0]), 1); }); } },
  observador(o) { o.m = 5.5; o.sinal = o.n % 2 ? -1 : 1; o.grav = 2.8; avisar(o, o.sinal > 0 ? 'Atração!' : 'Repulsão!'); if (o.fase > 1) agendar(1, () => o.hp > 0 && chuva(o, 5, 380)); },
  serafim(o) { if (o.fase > 1) { o.m = 2.3; chuva(o, 8, 380); } else { o.m = 3.5; o.dash = .45; o.ang = mirar(o); } },
  arquivista(o) { o.m = o.fase > 1 ? 2.4 : 3.2; const e = P.elem || 'fogo'; avisar(o, 'Copiou: ' + MAGIAS[e].nome); const a = mirar(o);
    if (e == 'fogo') { marca(P.x, P.y, 95, 1, o.dm * 1.1); chuva(o, 3, 240); } if (e == 'gelo') onda(o, a + 3.14, true); if (e == 'raio') for (const k of [-.12, 0, .12]) tiro(o, a + k, 360);
    if (e == 'veneno') for (let i = 0; i < 3; i++) { const x = P.x + entre(-90, 90), y = P.y + entre(-90, 90); marca(x, y, 55, .8, 0, () => zona('praga', x, y, 55, 4, { hostil: 1, d: o.dm * .5 })); } },
  soberano(o) { o.m = o.fase == 3 ? 2.4 : 3.2; const k = o.fase == 3 ? o.n % 3 : o.fase - 1; if (k == 0) { chuva(o, 7, 360); golpe(o, 'leque'); } else if (k == 1) { onda(o, Math.random() * TAU, true); if (o.n % 2) golpe(o, 'invocar'); } else { golpe(o, 'anel'); marca(P.x, P.y, 115, 1.1, o.dm * 1.2); } },
};
function mudarFase(o) {
  o.fase++; o.rotulo = o.furia; o.escudo = t + 1.2; o.m = 1.6; o.n = 0; o.cd = Math.max(o.cd, 2); o.prep = o.dash = 0; o.v *= 1.12; hz = []; marcas = []; ataques = []; tremor = Math.max(tremor, .7); tocar('chefe');
  if (o.id == 'vaelgor') { o.r = 33; o.golpes = []; } if (o.id == 'serafim') { o.voa = true; o.golpes = ['leque']; } if (o.id == 'soberano') { o.piso = o.fase == 2 ? o.max * .33 : 0; o.visual = o.fase == 2 ? 'lunar' : 'eclipse'; if (o.fase == 3) o.rotulo = 'Eclipse Total'; }
  avisar(o, o.rotulo + '!'); anel(o.x, o.y, 220, '#ffffff'); empurrar(o, 90);
}
function empurrar(o, f) { const a = mirar(o), k = Math.max(0, 1 - dist(o, P) / 260) * f; P.x += Math.cos(a) * k; P.y += Math.sin(a) * k; }
function passoChefe(o, dt) {
  if (o.clones == null) o.clones = 0;
  const prox = o.fases == 3 ? [.665, .335][o.fase - 1] : .5; if (o.fase < o.fases && o.hp <= o.max * prox) mudarFase(o);
  if (o.stun <= 0 && !(o.escudo > t)) { o.m -= dt; if (o.m <= 0) { MECANICAS[o.id](o); o.n++; } }
  if (o.grav > 0) { o.grav -= dt; if (o.grav < 2) { const d = dist(o, P) || 1; P.x += (o.x - P.x) / d * 120 * o.sinal * dt; P.y += (o.y - P.y) / d * 120 * o.sinal * dt; } fx.push({ x: o.x, y: o.y, x2: P.x, y2: P.y, c: o.sinal > 0 ? '#8a7dff' : '#ff8ad8', t: 0, fio: 1 }); }
  if (o.dash > 0) { o.dash -= dt; o.x += Math.cos(o.ang) * 500 * dt; o.y += Math.sin(o.ang) * 500 * dt; return; }
  if (!o.golpes.length) return;
  if (o.prep > 0) { o.prep -= dt; const tipo = o.golpes[o.passo % o.golpes.length]; if (o.prep <= 0) { golpe(o, tipo); o.mira = null; o.passo++; o.cd = o.fase > 1 ? 2.1 : 3; } return; }
  o.cd -= dt; if (o.cd <= 0) { o.prep = .75; o.mira = o.golpes[o.passo % o.golpes.length] == 'investida' ? mirar(o) : null; tocar('aviso'); }
}
