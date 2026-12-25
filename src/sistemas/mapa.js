// ===== Geração do andar: salas em grade, sempre ligadas entre si =====
const DIRS = { n: [0, -1, 's'], s: [0, 1, 'n'], l: [1, 0, 'o'], o: [-1, 0, 'l'] };
const TIPOS_SALA = {
  inicio:   { nome: 'Entrada', cor: '#8f93b0', icone: 'bota' }, combate: { nome: 'Combate', cor: '#c9c3d6', icone: 'espada', luta: 1 },
  elite:    { nome: 'Elite', cor: '#ffb02e', icone: 'caveira', luta: 1 }, guardiao: { nome: 'Mini chefe', cor: '#ff7a5c', icone: 'coroa', luta: 1 },
  chefe:    { nome: 'Chefe', cor: '#ff3b5c', icone: 'coroa', luta: 1 }, tesouro: { nome: 'Tesouro', cor: '#ffd76a', icone: 'bau' },
  loja:     { nome: 'Loja', cor: '#6fe3b0', icone: 'moeda' }, evento: { nome: 'Evento', cor: '#c79bff', icone: 'interroga' },
  descanso: { nome: 'Descanso', cor: '#ff9a4c', icone: 'chama' }, secreta: { nome: 'Sala secreta', cor: '#5aa8ff', icone: 'olho' },
};
const chaveSala = (x, y) => x + ',' + y;
function gerarAndar(n) {
  for (let tentativa = 0; tentativa < 80; tentativa++) {
    const salas = new Map(), nova = (x, y, tipo) => { const s = { k: chaveSala(x, y), x, y, tipo, viz: {}, secretas: {}, vista: false, visitada: false, limpa: !TIPOS_SALA[tipo].luta, sem: Math.random() * 1e6 | 0 }; salas.set(s.k, s); return s; };
    const liga = (a, b, dir, segredo) => { a.viz[dir] = b.k; b.viz[DIRS[dir][2]] = a.k; if (segredo) a.secretas[dir] = true; };
    const livres = s => Object.keys(DIRS).filter(d => !salas.has(chaveSala(s.x + DIRS[d][0], s.y + DIRS[d][1])));
    // caminho principal
    const curto = P.modo == 'dia' || alemDoEclipse(n), total = curto ? 5 : 6 + (n >= 5 ? 1 : 0), caminho = [nova(0, 0, 'inicio')]; let ok = true;
    for (let i = 1; i < total && ok; i++) { const a = caminho[i - 1], d = livres(a); if (!d.length) { ok = false; break; } const dir = d.includes('n') && Math.random() < .4 ? 'n' : rnd(d); const b = nova(a.x + DIRS[dir][0], a.y + DIRS[dir][1], i == total - 1 ? (n % 2 ? 'guardiao' : 'chefe') : i == total - 3 ? 'elite' : 'combate'); liga(a, b, dir); caminho.push(b); }
    if (!ok) continue;
    // ramos laterais: nunca encostados na sala do chefe
    const extras = ['tesouro', 'evento', 'loja', Math.random() < .6 ? 'descanso' : 'evento', 'combate', ...(curto ? [] : ['combate']), 'secreta'];
    for (const tipo of extras) { const base = embaralhar([...salas.values()].filter(s => !['chefe', 'guardiao', 'secreta'].includes(s.tipo) && !(tipo == 'secreta' && s.tipo == 'inicio') && livres(s).length && Object.keys(s.viz).length < 3))[0]; if (!base) { ok = false; break; } const dir = rnd(livres(base)); liga(base, nova(base.x + DIRS[dir][0], base.y + DIRS[dir][1], tipo), dir, tipo == 'secreta'); }
    // atalhos: salas vizinhas às vezes se ligam, criando circuitos e menos idas e voltas
    let atalhos = 0; const fechada = o => ['chefe', 'guardiao', 'secreta'].includes(o.tipo); for (const a of embaralhar([...salas.values()])) for (const dir of ['l', 's']) { const b = salas.get(chaveSala(a.x + DIRS[dir][0], a.y + DIRS[dir][1])); if (ok && b && atalhos < 3 && !a.viz[dir] && !fechada(a) && !fechada(b) && Math.random() < .55) { liga(a, b, dir); atalhos++; } }
    if (ok && validarMapa(salas)) return salas;
  }
  throw new Error('Não foi possível gerar o andar');
}
function validarMapa(salas) {
  const vis = new Set(['0,0']), fila = ['0,0']; while (fila.length) for (const k of Object.values(salas.get(fila.pop()).viz)) if (!vis.has(k)) { vis.add(k); fila.push(k); }
  return vis.size == salas.size && [...salas.values()].filter(s => s.tipo == 'chefe' || s.tipo == 'guardiao').length == 1;
}
// --- disposição interna de cada sala ---
// A arena é dividida em setores. Cada tema sorteia o que constrói em cada um: por isso duas salas nunca saem iguais.
const TEMAS_ARENA = {
  ruinas:    { recinto: 3, muro: 4, destrocos: 3, vazio: 3 },
  bosque:    { bosque: 5, destrocos: 3, circulo: 1, vazio: 4 },
  colunatas: { colunata: 5, praca: 2, destrocos: 2, vazio: 3 },
  pracas:    { praca: 3, circulo: 3, colunata: 1, destrocos: 2, vazio: 4 },
  labirinto: { muro: 7, recinto: 2, destrocos: 1, vazio: 2 },
  campo:     { destrocos: 4, bosque: 1, praca: 1, vazio: 8 },
};
// peças: [x, y, raio, tipo, giro]; tipo null = enfeite sorteado do bioma
const CONSTRUIR = {
  vazio: () => [], destrocos: () => Array.from({ length: 2 + Math.random() * 3 | 0 }, () => [entre(-130, 130), entre(-130, 130), entre(17, 26), null, Math.random() * TAU]),
  bosque: () => Array.from({ length: 7 + Math.random() * 4 | 0 }, () => [entre(-180, 180), entre(-180, 180), entre(18, 30), null, Math.random() * TAU]),
  circulo: () => { const n = 6 + Math.random() * 3 | 0, r = entre(125, 165), f = Math.random() * TAU; return [[0, 0, 34, 'estatua', 0], ...Array.from({ length: n }, (_, i) => [Math.cos(f + i * TAU / n) * r, Math.sin(f + i * TAU / n) * r, 22, 'coluna', 0])]; },
  praca: () => [[0, 0, 40, 'estatua', 0], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a * 130, b * 130, 24, 'pilar', 0])],
  colunata: () => { const v = Math.random() < .5, n = 3 + Math.random() * 2 | 0; return Array.from({ length: n * 2 }, (_, i) => { const a = (Math.floor(i / 2) - (n - 1) / 2) * 112, b = i % 2 ? 88 : -88; return [v ? a : b, v ? b : a, 23, Math.random() < .2 ? 'pilar' : 'coluna', 0]; }); },
  muro: () => { const l = [], v = Math.random() < .5, n = 4 + Math.random() * 4 | 0, dobra = Math.random() < .65 ? 2 + Math.random() * 3 | 0 : 0, lado = Math.random() < .5 ? 1 : -1; for (let i = 0; i < n; i++) l.push([(i - n / 2) * 42, 0, 23, 'muro', 0]); for (let i = 1; i <= dobra; i++) l.push([(n / 2 - 1) * 42, i * 42 * lado, 23, 'muro', Math.PI / 2]); if (n > 5 && Math.random() < .5) l.splice(1 + Math.random() * 2 | 0, 2); return v ? l.map(([x, y, r, t_, g_]) => [y, x, r, t_, Math.PI / 2 - g_]) : l; },
  recinto: () => { const l = [], m = 126; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) l.push([a * m, b * m, 25, 'pilar', 0]); const abre = Math.random() * 4 | 0; [0, 1, 2, 3].forEach(q => { if (q == abre) return; for (const k of [-84, -42, 0, 42, 84]) { if (q == (abre + 2) % 4 && Math.abs(k) < 50 || Math.random() < .1) continue; l.push(q < 2 ? [k, q ? m : -m, 22, 'muro', 0] : [q == 2 ? -m : m, k, 22, 'muro', Math.PI / 2]); } }); l.push([0, 0, 26, null, 0]); return l; },
};
const PLANTA_CALMA = [[-.72, -.72], [.72, -.72], [-.72, .72], [.72, .72], [-.75, -.42], [.75, .42], [-.42, .75], [.42, -.75]];
function mobiliar(s, b) {
  const luta = TIPOS_SALA[s.tipo].luta, chefao = s.tipo == 'chefe' || s.tipo == 'guardiao', c = CONFIG.sala; s.S = chefao ? c.chefe : s.tipo == 'elite' ? Math.round(entre(...c.elite)) : luta ? Math.round(entre(...c.combate)) : s.tipo == 'inicio' ? c.inicio : c.calma; const R = s.S;
  // caminho das portas e centro ficam livres
  const livre = (x, y, r) => !(Math.abs(x) < 95 + r && Math.abs(y) > R - (luta ? 260 : 170)) && !(Math.abs(y) < 95 + r && Math.abs(x) > R - (luta ? 260 : 170)) && Math.hypot(x, y) > 110 + r && Math.abs(x) < R - r - 34 && Math.abs(y) < R - r - 34;
  const por = l => { const antes = s.props.length; for (const [x, y, r, tipo, giro] of l) if (livre(x, y, r)) { let ok = true; for (let i = 0; i < s.props.length && ok; i++) { const q = s.props[i], d = Math.hypot(q.x - x, q.y - y); if (d < q.r + r + (i < antes ? 50 : tipo == 'muro' || q.tipo == 'muro' || tipo == 'pilar' ? -14 : 34)) ok = false; } if (ok) s.props.push({ x, y, r, tipo: tipo || rnd(b.enfeites), giro }); } };
  const solto = ([px, py]) => [px * R + entre(-14, 14), py * R + entre(-14, 14), 20 + Math.random() * 6, null, Math.random() * TAU];
  for (let tentativa = 0; tentativa < 8; tentativa++) {
    s.props = [];
    if (!luta) por(PLANTA_CALMA.map(solto));
    else if (chefao) { s.tema = 'chefe'; const n = 14, k = R * .82; por(Array.from({ length: n }, (_, i) => [Math.cos((i + .5) * TAU / n) * k, Math.sin((i + .5) * TAU / n) * k, 26, i % 2 ? 'coluna' : 'pilar', 0])); for (const [a, d] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { por([[a * R * .86, d * R * .86, 44, 'estatua', 0]]); if (Math.random() < .75) por([[a * R * entre(.36, .46), d * R * entre(.36, .46), 25, 'coluna', 0]]); } por(CONSTRUIR.destrocos().map(([x, y, ...q]) => [x + R * .55, y + R * .3, ...q])); }
    else {
      s.tema = tentativa > 5 ? 'campo' : rnd(Object.keys(TEMAS_ARENA)); const pesos = TEMAS_ARENA[s.tema], n = Math.round(2 * R / 440), lado = 2 * R / n;
      for (const k of embaralhar(Array.from({ length: n * n }, (_, i) => i))) { const cx = (k % n + .5) * lado - R + entre(-35, 35), cy = ((k / n | 0) + .5) * lado - R + entre(-35, 35), tipo = sortearPeso(Object.keys(pesos), q => pesos[q]); por(CONSTRUIR[tipo]().map(([x, y, ...q]) => [cx + x, cy + y, ...q])); }
    }
    if (arenaAberta(s.props, R)) break;
  }
  s.arm = []; const nPer = !luta ? 0 : chefao ? 4 : 11 + (Math.random() * 5 | 0);
  for (let i = 0; i < nPer; i++) for (let k = 0; k < 20; k++) { const tipo = rnd(b.perigos), r = { lodo: 66, silencio: 62, balista: 18, fenda: 24, escorrega: 95 }[tipo] || 42, x = entre(-R + 60, R - 60), y = entre(-R + 60, R - 60); if (livre(x, y, r * .5) && !s.props.some(q => Math.hypot(q.x - x, q.y - y) < q.r + r) && !s.arm.some(q => Math.hypot(q.x - x, q.y - y) < q.r + r + 40)) { s.arm.push({ tipo, x, y, f: Math.random() * 4, cd: entre(1, 3), r }); break; } }
  if (s.arm.filter(a => a.tipo == 'fenda').length == 1) s.arm = s.arm.filter(a => a.tipo != 'fenda');
  s.clima = luta && b.clima && Math.random() < .55 ? b.clima : null; if (luta && temRegra('clima')) s.clima = 'breu';
  const co = CONFIG.objetivos; if (s.tipo == 'combate' && !(TORRE.n == 1 && Object.values(s.viz).includes('0,0')) && Math.random() < (TORRE.n == 1 ? co.chanceInicio : co.chance)) s.objetivo = sortearObjetivo();   // a primeira luta da partida é sempre comum
  s.objetos = []; const obj = (tipo, op = {}) => s.objetos.push({ tipo, x: 0, y: s.tipo == 'inicio' ? -120 : -60, r: 44, ...op });
  if (P.modo == 'corrida' && s.tipo == 'inicio' && TORRE.n > 1) obj(TORRE.n % 2 ? 'mercador' : 'fogueira', { x: -170, y: -40 }); if (s.tipo == 'tesouro') obj('bau', { rel: 3 }); if (s.tipo == 'secreta') obj('bau', { rel: 3, minRar: 2, segredo: 1 }); if (s.tipo == 'loja') obj('mercador'); if (s.tipo == 'evento') obj('altar', { ev: sortearEvento() }); if (s.tipo == 'descanso') obj('fogueira');
}
// nenhuma porta nem canto pode ficar isolado por muros
function arenaAberta(lista, R) { const { n, blo } = gradeDe(lista, R), m = n >> 1, campo = espalhar(n, blo, m, m); let presas = 0; for (let k = 0; k < n * n; k++) if (!blo[k] && campo[k] == 65535) presas++; return !blo[m * n + m] && [m, (n - 1) * n + m, m * n, m * n + n - 1].every(k => campo[k] < 65535) && presas < 6; }
