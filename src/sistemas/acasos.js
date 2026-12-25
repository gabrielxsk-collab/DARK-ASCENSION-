// ===== Eventos: sorteio sem repetir, efeitos que duram mais que a sala e o aliado =====
// baralho de eventos: um só volta depois que todos os outros apareceram
function sortearEvento() { if (!P.baralho || !P.baralho.length) P.baralho = embaralhar(EVENTOS.map((_, i) => i)); return EVENTOS[P.baralho.pop()] || rnd(EVENTOS); }
const valorAndar = v => Math.round(v * (1 + (TORRE.n - 1) * .3)), metadeDoOuro = () => Math.floor(P.ouro / 2);   // mesma inflação da loja
function ganharOuro(v) { P.ouro += v; tocar('ouro'); avisoTela(`+${v} de ouro`); }
// relíquia mais simples que ainda pode virar outra melhor
const piorReliquia = () => [...P.rel].filter(k => RELIQUIAS[k].rar < 4).sort((a, b) => RELIQUIAS[a].rar - RELIQUIAS[b].rar)[0];
function perderReliquia(k) { P.rel.splice(P.rel.indexOf(k), 1); const m = RELIQUIAS[k].mod; if (!m) return; const s = JSON.stringify(m), i = P.mods.findIndex(q => JSON.stringify(q) == s); if (i >= 0) P.mods.splice(i, 1); recalcular(); }

// --- lutas que começam no meio de uma sala calma ---
function lutarAqui() { const s = TORRE.atual; s.limpa = false; prepararHorda(s); }
function enfrentarReflexo() {
  const s = TORRE.atual, c = CONFIG.eventos.reflexo; s.limpa = false; s.desafio = true; s.tipoAntigo = s.tipo; limparHorda(); TORRE.plano = []; TORRE.onda = TORRE.totalOndas = TORRE.previsto = 1; tocar('chefe');
  const [x, y] = pontoSurgir(-Math.PI / 2, 150, 230), o = criarInimigo(['mago', 1, 'eclipse', 'Seu reflexo'], x, y, { elite: true, surge: 1.2 }); o.hp = o.max = vidaDeChefe() * c.vida; o.dm *= c.dano; avisoTela('Seu reflexo saiu do espelho');
}

// --- mapa: a sala secreta aberta por um evento passa a ter guardas ---
const salaEscondida = () => [...TORRE.salas.values()].find(s => s.tipo == 'secreta' && !s.vista);
function abrirSecreta() {
  const s = salaEscondida(); if (!s) return; s.vista = true; s.limpa = false; s.guardada = true;
  for (const a of TORRE.salas.values()) for (const dir in a.secretas) if (a.viz[dir] == s.k) delete a.secretas[dir];
  montarPortas(); salaVersao++; tremor = .4; tocar('porta'); avisoTela('A passagem secreta se abriu no mapa');
}

// --- efeitos que atravessam andares ---
// chamado depois de a partida ser salva: quem fechar o jogo agora recebe o prêmio de novo ao continuar
function eventosDoAndar() {
  if (P.pressa && P.pressa < TORRE.n) { P.pressa = 0; P.mods = P.mods.filter(m => !m.so || m.so >= TORRE.n); } recalcular();
  if (P.semente && TORRE.n >= P.semente) { P.semente = 0; pedirReliquia('A semente floresceu', 3, 3); }
}

// --- prisioneiro solto: segue o herói e ataca sozinho até o fim do andar ---
let aliado = null;
function chamarAliado() { aliado = { x: P.x - 50, y: P.y + 10, cd: .8, dir: Math.PI / 2, anda: 0, bate: 0, st: {}, visual: 'lunar', tipo: 'mago', r: 15 }; }
function passoAliado(dt) {
  if (!aliado) return; const a = aliado, c = CONFIG.eventos.aliado, d = dist(a, P); a.bate = Math.max(0, a.bate - dt); a.cd -= dt;
  if (d > 420) { a.x = P.x - 40; a.y = P.y; } a.anda = d > 62 ? 1 : 0; if (a.anda) { const v = Math.min(d - 58, CONFIG.jogador.velocidade * (1 + P.st.veloc) * (d > 130 ? 1.25 : .95) * dt), g_ = Math.atan2(P.y - a.y, P.x - a.x); a.x += Math.cos(g_) * v; a.y += Math.sin(g_) * v; a.dir = g_; }
  let alvo = null, m = c.alcance; for (const o of en) { if (o.hp <= 0 || o.surge > 0) continue; const q = dist(o, a) - o.r; if (q < m) { m = q; alvo = o; } } if (!alvo) return; if (!a.anda || a.bate > 0) a.dir = Math.atan2(alvo.y - a.y, alvo.x - a.x); if (a.cd > 0) return;
  a.cd = c.recarga; a.bate = .3; fx.push({ x: a.x, y: a.y, x2: alvo.x, y2: alvo.y, c: '#a9cdff', t: .22, fio: 1 }); ferir(alvo, c.dano + c.porAndar * (TORRE.n - 1), 'aliado', { seco: true, cor: '#a9cdff' });
}
