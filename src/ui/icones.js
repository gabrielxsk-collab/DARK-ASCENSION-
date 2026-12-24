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
  elo: ['.aaa......', 'a...a.....', 'a...a.....', '.aaaab....', '...abbb...', '....baaaa.', '.....a...a', '.....a...a', '......aaa.', '..........'],
  folha: ['.......aa.', '.....aaaa.', '...aabaaa.', '..aabaaaa.', '.aabaaaa..', '.abaaaaa..', '.baaaaa...', 'bbaaa.....', 'b.........', '..........'],
  bau: ['..........', '..aaaaaa..', '.abbbbbba.', 'abbbbbbbba', 'aaaaccaaaa', 'abbbccbbba', 'abbbbbbbba', 'abbbbbbbba', 'aaaaaaaaaa', '..........'],
  interroga: ['...aaaa...', '..aa..aa..', '..aa..aa..', '......aa..', '.....aa...', '....aa....', '....aa....', '..........', '....aa....', '....aa....'],
  cadeado: ['...aaaa...', '..a....a..', '..a....a..', '.bbbbbbbb.', '.bbbbbbbb.', '.bbbccbbb.', '.bbbccbbb.', '.bbbbbbbb.', '.bbbbbbbb.', '..........'],
};
const CORES_ICONE = {
  raio: ['#3f9bff', '#e2fbff'], fogo: ['#e8480f', '#ff9a2e', '#ffe890'], gelo: ['#6fd8ff', '#c8f2ff', '#ffffff'], veneno: ['#e59af0', '#ffffff', '#2c1036'], espada: ['#8d86a8', '#e4e0f4', '#b8893a', '#7a4a2a'], tempo: ['#8d86a8', '#ffd76a', '#b8893a'],
  olho: ['#8d5cc8', '#efe6ff', '#2ff0e0'], area: ['#5aa8ff', '#9fd0ff', '#ffffff'], coracao: ['#d63a55', '#ffb0bd'], bota: ['#a8743f', '#d6a368', '#5a3a22'], prisma: ['#8d5cc8', '#5aa8ff', '#ffffff'], moeda: ['#b8791c', '#ffd23c', '#fff0a8'],
  livro: ['#5a2d7a', '#7a4bb0', '#e8b84a', '#e8dcc0'], caveira: ['#d8d3cf', '#ffffff', '#1c1626'], escudo: ['#4a62a8', '#7a9ae0', '#e4ecff'], chama: ['#e8480f', '#ff9a2e', '#ffe890', '#6a4426'], coroa: ['#b8791c', '#ffd23c', '#d63a55'], elo: ['#8a7f96', '#b9b3c9'],
  folha: ['#4f9a4a', '#b6ff8c'], bau: ['#5a3a22', '#96643a', '#ffd23c'], interroga: ['#c79bff'], cadeado: ['#8d86a8', '#b8791c', '#2a1c08'],
};
function icone(c, nome, x = 0, y = 0, esc = 1, cor) { const m = ICONES[nome] || ICONES.interroga, p = CORES_ICONE[nome] || ['#fff']; m.forEach((l, j) => [...l].forEach((ch, i) => { if (ch == '.') return; c.fillStyle = cor || p['abcd'.indexOf(ch)] || p[0]; c.fillRect(x + i * esc, y + j * esc, esc, esc); })); }
const iconesProntos = {};
function iconeURL(nome) { if (ATLAS_POS[nome]) { if (!atlasPronto) return iconeURL(elementoDaArte(nome)); if (!iconesProntos[nome]) { const a = document.createElement('canvas'), p = ATLAS_POS[nome], k = 96 / Math.max(p[2], p[3]); a.width = a.height = 96; a.getContext('2d').drawImage(atlas, ...p, 48 - p[2] * k / 2, 48 - p[3] * k / 2, p[2] * k, p[3] * k); iconesProntos[nome] = a.toDataURL(); } return iconesProntos[nome]; }
  if (iconesProntos[nome]) return iconesProntos[nome]; const a = document.createElement('canvas'); a.width = a.height = 10; icone(a.getContext('2d'), nome); return iconesProntos[nome] = a.toDataURL(); }
const img = (nome, alt = '') => `<img class="px${ATLAS_POS[nome] ? ' arte' : ''}" src="${iconeURL(nome)}" alt="${alt}">`;
// prévia da escolha inicial: passa pelas cinco habilidades da magia, com os mesmos desenhos do jogo
const PREVIA = {
  raio: [['descarga'], ['feixe'], ['estrela', 38], ['eletrico', 30], ['coluna_raio', 32]], fogo: [['tiro', 0, 'explosao_fogo'], ['coluna_fogo', 24], ['explosao_fogo', 42], ['meteoro', 28], ['corte', 34]],
  gelo: [['tiro', 0, 'anel_gelo'], ['espinhos_gelo', 34], ['tornado', 28], ['prisao', 16], ['cristais', 34]], veneno: [['tiro', 0, 'respingo'], ['poca', 34], ['explosao_veneno', 40], ['espinhos_veneno', 26], ['redemoinho', 34]] };
function previa(tela, e, legenda) {
  const c = tela.getContext('2d'), alvo = [104, 104], hx = 28, D = 1.7; let ini = null, qual = -1;
  const fig = (id, x, pe) => { const q = MOD.sprite(id); c.imageSmoothingEnabled = false; c.drawImage(q.c, x + q.x * 1.5, pe - q.pe * 1.5, q.c.width * 1.5, q.c.height * 1.5); c.imageSmoothingEnabled = true; };
  (function quadro(ms) { if (!tela.isConnected) return; requestAnimationFrame(quadro); if (ms == null) return; ini ??= ms; const s = (ms - ini) / 1000, i = Math.floor(s / D) % 5, k = lim((s % D) / (D * .86)), [nome, r, fim] = PREVIA[e][i]; if (i != qual) { qual = i; legenda.textContent = HABILIDADES[e][i].nome; }
    for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { c.fillStyle = (a + b) % 2 ? '#1d1a2b' : '#232033'; c.fillRect(a * 24, b * 24, 24, 24); }
    fig('heroi', hx, 116); fig('zumbi', alvo[0], 116); const f = { x: alvo[0], y: 114, r: r || 30, k: .62, s: 7, t: 1 - k, tt: 1 }; let l = [];
    if (nome == 'tiro') { const m = lim(k / .4); l = m < 1 ? quadrosProjetil({ e, x: hx + 14 + (alvo[0] - hx - 14) * m, y: 104, vx: 1, vy: 0 }) : EFEITOS[fim](f, (k - .4) / .6, s); }
    else if (nome == 'feixe') l = EFEITOS.feixe({ ...f, x: hx + 10, y: 104, x2: 144, y2: 104 }, k, s); else if (nome == 'corte') l = EFEITOS.corte({ ...f, x: hx, y: 108, ang: 0, alc: 100 }, k, s);
    else if (EFEITOS[nome]) l = EFEITOS[nome](f, k, s); else l = quadrosZona({ tipo: nome, x: f.x, y: f.y, r, t: (1 - k) * 2, idade: k * 1.6, f: 3 }, s);
    if (k < 1) for (const o of l) pintarQuadro(c, o); })();
}
