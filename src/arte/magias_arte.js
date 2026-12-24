// ===== Efeitos das magias recortados da imagem de referência (src/arte/recortar.py) =====
// Regras só dizem "efeito X aqui"; estas funções dizem quais desenhos aparecem em cada instante.
// O 3D e o 2D consomem a mesma lista de quadros: { arte, x, y, z, h, ... }
const atlas = document.createElement('canvas'); atlas.width = 2048; atlas.height = 1024; let atlasPronto = false; const aoCarregarAtlas = [];
{ const i = new Image(); i.onload = () => { atlas.getContext('2d').drawImage(i, 0, 0); atlasPronto = true; for (const f of aoCarregarAtlas) f(); }; i.src = ATLAS_SRC; }
const ESTILO = { raio: 2, fogo: 1, gelo: 3, veneno: 4 };                       // como cada elemento se mexe (ver o shader em lote3d.js)
const chega = (k, ate = .15) => { const q = lim(k / ate); return q * (1.7 - .7 * q); };   // cresce rápido e assenta
const some = (k, de) => lim((k - de) / (1 - de)), pulsa = (q, v, a) => 1 + Math.sin(q * v) * a, sorteado = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
const luzChao = (x, y, r, cor, a = 1) => ({ brilho: 1, chao: 1, x, y, z: 3, h: r * 2, cor, a });
const quadroRaio = (q, s) => 'raio' + (1 + Math.floor(sorteado(Math.floor(q * 18) + s) * 5));
const EFEITOS = {
  // --- raios ---
  descarga: (f, k, q) => [luzChao(f.x, f.y, 60, '#2f7dff', 1 - k), { arte: f.forte ? 'raioColuna' : quadroRaio(q, f.s), x: f.x, y: f.y, h: (f.forte ? 190 : 150) * f.k, desce: chega(k, .12), dis: some(k, .55), luz: 1.5 - k * .6, vira: f.s % 2 > 1 }],
  feixe: (f, k, q) => { const l = Math.hypot(f.x2 - f.x, f.y2 - f.y), n = Math.max(1, Math.round(l / 115)), sai = []; for (let i = 0; i < n; i++) { if (i / n > k * 6) break; const a = i / n, b = (i + 1.08) / n; sai.push({ arte: 'raioLado', de: [f.x + (f.x2 - f.x) * a, f.y + (f.y2 - f.y) * a], ate: [f.x + (f.x2 - f.x) * b, f.y + (f.y2 - f.y) * b], z: 22, h: (f.fino ? 30 : 62) * (1 - some(k, .5) * .6), dis: some(k, .45), luz: 1.6 - k * .7, vira: sorteado(Math.floor(q * 16) + i * 3 + f.s) > .5, cor: f.c }); } return sai; },
  estrela: (f, k) => k < .3 ? [{ arte: 'raioJaula', x: f.x, y: f.y, h: f.r * 1.3 * chega(k, .2), luz: 1.2 }] : [luzChao(f.x, f.y, f.r * 1.3, '#3f8cff', 1 - k), { arte: 'raioEstrela', x: f.x, y: f.y, z: 8, h: f.r * 2.15 * chega(k - .3, .16), dis: some(k, .62), luz: 1.7 - k }],
  coluna_raio: (f, k) => [luzChao(f.x, f.y, f.r * 1.6, '#5a7dff', 1 - k), { arte: 'raioColuna', x: f.x, y: f.y, h: f.r * 2.9, desce: chega(k, .1), dis: some(k, .6), luz: 1.7 - k * .7 }],
  jaula: (f, k) => [{ arte: 'raioJaula', x: f.x, y: f.y, h: f.r * 3.4, dis: some(k, .6), a: .9 }],
  // --- fogo ---
  coluna_fogo: (f, k) => k < .3 ? [luzChao(f.x, f.y, f.r * 1.5, '#ff5a10', k * 3), { arte: 'fogoAnel', x: f.x, y: f.y, h: f.r * 1.1, sobe: chega(k, .2), a: .9 }] : [luzChao(f.x, f.y, f.r * 1.8, '#ff6a10', 1 - k), { arte: 'fogoAnel', x: f.x, y: f.y, h: f.r * 1.3, dis: some(k, .6) }, { arte: 'fogoColuna', x: f.x, y: f.y, h: f.r * 3.3, sobe: chega(k - .3, .16), dis: some(k, .72), luz: 1.35 - k * .3 }],
  explosao_fogo: (f, k) => [luzChao(f.x, f.y, f.r * 1.7, '#ff6a10', 1 - k), { arte: 'fogoExplosao', x: f.x, y: f.y, h: f.r * 1.75 * chega(k, .16), dis: some(k, .34) * 1.2, luz: 1.6 - k }, ...(k > .22 && f.r > 45 ? [{ arte: 'fogoFumaca', x: f.x, y: f.y, h: f.r * (1.8 + k * .5), dis: some(k, .5), a: lim((k - .22) * 5) }] : [])],
  meteoro: (f, k) => { const n = lim(k / .55); return k < .55 ? [luzChao(f.x, f.y, f.r * (.4 + n), '#ff3a10', .35 + n * .5), { arte: ['fogoMet1', 'fogoMet2', 'fogoMet3'][f.s % 3 | 0], x: f.x, y: f.y, z: (1 - n) * 330, h: f.r * 2.4, luz: 1.2 }] : EFEITOS.explosao_fogo(f, (k - .55) / .45); },
  chuva: (f, k) => [{ arte: 'fogoTiros', x: f.x + (.5 - k) * -260, y: f.y, z: 260 - k * 190, h: 130, a: 1 - some(k, .7) }],
  corte: (f, k) => { const d = 20 + chega(k, .7) * f.alc * .6; return [luzChao(f.x + Math.cos(f.ang) * d, f.y + Math.sin(f.ang) * d, f.r, '#ff5a10', 1 - k), { arte: 'fogoCorte', x: f.x + Math.cos(f.ang) * d, y: f.y + Math.sin(f.ang) * d, z: 18, meio: 1, h: f.r * 2 * (.6 + chega(k, .3) * .4), gira: f.ang, dis: some(k, .5), luz: 1.4 - k * .3 }]; },
  // --- gelo ---
  espinhos_gelo: (f, k) => [luzChao(f.x, f.y, f.r * 1.4, '#2f9dff', 1 - k), { arte: f.fim ? 'geloAnel' : 'geloCampo', x: f.x, y: f.y, h: f.r * (f.fim ? 1.9 : 1.6), sobe: chega(k, .1), dis: some(k, .7), luz: 1.5 - k * .6, vira: f.s % 2 > 1 }],
  anel_gelo: (f, k) => [luzChao(f.x, f.y, f.r * 1.5, '#2f9dff', 1 - k), { arte: 'geloAnel', x: f.x, y: f.y, h: f.r * 1.75, sobe: chega(k, .2), dis: some(k, .5), luz: 1.6 - k * .7 }],
  cristais: (f, k) => k < .6 ? [luzChao(f.x, f.y, f.r * 1.6, '#2f9dff', .9), { arte: 'geloCristal', x: f.x, y: f.y, h: f.r * 2.5, sobe: chega(k, .12), luz: 1.5 - k * .6 }] : EFEITOS.estilhaco(f, (k - .6) / .4),
  estilhaco: (f, k) => [luzChao(f.x, f.y, f.r * 1.6, '#7fd0ff', 1 - k), { arte: 'geloExplosao', x: f.x, y: f.y, h: f.r * (1.9 + k * .7), dis: some(k, .25), luz: 1.7 - k * .7 }],
  prisao: (f, k) => [luzChao(f.x, f.y, f.r * 2.4, '#2f9dff', .8 * (1 - some(k, .8))), { arte: 'geloPrisao', x: f.x, y: f.y, h: f.r * 5, sobe: chega(k, .1), dis: some(k, .86), luz: 1.4 - lim(k * 3) * .35, a: .93 }],
  // --- veneno ---
  explosao_veneno: (f, k) => [luzChao(f.x, f.y, f.r * 1.6, '#4fd010', 1 - k), { arte: 'venExplosao', x: f.x, y: f.y, h: f.r * 2.05 * chega(k, .16), dis: some(k, .45), luz: 1.5 - k * .7 }, ...(k > .3 ? [{ arte: 'venCaveira', x: f.x, y: f.y, z: 10 + k * 34, h: f.r * 1.3, a: (1 - k) * .9 }] : [])],
  espinhos_veneno: (f, k) => [luzChao(f.x, f.y, f.r * 1.6, '#4fd010', 1 - k), { arte: 'venEspinhos', x: f.x, y: f.y, h: f.r * 3.4, sobe: chega(k, .12), dis: some(k, .68), luz: 1.4 - k * .5 }],
  respingo: (f, k) => [{ arte: 'venMonte', x: f.x, y: f.y, h: f.r * 1.4 * chega(k, .2), dis: some(k, .4) }],
};
function quadrosEfeito(f, q) { return EFEITOS[f.arte](f, lim(1 - f.t / f.tt), q); }
function efeito(arte, x, y, op = {}) { if (fx.length > 220) return; const t_ = op.t || .5; fx.push({ arte, x, y, r: 40, k: 1, s: Math.random() * 97, ...op, t: t_, tt: t_ }); }
// áreas que ficam no chão
function quadrosZona(z, q) {
  const f = z.f ?? (z.f = Math.random() * 50), nasce = lim((z.idade ?? 1) * 4), fim = lim(1 - z.t * 2.2), a = q + f;
  if (z.tipo == 'fogo') return [luzChao(z.x, z.y, z.r * 1.5, '#d8460a', .8 * (1 - fim)), { arte: 'fogoAnel', x: z.x, y: z.y, h: z.r * 1.45 * pulsa(a, 7, .04), sobe: nasce, dis: fim }];
  if (z.tipo == 'gelo') return [luzChao(z.x, z.y, z.r * 1.25, '#2f8fdf', .7 * (1 - fim)), { arte: 'geloAnel', x: z.x, y: z.y, h: z.r * 1.25, sobe: nasce, dis: fim, a: .85 }];
  if (z.tipo == 'eletrico') return [luzChao(z.x, z.y, z.r * 1.3, '#2f6dff', (.7 + sorteado(Math.floor(a * 14)) * .4) * (1 - fim)), { arte: 'raioAnel', x: z.x, y: z.y, h: z.r * 2.7, sobe: nasce, dis: fim, luz: 1 + sorteado(Math.floor(a * 16)) * .5 }, ...(Math.floor(a * 5) % 2 ? [{ arte: quadroRaio(a, 3), x: z.x + Math.cos(Math.floor(a * 5) * 2.4) * z.r * .7, y: z.y + Math.sin(Math.floor(a * 5) * 2.4) * z.r * .55, h: 84, a: .9 * (1 - fim), luz: 1.4 }] : [])];
  if (z.tipo == 'poca') return [luzChao(z.x, z.y, z.r * 1.3, '#3fae10', .7 * (1 - fim)), { arte: 'venPoca', x: z.x, y: z.y, h: z.r * 1.95 * pulsa(a, 3, .025), sobe: nasce, dis: fim }];
  if (z.tipo == 'nuvem') return [luzChao(z.x, z.y, z.r * 1.2, '#2f7a10', .6 * (1 - fim)), { arte: z.r > 40 ? 'venNuvem' : 'venMonte', x: z.x, y: z.y, z: 4 + Math.sin(a * 2) * 3, h: z.r * (z.r > 40 ? 1.9 : 1.5) * nasce * pulsa(a, 2.6, .05), dis: fim, a: .82, vira: f % 2 > 1 }];
  if (z.tipo == 'tornado') { const s = [luzChao(z.x, z.y, z.r * 1.3, '#2f9dff', .8 * (1 - fim)), { arte: 'geloTornado', x: z.x, y: z.y, h: z.r * 2.7, sobe: nasce, dis: fim, estilo: 5, luz: 1.1 }]; for (let i = 0; i < 6; i++) { const b = a * 2.6 + i * 1.05; s.push({ arte: 'geloFloco' + (1 + i % 3), x: z.x + Math.cos(b) * z.r * 1.15, y: z.y + Math.sin(b) * z.r * .9, z: 20 + (i * 23 + a * 40) % 90, meio: 1, h: 15 + i % 3 * 5, giro: a * 2 + i, a: (1 - fim) * nasce }); } return s; }
  if (z.tipo == 'redemoinho') return [luzChao(z.x, z.y, z.r * 1.4, '#3fae10', .8 * (1 - fim)), { arte: 'venTornado', x: z.x, y: z.y, h: z.r * 2.3, sobe: nasce, dis: fim, estilo: 5, luz: 1.15 }];
  return null;
}
// projéteis: o desenho gira para apontar aonde vai. 'aponta' é a direção original no recorte, em graus
const PROJETEIS = { fogo: { arte: 'fogoBola', aponta: 218, h: 46, z: 20, cor: '#ff5a10' }, gelo: { arte: 'geloLanca', aponta: 40, h: 40, z: 20, cor: '#3f9dff' }, veneno: { arte: 'venBola', aponta: 212, h: 42, z: 20, cor: '#4fd010' }, raio: { arte: 'raioJaula', aponta: 90, h: 30, z: 20, cor: '#3f8cff' } };
function quadrosProjetil(p) { const d = PROJETEIS[p.e], k = p.sec ? .6 : 1; return [{ brilho: 1, x: p.x, y: p.y, z: d.z, h: 62 * k, cor: d.cor, a: .55 }, { arte: d.arte, x: p.x, y: p.y, z: d.z, meio: 1, h: d.h * k, voo: Math.atan2(p.vy, p.vx), aponta: d.aponta * Math.PI / 180 }]; }
const elementoDaArte = n => n[0] == 'r' ? 'raio' : n[0] == 'f' ? 'fogo' : n[0] == 'g' ? 'gelo' : 'veneno';
// em 2D (aparelhos sem WebGL e prévias dos menus)
function pintarQuadro(c, o, esc = 1) {
  if (o.brilho || !atlasPronto) return; const p = ATLAS_POS[o.arte]; c.save(); c.globalAlpha *= lim((o.a ?? 1) * (1 - lim(o.dis || 0)));
  if (o.de) { const [x, y] = o.de, dx = o.ate[0] - x, dy = o.ate[1] - y; c.translate(x, y); c.rotate(Math.atan2(dy, dx)); if (o.vira) c.scale(1, -1); c.drawImage(atlas, ...p, 0, -o.h / 2, Math.hypot(dx, dy), o.h); c.restore(); return; }
  const h = o.h * esc, w = h * p[2] / p[3], v = o.sobe != null ? lim(o.sobe) : 1; c.translate(o.x, o.y - (o.z || 0) * .62); if (o.voo != null) c.rotate(o.voo + o.aponta); if (o.gira != null) c.rotate(o.gira); if (o.giro) c.rotate(o.giro); if (o.vira) c.scale(-1, 1);
  if (v > 0) c.drawImage(atlas, p[0], p[1] + p[3] * (1 - v), p[2], p[3] * v, -w / 2, (o.meio ? -h / 2 : -h * .88) + h * (1 - v), w, h * v); c.restore();
}
