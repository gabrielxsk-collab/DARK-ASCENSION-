// ===== Passagem entre andares em três etapas: entrada, travessia e chegada =====
let tr = null, chegada = null; const anim = { escala: 1, alfa: 1, alt: 0, zoom: 1, treme: 0 };
const COR_PORTA = d => d ? '#d0306a' : '#3f9cff';
function limparTransicao() { tr = chegada = troca = saidas = null; Object.assign(anim, { escala: 1, alfa: 1, alt: 0, zoom: 1, treme: 0 }); $('suga').style.opacity = $('cor').style.opacity = $('titulo').style.opacity = 0; }
function entrarSaida(q) { tr = { g: q, t: 0, x0: P.x, y0: P.y, carregou: false, dur: q.escada ? 1.5 : 1.2 }; keys = {}; joy = null; tocar(q.escada ? 'escada' : 'portal'); }
function passoTransicao(dt) {
  const T0 = tr.dur, q = tr.g, escada = q.escada; tr.t += dt; const a_ = tr.t, fim = T0 + .8, volta = fim + .5, n = TORRE.n + (tr.carregou ? 0 : 1); P.anda = 1; P.pulo = 0; P.acao = null;
  if (!tr.carregou) {
    const k = suave(a_ / T0);
    if (escada) { const a = lim(a_ / .35); P.x = tr.x0 + (q.x - tr.x0) * suave(a); const sobe = lim((a_ - .2) / (T0 + .3)); P.y = tr.y0 + (q.y - 95 - tr.y0) * sobe; anim.alt = sobe * 62; }
    else { P.x = tr.x0 + (q.x - tr.x0) * k; P.y = tr.y0 + (q.y - tr.y0) * k; anim.escala = 1 - .8 * k; anim.alfa = 1 - lim((a_ - .5) / (T0 - .4)); anim.treme = k * 5; $('suga').style.setProperty('--c', COR_PORTA(q.dif)); $('suga').style.opacity = k * (1 - lim((a_ - T0 - .3) / .5)); }
    anim.zoom = 1 + .3 * suave(a_ / (T0 + .6)); const c = $('cor'), f = lim((a_ - T0) / .8); c.style.background = escada || f > .45 ? '#000' : COR_PORTA(q.dif); c.style.opacity = escada ? f : f < .45 ? f * 1.6 : 1;
    $('titulo').firstChild.textContent = P.modo == 'corrida' ? `Chefe ${n}: ${chefeDoAndar(n)}` : `Andar ${n}: ${biomaDo(n).nome}`; $('titulo').lastChild.textContent = (P.modo == 'corrida' ? biomaDo(n).nome : alemDoEclipse(n) ? planoAlem(n).duplo ? 'Dois chefes esperam no fim' : 'Um chefe espera no fim' : n % 2 ? 'O guardião espera no fim' : 'O chefe espera no fim') + (q.lei ? ' · ' + REGRAS[q.lei].nome : q.dif ? ' · Difícil' : ''); $('titulo').style.opacity = lim((a_ - fim + .3) / .3); $('titulo').style.color = q.dif ? '#ff7a9c' : '#9fd0ff';
    if (a_ >= fim) { anim.treme = 0; anim.escala = escada ? 1 : .2; anim.alfa = escada ? 1 : 0; anim.alt = escada ? -26 : 0; P.dif = !q.lei && q.dif; if (q.lei) aceitarLei(q); if (P.dif) P.dificeis = (P.dificeis || 0) + 1; curar(P.max * .2); if (P.modo == 'corrida') P.hp = P.max; iniciarAndar(n); tr.carregou = true; chegada = { x: 0, y: escada ? 50 : 0, escada, dif: q.dif, some: 0 }; P.x = 0; P.y = chegada.y; }
  } else {
    const u = a_ - volta; if (u < 0) return; const a = suave(u); $('cor').style.opacity = 1 - a; $('titulo').style.opacity = 1 - a; anim.zoom = 1.3 - .3 * a; const w = suave(u / .8); P.y = chegada.y + (chegada.escada ? -85 : 95) * w;
    if (chegada.escada) anim.alt = -26 * (1 - w); else { anim.escala = .2 + .8 * suave(u / .6); anim.alfa = lim(u / .5); } if (u >= 1) { const c = chegada; limparTransicao(); chegada = c; c.some = 2; P.inv = .2; P.intang = 1; }
  }
}
