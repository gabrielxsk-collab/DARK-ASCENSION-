// ===== Fluxo da torre: andares, salas, portas, ondas e recompensas =====
const TORRE = { n: 1, b: 0, salas: new Map(), atual: null, ondas: 0, fila: [], portas: [] };
let troca = null, saidas = null, vento = null;
function iniciarAndar(n) {
  TORRE.n = n; TORRE.b = BIOMAS.indexOf(biomaDo(n)); if (P.modo == 'dia') guardarBaralhos(n); doDia('andar' + n, () => { TORRE.salas = P.modo == 'corrida' ? gerarCorrida(n) : gerarAndar(n); for (const s of TORRE.salas.values()) mobiliar(s, BIOMAS[TORRE.b]); }); saidas = null; troca = null; aliado = null; entrarSala(TORRE.salas.get('0,0')); if (cena == 'jogo') { salvarRun(); registrarTorre(); eventosDoAndar(); }
}
function entrarSala(s, dir) {
  TORRE.atual = s; objetivo = null; limparHorda(); S = s.S; en = []; pr = []; hz = []; gems = []; zonas = []; marcas = []; ondas = []; ataques = []; fx = []; agenda.length = 0; nevoa = 0; vento = null; props = s.props; arm = s.arm; objetos = s.objetos; saidas = s.saidas || null;
  P.preso = P.lento = P.silencio = P.solto = 0; P.praga = null; P.vx = P.vy = 0; P.pulo = 0; P.intang = .6; P.dorSala = false; s.visitada = s.vista = true;
  if (dir) { const d = DIRS[dir]; P.x = -d[0] * (S - 55); P.y = -d[1] * (S - 55); } else { P.x = 0; P.y = 40; }
  montarPortas(); montarNavegacao(); salaVersao++;
  for (const p of TORRE.portas) if (!p.secreta) p.para.vista = true;
  if (!s.limpa) comecarLuta(s);
}
function montarPortas() { const s = TORRE.atual; TORRE.portas = Object.keys(s.viz).map(dir => { const d = DIRS[dir]; return { dir, x: d[0] * S, y: d[1] * S, para: TORRE.salas.get(s.viz[dir]), secreta: !!s.secretas[dir] }; }); }
const trancada = () => !TORRE.atual.limpa;
function comecarLuta(s) { if (s.tipo == 'chefe' || s.tipo == 'guardiao') { const l = chefesDaSala(s.tipo), par = l.map(id => invocarChefe(id, l.length > 1 ? CONFIG.alem.duploVida : 1)); if (par[1]) { const d = Math.hypot(par[0].x, par[0].y) || 1; par[1].x = lim(par[0].x + par[0].y / d * 190, -S + 90, S - 90); par[1].y = lim(par[0].y - par[0].x / d * 190, -S + 90, S - 90); avisoTela('Eclipse duplo'); } prepararReforcos(); } else doDia('luta' + TORRE.n + s.k, () => s.objetivo ? comecarObjetivo(s) : prepararHorda(s)); }
function desafio() { const s = TORRE.atual; s.limpa = false; s.desafio = true; s.tipoAntigo = s.tipo; s.tipo = 'elite'; prepararHorda(s); }
function salaVencida(s, premio) {
  s.limpa = true; hz = []; marcas = []; ataques = []; tocar('porta'); soltarItem('ouro', P.x + 30, P.y, CONFIG.ouro.sala); if (s.desafio) s.tipo = s.tipoAntigo;
  if (!P.dorSala) { P.perfeitas = (P.perfeitas || 0) + 1; soltarItem('ouro', P.x - 30, P.y, 5); texto(P, 'Sala perfeita', '#ffd76a', 1.4); }
  if (s.tipo == 'elite' || s.desafio) criarBau(s.desafio ? { rel: 2 } : { cartas: 1 }); else if (premio || Math.random() < .35) criarBau({ simples: 1 });
}
function criarBau(op) { const [x, y] = pontoPerto(90, 190, 40); objetos.push({ tipo: 'bau', x, y, r: 40, ...op }); }
function passoSala(dt) {
  const s = TORRE.atual;
  if (!s.limpa) { passoHorda(s, dt); if (emObjetivo()) passoObjetivo(dt); else if (hordaVencida() && s.tipo != 'chefe' && s.tipo != 'guardiao') salaVencida(s); }
  for (const o of objetos) { const d = dist(o, P); if (d > o.r + 24) o.longe = true; if (d < o.r && o.longe !== false && !o.usado && s.limpa && P.pulo <= 0) { o.longe = false; usarObjeto(o); break; } }
  for (const p of TORRE.portas) {
    const d = DIRS[p.dir], lado = Math.abs(d[0] ? P.y - p.y : P.x - p.x), fundo = d[0] ? S - P.x * d[0] : S - P.y * d[1]; if (lado > 44) continue;
    if (p.secreta) { if (fundo < 60 && P.pulo > 0) { delete s.secretas[p.dir]; p.secreta = false; p.para.vista = true; tremor = .5; tocar('porta'); texto(P, 'Passagem secreta!', '#5aa8ff', 1.6); salaVersao++; P.pulo = 0; } }
    else if (!trancada() && fundo < 20) { troca = { t: 0, porta: p }; tocar('porta'); break; }
  }
  if (saidas) for (const q of saidas) if (Math.hypot(P.x - q.x, P.y - (q.y + (q.escada ? 22 : 0))) < 34) { entrarSaida(q); break; }
}
function passoTroca(dt) { troca.t += dt; const c = $('cor'); c.style.background = '#04040a'; if (troca.t < .22) c.style.opacity = troca.t / .22; else if (!troca.feito) { const p = troca.porta; c.style.opacity = 1; entrarSala(p.para, p.dir); troca = { t: .22, porta: p, feito: true }; } else { c.style.opacity = Math.max(0, 1 - (troca.t - .22) / .3); if (troca.t > .52) { c.style.opacity = 0; troca = null; } } }
function usarObjeto(o) {
  if (o.tipo == 'bau') { o.usado = true; if (o.simples) { const r = Math.random(); if (r < .5) { const v = 8; P.ouro += v; tocar('ouro'); texto(o, `+${v} de ouro`, '#ffd76a', 1.4); } else if (r < .85) { curar(P.max * .18); tocar('cura'); texto(o, 'Poção: +18% de vida', '#ff8a9c', 1.4); } else { P.trocas++; texto(o, '+1 troca de cartas', '#c79bff', 1.4); } } else if (o.cartas) pedirCartas('Troféu de elite', { minRar: 2 }); else pedirReliquia(o.segredo ? 'Tesouro escondido' : 'Baú de relíquias', o.rel, o.minRar || 0); }
  if (o.tipo == 'mercador') abrirMenu(() => menuLoja(o)); if (o.tipo == 'altar') abrirMenu(() => menuEvento(o)); if (o.tipo == 'fogueira') abrirMenu(() => menuDescanso(o));
}
function chefeMorreu(o) {
  // eclipse duplo: a luta só termina quando os dois caem
  if (en.some(q => q.boss && q !== o && q.hp > 0)) { ataques = ataques.filter(a => a.dono !== o); P.chefes++; tremor = 1; tocar('chefe'); avisoTela(`${o.nome} caiu`); for (let i = 0; i < 4; i++) soltarItem('ouro', o.x, o.y, 5); return; }
  for (const q of en) if (!q.boss) { q.hp = 0; soltarItem('xp', q.x, q.y, q.xp * .5); } en = []; limparHorda(); hz = []; marcas = []; ondas = []; ataques = []; zonas = zonas.filter(z => !z.hostil); arm = TORRE.atual.arm = arm.filter(a => !a.chefe); nevoa = 0; tremor = 1; tocar('chefe'); const s = TORRE.atual;
  if (s.tipo == 'chefe') P.chefes++; else P.guardioes++; const coroado = P.coroa; P.coroa = P.dica = 0; P.hp = Math.min(P.max, P.hp + P.max * .35); for (let i = 0; i < 5; i++) soltarItem('ouro', o.x, o.y, 5);
  const rel = CHEFES[o.id].reliquia; agendar(1.1, () => { s.limpa = true; // só libera as portas depois do espólio
    if (P.modo && noFim()) { abrirMenu(() => menuFimDesafio(true)); return; }
    if (!tem(rel) && serve(rel)) abrirMenu(() => menuReliquias('Vitória sobre ' + CHEFES[o.id].nome, [rel, ...sortearReliquias(1, 2)])); else pedirReliquia('Espólios do chefe', 3, 2);
    if (coroado || temRegra('espolio')) pedirReliquia('Tesouro da coroa', 3, 2); if (magiasNovas().length) abrirMenu(menuNovaMagia);
    if (P.modo == 'corrida') nivelarCorrida(TORRE.n + 1);
    if (noFim()) abrirMenu(menuVitoria); else abrirSaidas(); });
}
function abrirSaidas() { const escada = TORRE.n % 4 == 3, cx = lim(P.x, -S + 230, S - 230), cy = P.y - 170 > -S + 190 ? P.y - 170 : P.y + 170; saidas = TORRE.atual.saidas = alemDoEclipse(TORRE.n + 1) ? portaisAlem(cx, cy, escada) : P.modo == 'corrida' ? [{ x: cx, y: cy, dif: false, escada }] : [false, true].map((dif, i) => ({ x: cx + (i ? 130 : -130), y: cy, dif, escada })); arm = TORRE.atual.arm = arm.filter(a => !saidas.some(p => dist(p, a) < a.r + 60)); props = TORRE.atual.props = props.filter(q => !saidas.some(p => dist(p, q) < 110)); montarNavegacao(); salaVersao++; if (P.modo != 'corrida') abrirMenu(menuSaidas); }
// --- perigos do cenário e clima ---
const fase = a => (t + a.f) % 4, ativa = a => fase(a) >= 3, avisoArm = a => fase(a) >= 2 && !ativa(a);
function passoPerigos(dt, x0, y0) {
  const k = 1 + (TORRE.n - 1) * CONFIG.escala.dano, voando = P.pulo > 0, queima = v => { if (!(P.intang > 0) && !P.morto) { P.hp -= v * k * .6 * dt; P.dorSala = true; } }; P.silencio = 0; let atraso = 1, liso = false; P.salto -= dt;
  for (const a of arm) {
    if (a.tipo == 'balista') { const b = CONFIG.balista; if (!en.length || a.cd > b.aviso && dist(a, P) > b.alcance) { a.mira = null; a.cd = Math.max(a.cd - dt, b.aviso + .05); continue; }   // só atira em quem está por perto, e a mira trava antes do disparo
      a.cd -= dt; if (a.cd <= b.aviso) a.mira ??= Math.atan2(P.y - a.y, P.x - a.x); if (a.cd <= 0) { a.cd = b.recarga; hz.push({ x: a.x, y: a.y, vx: Math.cos(a.mira) * 290, vy: Math.sin(a.mira) * 290, life: 2, dm: 8 * k, tipo: 'esqueleto' }); a.mira = null; } continue; }
    if (a.calma > 0) { a.calma -= dt; continue; } if (voando || dist(a, P) > a.r) continue;
    if (a.tipo == 'espinho' && ativa(a)) ferirHeroi(10 * k); if (a.tipo == 'runa' && ativa(a)) ferirHeroi(11 * k); if (a.tipo == 'raiz' && ativa(a)) P.preso = Math.max(P.preso, .1);
    if (a.tipo == 'lodo') atraso = .6; if (a.tipo == 'lava') queima(13); if (a.tipo == 'brasa') queima(8); if (a.tipo == 'esporo') queima(6); if (a.tipo == 'silencio') P.silencio = 1; if (a.tipo == 'escorrega') liso = true;
    if (a.tipo == 'fenda' && P.salto <= 0) { const o = rnd(arm.filter(o => o.tipo == 'fenda' && o != a)); if (o) { P.x = o.x; P.y = o.y; P.salto = 3; P.intang = .8; anel(o.x, o.y, 60, '#8a7dff'); return; } }
  }
  if (P.lento > 0) { P.lento -= dt; atraso *= .55; } if (atraso < 1 && !voando) { P.x -= (P.x - x0) * (1 - atraso); P.y -= (P.y - y0) * (1 - atraso); }
  if (liso) { const q = Math.min(1, dt * 2.6); P.vx += ((P.x - x0) / dt - P.vx) * q; P.vy += ((P.y - y0) / dt - P.vy) * q; P.x = x0 + P.vx * dt; P.y = y0 + P.vy * dt; } else { P.vx = (P.x - x0) / dt; P.vy = (P.y - y0) / dt; }
  if (TORRE.atual.clima == 'nevasca' && en.length) { const c = t % 9; if (c < 6) vento = null; else { vento ??= Math.random() * TAU; const f = c < 7 ? 0 : 80 * dt; P.x += Math.cos(vento) * f; P.y += Math.sin(vento) * f; } } else vento = null;
  if (nevoa) { nevoa = Math.max(S * .45, nevoa - S * .03 * dt); if (Math.hypot(P.x, P.y) > nevoa) queima(14); }
}
