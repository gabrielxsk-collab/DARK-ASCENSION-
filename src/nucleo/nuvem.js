// ===== Mesmo progresso no computador e no celular (só quando o jogo abre pelo link do Claude) =====
// Fora do link, ou sem conexão, tudo continua funcionando com o que está salvo no aparelho.
const nuvem = { doc: null, pronta: false, ocupada: false, pendente: false, chegou: null };
function aplicarNuvem() {
  const d = nuvem.chegou; if (!d || cena != 'titulo') return; nuvem.chegou = null; const m = lerMeta(d.meta), r = validarRun(d.run); let mudou = false;
  if (m) { const j = juntarMeta({ ...META }, m); if (JSON.stringify(j) != JSON.stringify(META)) { Object.assign(META, j); guardar(CHAVE_META, META); mudou = true; } } if (d.des) { const j = juntarDes(DES, lerDes(d.des)); if (JSON.stringify(j) != JSON.stringify(DES)) { DES = j; guardar(CHAVE_DES, DES); mudou = true; } } if (r.quando > RUN.quando) { RUN = r; guardar(CHAVE_RUN, RUN); mudou = true; }
  if (mudou && ov.className == 'inicio') titulo();
}
async function enviarNuvem() {
  if (!nuvem.pronta) return; if (nuvem.ocupada) { nuvem.pendente = true; return; } nuvem.ocupada = true;
  try { await nuvem.doc.set({ save: JSON.stringify({ meta: META, run: RUN, des: DES }) }); } catch (e) { console.warn('Progresso não enviado:', e.message); }
  nuvem.ocupada = false; if (nuvem.pendente) { nuvem.pendente = false; enviarNuvem(); }
}
(async () => {
  try {
    if (DEPURAR || !window.claude || !claude.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    nuvem.doc = db.doc('data/users/' + id + '/progresso'); let feito = false;
    nuvem.doc.onSnapshot(s => { if (s.metadata && s.metadata.fromCache) return; if (s.exists) { try { nuvem.chegou = JSON.parse(s.data().save); } catch (e) {} aplicarNuvem(); } if (!feito) { feito = true; nuvem.pronta = true; aoSalvar = enviarNuvem; if (!nuvem.chegou && (!vazio(META) || RUN.dados)) enviarNuvem(); } }, e => console.warn('Progresso só neste aparelho:', e.message));
  } catch (e) { console.warn('Progresso só neste aparelho:', e.message); }
})();
