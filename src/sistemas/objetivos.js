// ===== Objetivos de sala: ritual, proteção, resistência, escolta e caçada =====
// Cumprir encerra a sala na hora e dá um prêmio. Falhar não derrota ninguém: a sala volta a ser um combate comum.
let objetivo = null;   // { id, t, falhou, ... } da sala atual
const emObjetivo = () => objetivo && !objetivo.falhou;
// ponto livre e alcançável a pé, na direção e distância pedidas a partir do centro
function lugarObjetivo(ang, d) {
  const campo = espalhar(NAV.n, NAV.blo, celNav(P.x), celNav(P.y));
  for (let i = 0; i < 80; i++) { const a = ang + entre(-.3, .3) * (1 + i * .04), q = d * entre(.88, 1.08), x = lim(Math.cos(a) * q, -S + 110, S - 110), y = lim(Math.sin(a) * q, -S + 110, S - 110); if (campo[celNav(y) * NAV.n + celNav(x)] < 65535 && !NAV.blo[celNav(y) * NAV.n + celNav(x)] && !props.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 46)) return { x, y }; }
  return { x: 0, y: 0 };
}
const lugarOposto = d => lugarObjetivo(Math.atan2(-P.y, -P.x), d);
// quem foi atraído pelo cristal ou pela alma ignora o herói até levar um golpe
function passoAtraido(o, dt) {
  const q = objetivo, c = CONFIG.objetivos[q.id], a = q.alvo, d = dist(o, a) || 1; o.perto = d < o.r + 40; o.longe = false; o.tAtraido = (o.tAtraido || 0) + dt; if (o.dor > 0 || o.tAtraido > 14 && !o.perto || en.length <= 6 && !TORRE.ondas && !TORRE.fila.length) { o.atraido = false; return; } if (o.stun > 0) return;
  if (d < o.r + 34) { q.cerco++; return; } if ((o.tNav = (o.tNav ?? 0) - dt) <= 0) { o.tNav = .25 + Math.random() * .1; o.desvio = o.faz.includes('atravessa') || caminhoLivre(o.x, o.y, a.x, a.y) ? null : descer(q.campo, o.x, o.y); }
  const r = o.desvio ?? Math.atan2(a.y - o.y, a.x - o.x), v = o.v * (o.st.gelo > 0 ? .55 : 1) * (d > 380 ? 1.5 : 1); o.x += Math.cos(r) * v * dt; o.y += Math.sin(r) * v * dt;
}
function atrair(q, c) { for (const o of en) if (!o.sorteado) { o.sorteado = true; o.atraido = !o.elite && Math.random() < c.atraidos; } }
function desgastar(q, c, dt) { const n = Math.min(c.juntos, q.cerco); q.cerco = 0; if (n) { q.vida -= n * c.dano * dt; if ((q.som = (q.som || 0) - dt) <= 0) { q.som = .5; anel(q.alvo.x, q.alvo.y, 46, '#ff5a6a'); tocar('acerto'); } } if (q.vida <= 0) falharObjetivo(q.id == 'escolta' ? 'A alma se apagou' : 'O cristal se partiu'); }

