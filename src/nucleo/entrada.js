// ===== Teclado, mouse e toque: os três controlam o mesmo jogo =====
let toque = matchMedia('(pointer:coarse)').matches;         // qual controle foi usado por último
const digitando = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
addEventListener('keydown', e => {
  toque = false; if (digitando(e)) return; const k = e.key.toLowerCase();
  if (paused) { navegarMenu(k, e); return; }
  if (k == 'm') { abrirMapa(); return; }
  keys[k] = 1; if (k.startsWith('arrow') || k == ' ') e.preventDefault();
});
// setas andam entre os botões do menu, números escolhem cartas e Esc volta
function navegarMenu(k, e) {
  if (opts[k - 1] && !e.repeat) { opts[k - 1].f(); return; } if (k == 'enter' && !e.repeat && ov.className == 'saidas' && !box.contains(document.activeElement)) { opts[0].f(); return; } if (k == ' ' && !box.contains(document.activeElement)) { e.preventDefault(); return; } if (!k.startsWith('arrow')) return; e.preventDefault();
  const l = [...box.querySelectorAll('button:not(:disabled)')], i = l.indexOf(document.activeElement); if (!l.length) return; if (i < 0) { l[0].focus(); return; }
  const a = l[i].getBoundingClientRect(), cx = a.left + a.width / 2, cy = a.top + a.height / 2, [dx, dy] = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]; let melhor = null, nota = 1e9;
  for (const b of l) { if (b == l[i]) continue; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy, frente = x * dx + y * dy, lado = Math.abs(x * dy) + Math.abs(y * dx); if (frente > 6 && frente + lado * 2 < nota) { nota = frente + lado * 2; melhor = b; } } if (melhor) { melhor.focus(); melhor.scrollIntoView({ block: 'nearest' }); }
}
addEventListener('keyup', e => delete keys[e.key.toLowerCase()]);
// solta tudo: numa troca de tela o aparelho às vezes engole o "tirei o dedo", e o analógico ficava preso
function soltarControles() { keys = {}; joy = null; toquesVivos.clear(); }
addEventListener('blur', () => { soltarControles(); pausar(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { soltarControles(); pausar(); } });
addEventListener('pointerdown', e => toque = e.pointerType != 'mouse', true);
addEventListener('contextmenu', e => { if (!digitando(e)) e.preventDefault(); });
// analógico: nasce onde o dedo ou o mouse encosta, ou no próprio desenho dele.
// A base segue o dedo quando ele passa da borda: para inverter a direção basta voltar um pouco.
const stick = $('stick'), raioStick = () => 44 * escalaUI, CORDA = 1.12;
function pegar(e, x0, y0) { if (paused || joy && joy.id != e.pointerId && toquesVivos.has(joy.id)) return; joy = { id: e.pointerId, stick: 1, x0, y0, x: e.clientX, y: e.clientY }; puxarBase(); try { e.target.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); }
function puxarBase() { const dx = joy.x - joy.x0, dy = joy.y - joy.y0, d = Math.hypot(dx, dy), m = raioStick() * CORDA; if (d > m) { const k = 1 - m / d; joy.x0 += dx * k; joy.y0 += dy * k; } }
const toquesVivos = new Set(); addEventListener('pointerdown', e => { if (e.isPrimary && e.pointerType != 'mouse') toquesVivos.clear(); toquesVivos.add(e.pointerId); }, true);   // o primeiro dedo na tela prova que não há outro
cv.onpointerdown = e => pegar(e, e.clientX, e.clientY);
stick.onpointerdown = e => { const r = stick.getBoundingClientRect(); pegar(e, r.left + r.width / 2, r.top + r.height / 2); };
addEventListener('pointermove', e => { if (joy && joy.id == e.pointerId) { joy.x = e.clientX; joy.y = e.clientY; puxarBase(); } }, { passive: true });
const soltar = e => { toquesVivos.delete(e.pointerId); if (joy && joy.id == e.pointerId) joy = null; };
for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { if (!e.touches.length) { toquesVivos.clear(); joy = null; delete keys[' ']; } }, true);
// nada de arrastar, esticar ou dar zoom na página durante a luta
addEventListener('touchmove', e => { if (!paused && e.cancelable) e.preventDefault(); }, { passive: false }); addEventListener('gesturestart', e => e.preventDefault());
addEventListener('pointerup', soltar, true); addEventListener('pointercancel', soltar, true);
function direcao() {
  if (joy) return [(joy.x - joy.x0) / raioStick(), (joy.y - joy.y0) / raioStick()];
  return [(keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0)];
}
