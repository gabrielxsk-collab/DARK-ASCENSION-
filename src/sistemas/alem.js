// ===== Além do Eclipse: andares 11 em diante =====
const alemDoEclipse = (n = TORRE.n, p = P) => !!p && !p.modo && n > CONFIG.andares;
// bioma e chefes de cada andar saem da semente da partida: quem sai e continua encontra os mesmos
function planoAlem(n, p = P) {
  const c = CONFIG.alem, duplo = n % c.duplo == 0;
  return comSemente(`${p.semAlem || 'eclipse'}|${n}`, () => ({ b: N_BIOMAS + (Math.random() * N_BIOMAS | 0), chefes: embaralhar(Object.keys(CHEFES)).slice(0, duplo ? 2 : 1), duplo }));
}
const chefesDaSala = tipo => alemDoEclipse() ? planoAlem(TORRE.n).chefes : [BIOMAS[TORRE.b][tipo]];
// depois do andar 10 a força cresce em outro ritmo, porque as cartas também já rendem menos
const crescer = (base, n, alem) => Math.pow(base, Math.min(n, CONFIG.andares) - 1) * Math.pow(alem, Math.max(0, n - CONFIG.andares));
const danoAlem = () => Math.pow(CONFIG.alem.dano, Math.max(0, TORRE.n - CONFIG.andares));
const andarHorda = () => TORRE.n > CONFIG.andares ? CONFIG.andares + (TORRE.n - CONFIG.andares) * CONFIG.alem.horda : TORRE.n;
function irAlem() { P.fechada = null; P.semAlem = P.semAlem || String(Math.random()).slice(2); salvarRun(); resume(); abrirSaidas(); }
// cada portal oferece uma lei diferente, com uma dádiva diferente
function portaisAlem(cx, cy, escada) {
  const leis = embaralhar(Object.keys(REGRAS).filter(k => REGRAS[k].lei && !(REGRAS[k].unica && (P.regras || []).includes(k)))), dad = embaralhar(Object.keys(DADIVAS));
  return [0, 1].map(i => ({ x: cx + (i ? 130 : -130), y: cy, dif: !!i, escada, lei: leis[i], dadiva: dad[i] }));
}
function aceitarLei(q) { P.regras = [...(P.regras || []), q.lei]; if (!P.semAlem) P.semAlem = String(Math.random()).slice(2); DADIVAS[q.dadiva].f(); }
// recorde da torre: o andar mais alto em que já se pisou, e como
function registrarTorre() { if (P.modo || cena != 'jogo') return; const q = DES.torre; if (TORRE.n > q.andar || TORRE.n == q.andar && !q.tempo) { DES.torre = { andar: TORRE.n, tempo: Math.round(t), nivel: P.lv, magia: P.afin || '' }; salvarDes(); return true; } }
const leisAtivas = () => { const c = {}; for (const id of (P.regras || [])) if (REGRAS[id].lei) c[id] = (c[id] || 0) + 1; return Object.entries(c); };
