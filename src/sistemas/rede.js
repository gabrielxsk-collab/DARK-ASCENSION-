// ===== Ranking, nome e amigos: a conversa com o banco online =====
// O jogo nunca espera por aqui: sem internet tudo segue igual e os recordes vão na próxima vez.
// A chave abaixo é a pública do Supabase, feita para ficar no navegador: ela só alcança as funções de banco/001_ranking_e_amigos.sql.
const REDE = { ligada: false, url: 'https://qpsqhxmcnofkhihomibl.supabase.co/rest/v1/rpc/', chave: 'sb_publishable_8MUXizado3AghWMs_cXIQg_2vdH-p5-', enviado: '', espera: 0, vez: null };
// ligada: vira true quando as tabelas do banco existem. Dentro do Claude a página não alcança outros sites
const semBanco = () => emQuadro || !REDE.ligada;
const temConta = () => !!DES.conta.segredo;
async function chamarRede(funcao, dados = {}) {
  const corte = new AbortController(), fim = setTimeout(() => corte.abort(), 12000);
  try { const r = await fetch(REDE.url + funcao, { method: 'POST', headers: { apikey: REDE.chave, 'Content-Type': 'application/json' }, body: JSON.stringify(dados), signal: corte.signal }); if (!r.ok) throw Error('resposta ' + r.status); return await r.json(); } finally { clearTimeout(fim); }
}
const comConta = (funcao, dados) => chamarRede(funcao, { p_segredo: DES.conta.segredo, ...dados });
// tudo o que o ranking e os amigos podem ver. Mandar de novo não estraga nada: o banco só guarda o que melhora
function retratoRede() {
  const q = DES.torre, c = DES.corrida, d = DES.dia, viva = cena == 'jogo' && P && P.afin && !P.morto && !P.fechada, r = viva ? { n: TORRE.n, P } : RUN.dados;
  return { torre: q.andar >= META.melhor ? { andar: q.andar, tempo: q.tempo, nivel: q.nivel, magia: q.magia } : { andar: META.melhor }, corrida: { chefes: c.chefes, tempo: c.tempo }, dia: { data: d.data, pontos: d.melhor, tempo: d.tempo, chefes: d.chefes, venceu: d.venceu }, agora: r ? { modo: r.P.modo || '', andar: r.n, nivel: r.P.lv, magia: r.P.afin } : null };
}
// uma só remessa por vez; quem chega no meio espera a atual e confere se ainda falta algo
function enviarRede() {
  if (DEPURAR || semBanco() || !temConta()) return Promise.resolve(false);
  return REDE.vez = (REDE.vez || Promise.resolve()).then(async () => { const foto = retratoRede(), txt = DES.conta.segredo + JSON.stringify(foto); if (txt == REDE.enviado) return true; try { const r = await comConta('jogador_enviar', { p_dados: foto }); if (r.erro) return false; REDE.enviado = txt; return true; } catch (e) { return false; } });
}
// junta vários avisos seguidos (salvar, recorde, fim da partida) em um envio só
function avisarRede() { if (!temConta()) return; clearTimeout(REDE.espera); REDE.espera = setTimeout(enviarRede, 900); }
addEventListener('online', avisarRede);
async function criarConta(nome) { const r = await chamarRede('jogador_criar', { p_nome: nome }); if (r.segredo) { DES.conta = { nome: r.nome, codigo: r.codigo, segredo: r.segredo }; salvarDes(); await enviarRede(); } return r; }
async function renomearConta(nome) { const r = await comConta('jogador_renomear', { p_nome: nome }); if (r.nome) { DES.conta.nome = r.nome; salvarDes(); } return r; }
function esquecerConta() { DES.conta = { nome: '', codigo: '', segredo: '' }; REDE.enviado = ''; salvarDes(); }
async function apagarConta() { const r = await comConta('jogador_apagar'); if (r.ok) esquecerConta(); return r; }
