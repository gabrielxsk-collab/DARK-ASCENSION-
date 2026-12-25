// ===== Ícones em pixel art 10x10 (desenhados em código) e prévias das magias =====
const ICONES = {
  raio: ['.....aa...', '....aab...', '...aab....', '..aab.....', '.aaaaaaa..', '....aab...', '...aab....', '..aab.....', '..ab......', '..b.......'],
  fogo: ['....a.....', '....aa....', '...aaa.a..', '..aaaaaa..', '..aabbaaa.', '.aabbbbaa.', '.aabccbaa.', '.aabccbaa.', '..abccba..', '...aaaa...'],
  gelo: ['....a.....', '.a..a..a..', '..a.a.a...', '...aba....', 'aaabcbaaa.', '...aba....', '..a.a.a...', '.a..a..a..', '....a.....', '..........'],
  veneno: ['..aaaaaa..', '.aabbaaaa.', '.abaaaaaa.', '.accaacca.', '.accaacca.', '.aaaccaaa.', '..aaaaaa..', '..a.aa.a..', '..a.aa.a..', '..........'],
  espada: ['........aa', '.......abb', '......abb.', '.....abb..', '....abb...', '.c.abb....', '..cbb.....', '..cc......', '.d..c.....', 'd.........'],
  tempo: ['.cccccccc.', '..abbbba..', '..aabbaa..', '...aaaa...', '....aa....', '....ba....', '...a..a...', '..a.bb.a..', '..abbbba..', '.cccccccc.'],
  olho: ['..........', '...aaaa...', '.aabbbbaa.', 'aabbccbbaa', 'abbccccbba', 'abbccccbba', 'aabbccbbaa', '.aabbbbaa.', '...aaaa...', '..........'],
  area: ['...aaaa...', '.aa....aa.', '.a......a.', 'a...bb...a', 'a..bccb..a', 'a..bccb..a', 'a...bb...a', '.a......a.', '.aa....aa.', '...aaaa...'],
  coracao: ['..........', '.aa....aa.', 'abba..aaaa', 'abaaaaaaaa', 'aaaaaaaaaa', '.aaaaaaaa.', '..aaaaaa..', '...aaaa...', '....aa....', '..........'],
  bota: ['...aaaa...', '...aaaa...', '...abaa...', '...abaa...', '...abaa...', '...abaaaa.', '...aaaaaaa', '...aaaaaaa', '...ccccccc', '...cc...cc'],
  prisma: ['....aa....', '...abba...', '..abccba..', '.abccccba.', 'abcccccba.', '.abccccba.', '..abccba..', '...abba...', '....aa....', '..........'],
  moeda: ['..........', '...aaaa...', '..abbbba..', '.abbccbba.', '.abcbbbba.', '.abcbbbba.', '.abbccbba.', '..abbbba..', '...aaaa...', '..........'],
  livro: ['.aaaaaaaa.', '.abbbbbba.', '.abccccba.', '.abcbbcba.', '.abccccba.', '.abbbbbba.', '.abbbbbba.', '.aaaaaaaa.', '.adddddda.', '.aaaaaaaa.'],
  caveira: ['..aaaaaa..', '.aaaaaaaa.', '.accaacca.', '.accaacca.', '.aaaaaaaa.', '..aaccaa..', '...aaaa...', '...a.a.a..', '..........', '..........'],
  escudo: ['.aaaaaaaa.', '.abbbbbba.', '.abbccbba.', '.abccccba.', '.abbccbba.', '.abbccbba.', '..abbbba..', '...abba...', '....aa....', '..........'],
  chama: ['....a.....', '...aa.....', '...aba....', '..abba.a..', '..abbbaa..', '.abbcbba..', '.abccbba..', '..abcba...', '.dddddddd.', '..d.dd.d..'],
  coroa: ['..........', 'a...aa...a', 'aa..aa..aa', 'aba.aa.aba', 'abbaaaabba', 'abbbbbbbba', 'acbbccbbca', 'aaaaaaaaaa', '..........', '..........'],
  trofeu: ['.aaaaaaaa.', 'b.abbbba.b', 'b.abccba.b', '.babccbab.', '..abccba..', '...abba...', '....aa....', '....aa....', '...dddd...', '..dddddd..'],
  amigos: ['..aa......', '.aaaa.bb..', '.aaaabbbb.', '..aa.bbbb.', '......bb..', '.aaaa.....', 'aaaaabbbb.', 'aaaaabbbbb', 'aaaaabbbbb', '..........'],
  elo: ['.aaa......', 'a...a.....', 'a...a.....', '.aaaab....', '...abbb...', '....baaaa.', '.....a...a', '.....a...a', '......aaa.', '..........'],
  folha: ['.......aa.', '.....aaaa.', '...aabaaa.', '..aabaaaa.', '.aabaaaa..', '.abaaaaa..', '.baaaaa...', 'bbaaa.....', 'b.........', '..........'],
  bau: ['..........', '..aaaaaa..', '.abbbbbba.', 'abbbbbbbba', 'aaaaccaaaa', 'abbbccbbba', 'abbbbbbbba', 'abbbbbbbba', 'aaaaaaaaaa', '..........'],
  interroga: ['...aaaa...', '..aa..aa..', '..aa..aa..', '......aa..', '.....aa...', '....aa....', '....aa....', '..........', '....aa....', '....aa....'],
  cadeado: ['...aaaa...', '..a....a..', '..a....a..', '.bbbbbbbb.', '.bbbbbbbb.', '.bbbccbbb.', '.bbbccbbb.', '.bbbbbbbb.', '.bbbbbbbb.', '..........'],
};
const CORES_ICONE = {
  raio: ['#3f9bff', '#e2fbff'], fogo: ['#e8480f', '#ff9a2e', '#ffe890'], gelo: ['#6fd8ff', '#c8f2ff', '#ffffff'], veneno: ['#e59af0', '#ffffff', '#2c1036'], espada: ['#8d86a8', '#e4e0f4', '#b8893a', '#7a4a2a'], tempo: ['#8d86a8', '#ffd76a', '#b8893a'],
  olho: ['#8d5cc8', '#efe6ff', '#2ff0e0'], area: ['#5aa8ff', '#9fd0ff', '#ffffff'], coracao: ['#d63a55', '#ffb0bd'], bota: ['#a8743f', '#d6a368', '#5a3a22'], prisma: ['#8d5cc8', '#5aa8ff', '#ffffff'], moeda: ['#b8791c', '#ffd23c', '#fff0a8'],
  livro: ['#5a2d7a', '#7a4bb0', '#e8b84a', '#e8dcc0'], caveira: ['#d8d3cf', '#ffffff', '#1c1626'], escudo: ['#4a62a8', '#7a9ae0', '#e4ecff'], chama: ['#e8480f', '#ff9a2e', '#ffe890', '#6a4426'], coroa: ['#b8791c', '#ffd23c', '#d63a55'], trofeu: ['#b8791c', '#ffd23c', '#fff6c8', '#6a4426'], amigos: ['#2ff0e0', '#c06bff'], elo: ['#8a7f96', '#b9b3c9'],
  folha: ['#4f9a4a', '#b6ff8c'], bau: ['#5a3a22', '#96643a', '#ffd23c'], interroga: ['#c79bff'], cadeado: ['#8d86a8', '#b8791c', '#2a1c08'],
};
function icone(c, nome, x = 0, y = 0, esc = 1, cor) { const m = ICONES[nome] || ICONES.interroga, p = CORES_ICONE[nome] || ['#fff']; m.forEach((l, j) => [...l].forEach((ch, i) => { if (ch == '.') return; c.fillStyle = cor || p['abcd'.indexOf(ch)] || p[0]; c.fillRect(x + i * esc, y + j * esc, esc, esc); })); }
// cada habilidade tem um ícone desenhado pelo mesmo código dos efeitos, em pontos grandes
const DESENHO_ICONE = {
  raio_1: ['descarga', .1, { x: 24, y: 40, k: .3 }], raio_2: ['feixe', .1, { x: 3, y: 50, x2: 45, y2: 26 }], raio_3: ['estrela', .4, { x: 24, y: 25, r: 21 }], raio_4: ['eletrico', 0, { x: 24, y: 26, r: 20 }], raio_5: ['coluna_raio', .2, { x: 24, y: 42, r: 17 }],
  fogo_1: ['tiro', 0, { x: 33, y: 29, vx: .8, vy: .6 }], fogo_2: ['coluna_fogo', .6, { x: 24, y: 43, r: 14 }], fogo_3: ['explosao_fogo', .3, { x: 24, y: 31, r: 23 }], fogo_4: ['meteoro', .5, { x: 18, y: 40, r: 26 }], fogo_5: ['corte', .3, { x: -4, y: 34, r: 34, ang: 0, alc: 24 }],
  gelo_1: ['tiro', 0, { x: 30, y: 31, vx: .8, vy: .6 }], gelo_2: ['espinhos_gelo', .4, { x: 24, y: 42, r: 23 }], gelo_3: ['tornado', 0, { x: 24, y: 41, r: 18 }], gelo_4: ['prisao', .4, { x: 24, y: 38, r: 13 }], gelo_5: ['cristais', .4, { x: 24, y: 42, r: 20 }],
  veneno_1: ['tiro', 0, { x: 33, y: 29, vx: .8, vy: .6 }], veneno_2: ['poca', 0, { x: 24, y: 27, r: 22 }], veneno_3: ['explosao_veneno', .3, { x: 24, y: 31, r: 23 }], veneno_4: ['espinhos_veneno', .4, { x: 24, y: 42, r: 21 }], veneno_5: ['redemoinho', 0, { x: 24, y: 41, r: 18 }] };
