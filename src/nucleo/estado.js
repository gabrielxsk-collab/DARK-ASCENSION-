// ===== Estado da partida e utilitários =====
const TAU = Math.PI * 2;
const DEPURAR = /[?&#]debug\b/.test(location.search + location.hash);   // modo de teste: ver ui/depurar.js
const $ = i => document.getElementById(i);
const cv = $('c'), g = cv.getContext('2d'), ov = $('ov'), box = $('box');
let W, H, P = null, S = 430;                 // S = meia largura da sala atual
let en = [], pr = [], hz = [], fx = [], gems = [], zonas = [], marcas = [], ondas = [], ataques = [], arm = [], props = [], objetos = [];
let t = 0, paused = true, keys = {}, joy = null, opts = [], cena = 'titulo', nevoa = 0, tremor = 0;
let salaVersao = 0;                           // muda quando o cenário 3D precisa ser refeito
const faiscas = [];                           // impactos que a camada visual consome
const rnd = a => a[Math.random() * a.length | 0], dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = v => { v = lim(v); return v * v * (3 - 2 * v); };
const entre = (a, b) => a + Math.random() * (b - a);
function sortearPeso(lista, peso) { let x = Math.random() * lista.reduce((s, o) => s + peso(o), 0); for (const o of lista) if ((x -= peso(o)) <= 0) return o; return lista[lista.length - 1]; }
function embaralhar(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
// tamanho único da interface: tudo no HUD e nos controles é múltiplo de --e
let escalaUI = 1, fatorUI = 1; const ajustarUI = () => { escalaUI = lim(.62 + Math.min(W, H) / 1700, .92, 1.3) * fatorUI; document.documentElement.style.setProperty('--e', escalaUI.toFixed(3)); };
// tamanho real da área visível: no iPhone, innerWidth e innerHeight às vezes ainda trazem o valor de antes do giro ou da tela cheia
const sonda = document.createElement('div'); sonda.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none'; document.body.appendChild(sonda);
const comoApp = navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches && !document.fullscreenElement;   // aberto pelo ícone da Tela de Início
function areaVisivel() { const r = sonda.getBoundingClientRect(), w = Math.round(r.width) || innerWidth, h = Math.round(r.height) || innerHeight; return [w, comoApp && innerWidth == w ? Math.max(h, innerHeight) : h]; }
function size() { const [w, h] = areaVisivel(); const d = Math.min(devicePixelRatio || 1, matchMedia('(pointer:coarse)').matches ? 1.5 : 2); /* camada dos números: não precisa da resolução cheia do celular */ W = w; H = h; cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; g.setTransform(d, 0, 0, d, 0, 0); ajustarUI(); }
size();   // quem acompanha giros e tela cheia é ui/tela.js

// atributos somáveis do jogador
const ZERO = { dano: 0, cad: 0, recarga: 0, dur: 0, crit: .05, critDano: .8, area: 0, vida: 0, veloc: 0, proj: 0, regen: 0, roubo: 0, ouro: 0, sorte: 0, sinergia: 0, esquiva: 0, foco: 0 };
function recalcular() {
  const s = { ...ZERO };
  for (const m of P.mods) if (!m.so || m.so == TORRE.n) for (const k in m) if (k != 'so') s[k] = (s[k] || 0) + m[k];
  s.recarga = Math.min(.5, s.recarga); s.veloc = lim(s.veloc, CONFIG.jogador.velocMin, CONFIG.jogador.velocMax); P.st = s;
  P.max = Math.max(40, CONFIG.jogador.vida + s.vida); P.hp = Math.min(P.hp, P.max);
}
function somar(mod) { P.mods.push(mod); recalcular(); if (mod.vida > 0) P.hp = Math.min(P.max, P.hp + mod.vida); }
const aprendida = e => P.magia[e] > 0, magiasAtivas = () => ESCOLAS.filter(aprendida), magiasNovas = () => ESCOLAS.filter(e => !aprendida(e));
const aliviar = campo => CONFIG.inicio[campo][TORRE.n - 1] ?? 1;
const tem = id => P.rel.includes(id);
const grau = (esc, ramo) => P.ramos[esc][ramo];
function curar(v) { if (P.semente) v *= CONFIG.eventos.semente.cura; v *= regra('cura'); P.hp = Math.min(P.max, P.hp + v); }

// o personagem nasce sem magia nenhuma: a primeira vem do cartão de escolha (ver aprender)
function novaPartida(ascensao = 0) {
  P = { x: 0, y: 0, hp: 100, max: 100, lv: 1, xp: 0, need: CONFIG.nivel.base, inv: 0, intang: 0, afin: null, asc: ascensao,
    mods: [], st: { ...ZERO }, rel: [], cd: {}, cdH: {}, esperaH: 0, conta: {}, magia: {}, ramos: {}, vezes: {}, ouro: 0, trocas: 1, dif: false,
    acao: null, pulo: 0, cdPulo: 0, anda: 0, parado: 0, dir: Math.PI / 2, vx: 0, vy: 0,
    escudo: 0, preso: 0, lento: 0, silencio: 0, salto: 0, elem: null, seqElem: 0, morto: null, abates: 0, sinergias: 0, inicio: 0, guardioes: 0, chefes: 0, fragSala: 0 };
  for (const e of ESCOLAS) { P.cd[e] = .4; P.conta[e] = 0; P.magia[e] = 0; P.ramos[e] = {}; for (const r in MAGIAS[e].ramos) P.ramos[e][r] = 0; }
  P.conta.total = 0;
  for (const k in PERMANENTES) if (META.comp[k] && PERMANENTES[k].mod) P.mods.push(PERMANENTES[k].mod(META.comp[k]));
  P.ouro = (META.comp.ouro || 0) * 10; P.trocas += META.comp.troca || 0;
  recalcular(); P.hp = P.max; t = 0; fx = [];
}
