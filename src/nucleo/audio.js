// ===== Som criado em código (sem arquivos externos) =====
let ac = null, som = null, trilha = null, nota = 0, ultimoSom = {};
function ligarAudio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state == 'suspended') ac.resume(); } catch (e) {} }
addEventListener('pointerdown', ligarAudio); addEventListener('keydown', ligarAudio);
function tom(tipo, de, para, ini, dur, vol) { const o = ac.createOscillator(), v = ac.createGain(), a = ac.currentTime + ini; o.type = tipo; o.frequency.setValueAtTime(de, a); o.frequency.exponentialRampToValueAtTime(para, a + dur); v.gain.setValueAtTime(.001, a); v.gain.exponentialRampToValueAtTime(vol, a + dur * .15); v.gain.exponentialRampToValueAtTime(.001, a + dur); o.connect(v); v.connect(som); o.start(a); o.stop(a + dur + .05); }
function chiado(freq, ini, dur, vol) { const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const f = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); f.buffer = b; q.type = 'lowpass'; q.frequency.value = freq; v.gain.value = vol; f.connect(q); q.connect(v); v.connect(som); f.start(ac.currentTime + ini); }
const SONS = {
  fogo: [.12, .3, () => chiado(900, 0, .2, .8)], gelo: [.12, .3, () => tom('triangle', 1100, 420, 0, .22, .3)],
  raio: [.12, .3, () => { chiado(5000, 0, .1, .6); tom('square', 620, 120, 0, .1, .14); }], veneno: [.12, .3, () => tom('sine', 260, 90, 0, .2, .4)],
  acerto: [.07, .16, () => chiado(2200, 0, .06, .6)], morte: [.09, .25, () => { chiado(700, 0, .16, .7); tom('sine', 180, 60, 0, .16, .3); }],
  dor: [.2, .6, () => { chiado(500, 0, .2, 1); tom('sawtooth', 190, 70, 0, .22, .3); }], esquiva: [.2, .35, () => chiado(1500, 0, .2, .8)],
  ouro: [.06, .22, () => tom('triangle', 1300, 1900, 0, .1, .3)], cura: [.2, .4, () => { tom('sine', 520, 780, 0, .3, .3); tom('sine', 780, 1040, .12, .3, .25); }],
  sinergia: [.12, .35, () => { tom('triangle', 420, 1250, 0, .22, .3); chiado(3000, 0, .15, .4); }], aviso: [.3, .3, () => tom('square', 320, 300, 0, .14, .16)],
  pedra: [.12, .34, () => { chiado(260, 0, .3, 1.2); tom('sine', 95, 38, 0, .28, .6); }], osso: [.1, .22, () => { tom('square', 520, 240, 0, .05, .2); tom('square', 700, 300, .05, .05, .15); chiado(2600, 0, .06, .5); }],
  arcano: [.14, .25, () => { tom('sine', 340, 820, 0, .18, .3); tom('triangle', 510, 1200, .03, .16, .2); }],
  nivel: [.3, .5, () => [392, 523, 659, 784].forEach((f, i) => tom('triangle', f, f, i * .08, .3, .3))], reliquia: [.3, .5, () => [330, 415, 554, 659, 880].forEach((f, i) => tom('sine', f, f * 1.01, i * .09, .5, .3))],
  porta: [.3, .5, () => { chiado(380, 0, .5, 1); tom('sine', 90, 55, 0, .5, .5); }], chefe: [.5, .7, () => { tom('sawtooth', 70, 45, 0, 1.4, .4); tom('sawtooth', 104, 68, .1, 1.3, .3); chiado(300, 0, 1, .8); }],
  queda: [1, .5, () => { tom('sawtooth', 260, 48, 0, 1.3, .35); tom('sine', 180, 40, .2, 1.4, .3); }],
  portal: [1, .7, () => { tom('sawtooth', 180, 38, 0, 1.8, .22); tom('sine', 110, 520, 0, 1.9, .25); tom('sine', 113, 530, 0, 1.9, .18); chiado(700, .2, 1.5, .5); tom('sine', 70, 45, 2, 1.2, .35); }],
  escada: [1, .7, () => { for (let i = 0; i < 8; i++) { const q = i < 5 ? 1 : 1 - (i - 4) * .22; chiado(i % 2 ? 520 : 420, i * .34, .13, 1.3 * q); tom('sine', 95, 60, i * .34, .12, .3 * q); } }],
};
function tocar(nome) {
  const s = SONS[nome]; if (!s || !ac || !cfg.efeitos || ac.currentTime - (ultimoSom[nome] ?? -9) < s[0]) return; ultimoSom[nome] = ac.currentTime;
  try { som = ac.createGain(); som.gain.value = cfg.efeitos * s[1]; som.connect(ac.destination); s[2](); const no = som; setTimeout(() => no.disconnect(), 4000); } catch (e) {}
}
// trilha ambiente: tensa em combate, calma fora dele
setInterval(() => {
  if (!ac || ac.state != 'running') return; if (!trilha) { trilha = ac.createGain(); trilha.connect(ac.destination); } trilha.gain.value = cfg.musica * .5; if (!cfg.musica) return;
  const luta = cena == 'jogo' && !paused && en.length > 0, chefe_ = luta && en.some(o => o.boss), esc = [110, 130.8, 146.8, 164.8, 196, 220], base = [55, 43.65, 49, 41.2][(nota >> 3) % 4], a = ac.currentTime;
  const toca = (tipo, f, dur, vol, ini = 0) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = tipo; o.frequency.value = f; v.gain.setValueAtTime(.001, a + ini); v.gain.exponentialRampToValueAtTime(vol, a + ini + dur * .25); v.gain.exponentialRampToValueAtTime(.001, a + ini + dur); o.connect(v); v.connect(trilha); o.start(a + ini); o.stop(a + ini + dur + .1); };
  if (nota % 4 == 0) { toca('triangle', base * 2, 5, .25); toca('sine', base * 3, 5, .12); }
  if (luta) for (let i = 0; i < 2; i++) toca('triangle', base * (chefe_ && i ? 2.12 : 1), .3, .4, i * .55);
  if (Math.random() < (luta ? .75 : .5)) toca('sine', rnd(esc) * 2, luta ? .7 : 1.6, .13, .3); nota++;
}, 1100);