const OBJETIVOS = {
  ritual: { nome: 'Ritual', aviso: 'Interrompa os três altares',
    comecar(q, c) { const f = Math.atan2(P.y, P.x) + Math.PI; q.resta = c.tempo; q.altares = Array.from({ length: c.altares }, (_, i) => ({ ...lugarObjetivo(f + (i - 1) * TAU / c.altares, S * .58), k: 0 })); },
    passo(q, c, dt) {
      for (const a of q.altares) { if (a.feito) continue; if (dist(a, P) < c.raio) { a.k += dt / c.parar; if (a.k >= 1) { a.feito = true; anel(a.x, a.y, 150, '#c79bff'); tremor = Math.max(tremor, .35); tocar('reliquia'); texto(P, 'Altar interrompido', '#c79bff', 1.3); for (const o of emVolta(a.x, a.y, 150)) atordoar(o, 1.2); } } else a.k = Math.max(0, a.k - dt * .15); }
      if (q.altares.every(a => a.feito)) return cumprirObjetivo(); if ((q.resta -= dt) > 0) return;
      falharObjetivo('O ritual terminou'); const l = listaInimigos(), pend = q.altares.filter(a => !a.feito); for (let i = 0; i < c.elites; i++) { const a = pend[i % pend.length]; criarInimigo(rnd(l), a.x + entre(-30, 30), a.y + entre(-30, 30), { elite: true, surge: 1 }); } },
    alvos: q => q.altares.filter(a => !a.feito), texto: q => `Fique em cada altar até ele apagar (${q.altares.filter(a => a.feito).length} de ${q.altares.length}) · ${Math.ceil(q.resta)} s`, barra: (q, c) => q.resta / c.tempo },
  protecao: { nome: 'Proteção', aviso: 'Não deixe o cristal cair',
    comecar(q, c) { q.alvo = { x: 0, y: 0 }; q.vida = c.vida; q.cerco = 0; q.campo = espalhar(NAV.n, NAV.blo, celNav(0), celNav(0)); TORRE.espera = c.espera; },
    passo(q, c, dt) { atrair(q, c); desgastar(q, c, dt); if (emObjetivo() && hordaVencida()) cumprirObjetivo(); },
    alvos: q => [q.alvo], texto: () => `Proteja o cristal · faltam ${restaHorda()} inimigos`, barra: (q, c) => q.vida / c.vida },
  resistencia: { nome: 'Resistência', aviso: 'Sobreviva até o tempo acabar',
    comecar(q, c) { q.resta = c.tempo; const tipos = Object.keys(COMPOSICOES).filter(k => TORRE.n > 1 || k != 'muralha' && k != 'artilharia'); TORRE.ondas = TORRE.totalOndas = c.ondas; TORRE.plano = Array.from({ length: c.ondas }, () => { const k = rnd(tipos); return { c: k, n: Math.max(4, Math.round(tamanhoOnda(TORRE.atual, COMPOSICOES[k], 1) * c.tamanho)) }; }); },
    passo(q, c, dt) { if (TORRE.espera > 6) TORRE.espera = 6; if ((q.resta -= dt) <= 0) cumprirObjetivo(); },
    alvos: () => [], texto: q => `Sobreviva por ${Math.max(0, Math.ceil(q.resta))} s`, barra: (q, c) => q.resta / c.tempo },
  escolta: { nome: 'Escolta', aviso: 'Leve a alma até a luz',
    comecar(q, c) { const d = Math.hypot(P.x, P.y) || 1; q.alvo = { x: P.x - P.x / d * 90, y: P.y - P.y / d * 90 }; q.fim = lugarOposto(S * .68); q.rota = espalhar(NAV.n, NAV.blo, celNav(q.fim.x), celNav(q.fim.y)); q.campo = null; q.tCampo = 0; q.vida = c.vida; q.cerco = 0; },
    passo(q, c, dt) {
      const a = q.alvo; if ((q.tCampo -= dt) <= 0) { q.tCampo = .5; q.campo = espalhar(NAV.n, NAV.blo, celNav(a.x), celNav(a.y), q.campo || undefined); } atrair(q, c); desgastar(q, c, dt); if (!emObjetivo()) return;
      q.parada = dist(a, P) > c.perto; if (q.parada) return; const r = caminhoLivre(a.x, a.y, q.fim.x, q.fim.y) ? Math.atan2(q.fim.y - a.y, q.fim.x - a.x) : descer(q.rota, a.x, a.y) ?? Math.atan2(q.fim.y - a.y, q.fim.x - a.x); const v = c.veloc * (hordaVencida() ? 2 : 1) * dt; a.x += Math.cos(r) * v; a.y += Math.sin(r) * v;
      if (dist(a, q.fim) < 30) cumprirObjetivo(); },
    alvos: q => q.parada ? [q.alvo] : [q.fim], texto: q => q.parada ? 'A alma parou. Volte para perto dela' : 'Fique perto da alma até ela chegar à luz', barra: (q, c) => q.vida / c.vida },
  cacada: { nome: 'Caçada', aviso: 'Derrote o monstro marcado',
    comecar(q, c) { const l = lugarOposto(S * .6), o = q.presa = criarInimigo(rnd(listaInimigos().filter(k => k[0] != 'slimeP')), l.x, l.y, { elite: true, surge: .6 }); o.hp = o.max = Math.max(o.hp * 1.5, vidaDeChefe() * c.vida); o.presa = true; o.dorme = true; q.alvo = o; },
    passo(q, c) { if (q.presa.hp <= 0) return cumprirObjetivo(); if (q.presa.dorme && (dist(q.presa, P) < c.acorda || q.presa.hp < q.presa.max)) { q.presa.dorme = false; tocar('aviso'); } },
    alvos: q => [q.presa], texto: q => `Encontre e derrote: ${q.presa.nome}`, barra: q => q.presa.hp / q.presa.max },
};
// um objetivo só se repete depois que os outros apareceram
function sortearObjetivo() { if (!P.objetivos || !P.objetivos.length) P.objetivos = embaralhar(Object.keys(OBJETIVOS)); return P.objetivos.pop(); }
function comecarObjetivo(s) { const id = s.objetivo, c = CONFIG.objetivos[id]; prepararHorda(s); objetivo = { id, t: 0, falhou: false }; OBJETIVOS[id].comecar(objetivo, c); avisoTela(`${OBJETIVOS[id].nome}: ${OBJETIVOS[id].aviso.toLowerCase()}`); tocar('aviso'); }
function passoObjetivo(dt) { const q = objetivo; q.t += dt; OBJETIVOS[q.id].passo(q, CONFIG.objetivos[q.id], dt); }
function soltarAtraidos() { for (const o of en) o.atraido = o.dorme = false; }
function falharObjetivo(frase) { const q = objetivo; q.falhou = true; soltarAtraidos(); if (q.alvo && q.id != 'cacada') anel(q.alvo.x, q.alvo.y, 130, '#ff5a6a'); tremor = Math.max(tremor, .5); tocar('dor'); avisoTela(frase + '. Vença a horda!'); if (q.id == 'resistencia') TORRE.ondas = 0; }
function cumprirObjetivo() {
  const s = TORRE.atual, q = objetivo; objetivo = null;
  // terminar cedo não atrasa os níveis: parte da experiência das ondas que faltavam cai em volta do herói
  const falta = q.id == 'resistencia' ? 0 : restaHorda() - en.length, l = listaInimigos(), media = l.reduce((a, k) => a + INIMIGOS[k[0]].xp, 0) / l.length * (1 + (TORRE.n - 1) * CONFIG.escala.xp) * CONFIG.objetivos.xp; for (let i = 0; i < 6 && falta > 0; i++) soltarItem('xp', P.x + entre(-60, 60), P.y + entre(-60, 60), falta * media / 6);
  for (const o of en) { if (o.hp <= 0) continue; if (!o.filho) soltarItem('xp', o.x, o.y, o.xp); o.hp = 0; } en = []; ondas = []; zonas = zonas.filter(z => !z.hostil); limparHorda(); tremor = Math.max(tremor, .4);
  salaVencida(s, true); const v = valorAndar(CONFIG.objetivos.ouro); P.ouro += v; tocar('ouro'); avisoTela(`${OBJETIVOS[q.id].nome} cumprida: +${v} de ouro`.replace('Ritual cumprida', 'Ritual interrompido'));
}
