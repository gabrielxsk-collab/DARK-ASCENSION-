// ===== Desenho de cada quadro em 3D =====
const VULTO = new THREE.MeshBasicMaterial({ color: '#9a5cff', transparent: true, opacity: .85, depthFunc: THREE.GreaterDepth, depthWrite: false, fog: false });
const sz = () => { R3.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); }; aoMedir.push(sz); sz();
tetoAparelho = () => Math.round(Math.min(tetoMedido, modoLeve() ? CONFIG.limites.inimigosLeve : CONFIG.limites.inimigos));
const iconesS = {}; function placa(nome, x, y, z, s) { if (!iconesS[nome]) iconesS[nome] = new THREE.SpriteMaterial({ map: textura(14, 14, c => { c.fillStyle = '#0a0812'; c.fillRect(0, 0, 14, 14); c.strokeStyle = '#8d86a8'; c.strokeRect(.5, .5, 13, 13); icone(c, nome, 2, 2); }), fog: false }); const o = new THREE.Sprite(iconesS[nome]); o.position.set(x, y, z); o.scale.set(s, s, 1); tmp.add(o); }
const aro = (x, z, r, cor) => { m(tmp, 'anel', cor, x, 3, z, r, r, r, 1).rotation.x = Math.PI / 2; };
const miraMat = feixe('#ff3b3b', .55); function linhaMira(o, comp, larg = 4) { const q = solta('cubo', miraMat); q.position.set(o.x + Math.cos(o.mira) * comp / 2, 3, o.y + Math.sin(o.mira) * comp / 2); q.scale.set(comp, 1, larg); q.rotation.y = -o.mira; }
// no modo leve os personagens não entram no cálculo de sombra: uma mancha macia no chão faz esse papel
function sombra(a, x, y, r) { const leve = modoLeve(); if (a.leve !== leve) { a.leve = leve; a.traverse(q => { if (q.isMesh) q.castShadow = !leve; }); } if (leve && r > 1) lote.chao(10, x, 1.2, y, r * 1.5, '#000000', .75); }
function desenharHeroi(now, dtA) {
  if (!mago || mago.p !== P) { if (mago) sc.remove(mago); mago = rig.montar('heroi', true); mago.p = P; for (const k in mago.mats) mago.mats[k].transparent = true; sc.add(mago);
    // silhueta: só aparece nos pontos em que algo cobre o mago, para ele não sumir debaixo da horda
    const partes = []; mago.traverse(o => { if (o.isMesh) partes.push(o); }); mago.vultos = partes.map(o => { const q = new THREE.Mesh(o.geometry, VULTO); q.renderOrder = -1; q.castShadow = q.receiveShadow = false; o.add(q); return q; }); }
  { const coberto = cena != 'titulo' && !P.morto && en.some(o => o.y > P.y - 12 && dist(o, P) < o.r + 46); for (const q of mago.vultos) q.visible = coberto; }
  const z = P.pulo ? Math.sin(Math.PI * (1 - P.pulo / PULO)) * 26 : 0; let ang = P.pulo ? P.angPulo : P.dir; const ax = P.x - mago.position.x, az = P.y - mago.position.z; if (tr && Math.hypot(ax, az) > .3) P.dir = ang = Math.atan2(az, ax); if (P.acao && !P.pulo) ang = P.acao.ang; if (P.morto) ang = P.dir;
  let d = Math.PI / 2 - ang - mago.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); mago.rotation.y += d * (1 - Math.exp(-dtA * (P.acao ? 26 : 22))); mago.position.set(P.x, z + anim.alt, P.y); mago.visible = true; const pisca = !tr && !P.morto && P.inv > 0 && Math.sin(now * 30) > 0 ? .45 : 1; mago.scale.setScalar(anim.escala); for (const k in mago.mats) mago.mats[k].opacity = anim.alfa * pisca * (k == '~' ? .86 : 1);
  sombra(mago, P.x, P.y, 15 * anim.escala * (mago.visible ? 1 : 0)); rig.animarHeroi(mago, { anda: P.anda, pulo: P.pulo > 0, acao: P.acao, morto: P.morto ? P.morto.t : null }, now, dtA); if (tem('escudo') && P.escudo <= 0) brilho(P.x, 24, P.y, 74, '#3a5aa8');
}
// o que a câmera alcança no chão: serve para não gastar com o que está fora da tela
const visao = { x: 0, z: 0, lx: 1, n: 1, s: 1 }; const naTela = (x, z, m_ = 60) => cena == 'titulo' || Math.abs(x - visao.x) < visao.lx + m_ && z > visao.z - visao.n - m_ && z < visao.z + visao.s + m_;
function camera(now, dtA) {
  const far = Math.max(1, .9 / cam.aspect), tm = anim.treme + (cfg.tremor ? tremor * 12 : 0), tx = tm * (Math.random() - .5), ty = tm * (Math.random() - .5); cam.altura = (cam.altura || 0) + (anim.alt - (cam.altura || 0)) * .06; if (baque.zoom > 0) baque.zoom = Math.max(0, baque.zoom - dtA * 4.5); cam.zoom = anim.zoom * (1 + CONFIG.combate.golpe.zoom * suave(baque.zoom)); cam.updateProjectionMatrix();
  // a câmera segue com leve atraso e não se afasta demais da sala
  const lx = Math.max(0, S - 280 * cam.aspect * far * .75), lz = Math.max(0, S - 195 * far), ax = lim(P.x, -lx, lx), az = lim(P.y, -lz, lz * .9), k = cam.sala !== salaVersao || tr ? 1 : 1 - Math.exp(-dtA * 11); cam.sala = salaVersao; cam.cx = (cam.cx ?? ax) + (ax - (cam.cx ?? ax)) * k; cam.cz = (cam.cz ?? az) + (az - (cam.cz ?? az)) * k; if (tr) { cam.cx = P.x; cam.cz = P.y; }
  cam.position.set(cam.cx + tx, 500 * far + cam.altura + ty, cam.cz + 390 * far); cam.lookAt(cam.cx + tx, cam.altura + ty, cam.cz - 6); el.style.filter = anim.treme > 1 ? `blur(${(anim.treme - 1) * .45}px) saturate(1.4)` : ''; sc.fog.near = 700 * far; sc.fog.far = 1500 * far;
  if (cena == 'titulo') { // o mago no alto da torre, com o eclipse atrás: à direita na tela larga, no meio na tela em pé
    const a = Math.sin(now * .12) * .13, larga = cam.aspect > 1, d = larga ? 215 : lim(150 / cam.aspect, 215, 330), disco_ = ceuTitulo.children[0]; disco_.scale.setScalar(larga ? 2500 : lim(cam.aspect * 3400, 1500, 2500)); disco_.position.y = larga ? 760 : 560; cam.zoom = 1; cam.position.set(P.x + Math.sin(a) * d, 30, P.y + Math.cos(a) * d); cam.lookAt(P.x, 30 + d * .1, P.y); cam.setViewOffset(W, H, larga ? -W * .2 : 0, larga ? 0 : H * .045, W, H); cam.deslocada = true; sc.fog.near = 900; sc.fog.far = 3000;
  } else if (cam.deslocada) { cam.deslocada = false; cam.clearViewOffset(); } { const f = far / anim.zoom; visao.x = cam.cx; visao.z = cam.cz; visao.lx = (400 * cam.aspect + 40) * f; visao.n = 470 * f; visao.s = 260 * f; } cam.updateMatrixWorld(); const leve = modoLeve();
  if (!leve) { sun.position.set(cam.cx - 220, 500, cam.cz + 160); sun.target.position.set(cam.cx, 0, cam.cz); } else if (sombraSala) { sombraSala = false; sun.position.set(-220, 500, 160); sun.target.position.set(0, 0, 0); R3.shadowMap.needsUpdate = true; }
}
// chefes, clones e o cavaleiro da montaria usam o modelo completo; o resto da horda sai pela tropa
let quadroN = 0, vistosAntes = 0; const caidos = [], EST = [0, 0, 0, 0];
// morte: congelado por inteiro, estoura na hora em blocos; senão o corpo tomba e depois se desfaz
function tombar(a, o) {
  if (o.cong > 0) { despedacar(o.visual, o.x, o.y, a.rotation.y, a.esc, 'gelo', o.gx || 0, o.gy || 0, o.elite); clarao(o.x, 30, o.y, '#a8e4ff', 1.8); onda3d(o.x, o.y, o.r * 2.4, '#dff6ff', .8); return; }
  if (caidos.length >= 90) return despedacar(o.visual, o.x, o.y, a.rotation.y, a.esc, o.golpe, o.gx || 0, o.gy || 0); a.voo = Math.min(1, Math.max(0, o.vz || 0) / 300); a.alt0 = o.ar || 0; a.dur = a.fim = (o.golpe == 'veneno' ? .42 : .3) + a.voo * .22; a.vx = a.vz = 0; a.ultimo = o; caidos.push(a);
}
// o que aparece no corpo agora: [gelo, veneno, fogo, raio]
function estadoCorpo(o) { EST[0] = o.gv || 0; EST[1] = o.nv ? Math.min(1, .45 + o.nv * .11) : 0; EST[2] = o.st.fogo > 0 ? Math.min(.75, o.st.fogo) : 0; EST[3] = o.stun > 0 && o.st.raio > 0 || o.descarga > .2 ? .8 : 0; return EST; }
function desenharInimigos(now, dtA) {
  quadroN++; const vivos = new Set(en); for (const [o, a] of actors) if (!vivos.has(o)) { actors.delete(o); if (a.esp) { if (o.hp <= 0 && naTela(o.x, o.y)) tombar(a, o); } else if (quedas.length < 40 && o.hp <= 0) { a.fim = .28; quedas.push(a); rig.piscarBranco(a, false); if (!o.clone) despedacar(o.visual, o.x, o.y, a.rotation.y, a.esc, o.cong > 0 ? 'gelo' : o.golpe, o.gx || 0, o.gy || 0, true); } else sc.remove(a); }
  for (const a of quedas) { a.fim -= dtA; const k = Math.max(0, a.fim / .28); a.scale.set(a.esc * (1.3 - .3 * k), a.esc * k * k + .01, a.esc * (1.3 - .3 * k)); if (a.fim <= 0) sc.remove(a); } quedas = quedas.filter(a => a.fim > 0);
  for (let i = caidos.length - 1; i >= 0; i--) { const a = caidos[i], o = a.ultimo; a.fim -= dtA; if (a.fim <= 0) { caidos.splice(i, 1); despedacar(o.visual, o.x + a.vx, o.y + a.vz, a.rotation.y, a.esc, o.golpe, o.gx || 0, o.gy || 0, o.elite); continue; }
    // cada elemento derruba de um jeito: o veneno derrete, o raio sacode, os outros jogam para trás
    const u = 1 - a.fim / a.dur, m_ = o.golpe, e = a.esc, d = u * (m_ == 'veneno' ? 6 : 26 + a.voo * 46); a.vx = (o.gx || 0) * d; a.vz = (o.gy || 0) * d; EST[0] = o.gv || 0; EST[1] = m_ == 'veneno' ? 1 : o.nv ? .6 : 0; EST[2] = m_ == 'fogo' ? .4 + u * .6 : 0; EST[3] = m_ == 'raio' ? 1 : 0;
    if (m_ == 'veneno') a.esp.por(a.pose, o.x + a.vx, 0, o.y + a.vz, a.rotation.y, e * (1 + u * .5), e * (1 - u * .8), e * (1 + u * .5), 0, EST); else { const s = m_ == 'raio' ? sorteio(-2.5, 2.5) : 0; a.esp.por(a.pose, o.x + a.vx + s, Math.sin(Math.PI * Math.min(1, u * 1.15)) * (9 + a.voo * 38) + a.alt0 * (1 - u), o.y + a.vz - s, a.rotation.y, e, e, e, u < .2 ? .5 : 0, EST, (o.gx || 0) * u * 1.25, (o.gy || 0) * u * 1.25); } }
  // com muita gente na tela, cada pose é refeita a cada 2 ou 3 quadros; a posição continua a cada quadro
  const ritmo = 1 + (vistosAntes > 60) + (vistosAntes > 130) + (modoLeve() && vistosAntes > 40), cheio = vistosAntes > 70, claro = vistosAntes > 30 ? .35 : .6; let vistos = 0;   // na multidão o golpe clareia o inimigo sem apagar as cores dele
  for (const o of en) {
    const comum = tropa && !o.boss && !o.clone, montado = o.id == 'vaelgor' && o.boss && o.fase == 1, forma = o.visual + montado; let a = actors.get(o); if (a && a.forma !== forma) { if (!a.esp) sc.remove(a); a = null; }
    if (comum && !naTela(o.x, o.y, 40)) continue;
    if (!a) { a = comum ? tropa.boneco(o.visual) : rig.montar(montado ? 'montaria' : o.visual, true); if (montado) { a.dono = rig.montar(o.visual, true); a.dono.position.y = 18; a.add(a.dono); } a.forma = forma; a.atraso = 9; a.vez = Math.random() * 12 | 0; actors.set(o, a); if (!comum) sc.add(a); a.rotation.y = Math.atan2(P.x - o.x, P.y - o.y); } vistos++;
    a.esc = o.r / a.modelo.r0 * (montado ? .72 : o.boss || o.clone ? .85 : 1); const nasce = o.surge > 0 ? Math.max(.02, 1 - o.surge / .6) : 1, alto = a.modelo.alt * a.modelo.u * a.esc; if (o.surge > 0) { circulo(o.x, o.y, o.r * 1.5, o.boss ? '#ff3b5c' : '#b45cff', .8, now * 2); }
    const pega = posturaDe(o), giro = o.cong > 0 ? a.rotation.y : o.gesto && o.ia && o.ia.ang != null ? Math.PI / 2 - o.ia.ang + pega.giro + (o.ia.giroX || 0) : o.mira != null || o.dash > 0 ? Math.PI / 2 - (o.mira ?? o.ang) : Math.atan2(P.x - o.x, P.y - o.y), tam = a.esc * nasce * (o.fl > 0 ? 1.1 : 1) * (1 - Math.min(1, o.sumido || 0)), alvejado = o.tipo == 'esqueleto' || o.tipo == 'mago' && !o.boss;
    if (comum) {
      if (modoLeve()) lote.chao(10, o.x, 1.2, o.y, o.r * 1.72 * nasce, '#000000', .75); a.atraso += dtA; a.rotation.y = giro;
      if (!(o.cong > 0) && ((quadroN + a.vez) % ritmo == 0 || a.atraso > 1) || !a.lido) { rig.animarInimigo(a, o, now, Math.min(.12, a.atraso), alvejado); tropa.lerPose(a); a.atraso = 0; a.lido = true; }
      if (nasce > .03) { if (o.gesto) carregar(o, alto, now, dtA); // golpe: inclina para trás e sacode; choque e gelo prestes a quebrar tremem
        const dor = o.dor > 0 ? o.dor / .22 : 0, treme_ = (o.stun > 0 && o.st.raio > 0 || o.descarga > .15 ? 1.5 : 0) + (o.cong > 0 && o.cong < .3 ? 1.2 : 0) + (o.gelando > 0 ? .5 : 0) + dor * .7, i_ = dor * .34 + Math.min(.4, Math.hypot(o.kx || 0, o.ky || 0) * .0022) + Math.min(.55, (o.ar || 0) * .014), tonto = o.stun > .04 && !(o.st.raio > 0) && !(o.ar > 0) && !(o.cong > 0) ? Math.sin(now * 12 + a.vez) * Math.min(.2, o.stun * .7) : 0;
        a.esp.por(a.pose, o.x + (treme_ ? sorteio(-treme_, treme_) : 0), (o.alto || 0) + (o.ar || 0), o.y + (treme_ ? sorteio(-treme_, treme_) : 0), giro, tam * (1 + dor * .07) * pega.l, tam * (1 - dor * .09) * pega.a, tam * (1 + dor * .07) * pega.l, o.fl > 0 ? claro : 0, estadoCorpo(o), (o.gx || 0) * i_ + tonto, (o.gy || 0) * i_); }
    } else {
      sombra(a, o.x, o.y, o.r * (o.voa ? .9 : 1.15) * nasce); a.visible = nasce > .03; a.position.set(o.x, (o.voa ? 40 + Math.sin(now * 3) * 8 : 0) + (o.alto || 0), o.y); a.rotation.y = giro; a.scale.set(tam * pega.l, tam * pega.a, tam * pega.l); if (o.gesto) carregar(o, alto, now, dtA); { const dor = o.dor > 0 && !(o.cong > 0) ? o.dor / .22 : 0, i_ = dor * .07, w = o.descarga > .15 ? 1 : dor * .5; a.rotation.order = 'ZXY'; a.rotation.x = (o.gy || 0) * i_; a.rotation.z = -(o.gx || 0) * i_; if (w) { a.position.x += sorteio(-w, w); a.position.z += sorteio(-w, w); } } rig.clarear(a, o.fl > 0 ? .38 : 0); estadoCorpo(o); for (const q of [a, a.dono]) if (q) for (const k in q.mats) if (q.mats[k].est) q.mats[k].est.fromArray(EST); if (!(o.cong > 0)) { rig.animarInimigo(a, o, now, dtA, alvejado); if (a.dono) rig.animarInimigo(a.dono, o, now, dtA, false, true); }
    }
    if (o.surge > 0) continue;
    if (o.mira != null) linhaMira(o, o.faz.includes('investida') || o.dash || o.boss ? 190 : 420, o.boss ? 30 : o.faz.includes('investida') ? 14 : 4);
    if (o.guarda > 0 || o.escudo > t) { const q = solta('bola', feixe(o.boss ? '#ffffff' : '#5aa8ff', .22)); q.position.set(o.x, alto * .5, o.y); q.scale.setScalar(Math.max(o.r * 1.6, alto * .62)); }
    if (o.elite) { brilho(o.x, 4, o.y, o.r * 4.2, '#ffb02e'); circulo(o.x, o.y, o.r * 1.5, '#ffb02e', .7, now); } if (o.quebra > 0) aro(o.x, o.y, o.r + 6, '#ffd0e0');
    // no meio da multidão, os símbolos de estado ficam só nos elites e chefes: fogo, gelo e veneno já aparecem no corpo
    if (!cheio || o.elite || o.boss) { let i = 0, n = 0; for (const k in o.st) if (o.st[k] > 0) n++; for (const k in o.st) if (o.st[k] > 0) m(tmp, 'cubo', E[k][1], o.x + (i++ - (n - 1) / 2) * 8, alto + 14, o.y, 4.5, 4.5, 4.5, 1).rotation.y = now * 2; } for (let j = 0; j < (o.nm || 0); j++) m(tmp, 'gema', '#fff3b0', o.x + (j - (o.nm - 1) / 2) * 7, alto + 23, o.y, 2.4, 5, 2.4, 1);
    if (!o.boss && o.hp < o.max && !o.clone) { const w = o.elite ? 40 : 24, k = Math.max(0, o.hp / o.max), y = alto + 7; m(tmp, 'cubo', '#1a0c14', o.x, y, o.y + 1, w + 2, 4, 1, 1); m(tmp, 'cubo', o.elite ? '#ffb02e' : '#e0405a', o.x - w * (1 - k) / 2, y, o.y + 2, w * k, 2.4, 1, 1); }
  }
  vistosAntes = vistos; if (tropa) tropa.terminar(!modoLeve());
}
// corpo do inimigo durante um golpe: achata antes de saltar, estica no ar, amassa ao cair
const POSTURA = { a: 1, l: 1, giro: 0 }; function posturaDe(o) { const p = POSTURA, q = o.gesto; p.a = p.l = 1; p.giro = 0; if (!q) return p; const k = q.k; if (q.n == 'salto' || q.n == 'recolher') { const f = q.f ? q.f == 1 ? .16 : -.24 * (1 - k) : -.3 * suave(k); p.a = 1 + f; p.l = 1 - f * .5; } if (q.n == 'inchar') { const f = q.f ? -.2 * (1 - k) : .35 * k * k + Math.sin(k * 40) * .04 * k; p.a = 1 + f; p.l = 1 + f; } if (q.n == 'girar') p.giro = q.f == 1 ? -q.k * TAU * (q.voltas || 1) : q.f ? 0 : .7 * suave(k); return p; }
function desenharPortas(now) {
  for (const p of TORRE.portas) { if (!naTela(p.x, p.y, 160)) continue; if (p.secreta) { if (Math.sin(now * 1.3) > .6) brilho(p.x * .985, 40, p.y * .985, 60, '#2a4a8a'); continue; } const d = DIRS[p.dir], horiz = !d[0], tp = TIPOS_SALA[p.para.tipo], x = p.x + d[0] * 8, z = p.y + d[1] * 8, sul = p.dir == 's';
    if (trancada()) { for (let i = -3; i <= 3; i++) m(tmp, 'cubo', '#2a2434', x + (horiz ? i * 13 : 0), sul ? 14 : 45, z + (horiz ? 0 : i * 13), 5, sul ? 28 : 90, 5); brilho(x, 12, z, 90, '#7a1428'); }
    else { const c = p.para.visitada ? '#4a4a7a' : tp.cor, q = solta('cubo', feixe(c, .3)); q.position.set(x, sul ? 12 : 44, z); q.scale.set(horiz ? 92 : 3, sul ? 24 : 88, horiz ? 3 : 92); brilho(x, 10, z, 110, c); }
    placa(p.para.tipo == 'combate' && p.para.limpa && p.para.visitada ? 'bota' : tp.icone, p.x + d[0] * 14, sul ? 62 : 146, p.y + d[1] * 14, 34 + Math.sin(now * 2) * 1.5); }
}
// o prisioneiro solto usa o corpo inteiro, com a mesma animação de andar e atacar dos magos
let corpoAliado = null; function desenharAliado(now, dtA) {
  if (corpoAliado && corpoAliado.dono !== aliado) { sc.remove(corpoAliado); corpoAliado = null; } if (!aliado) return; const o = aliado;
  if (!corpoAliado) { corpoAliado = rig.montar(o.visual, true); corpoAliado.dono = o; sc.add(corpoAliado); } const a = corpoAliado, esc = o.r / a.modelo.r0; a.position.set(o.x, 0, o.y); a.scale.setScalar(esc); let d = Math.PI / 2 - o.dir - a.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); a.rotation.y += d * (1 - Math.exp(-dtA * 14));
  o.gesto = o.bate > 0 ? { n: '', f: 0, k: o.bate / .3 } : null; rig.animarInimigo(a, o, now, dtA, false, !o.anda); sombra(a, o.x, o.y, 15); circulo(o.x, o.y, 22, '#a9cdff', .55, now * .6); brilho(o.x, 20, o.y, 54, '#24407a');
}
// o que a sala pede fica sempre visível: coluna de luz, círculo no chão e o progresso em volta
function coluna(x, z, cor, r = 16) { for (let i = 0; i < 5; i++) brilho(x, 26 + i * 30, z, r * 3.4 - i * 5, cor, .5); }
function desenharObjetivo(now) {
  if (!emObjetivo()) return; const q = objetivo, c = CONFIG.objetivos[q.id];
  if (q.id == 'ritual') for (const a of q.altares) { if (!naTela(a.x, a.y, 160)) continue; const cor = a.feito ? '#4a4366' : '#c03bff';
    m(tmp, 'cubo', '#3a3350', a.x, 7, a.y, 44, 14, 44); m(tmp, 'cubo', '#4c4468', a.x, 21, a.y, 28, 16, 28); m(tmp, 'gema', cor, a.x, 46 + (a.feito ? -8 : Math.sin(now * 2 + a.x) * 4), a.y, 9, 15, 9, a.feito ? 0 : 1).rotation.y = now * (a.feito ? 0 : 1.6);
    if (a.feito) continue; circulo(a.x, a.y, c.raio, cor, .7, now * .4); coluna(a.x, a.y, '#7a22c0'); const n = Math.round(a.k * 28); for (let i = 0; i < n; i++) { const g_ = i * TAU / 28 - Math.PI / 2; brilho(a.x + Math.cos(g_) * (c.raio - 5), 6, a.y + Math.sin(g_) * (c.raio - 5), 20, '#2ff0e0'); } }
  if (q.id == 'protecao') { const { x, y } = q.alvo, k = lim(q.vida / c.vida), cor = k > .5 ? '#2ff0e0' : k > .25 ? '#ffc23c' : '#ff4a5a', dor = q.cerco ? Math.sin(now * 60) * 1.5 : 0;
    m(tmp, 'cil', '#3a3350', x, 5, y, 34, 10, 34); m(tmp, 'gema', cor, x + dor, 44, y, 17, 32, 17, 1).rotation.y = now * .7; m(tmp, 'gema', '#ffffff', x + dor, 44, y, 7, 18, 7, 1).rotation.y = -now; for (let i = 0; i < 4; i++) { const g_ = now * .9 + i * TAU / 4; m(tmp, 'gema', cor, x + Math.cos(g_) * 28, 26 + Math.sin(now * 2 + i) * 4, y + Math.sin(g_) * 28, 4, 8, 4, 1); } brilho(x, 44, y, 130, cor, .6); circulo(x, y, 70, cor, .6, now * .3); }
  if (q.id == 'escolta') { const { x, y } = q.alvo, k = lim(q.vida / c.vida), cor = k > .5 ? '#ffe6a0' : k > .25 ? '#ffb02e' : '#ff5a4a', alt = 26 + Math.sin(now * 2.4) * 4;
    m(tmp, 'gema', '#ffffff', x, alt, y, 7, 11, 7, 1).rotation.y = now * 2; brilho(x, alt, y, 74, cor); for (let i = 0; i < 7; i++) { const u = (now * .8 + i / 7) % 1; brilho(x + Math.sin(now * 3 + i * 2) * 7, alt + 4 + u * 26, y, 22 * (1 - u) + 3, cor); } circulo(x, y, c.perto, cor, q.parada ? .7 : .28, now * .15); circulo(x, y, 24, '#ffffff', .6, -now); circulo(q.fim.x, q.fim.y, 46, '#ffe6a0', .9, now * .5); coluna(q.fim.x, q.fim.y, '#c89a3a', 24); }
  if (q.id == 'cacada' && q.presa.hp > 0) { const { x, y, r } = q.presa; circulo(x, y, r * 2.1, '#ff3b5c', .9, -now * .8); coluna(x, y, '#a01a3a'); m(tmp, 'gema', '#ff3b5c', x, 112 + Math.sin(now * 4) * 5, y, 7, 11, 7, 1).rotation.y = now * 3; }
}
function desenharObjetos(now, dtA) {
  for (const o of objetos) { let a = objetos3d.get(o); if (!a) { a = rig.montar(o.tipo); objetos3d.set(o, a); sc.add(a); } a.position.set(o.x, 0, o.y); a.scale.setScalar(o.tipo == 'bau' ? (o.simples ? .75 : 1) : 1.1); if (a.j.tampa && o.tipo == 'bau') a.j.tampa.rotation.x += ((o.usado ? -1.7 : 0) - a.j.tampa.rotation.x) * Math.min(1, dtA * 9); if (a.j.orbe) { a.j.orbe.position.y = a.j.orbe.y0 + Math.sin(now * 2) * 1.5; a.j.orbe.rotation.y = now; a.j.orbe.visible = !o.usado; }
    if (o.tipo == 'fogueira') { if (!o.usado) for (let i = 0; i < 6; i++) { const k = (now * 1.3 + i / 6) % 1; brilho(o.x + Math.sin(now * 5 + i * 2) * 5, 10 + k * 42, o.y, 44 * (1 - k) + 8, i % 2 ? '#ff7a1f' : '#ffd25a'); } else brilho(o.x, 8, o.y, 30, '#7a2a10'); }
    if (!o.usado && TORRE.atual.limpa) { circulo(o.x, o.y, o.r, o.tipo == 'bau' ? '#ffd23c' : o.tipo == 'mercador' ? '#6fe3b0' : '#c79bff', .45 + Math.sin(now * 3) * .15, now * .5); if (o.tipo == 'bau') brilho(o.x, 20, o.y, 90, '#8a6410'); } }
}
function desenharPerigos(now) {
  for (const a of arm) { const { x, y, r, tipo } = a; if (!naTela(x, y, r)) continue; if (a.calma > 0) { perigoCalmo(a, now); continue; } if (tipo == 'balista') { m(tmp, 'cil', '#4a4258', x, 14, y, 14, 28, 14); m(tmp, 'cubo', '#8a5a33', x, 32, y, 8, 8, 44).rotation.y = a.mira != null ? Math.PI / 2 - a.mira : Math.atan2(P.x - x, P.y - y); if (a.mira != null && en.length) linhaMira(a, 430);  continue; }
    if (tipo == 'fenda') { brilho(x, 12, y, r * 3, '#6a4dff'); aro(x, y, r, '#c79bff'); continue; } if (tipo == 'esporo') { disco(x, 1, y, r, '#5a8a2a', .35); for (let i = 0; i < 7; i++) brilho(x + Math.cos(i * .9 + now * .5) * r * .7, 10 + i * 3, y + Math.sin(i * .9 + now * .5) * r * .7, 26, '#6f9e3a'); continue; }
    if (tipo == 'escorrega') { disco(x, .8, y, r, '#c8ecff', .4); disco(x, 1.4, y, r * .7, '#ffffff', .16); continue; } if (tipo == 'lodo') { disco(x, .8, y, r, '#4a5a1c', .75); for (let i = 0; i < 3; i++) { const k = (now * .6 + i * .37) % 1; m(tmp, 'bola', '#7a9430', x + Math.cos(i * 2.4 + a.f) * r * .5, k * 5, y + Math.sin(i * 2.4 + a.f) * r * .5, 6 * k + 1); } continue; }
    if (tipo == 'silencio') { disco(x, .8, y, r, '#5a3a9a', .4); circulo(x, y, r, '#8a5ad8', .6, -now * .3); continue; } if (tipo == 'lava' || tipo == 'brasa') { const q = tipo == 'lava'; m(tmp, 'cil', q ? '#e8520f' : '#7a2410', x, 1, y, r, 1, r, 1); if (q) m(tmp, 'cil', '#ffb02e', x, 1.6, y, r * (.6 + Math.sin(now * 2 + a.f) * .06), 1, r * .6, 1); brilho(x, 6, y, r * 2, q ? '#a83208' : '#5a1a08'); continue; }
    const viva = ativa(a), av = avisoArm(a), cor = viva ? '#e8e4f0' : av ? '#d0304a' : '#5a5270'; disco(x, .8, y, r, cor, viva ? .5 : av ? .55 : .3); aro(x, y, r, av || viva ? '#ff4a5a' : '#6a6284');
    if (viva && tipo != 'runa') for (let i = 0; i < 9; i++) { const q = i * .785, d = i ? r * .62 : 0; m(tmp, 'cone', tipo == 'raiz' ? '#6a4a2a' : '#cfcbe0', x + Math.cos(q) * d, 13, y + Math.sin(q) * d, 5, 26, 5); } if (tipo == 'runa') { circulo(x, y, r * .8, viva ? '#ff8ad8' : '#8a5ad8', viva ? 1 : .5, now); if (viva) brilho(x, 20, y, r * 3, '#c03bff'); } }
}
function desenharZonas(now, dt) {
  for (const z of zonas) { if (z.hostil ? zonaHostil3d(z, now, dt) : zona3d(z, now, dt)) continue;
    { const ruim = true; disco(z.x, 1, z.y, z.r, ruim ? '#8a9a1c' : '#4a8a24', .35); if (ruim) aro(z.x, z.y, z.r, '#ff5a4a'); for (let i = qtd(20 * dt); i > 0; i--) { const a = Math.random() * TAU, q = Math.sqrt(Math.random()) * z.r * .8; fumo.emitir(z.x + Math.cos(a) * q, sorteio(6, 16), z.y + Math.sin(a) * q, sorteio(-8, 8), sorteio(4, 12), sorteio(-8, 8), 1, sorteio(20, 32), rnd(ruim ? ['#7a8a1c', '#5a6a14'] : ['#3c7a24', '#5aa02c']), .8, 0, .42); } } }
}
// números e nomes de sinergia: cada texto é desenhado uma vez e reaproveitado
const letreiros = new Map(); function letreiro(n, tam, cor) {
  const id = n + '|' + tam + cor; let q = letreiros.get(id); if (q) return q; if (letreiros.size > 400) letreiros.clear(); const d = Math.min(2, devicePixelRatio || 1), fonte = `bold ${tam}px 'Alegreya Sans',sans-serif`; g.font = fonte; const w = Math.ceil(g.measureText(n).width) + 10, h = tam + 12; q = document.createElement('canvas'); q.width = w * d; q.height = h * d; q.lx = w; q.ly = h; q.base = tam + 3;
  const c = q.getContext('2d'); c.scale(d, d); c.font = fonte; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#0a0812'; c.strokeText(n, w / 2, q.base); c.fillStyle = cor; c.fillText(n, w / 2, q.base); letreiros.set(id, q); return q;
}
const projetar2D = projetar, projetar3D = (x, y) => { V.set(x, 12, y).applyMatrix4(cam.matrixWorldInverse); const z = Math.min(-1, V.z); V.z = z; V.applyMatrix4(cam.projectionMatrix); return [(V.x + 1) * W / 2, (1 - V.y) * H / 2]; };
// o aparelho pode tirar a imagem 3D do jogo ao trocar de tela ou de aplicativo. O jogo pausa, espera ela voltar e a refaz;
// se ela não voltar, segue no desenho 2D em vez de ficar parado
const desenho2D = draw; let semImagem = false, prazoImagem = 0;
el.addEventListener('webglcontextlost', () => { semImagem = true; soltarControles(); pausar(); clearTimeout(prazoImagem); prazoImagem = setTimeout(() => { if (!semImagem) return; el.style.display = 'none'; draw = desenho2D; projetar = projetar2D; }, 5000); });
el.addEventListener('webglcontextrestored', () => { semImagem = false; clearTimeout(prazoImagem); el.style.display = ''; draw = desenho3D; projetar = projetar3D; R3.shadowMap.enabled = true; salaVersao++; aplicarQualidade(); sz(); });
const desenho3D = () => {
  if (semImagem) return;
  g.clearRect(0, 0, W, H); if (!P || !TORRE.atual) return; const now = performance.now() / 1000, dtA = paused && !P.morto && cena != 'titulo' ? 0 : Math.min(.05, now - (cam.antes || now)); cam.antes = now;
  if (salaFeita !== salaVersao) { build(); luz.limpar(); fumo.limpar(); clarões.length = 0; }
  ceuTitulo.visible = cena == 'titulo'; tmp.clear(); camera(now, dtA); lote.comecar(); desenharHeroi(now, dtA); ambiente(now); desenharInimigos(now, dtA); if (cena == 'jogo') desenharPortas(now); desenharObjetos(now, dtA); desenharAliado(now, dtA); desenharObjetivo(now);
  for (const q of gems) { if (!naTela(q.x, q.y)) continue; const y = 10 + Math.sin(now * 4 + q.x) * 2; if (q.tipo == 'xp') { const s = q.v > 5 ? 8 : 5.5, p = .5 + .5 * Math.sin(now * 5 + q.x * .3), perto = dist(q, P) < 95, g_ = (now * .9 + q.x * .13) % 1; lote.chao(10, q.x, 2.5, q.y, s * (3.6 + p * .6), COR_XP, .5); m(tmp, 'gema', COR_XP, q.x, y + 4, q.y, s, s * 1.9, s, 1).rotation.y = now * 3; m(tmp, 'gema', '#f2fffb', q.x, y + 4, q.y, s * .5, s * 2.05, s * .5, 1).rotation.y = now * 3; brilho(q.x, y + 4, q.y, s * (5 + p * 1.4 + (perto ? 2 : 0)), COR_XP, .3); brilho(q.x + Math.sin(q.y + now * 2) * s * 1.3, y + 6 + g_ * 24, q.y, 8 * (1 - g_), '#eafffa'); } else if (q.tipo == 'ouro') m(tmp, 'cil', '#ffd23c', q.x, y, q.y, 5, 2, 5, 1).rotation.set(1.2, 0, now * 4); else { m(tmp, 'gema', '#ff5d7a', q.x, y + 3, q.y, 8, 8, 8, 1).rotation.y = now * 2; brilho(q.x, y, q.y, 40, '#a01a3a'); } }
  for (const h of hz) { if (!naTela(h.x, h.y, 40)) continue; if (h.arte) TIRO3D[h.arte](h, now, dtA); else if (h.tipo == 'esqueleto') { const a = Math.atan2(h.vx, h.vy), s = Math.sin(a), c = Math.cos(a); m(tmp, 'cubo', '#8a6a4a', h.x, 20, h.y, 2, 2, 22).rotation.y = a; m(tmp, 'cubo', '#e8e4df', h.x + s * 12, 20, h.y + c * 12, 4, 4, 5).rotation.y = a; m(tmp, 'cubo', '#ff8a5a', h.x - s * 10, 20, h.y - c * 10, 5, 2, 5, 1).rotation.y = a; lote.aviso(h.x, h.y, 26, '#ff5a3a'); } else { const c = h.tipo == 'chefe' ? '#ff3b6b' : '#c85cff', q = m(tmp, 'cubo', c, h.x, 18, h.y, 10, 10, 10, 1); q.rotation.set(now * 5, now * 4, 0); m(tmp, 'cubo', '#ffffff', h.x, 18, h.y, 5, 5, 5, 1).rotation.set(now * 5, now * 4, 0); lote.aviso(h.x, h.y, 38, c); } }
  const dt = efeitos(now); if (cena == 'jogo') arcano(now, dt); desenharPerigos(now); desenharZonas(now, dt);
  for (const q of [...(saidas || []), ...(chegada ? [chegada] : [])]) { const { x, y } = q, c = COR_PORTA(q.dif); if (q.escada) { for (let i = 0; i < 8; i++) m(tmp, 'cubo', i % 2 ? '#6a5f8c' : '#7d72a0', x, (i + 1) * 4, y - i * 14, 76, (i + 1) * 8, 14); for (const l of [-1, 1]) { m(tmp, 'cil', '#4a4258', x + l * 46, 35, y, 5, 70, 5); brilho(x + l * 46, 78, y, 44 + Math.sin(now * 9 + l) * 6, c); } } else { for (const r of [46, 42]) { const a = m(tmp, 'anel', c, x, 50, y, r, r, r * 3, 1); a.rotation.z = now; } for (let i = 0; i < 30; i++) { const k = (i / 30 + now * .25) % 1, a = i * 2.4 + now * 3; brilho(x + Math.cos(a) * 44 * (1 - k), 50 + Math.sin(a) * 44 * (1 - k), y, 10 + k * 22, c); } brilho(x, 50, y, 90, c); } }
  desenharAtaques(now, dt); const forcaM = Math.sqrt(Math.max(1, marcas.length)) * (vistosAntes > 25 ? 1.6 : 1);
  for (const k of marcas) { const p = 1 - k.t / k.tt; lote.mostrar('circulo', k.x, k.y, 0, k.r, 0, p, '#ff5a4a', 1 / forcaM); }
  // cercado, o herói ganha um aro por cima de tudo para não sumir no meio da horda
  if (vistosAntes > 25 && cena == 'jogo' && !P.morto && !tr) { lote.avisoChao(7, P.x, P.y, 24, '#2ff5dc', .95); lote.avisoChao(9, P.x, P.y - 58 - Math.sin(now * 6) * 3, 5, '#2ff5dc', .9); }
  for (const w of ondas) for (let i = 0; i < 72; i++) { const a = i * TAU / 72, d = Math.atan2(Math.sin(a - w.vao), Math.cos(a - w.vao)); if (Math.abs(d) > .45) lote.aviso(w.x + Math.cos(a) * w.r, w.y + Math.sin(a) * w.r, 32, w.frio ? '#6fd8ff' : '#3a8fd0'); }
  if (nevoa) for (let i = 0; i < 90; i++) { const a = i * TAU / 90 + now * .1; brilho(Math.cos(a) * (nevoa + 25), 18 + Math.sin(now * 2 + i) * 8, Math.sin(a) * (nevoa + 25), 80, '#5f9e20'); }
  for (const p of pr) { projetil3d(p, now, dt); }
  g.textAlign = 'center'; g.lineJoin = 'round';
  for (const f of fx) {
    if (f.n != null) { if (f.num && !cfg.dano) continue; V.set(f.x, 40, f.y).project(cam); const x = (V.x + 1) * W / 2, y = (1 - V.y) * H / 2 - (.6 - Math.min(.6, f.t)) * 34; if (x < -80 || x > W + 80 || y < -40 || y > H + 40) continue; const q = letreiro(f.n, Math.round(15 * (f.g || 1)), f.c); g.globalAlpha = Math.min(1, f.t * 5);
      // o número nasce grande e assenta; o crítico ganha uma estrela atrás
      if (f.num) { f.t0 = f.t0 || f.t; const u = lim((f.t0 - f.t) / .12), e = 1 + (1 - u) * (f.crit ? .9 : .35); if (f.crit) { g.fillStyle = '#ff7a1f'; const R_ = 17 * e; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + .2, r_ = i % 2 ? R_ * .5 : R_ * (i % 4 ? .85 : 1.25); g.lineTo(x + Math.cos(a) * r_ * 1.5, y - 7 + Math.sin(a) * r_ * .85); } g.globalAlpha *= .75; g.fill(); g.globalAlpha = Math.min(1, f.t * 5); } g.drawImage(q, x - q.lx * e / 2, y - q.base * e, q.lx * e, q.ly * e); }
      else g.drawImage(q, x - q.lx / 2, y - q.base, q.lx, q.ly); g.globalAlpha = 1; }
    else if (f.arte) efeito3d(f, now, dt);
    else if (f.x2 != null) lote.linha(f.x, 22, f.y, f.x2, 22, f.y2, 9, f.c, .8);
    else anelDeFogo(f, now, dt);
  }
  if (cena == 'jogo') { desenharCrateras(dt, now); passoMiudos(dt); } destrocos.passo(dt); for (const q of clarões) q.t -= dt;
  desenharSetas(); lote.terminar(now); guardarPecas(); terminarBlocos(now); terminarMoldes(); luz.passo(dt); fumo.passo(dt); $('veu').style.background = TORRE.atual.clima == 'breu' && cena == 'jogo' ? 'radial-gradient(circle,#0000 24%,#05020ab8 74%)' : TORRE.atual.clima == 'nevasca' ? 'radial-gradient(circle,#0000 40%,#a8d0e84a 100%)' : ''; R3.render(sc, cam);
};
draw = desenho3D; projetar = projetar3D;
