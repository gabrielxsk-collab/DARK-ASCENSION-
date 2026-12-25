// ===== Magias e ambiente: o chão reage a cada elemento, corpos leves são lançados e a morte espalha o que havia no corpo =====
const CHAO_TOXICO = new Set(['nuvem', 'poca', 'redemoinho', 'peconha', 'esporos', 'corrupcao']), CHAO_VIVO = new Set(['teia', 'floresta']);
const avisoChao = { t: -9 };   // um nome por vez: no meio da horda várias áreas reagem juntas
function dizerChao(x, y, nome, cor) { if (t - avisoChao.t < 1.2 && t >= avisoChao.t) return; avisoChao.t = t; texto({ x, y, r: 12 }, nome, cor, .9); }
const dentroDe = (z, f) => { for (const o of emVolta(z.x, z.y, z.r)) if (o.hp > 0 && !(o.surge > 0) && dist(o, z) < z.r + o.r) f(o); };
// o que cada elemento faz com cada tipo de área; vale para o chão dos inimigos, dos chefes e do próprio herói
const REAGE_CHAO = {
  fogo(z, c) {
    if (CHAO_VIVO.has(z.tipo) && z.hostil) { if (z.ardeu > t) return; z.ardeu = t + .6; z.t -= z.tipo == 'teia' ? 99 : c.poda; efeito('explosao_fogo', z.x, z.y, { r: Math.min(38, z.r * .6), t: .5 }); return dizerChao(z.x, z.y, 'Queimou', '#ffb02e'); }
    if (!CHAO_TOXICO.has(z.tipo)) return;
    if (!z.hostil) { if (z.tipo != 'nuvem') z.chamas = t + c.chamas; return; }                     // a poça do herói pega fogo e continua no lugar
    z.t = 0; efeito('combustao', z.x, z.y, { r: z.r * 1.15, t: .75 }); impactar(.15); dizerChao(z.x, z.y, 'Combustão', '#ffb02e');
    dentroDe(z, o => { ferir(o, MAGIAS.fogo.dano * c.combustao * forca('fogo'), 'fogo', { seco: true }); if (o.hp > 0) queimar(o); });
  },
  gelo(z, c) { if (!z.hostil || !CHAO_TOXICO.has(z.tipo) || z.gelada > .5) return; if (!(z.gelada > 0)) { efeito('anel_gelo', z.x, z.y, { r: Math.min(60, z.r), t: .4 }); dizerChao(z.x, z.y, 'Congelou', '#8fdcff'); } z.gelada = c.gelada; },
  raio(z, c) {
    if (!CHAO_TOXICO.has(z.tipo) || z.choque > t) return; z.choque = t + c.espera; z.carga = t + .7;
    dentroDe(z, o => { ferir(o, MAGIAS.raio.dano * c.conducao * forca('raio'), 'raio', { seco: true }); o.st.raio = 1.2; o.descarga = .45; if (!o.boss) atordoar(o, .18); });
  },
  veneno(z, c) { if (!z.hostil || !CHAO_TOXICO.has(z.tipo) || z.choque > t) return; z.choque = t + c.espera; efeito('explosao_veneno', z.x, z.y, { r: Math.min(56, z.r * .8), t: .5 }); dentroDe(z, o => envenenar(o, 1, true)); },
};
const REAGE_PERIGO = { gelo: { lava: 'Lava congelada', brasa: 'Apagou', lodo: 'Congelou' }, fogo: { esporo: 'Queimou', raiz: 'Queimou' } };
function reagirChao(x, y, r, e) {
  const c = CONFIG.combate.chao, f = REAGE_CHAO[e];
  for (const z of zonas) if (z.t > 0 && !z.ferve && (z.idade || 0) > .3 && Math.hypot(z.x - x, z.y - y) < z.r * .75 + r) f(z, c);
  const p = REAGE_PERIGO[e]; if (p) for (const a of arm) if (p[a.tipo] && Math.hypot(a.x - x, a.y - y) < a.r * .7 + r) { if (!(a.calma > .5)) { efeito(e == 'gelo' ? 'vapor' : 'explosao_fogo', a.x, a.y, { r: Math.min(e == 'gelo' ? 60 : 38, a.r), t: .7 }); dizerChao(a.x, a.y, p[a.tipo], MAGIAS[e].cor); } a.calma = c.perigo; }
}
// --- corpos no ar ---
// explosões erguem inimigos leves; os pesados só recuam, e chefes, voadores e congelados ficam onde estão
const FLUTUA = new Set(['morcego', 'fantasma']);
function erguer(o, f) {
  const c = CONFIG.combate.arremesso; if (o.boss || o.clone || FLUTUA.has(o.tipo) || o.cong > 0 || o.gelando > 0 || o.ar > 0 || o.erguido > t) return;
  const v = Math.min(c.max, f / (Math.pow(o.r / 12, 1.6) * (o.elite ? 1.8 : 1))); if (v < c.min) return; o.vz = v; if (o.hp <= 0) return;
  o.ar = .1; o.erguido = t + c.espera; interromper(o);
}
function passoArremesso(o, dt) {
  if (!(o.ar > 0)) return; o.vz -= CONFIG.combate.arremesso.peso * dt; o.ar += o.vz * dt; if (o.ar > 0) { o.stun = Math.max(o.stun, dt * 2.1); return; }
  o.ar = o.vz = 0; o.dor = .22; if (o.cong > 0) return; efeito('poeira', o.x, o.y, { r: o.r, t: .45 }); atordoar(o, CONFIG.combate.arremesso.queda);
}
// --- morte que afeta quem está em volta ---
function restosDe(o) {
  const c = CONFIG.combate.restos;
  // congelado: o corpo estoura e os cacos ferem de leve e esfriam os vizinhos (a melhoria Cristalização faz isso com muito mais força)
  if (o.cong > 0 && grau('gelo', 'cristalizacao') < 4) for (const q of vizinhos(o, c.gelo.raio, c.gelo.alvos)) { recuar(q, q.x - o.x, q.y - o.y, 55); ferir(q, MAGIAS.gelo.dano * c.gelo.dano * forca('gelo'), 'gelo', { seco: true }); if (q.hp > 0) esfriar(q, c.gelo.frio); }
  // contaminado: a toxina do corpo espirra; quem já estava contaminado sofre uma reação
  if (o.nv >= c.veneno.doses && grau('veneno', 'contagio') < 4) { efeito('explosao_veneno', o.x, o.y, { r: 34, t: .45 }); for (const q of vizinhos(o, c.veneno.raio, c.veneno.alvos)) { if (q.nv > 0) ferir(q, MAGIAS.veneno.dano * c.veneno.dano * forca('veneno'), 'veneno', { seco: true }); if (q.hp > 0) envenenar(q, 1, true); } }
}