const ehHabilidade = nome => !!DESENHO_ICONE[nome];
const iconesProntos = {};
function iconeURL(nome) {
  if (iconesProntos[nome]) return iconesProntos[nome]; const a = document.createElement('canvas'), d = DESENHO_ICONE[nome]; a.width = a.height = d ? 48 : 10; const c = a.getContext('2d');
  if (!d) icone(c, nome); else { const [tipo, k, o] = d, e = nome.split('_')[0], f = { s: 7, k: .62, ...o }; if (tipo == 'tiro') pintarProjetil2D(c, { e, ...o }, 1); else if (EFEITOS2D[tipo]) EFEITOS2D[tipo](c, f, k, 1.3); else pintarZona2D(c, { tipo, idade: 1, t: 2, f: 3, ...o }, 1.3); }
  return iconesProntos[nome] = a.toDataURL();
}
const img = (nome, alt = '') => `<img class="px${ehHabilidade(nome) ? ' arte' : ''}" src="${iconeURL(nome)}" alt="${alt}">`;
// prévia da escolha inicial: passa pelas cinco habilidades da magia
const PREVIA = {
  raio: [['descarga'], ['feixe'], ['estrela', 38], ['eletrico', 30], ['coluna_raio', 32]], fogo: [['tiro', 0, 'explosao_fogo'], ['coluna_fogo', 24], ['explosao_fogo', 42], ['meteoro', 28], ['corte', 34]],
  gelo: [['tiro', 0, 'anel_gelo'], ['espinhos_gelo', 34], ['tornado', 28], ['prisao', 16], ['cristais', 34]], veneno: [['tiro', 0, 'respingo'], ['poca', 34], ['explosao_veneno', 40], ['espinhos_veneno', 26], ['redemoinho', 34]] };
