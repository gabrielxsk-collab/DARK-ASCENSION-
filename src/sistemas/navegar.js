// ===== Navegação: grade da arena para os inimigos contornarem muros e obstáculos =====
const NAV = { c: 44, n: 0, blo: null, campo: null, espera: 0, chave: null };
const celNav = v => Math.max(0, Math.min(NAV.n - 1, (v + S) / NAV.c | 0)), centroNav = i => i * NAV.c - S + NAV.c / 2;
// marca as células ocupadas; folga = raio de quem anda
function gradeDe(lista, meia, folga = 13) {
  const c = NAV.c, n = Math.ceil(2 * meia / c), blo = new Uint8Array(n * n);
  for (const q of lista) { const m = q.r + folga, i0 = Math.max(0, (q.x - m + meia) / c | 0), i1 = Math.min(n - 1, (q.x + m + meia) / c | 0), j0 = Math.max(0, (q.y - m + meia) / c | 0), j1 = Math.min(n - 1, (q.y + m + meia) / c | 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (Math.hypot(i * c - meia + c / 2 - q.x, j * c - meia + c / 2 - q.y) < m) blo[j * n + i] = 1; }
  return { n, blo };
}
// distância em passos de cada célula até o alvo (busca em largura, sem cortar quina)
const filaNav = new Uint16Array(65536);
function espalhar(n, blo, i0, j0, campo = new Uint16Array(n * n)) {
  campo.fill(65535); let a = 0, z = 0; filaNav[z++] = j0 * n + i0; campo[j0 * n + i0] = 0;
  while (a < z) { const k = filaNav[a++], i = k % n, j = k / n | 0, d = campo[k] + 1;
    const o = i > 0 && !blo[k - 1], l = i < n - 1 && !blo[k + 1], c = j > 0 && !blo[k - n], b = j < n - 1 && !blo[k + n];
    if (o && campo[k - 1] > d) { campo[k - 1] = d; filaNav[z++] = k - 1; } if (l && campo[k + 1] > d) { campo[k + 1] = d; filaNav[z++] = k + 1; } if (c && campo[k - n] > d) { campo[k - n] = d; filaNav[z++] = k - n; } if (b && campo[k + n] > d) { campo[k + n] = d; filaNav[z++] = k + n; }
    if (o && c && !blo[k - n - 1] && campo[k - n - 1] > d) { campo[k - n - 1] = d; filaNav[z++] = k - n - 1; } if (l && c && !blo[k - n + 1] && campo[k - n + 1] > d) { campo[k - n + 1] = d; filaNav[z++] = k - n + 1; }
    if (o && b && !blo[k + n - 1] && campo[k + n - 1] > d) { campo[k + n - 1] = d; filaNav[z++] = k + n - 1; } if (l && b && !blo[k + n + 1] && campo[k + n + 1] > d) { campo[k + n + 1] = d; filaNav[z++] = k + n + 1; } }
  return campo;
}
function montarNavegacao() { const g_ = gradeDe(props, S); NAV.n = g_.n; NAV.blo = g_.blo; NAV.campo = new Uint16Array(g_.n * g_.n); NAV.chave = null; NAV.espera = 0; }
function passoNavegacao(dt) { if ((NAV.espera -= dt) > 0) return; NAV.espera = .2; const k = celNav(P.y) * NAV.n + celNav(P.x); if (k === NAV.chave) return; NAV.chave = k; espalhar(NAV.n, NAV.blo, k % NAV.n, k / NAV.n | 0, NAV.campo); }
function caminhoLivre(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), q = Math.ceil(d / (NAV.c * .4)); if (d > 620) return false; for (let i = 1; i < q; i++) if (NAV.blo[celNav(y0 + (y1 - y0) * i / q) * NAV.n + celNav(x0 + (x1 - x0) * i / q)]) return false; return true; }
// direção para seguir o campo a partir de um ponto
function descer(campo, x, y) { const n = NAV.n, i = celNav(x), j = celNav(y); let m = campo[j * n + i], bi = i, bj = j; if (m == 65535) m = 65536; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= n || v >= n || !a && !b) continue; const k = v * n + u; if (NAV.blo[k] || a && b && (NAV.blo[j * n + u] || NAV.blo[v * n + i])) continue; if (campo[k] < m) { m = campo[k]; bi = u; bj = v; } } return bi == i && bj == j ? null : Math.atan2(centroNav(bj) - y, centroNav(bi) - x); }
// rumo do inimigo: reto quando enxerga o herói, contornando quando há algo no meio
function rumo(o, dt) { if (o.boss || o.faz.includes('atravessa') || o.dash > 0) return mirar(o); if ((o.tNav = (o.tNav ?? Math.random() * .25) - dt) <= 0) { o.tNav = .22 + Math.random() * .1; o.desvio = caminhoLivre(o.x, o.y, P.x, P.y) ? null : descer(NAV.campo, o.x, o.y); } return o.desvio ?? mirar(o); }
