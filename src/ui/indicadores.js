// ===== Indicadores da arena: setas para o que está fora da tela e radar do combate =====
let projetar = (x, y) => [W / 2 + x - P.x, H / 2 + y - P.y];   // a cena 3D troca por sua própria conta
function seta(x, y, cor, nome, apagada) {
  const [px, py] = projetar(x, y), e = escalaUI, emPe = H > W, comStick = document.body.classList.contains('toque') || document.body.classList.contains('comStick'), m = 34 * e, topo = (emPe ? 188 : 74) * e, coluna = document.body.classList.contains('toque') ? 112 * e : m, base = (emPe && comStick ? 212 : 84) * e; if (px > m && px < W - coluna && py > topo - 30 * e && py < H - base + 20 * e) return;
  const cx = (m + W - coluna) / 2, cy = (topo + H - base) / 2, dx = px - cx, dy = py - cy, k = Math.min((W - m - coluna) / 2 / (Math.abs(dx) || 1), ((H - base - topo) / 2) / (Math.abs(dy) || 1)), sx = cx + dx * k, sy = cy + dy * k, a = Math.atan2(dy, dx), r = (nome ? 15 : 8) * e;
  g.save(); g.translate(sx, sy); g.globalAlpha = apagada ? .5 : 1; g.fillStyle = cor; g.beginPath(); g.moveTo(Math.cos(a) * (r + 11 * e), Math.sin(a) * (r + 11 * e)); for (const l of [.62, -.62]) g.lineTo(Math.cos(a + l) * (r + 2 * e), Math.sin(a + l) * (r + 2 * e)); g.fill();
  if (nome) { g.fillStyle = '#0a0812'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.lineWidth = 2 * e; g.strokeStyle = cor; g.stroke(); const q = 1.7 * e; icone(g, nome, -5 * q, -5 * q, q); } g.restore();
}
function desenharSetas() {
  if (cena != 'jogo' || paused || tr || troca || P.morto) return; const s = TORRE.atual;
  if (!trancada()) {
    for (const o of objetos) if (!o.usado) seta(o.x, o.y, '#ffd23c', { bau: 'bau', mercador: 'moeda', altar: 'interroga', fogueira: 'chama' }[o.tipo]);
    if (saidas) { for (const q of saidas) seta(q.x, q.y, COR_PORTA(q.dif), q.dif ? 'caveira' : 'bota'); return; }
    for (const p of TORRE.portas) if (!p.secreta) { const feita = p.para.visitada && p.para.limpa; seta(p.x, p.y, TIPOS_SALA[p.para.tipo].cor, feita && p.para.tipo == 'combate' ? 'bota' : TIPOS_SALA[p.para.tipo].icone, feita); }
  } else { if (emObjetivo()) for (const o of OBJETIVOS[objetivo.id].alvos(objetivo)) seta(o.x, o.y, o.presa ? '#ff3b5c' : '#2ff0e0', o.presa ? 'coroa' : 'prisma'); const b = chefe(); if (b) seta(b.x, b.y, '#ff3b5c', 'coroa'); let n = 0; for (const o of en) if (o.elite && !o.boss && !(o.presa && emObjetivo())) seta(o.x, o.y, '#ffb02e', 'caveira'); if (en.length <= 8 && !TORRE.ondas && !TORRE.fila.length) for (const o of en) if (!o.boss && !o.elite && n++ < 8) seta(o.x, o.y, '#ff5a6a'); }
}
// radar: enquanto a sala está trancada, o quadro do mapa mostra a arena inteira em escala
function desenharRadar(c, tam) {
  const d = 2, k = tam / (2 * S), X = v => (v + S) * k; if (c.width != Math.round(tam * d)) { c.width = c.height = Math.round(tam * d); } c.style.width = c.style.height = tam + 'px'; const q = c.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); q.fillStyle = '#12101c'; q.fillRect(0, 0, tam, tam);
  q.fillStyle = '#4a4366'; for (const o of props) { const r = Math.max(1.4, o.r * k * 2); q.fillRect(X(o.x) - r / 2, X(o.y) - r / 2, r, r); } for (const p of TORRE.portas) if (!p.secreta) { q.fillStyle = TIPOS_SALA[p.para.tipo].cor; const [a, b] = DIRS[p.dir]; q.fillRect(lim(X(p.x) - (a ? 1.5 : 4), 0, tam - 3), lim(X(p.y) - (b ? 1.5 : 4), 0, tam - 3), a ? 3 : 8, b ? 3 : 8); }
  q.fillStyle = '#ff5a6a'; for (const o of en) if (!o.boss && !o.elite) q.fillRect(X(o.x) - 1, X(o.y) - 1, 2, 2); for (const o of en) if (o.boss || o.elite) { const r = o.boss ? 7 : 4; q.fillStyle = o.boss ? '#ff3b5c' : '#ffb02e'; q.fillRect(X(o.x) - r / 2, X(o.y) - r / 2, r, r); }
  if (emObjetivo()) for (const o of OBJETIVOS[objetivo.id].alvos(objetivo)) { q.fillStyle = '#0a0812'; q.fillRect(X(o.x) - 4, X(o.y) - 4, 8, 8); q.fillStyle = o.presa ? '#ff3b5c' : '#c79bff'; q.fillRect(X(o.x) - 3, X(o.y) - 3, 6, 6); }
  q.fillStyle = '#0a0812'; q.fillRect(X(P.x) - 3, X(P.y) - 3, 6, 6); q.fillStyle = '#2ff0e0'; q.fillRect(X(P.x) - 2, X(P.y) - 2, 4, 4);
}