function previa(tela, e, legenda) {
  const c = tela.getContext('2d'), alvo = [104, 104], hx = 28, D = 1.7; let ini = null, qual = -1; c.imageSmoothingEnabled = false;
  const fig = (id, x, pe) => { const q = MOD.sprite(id); c.drawImage(q.c, x + q.x * 1.5, pe - q.pe * 1.5, q.c.width * 1.5, q.c.height * 1.5); };
  (function quadro(ms) { if (!tela.isConnected) return; requestAnimationFrame(quadro); if (ms == null) return; ini ??= ms; const s = (ms - ini) / 1000, i = Math.floor(s / D) % 5, k = lim((s % D) / (D * .86)), [nome, r, fim] = PREVIA[e][i]; if (i != qual) { qual = i; legenda.textContent = HABILIDADES[e][i].nome; }
    for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { c.fillStyle = (a + b) % 2 ? '#1d1a2b' : '#232033'; c.fillRect(a * 24, b * 24, 24, 24); }
    fig('heroi', hx, 116); fig('zumbi', alvo[0], 116); if (k >= 1) return; const f = { x: alvo[0], y: 114, r: r || 30, k: .62, s: 7 };
    if (nome == 'tiro') { const m = lim(k / .4); if (m < 1) pintarProjetil2D(c, { e, x: hx + 14 + (alvo[0] - hx - 14) * m, y: 110, vx: 1, vy: 0 }, s); else EFEITOS2D[fim](c, f, (k - .4) / .6, s); }
    else if (nome == 'feixe') EFEITOS2D.feixe(c, { ...f, x: hx + 10, y: 110, x2: 144, y2: 110 }, k, s); else if (nome == 'corte') EFEITOS2D.corte(c, { ...f, x: hx, y: 114, ang: 0, alc: 100 }, k, s);
    else if (EFEITOS2D[nome]) EFEITOS2D[nome](c, f, k, s); else pintarZona2D(c, { tipo: nome, x: f.x, y: f.y, r, t: (1 - k) * 2, idade: k * 1.6, f: 3 }, s); })();
}
