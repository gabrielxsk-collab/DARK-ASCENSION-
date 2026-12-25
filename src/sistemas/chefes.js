// ===== Golpes e mecânicas exclusivas de cada chefe =====
const chefe = () => en.find(o => o.boss);
const avisar = (o, n) => fx.push({ x: o.x, y: o.y - o.r - 30, c: '#ffd76a', t: 1.8, n, g: 1.2 });
// o chefe aparece do lado oposto à porta, mas perto o bastante para ser visto
const lugarChefe = () => { const d = Math.hypot(P.x, P.y) || 1, k = Math.min(d, 460); return { x: P.x - P.x / d * k, y: P.y - P.y / d * k }; };
// vida de um chefe comum neste andar, antes da força própria de cada um
const vidaDeChefe = () => CONFIG.chefe.vidaBase * crescer(CONFIG.chefe.vidaAndar, TORRE.n, CONFIG.alem.chefe) * aliviar('chefe') * regra('chefe') * (P.modo == 'corrida' ? CONFIG.desafios.corrida.vida[TORRE.n - 1] : 1) * (P.dif ? CONFIG.dificil.vida : 1) * (1 + P.asc * CONFIG.ascensao.vida);
function invocarChefe(id, parte = 1) {
  const c = CHEFES[id], n = TORRE.n, dif = P.dif ? CONFIG.dificil : { vida: 1, dano: 1 }, a = CONFIG.ascensao;
  const ev = CONFIG.eventos, coroa = P.coroa ? ev.coroa : { vida: 1, dano: 1 }, hp = coroa.vida * (P.dica ? ev.dica.vida : 1) * vidaDeChefe() * c.forca * parte;
  const o = { boss: true, id, nome: c.nome, visual: c.visual, ...lugarChefe(), r: c.r, v: c.v, hp, max: hp, dm: coroa.dano * (CONFIG.chefe.dano + (n - 1) * CONFIG.chefe.danoAndar) * danoAlem() * regra('dano') * (P.modo == 'corrida' ? CONFIG.desafios.corrida.dano[n - 1] : 1) * dif.dano * (1 + P.asc * a.dano), xp: 14 * (1 + n * CONFIG.escala.xp), res: { ...c.res }, faz: [], hab: golpesDoChefe(id), ia: null, clones: 0, furia: c.furia,
    st: {}, stun: 0, fl: 0, fase: 1, fases: id == 'soberano' ? 3 : 2, prep: 0, dash: 0, surge: 1.4, rotulo: id == 'vaelgor' ? 'Montado' : id == 'soberano' ? 'Forma Solar' : '' };
  if (id == 'soberano') o.piso = hp * .66; o.ia = novaIA(o, 2.6); en.push(o); tocar('chefe'); return o;
}
// começa cada fase com as recargas zeradas e o golpe que a abre
function novaIA(o, espera) { return { fase: 'anda', t: 0, tt: 1, rec: {}, pensa: .2, respiro: t + espera, abre: abrirFase(o), n1: 0 }; }
function mudarFase(o) {
  o.fase++; o.rotulo = o.furia; o.escudo = t + 1.2; o.ia = novaIA(o, 1.5); o.gesto = null; o.alto = o.sumido = 0; o.v *= 1.12; zonas = zonas.filter(z => !z.hostil); hz = []; marcas = []; ataques = []; tremor = Math.max(tremor, .7); tocar('chefe');
  if (o.id == 'vaelgor') { o.r = 33; o.v *= 1.2; } if (o.id == 'serafim') o.voa = true; if (o.id == 'soberano') { o.piso = o.fase == 2 ? o.max * .33 : 0; o.visual = o.fase == 2 ? 'lunar' : 'eclipse'; if (o.fase == 3) o.rotulo = 'Eclipse Total'; }
  avisar(o, o.rotulo + '!'); anel(o.x, o.y, 220, '#ffffff'); empurrar(o, 90);
}
function empurrar(o, f) { const a = mirar(o), k = Math.max(0, 1 - dist(o, P) / 260) * f; P.x += Math.cos(a) * k; P.y += Math.sin(a) * k; }
// roda antes das decisões: troca de fase e memória do caminho do herói (o Arquivista usa)
function passoChefe(o, dt) {
  passadaChefe = dt; const prox = o.fases == 3 ? [.665, .335][o.fase - 1] : .5; if (o.fase < o.fases && o.hp <= o.max * prox) mudarFase(o);
  if (o.id == 'arquivista' && (o.anota = (o.anota || 0) - dt) <= 0) { o.anota = .2; const l = o.passos || (o.passos = []), u = l[l.length - 1]; if (!u || Math.hypot(u[0] - P.x, u[1] - P.y) > 30) { l.push([P.x, P.y]); if (l.length > 12) l.shift(); } }
}
