// ===== Malha: divide a arena em células para só comparar quem está perto =====
const MALHA = { c: 80, n: 0, cab: new Int32Array(0), prox: new Int32Array(512), l: [], grandes: [], de: null };
const PEDRAS = { c: 88, n: 0, s: 0, cel: [], de: null, q: 0 }, SEM = [];
// refeita uma vez por passo; quem é grande (chefes) fica em uma lista à parte
function montarMalha() {
  const M = MALHA, c = M.c, n = M.n = Math.ceil(2 * S / c) + 2; if (M.cab.length < n * n) M.cab = new Int32Array(n * n); M.cab.fill(-1); if (M.prox.length < en.length) M.prox = new Int32Array(en.length * 2); M.l = en.slice(); M.s = S; M.de = en; M.grandes.length = 0;
  for (let i = M.l.length - 1; i >= 0; i--) { const o = M.l[i]; if (o.r > 34) { M.grandes.push(o); continue; } const k = celMalha(o.y) * n + celMalha(o.x); M.prox[i] = M.cab[k]; M.cab[k] = i; }
}
const celMalha = v => { const k = (v + MALHA.s) / MALHA.c + 1 | 0; return k < 0 ? 0 : k >= MALHA.n ? MALHA.n - 1 : k; };
// candidatos em volta de um ponto (a folga cobre o quanto eles andam em um passo); quem chama confere a distância exata
function emVolta(x, y, r) {
  const M = MALHA; if (en.length < 24 || r > 420 || M.s !== S) return en; if (M.de !== en && !M.l.length) return en;
  const sai = M.grandes.slice(), q = r + 50, i0 = celMalha(x - q), i1 = celMalha(x + q), j0 = celMalha(y - q), j1 = celMalha(y + q);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (let k = M.cab[j * M.n + i]; k >= 0; k = M.prox[k]) sai.push(M.l[k]); return sai;
}
// obstáculos por célula: cada lugar conhece só os que podem encostar nele
function montarPedras() { const Q = PEDRAS; Q.de = props; Q.q = props.length; Q.s = S; const n = Q.n = Math.ceil(2 * S / Q.c), f = 27; Q.cel = Array.from({ length: n * n }, () => SEM); for (const p of props) { const a = v => lim((v + S) / Q.c | 0, 0, n - 1), m = p.r + f; for (let j = a(p.y - m); j <= a(p.y + m); j++) for (let i = a(p.x - m); i <= a(p.x + m); i++) { const k = j * n + i; if (Q.cel[k] === SEM) Q.cel[k] = []; Q.cel[k].push(p); } } }
function pedrasEm(x, y) { const Q = PEDRAS; if (Q.de !== props || Q.q !== props.length || Q.s !== S) montarPedras(); return Q.cel[lim((y + S) / Q.c | 0, 0, Q.n - 1) * Q.n + lim((x + S) / Q.c | 0, 0, Q.n - 1)]; }
