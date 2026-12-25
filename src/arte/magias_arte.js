// ===== Magias: ajudas de animação e desenho em blocos para ícones, prévias e aparelhos sem 3D =====
// As regras só dizem "efeito X aqui". No 3D quem desenha é magias3d.js; aqui o mesmo efeito vira blocos em 2D.
const chega = (k, ate = .15) => { const q = lim(k / ate); return q * (1.7 - .7 * q); };   // cresce rápido e assenta
const some = (k, de) => lim((k - de) / (1 - de)), pulsa = (q, v, a) => 1 + Math.sin(q * v) * a, sorteado = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
// combinações iguais e quase ao mesmo tempo: só as primeiras são desenhadas, para a horda não virar um borrão (o dano vale para todas)
const JUNTOS = { vapor: 3, combustao: 3, supercond: 4, plasma: 4, necrose: 5 };
function efeito(arte, x, y, op = {}) { if (fx.length > 220) return; if (JUNTOS[arte]) { let n = 0; for (const f of fx) if (f.arte == arte) n++; if (n >= JUNTOS[arte]) return; } const t_ = op.t || .5; fx.push({ arte, x, y, r: 40, k: 1, s: Math.random() * 97, ...op, t: t_, tt: t_ }); }

const TONS = {   // do mais escuro ao mais claro
  fogo: ['#5a1408', '#c22a08', '#ff6a10', '#ffae2a', '#fff0a8'], gelo: ['#143a7a', '#2f7fd8', '#6fc8ff', '#c4f0ff', '#ffffff'],
  veneno: ['#143c0a', '#2f7a10', '#5fc41c', '#a8f03a', '#eaffa0'], raio: ['#1a2a8a', '#3a6aff', '#6cb4ff', '#c4e8ff', '#ffffff'], vapor: ['#5a6474', '#8a98a8', '#b8c8d4', '#e0ecf2', '#ffffff'],
};
const pinta2 = (() => {
  const B = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const raio = (c, x1, y1, x2, y2, l, s, ramos = 2, tons = TONS.raio) => { const d = Math.hypot(x2 - x1, y2 - y1), n = Math.max(3, Math.round(d / 9)), nx = -(y2 - y1) / d, ny = (x2 - x1) / d, p = []; for (let i = 0; i <= n; i++) { const a = i / n, v = (sorteado(s + i * 3.1) - .5) * Math.min(22, d * .3) * Math.sin(Math.PI * a); p.push([x1 + (x2 - x1) * a + nx * v, y1 + (y2 - y1) * a + ny * v]); }
    for (const [w, f] of [[l * 2.2, tons[1]], [l * 1.2, tons[2]], [Math.max(1, l * .5), tons[4]]]) for (let i = 0; i < n; i++) { const [a, b] = p[i], [e, g_] = p[i + 1], m = Math.max(1, Math.ceil(Math.hypot(e - a, g_ - b) / Math.max(1, w * .6))); for (let j = 0; j < m; j++) B(c, a + (e - a) * j / m - w / 2, b + (g_ - b) * j / m - w / 2, w, w, f); }
    for (let i = 0; i < ramos; i++) { const q = p[1 + Math.floor(sorteado(s + i * 7) * (n - 1))], a = Math.atan2(y2 - y1, x2 - x1) + (i % 2 ? .9 : -.9), z = d * .28; raio(c, q[0], q[1], q[0] + Math.cos(a) * z, q[1] + Math.sin(a) * z, l * .55, s + 5 + i, 0, tons); } };
  const chama = (c, x, y, r, h, q, s, tons = TONS.fogo, b = Math.max(2, r * .16)) => { for (let j = 0; j < h; j += b) { const k = j / h, w = r * (1 - k) * (.75 + .35 * Math.sin(j * .35 + s)) * (k < .12 ? .8 : 1), o = Math.sin(q * 9 + j * .16 + s) * r * .22 * k; for (let i = -w; i < w; i += b) { const d = Math.abs(i) / (w || 1), v = 1 - d * .75 - k * .75 + (sorteado(Math.floor(q * 12) + i * 3.7 + j * 1.3) - .5) * .35; if (v > .02) B(c, x + i + o, y - j - b, b, b, tons[lim(Math.floor(v * 5.4), 0, 4)]); } } };
  const espinho = (c, x, y, w, h, incl, tons = TONS.gelo) => { for (let j = 0; j < h; j++) { const k = j / h, l = w * (k < .15 ? .7 + k * 2 : 1.12 - k * 1.12), o = incl * j; B(c, x + o - l / 2, y - j, l * .42, 1, tons[k > .55 ? 4 : 3]); B(c, x + o - l * .08, y - j, l * .32, 1, tons[2]); B(c, x + o + l * .24, y - j, l * .26, 1, tons[1]); } };
  const nuvem = (c, x, y, r, q, s, tons = TONS.veneno, a = 1) => { const b = Math.max(2, r * .11), g_ = c.globalAlpha; c.globalAlpha = g_ * a; for (let j = -r; j < r; j += b) for (let i = -r; i < r; i += b) { const n = Math.sin(i / r * 5 + q * 1.4 + s) * .16 + Math.cos(j / r * 6 - q + s) * .16 + Math.sin((i + j) / r * 9 + s) * .1, v = 1 - Math.hypot(i / r, j / r / .8) + n; if (v > .16) B(c, x + i, y + j * .8, b, b * .85, tons[lim(Math.floor((v * .8 - j / r * .35) * 4), 0, 4)]); } c.globalAlpha = g_; };
  const anel_ = (c, x, y, r, w, f) => { const n = Math.max(12, r * 1.4); for (let i = 0; i < n; i++) { const a = i / n * TAU; B(c, x + Math.cos(a) * r - w / 2, y + Math.sin(a) * r * .6 - w / 2, w, w, f); } };
  const lascas = (c, x, y, r, k, n, s, tons, b = 3) => { for (let i = 0; i < n; i++) { const a = sorteado(s + i) * TAU, d = r * chega(k, .8) * (.4 + sorteado(s + i * 3) * .8), z = Math.sin(Math.PI * k) * r * (.3 + sorteado(s + i * 5) * .6); B(c, x + Math.cos(a) * d, y + Math.sin(a) * d * .6 - z, b * (1.3 - k), b * (1.3 - k), tons[1 + i % 4]); } };
  const poca = (c, x, y, r, q, tons = TONS.veneno) => { for (let j = -r * .6; j < r * .6; j += 2) { const w = Math.sqrt(Math.max(0, 1 - (j / r / .6) ** 2)) * r * (.94 + Math.sin(j * .4 + q) * .06); B(c, x - w, y + j, w * 2, 2, tons[Math.sin(j * .7 - q * 4) > .3 ? 2 : 1]); } for (let i = 0; i < 6; i++) { const k = (q * .7 + i * .37) % 1, a = i * 2.4, b = 2 + k * r * .13; B(c, x + Math.cos(a) * r * .55 - b / 2, y + Math.sin(a) * r * .3 - b / 2 - k * 3, b, b, tons[3 + (k > .7)]); } };
  return { B, raio, chama, espinho, nuvem, anel: anel_, lascas, poca };
})();
// cada desenho recebe o quadro, o efeito, quanto dele já passou (0 a 1) e o relógio
const EFEITOS2D = {
  descarga: (c, f, k, q) => { pinta2.raio(c, f.x + 12, f.y - 150 * f.k, f.x, f.y, 5 * (1 - k * .5), Math.floor(q * 18) + f.s); pinta2.lascas(c, f.x, f.y, 22, k, 7, f.s, TONS.raio); },
  feixe: (c, f, k, q) => pinta2.raio(c, f.x, f.y - 14, f.x2, f.y2 - 14, (f.fino ? 3 : 6) * (1 - k * .5), Math.floor(q * 18) + f.s, 2, f.c == '#a8ff4a' ? TONS.veneno : TONS.raio),
  estrela: (c, f, k, q) => { const r = f.r * chega(k, .4); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + f.s; pinta2.raio(c, f.x, f.y, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * .7, 3.4 * (1 - k * .6), Math.floor(q * 18) + i * 9, 1); } pinta2.anel(c, f.x, f.y, r * .9, 3, TONS.raio[2]); },
  coluna_raio: (c, f, k, q) => { for (let i = 0; i < 3; i++) pinta2.raio(c, f.x + (i - 1) * f.r * .4, f.y - f.r * 2.6, f.x + (i - 1) * f.r * .16, f.y, 6 * (1 - k * .6), Math.floor(q * 18) + i * 9); pinta2.anel(c, f.x, f.y, f.r * chega(k, .4), 4, TONS.raio[3]); },
  jaula: (c, f, k, q) => { for (let i = 0; i < 3; i++) { const a = Math.floor(q * 12) + i * 2.1; pinta2.raio(c, f.x + Math.cos(a) * f.r, f.y - f.r, f.x - Math.cos(a) * f.r, f.y + f.r * .4, 2, a, 0); } },
  coluna_fogo: (c, f, k, q) => { pinta2.anel(c, f.x, f.y, f.r * .9, 3, TONS.fogo[2]); if (k > .3) pinta2.chama(c, f.x, f.y, f.r * .8, f.r * 3 * chega(k - .3, .2) * (1 - some(k, .75)), q, f.s); },
  explosao_fogo: (c, f, k, q) => { pinta2.nuvem(c, f.x, f.y - f.r * .3, f.r * (.4 + .6 * chega(k, .4)), q * 3, f.s, TONS.fogo, 1 - some(k, .4)); pinta2.lascas(c, f.x, f.y, f.r * 1.1, k, 12, f.s, TONS.fogo, 4); },
  meteoro: (c, f, k, q) => { if (k < .55) { const n = 1 - k / .55, x = f.x + n * 70, y = f.y - n * 190; pinta2.chama(c, x + 4, y - 4, f.r * .45, f.r * 2, q, f.s); pinta2.B(c, x - f.r * .3, y - f.r * .5, f.r * .6, f.r * .55, '#3a1a12'); pinta2.B(c, x - f.r * .2, y - f.r * .3, f.r * .3, 3, TONS.fogo[3]); } else EFEITOS2D.explosao_fogo(c, f, (k - .55) / .45, q); },
  corte: (c, f, k, q) => { const d = 20 + chega(k, .7) * f.alc * .6, g_ = c.globalAlpha; c.globalAlpha = g_ * (1 - some(k, .55)); for (let i = -9; i <= 9; i++) { const a = f.ang + i * .12, w = f.r * .34 * (1 - Math.abs(i) / 10); for (let j = 0; j < 4; j++) pinta2.B(c, f.x + Math.cos(a) * (d + w * j / 4 * 2), f.y + Math.sin(a) * (d + w * j / 4 * 2) * .8 - 10, 6, 6, TONS.fogo[1 + j]); } c.globalAlpha = g_; },
  espinhos_gelo: (c, f, k) => { const u = chega(k, .12) * (1 - some(k, .75)); for (let i = 0; i < 5; i++) pinta2.espinho(c, f.x + (i - 2) * f.r * .36, f.y + (i % 2) * 4, f.r * .34, f.r * (1.5 - Math.abs(i - 2) * .35) * u, (i - 2) * .16); },
  anel_gelo: (c, f, k) => { pinta2.anel(c, f.x, f.y, f.r * chega(k, .4), 3, TONS.gelo[3]); pinta2.lascas(c, f.x, f.y, f.r, k, 9, f.s, TONS.gelo); },
  cristais: (c, f, k) => { if (k > .6) return EFEITOS2D.estilhaco(c, f, (k - .6) / .4); const u = chega(k, .14); for (let i = 0; i < 7; i++) pinta2.espinho(c, f.x + (i - 3) * f.r * .26, f.y + (i % 2) * 6, f.r * .34, f.r * (1.9 - Math.abs(i - 3) * .4) * u, (i - 3) * .13); },
  estilhaco: (c, f, k) => { pinta2.anel(c, f.x, f.y, f.r * chega(k, .5), 3, TONS.gelo[3]); pinta2.lascas(c, f.x, f.y, f.r * 1.2, k, 18, f.s, TONS.gelo, 5); },
  prisao: (c, f, k) => { const u = chega(k, .1) * (1 - some(k, .9)), g_ = c.globalAlpha; c.globalAlpha = g_ * .85; for (let i = 0; i < 5; i++) pinta2.espinho(c, f.x + (i - 2) * f.r * .55, f.y + 6 + (i % 2) * 3, f.r * .7, f.r * (3 - Math.abs(i - 2) * .6) * u, -(i - 2) * .07); c.globalAlpha = g_; },
  explosao_veneno: (c, f, k, q) => { pinta2.nuvem(c, f.x, f.y - f.r * .25, f.r * (.4 + .6 * chega(k, .4)), q * 3, f.s, TONS.veneno, 1 - some(k, .5)); pinta2.lascas(c, f.x, f.y, f.r * 1.1, k, 12, f.s, TONS.veneno, 4); },
  espinhos_veneno: (c, f, k) => { const u = chega(k, .12) * (1 - some(k, .7)); for (let i = 0; i < 5; i++) pinta2.espinho(c, f.x + (i - 2) * f.r * .4, f.y + (i % 2) * 4, f.r * .36, f.r * (2 - Math.abs(i - 2) * .5) * u, (i - 2) * .2, TONS.veneno); },
  respingo: (c, f, k) => pinta2.lascas(c, f.x, f.y, f.r, k, 9, f.s, TONS.veneno),
  residuo: (c, f, k, q) => EFEITOS2D.jaula(c, f, k, q),
  combustao: (c, f, k, q) => { EFEITOS2D.explosao_veneno(c, f, k, q); EFEITOS2D.explosao_fogo(c, { ...f, r: f.r * .8 }, k, q); },
  vapor: (c, f, k, q) => pinta2.nuvem(c, f.x, f.y - k * 20, f.r * (.5 + k * .6), q * 2, f.s, TONS.vapor, .8 * (1 - k)),
  supercond: (c, f, k, q) => { EFEITOS2D.estilhaco(c, f, k, q); EFEITOS2D.jaula(c, f, k, q); }, plasma: (c, f, k, q) => EFEITOS2D.jaula(c, f, k, q), necrose: (c, f, k) => pinta2.lascas(c, f.x, f.y, f.r, k, 9, f.s, TONS.veneno),
};
function pintarZona2D(c, z, q) {
  const f = z.f ?? (z.f = Math.random() * 50), a = lim((z.idade ?? 1) * 4) * lim(z.t * 2.2), r = z.r * (.5 + .5 * a), g_ = c.globalAlpha; c.globalAlpha = g_ * a; let ok = true;
  if (z.tipo == 'fogo') for (let i = 0; i < 4; i++) pinta2.chama(c, z.x + Math.cos(i * 2.2 + f) * r * .5, z.y + Math.sin(i * 2.2 + f) * r * .35, r * .3, r * .9, q, f + i);
  else if (z.tipo == 'gelo') { c.globalAlpha = g_ * a * .5; pinta2.poca(c, z.x, z.y, r, 0, TONS.gelo); c.globalAlpha = g_ * a; for (let i = 0; i < 6; i++) pinta2.espinho(c, z.x + Math.cos(i * 1.05 + f) * r * .8, z.y + Math.sin(i * 1.05 + f) * r * .5, 6, r * .35, 0); }
  else if (z.tipo == 'eletrico') { pinta2.anel(c, z.x, z.y, r, 3, TONS.raio[2]); for (let i = 0; i < 3; i++) { const s = Math.floor(q * 12) + i * 7, b = sorteado(s) * TAU; pinta2.raio(c, z.x + Math.cos(b) * r * .8, z.y + Math.sin(b) * r * .5, z.x - Math.cos(b + 1) * r * .7, z.y - Math.sin(b + 1) * r * .45, 2.4, s, 1); } }
  else if (z.tipo == 'poca') pinta2.poca(c, z.x, z.y, r, q);
  else if (z.tipo == 'nuvem') for (let i = 0; i < 3; i++) pinta2.nuvem(c, z.x + Math.cos(q * .5 + i * 2.1 + f) * r * .35, z.y - 6 + Math.sin(q * .6 + i * 2.1) * r * .2, r * .72 * pulsa(q + i, 1.6, .07), q, f + i, TONS.veneno, .75);
  else if (z.tipo == 'tornado' || z.tipo == 'redemoinho') { const T = z.tipo == 'tornado' ? TONS.gelo : TONS.veneno; for (let i = 0; i < 60; i++) { const k = (i / 60 + q * .25) % 1, b = i * 1.9 + q * 6, w = r * (.22 + k * .8); pinta2.B(c, z.x + Math.cos(b) * w, z.y - k * r * 2.1 + Math.sin(b) * w * .35, 5, 4, T[1 + i % 4]); } }
  else ok = false; c.globalAlpha = g_; return ok;
}
function pintarProjetil2D(c, p, q) {
  const a = Math.atan2(p.vy, p.vx), e = p.sec ? .6 : 1, x = p.x, y = p.y - 14, T = TONS[p.e]; for (let i = 7; i > 0; i--) { const s = (9 - i) * e; pinta2.B(c, x - Math.cos(a) * i * 5 * e - s / 2 + Math.sin(q * 20 + i * 2) * 2, y - Math.sin(a) * i * 5 * e - s / 2 + Math.cos(q * 17 + i) * 2, s, s, T[lim(4 - (i >> 1), 0, 4)]); }
  if (p.e == 'gelo') { c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); pinta2.espinho(c, 0, 14 * e, 9 * e, 30 * e, 0); c.restore(); } else { pinta2.B(c, x - 7 * e, y - 7 * e, 14 * e, 14 * e, T[2]); pinta2.B(c, x - 5 * e, y - 5 * e, 9 * e, 9 * e, T[3]); pinta2.B(c, x - 3 * e, y - 3 * e, 5 * e, 5 * e, T[4]); }
}
const pintarEfeito2D = (c, f, q) => EFEITOS2D[f.arte] && EFEITOS2D[f.arte](c, f, lim(1 - f.t / f.tt), q);
