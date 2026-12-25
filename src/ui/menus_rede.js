// ===== Telas online: ranking, nome do jogador e amigos =====
// Nomes vêm de outras pessoas: entram sempre como texto (textContent), nunca como HTML.
const ERROS_REDE = { tamanho: 'Use de 3 a 16 letras ou números.', letras: 'Use só letras, números, espaço, ponto, hífen ou _.', proibido: 'Esse nome não pode ser usado. Escolha outro.', usado: 'Esse nome já tem dono. Tente outro.', cheio: 'Muita gente entrando agora. Tente daqui a pouco.', conta: 'Seu perfil não foi encontrado. Ele pode ter sido apagado em outro aparelho.', ninguem: 'Não encontrei ninguém com esse nome ou código.', voce: 'Esse é você.', ja: 'Vocês já são amigos.', pedido: 'Você já enviou um pedido. Falta a pessoa aceitar.', limite: 'O limite de amigos ou de pedidos foi atingido.' };
const SEM_REDE = 'Não consegui falar com o ranking. Confira a internet e tente de novo.';
const el = (tag, classe = '', texto = '') => { const e = document.createElement(tag); e.className = classe; if (texto !== '') e.textContent = texto; return e; };
const botao = (texto, f, classe = '') => { const b = el('button', classe, texto); b.type = 'button'; b.onclick = f; return b; };
const desenhado = nome => { const s = el('span', 'fig'); s.innerHTML = img(nome); return s; };
const milhar = v => v.toLocaleString('pt-BR'), haQuanto = s => s < 90 ? 'agora há pouco' : s < 5400 ? `há ${Math.round(s / 60)} min` : s < 129600 ? `há ${Math.round(s / 3600)} h` : `há ${Math.round(s / 86400)} dias`;
const ontem = () => { const d = new Date(hoje() + 'T12:00:00'); d.setDate(d.getDate() - 1); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('-'); };
// campo com botão e recado embaixo. acao devolve o texto do recado, ou nada quando a tela já mudou
function formulario(rotulo, dica, texto, acao, op = {}) {
  const f = el('form', 'campo'), r = el('label', '', rotulo), i = document.createElement('input'), b = el('button', 'forte', texto), n = el('p', 'nota recado'); i.type = 'text'; i.maxLength = op.max || 16; i.placeholder = dica; i.value = op.valor || ''; i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.enterKeyHint = 'done'; n.setAttribute('role', 'status');
  const linha = el('div', 'junto'); linha.append(i, b); r.append(linha); f.append(r, n);
  f.onsubmit = async e => { e.preventDefault(); if (b.disabled) return; const v = i.value.trim(); if (!v) { n.textContent = op.vazio || ERROS_REDE.tamanho; i.focus(); return; } b.disabled = true; n.textContent = 'Um instante...'; let m; try { m = await acao(v); } catch (_) { m = SEM_REDE; } b.disabled = false; n.textContent = m || ''; if (op.limpa && m) i.value = ''; }; return f;
}
// dentro do Claude a página não pode acessar outros sites: lá só dá para apontar o caminho
function semSaida(alvo) { if (!emQuadro) { alvo.replaceChildren(el('p', 'vazio', 'O placar online abre em breve. Seus recordes já estão sendo guardados neste aparelho e entram nele depois.')); return; } const p = el('div', 'vazio'); p.innerHTML = `<p>O ranking e os amigos funcionam no site do jogo:</p><a href="${SITE}" target="_blank" rel="noopener">${SITE.replace('https://', '')}</a><p>Para levar seu progresso, use Configurações, Exportar ou importar progresso.</p>`; alvo.replaceChildren(p); }
function falhouRede(alvo, repetir, texto = SEM_REDE) { const d = el('div', 'vazio'); d.append(el('p', '', texto), botao('Tentar de novo', repetir)); alvo.replaceChildren(d); }
function perfilPerdido(alvo, depois) { const d = el('div', 'vazio'); d.append(el('p', '', ERROS_REDE.conta), botao('Criar outro nome', () => { esquecerConta(); menuNome(depois); })); alvo.replaceChildren(d); }

// --- nome do jogador ---
function menuNome(voltar) {
  menu(temConta() ? 'Seu perfil' : 'Escolha seu nome', temConta() ? '' : 'É com ele que você aparece no ranking e para os amigos.', [], 'painel rede'); if (semBanco()) { const c = el('div'); box.append(c, botao('Voltar', voltar, 'volta')); semSaida(c); return; }
  const c = DES.conta, tem_ = temConta();
  box.append(formulario(tem_ ? 'Mudar nome' : 'Nome de jogador', 'De 3 a 16 letras ou números', tem_ ? 'Salvar' : 'Criar', async v => { const r = await (tem_ ? renomearConta(v) : criarConta(v)); if (r.erro) return ERROS_REDE[r.erro] || SEM_REDE; tocar('reliquia'); if (tem_) return `Pronto. Agora você é ${r.nome}.`; voltar(); }, { valor: c.nome }));
  box.append(el('p', 'nota', 'Todos os jogadores veem este nome. Prefira um apelido, sem seu nome completo.'));
  if (tem_) {
    box.append(el('p', 'nota', 'Para usar este perfil em outro aparelho, leve o código de Configurações, Exportar ou importar progresso. Quem tiver esse código entra no seu perfil.'));
    let certeza = false; const n = el('p', 'nota'); n.setAttribute('role', 'status'); const b = botao('Apagar perfil online', async () => { if (!certeza) { certeza = true; b.textContent = 'Apagar de vez?'; n.textContent = 'Seu nome, seus lugares no ranking e seus amigos somem. O progresso deste aparelho continua.'; return; } b.disabled = true; try { await apagarConta(); voltar(); } catch (e) { n.textContent = SEM_REDE; b.disabled = false; } }); const d = el('div', 'rodape'); d.append(b, botao('Voltar', voltar, 'volta')); box.append(n, d);
  } else box.append(botao('Voltar', voltar, 'volta'));
}

// --- ranking ---
const PLACARES = {
  torre: { nome: 'Além do Eclipse', curto: 'Torre', icone: 'olho', texto: 'Quem chegou mais alto na torre. Empate vai para o mais rápido.', valor: d => `Andar ${d.andar}`, resto: d => [d.andar > CONFIG.andares && `${d.andar - CONFIG.andares} além do eclipse`, d.magia && MAGIAS[d.magia].nome, d.nivel && `nível ${d.nivel}`, d.tempo && relogio(d.tempo)] },
  corrida: { nome: 'Corrida dos Chefes', curto: 'Corrida', icone: 'coroa', texto: 'Os dez chefes no menor tempo. Quem ainda não venceu conta pelos chefes.', valor: d => d.tempo ? relogio(d.tempo) : `${d.chefes} de ${CONFIG.desafios.corrida.andares}`, resto: d => [d.tempo ? 'dez chefes vencidos' : 'chefes vencidos'] },
  dia: { nome: 'Desafio do Dia', curto: 'Dia', icone: 'tempo', texto: 'A torre é a mesma para todos e muda à meia-noite.', valor: d => `${milhar(d.pontos)} pontos`, resto: d => [d.venceu ? 'venceu' : `${d.chefes} ${d.chefes == 1 ? 'chefe' : 'chefes'}`, d.tempo && relogio(d.tempo)] },
};
const detalhe = (tipo, d) => PLACARES[tipo].resto(d).filter(Boolean).join(' · ');
function menuRanking(tipo = 'torre', data = hoje()) {
  const q = PLACARES[tipo], eDeNovo = () => menuRanking(tipo, data); menu('Ranking', q.texto, [], 'rede ranking'); const abas = el('div', 'abas'), corpo = el('div', 'corpo'), pe = el('div');
  for (const k in PLACARES) { const b = botao('', () => menuRanking(k)); b.append(desenhado(PLACARES[k].icone), el('b', 'longo', PLACARES[k].nome), el('b', 'curto', PLACARES[k].curto)); b.setAttribute('aria-pressed', k == tipo); b.setAttribute('aria-label', PLACARES[k].nome); abas.append(b); }
  box.querySelector('p').before(abas); if (tipo == 'dia') { const d = el('div', 'abas dias'); for (const [n, v] of [['Hoje', hoje()], ['Ontem', ontem()]]) { const b = botao(`${n}, ${dataBonita(v)}`, () => menuRanking('dia', v)); b.setAttribute('aria-pressed', v == data); d.append(b); } box.append(d); }
  box.append(corpo, pe, botao('Voltar', titulo, 'volta')); if (semBanco()) { semSaida(corpo); return; } corpo.append(el('p', 'vazio', 'Buscando os recordes...'));
  if (temConta()) { const d = el('div', 'quem'); d.append(el('span', '', 'Você joga como'), el('b', '', DES.conta.nome), botao('Perfil', () => menuNome(eDeNovo))); pe.append(d); }
  else { const d = el('div', 'quem'); d.append(el('span', '', 'Seus recordes ainda não aparecem aqui.'), botao('Escolher meu nome', () => menuNome(eDeNovo), 'forte')); pe.append(d); }
  (async () => {
    let r; try { await enviarRede(); r = await chamarRede('ranking', { p_tipo: tipo, p_data: data, p_segredo: DES.conta.segredo || null }); } catch (e) { if (corpo.isConnected) falhouRede(corpo, eDeNovo); return; } if (!corpo.isConnected) return; corpo.replaceChildren();
    if (!r.topo.length) { corpo.append(el('p', 'vazio', tipo == 'dia' ? data == hoje() ? 'Ninguém marcou pontos hoje. O primeiro lugar está livre.' : 'Ninguém jogou neste dia.' : 'Ainda não há ninguém aqui. O primeiro lugar está livre.')); return; }
    const um = r.topo[0], lider = el('section', 'lider' + (um.eu ? ' eu' : '')), t_ = el('div'); t_.append(el('small', '', tipo == 'torre' ? 'Quem chegou mais longe' : tipo == 'dia' ? 'Líder do dia' : 'Mais rápido da torre'), el('b', '', um.nome), el('strong', '', q.valor(um)), el('span', '', detalhe(tipo, um))); lider.append(desenhado('trofeu'), t_); corpo.append(lider);
    const l = el('ol', 'postos'), linha = d => { const i = el('li', d.eu ? 'eu' : d.amigo ? 'amigo' : ''), m = el('div'); m.append(el('b', '', d.nome), el('span', '', detalhe(tipo, d))); if (d.eu || d.amigo) m.firstChild.append(el('em', '', d.eu ? 'você' : 'amigo')); i.append(el('i', '', d.pos + 'º'), m, el('strong', '', q.valor(d))); return i; };
    if (r.meu && r.meu.pos > 8) { const m = el('ol', 'postos meu'); m.append(linha(r.meu)); corpo.append(m); } for (const d of r.topo.slice(1)) l.append(linha(d)); if (l.children.length) corpo.append(l); corpo.append(el('p', 'nota', r.total == 1 ? '1 jogador no placar' : `${milhar(r.total)} jogadores no placar`));
  })();
}
// no fim da partida: diz em que lugar o resultado ficou
async function mostrarLugar(tipo) {
  if (!temConta() || semBanco() || DEPURAR) return; const alvo = box.querySelector('p');
  try { if (!await enviarRede()) return; const r = await chamarRede('ranking', { p_tipo: tipo, p_data: tipo == 'dia' ? P.dia : hoje(), p_segredo: DES.conta.segredo }); if (r.meu && alvo.isConnected) alvo.append(el('div', 'nova', `Seu lugar no ranking ${tipo == 'dia' ? 'deste dia' : tipo == 'corrida' ? 'da corrida' : 'da torre'}: ${r.meu.pos}º de ${milhar(r.total)}.`)); } catch (e) {}
}

// --- amigos ---
function progressoDe(f) {
  const d = el('dl'), linha = (a, b, c = '') => d.append(el('dt', '', a), el('dd', c, b)), g = f.agora;
  linha(f.visto < 900 && g ? 'Jogando agora' : 'Partida atual', g ? `${g.modo == 'corrida' ? 'Corrida, chefe' : g.modo == 'dia' ? 'Desafio do Dia, andar' : 'Torre, andar'} ${g.andar} · ${MAGIAS[g.magia].nome} · nível ${g.nivel}` : 'Nenhuma', f.visto < 900 && g ? 'viva' : '');
  linha('Mais longe na torre', f.torre ? `${PLACARES.torre.valor(f.torre)}${f.torre.tempo ? ' em ' + relogio(f.torre.tempo) : ''}` : 'Ainda não subiu'); linha('Corrida dos Chefes', f.corrida ? PLACARES.corrida.valor(f.corrida) + (f.corrida.tempo ? '' : ' chefes') : 'Ainda não jogou'); linha('Desafio de hoje', f.dia ? PLACARES.dia.valor(f.dia) : 'Ainda não jogou'); return d;
}
function menuAmigos(recado = '') {
  if (!temConta() && !semBanco()) { menuNome(() => temConta() ? menuAmigos() : titulo()); return; }
  menu('Amigos', '', [], 'rede amigos'); const corpo = el('div', 'corpo'), pe = el('div', 'rodape'); box.append(corpo, pe); pe.append(botao('Voltar', titulo, 'volta')); if (semBanco()) { semSaida(corpo); return; } pe.prepend(botao('Atualizar', () => menuAmigos())); corpo.append(el('p', 'vazio', 'Buscando seus amigos...'));
  const fazer = async (b, f, args, texto) => { b.disabled = true; try { const r = await comConta(f, args); menuAmigos(r.erro ? ERROS_REDE[r.erro] : texto); } catch (e) { b.disabled = false; aviso.textContent = SEM_REDE; } }, aviso = el('p', 'nota recado', recado); aviso.setAttribute('role', 'status');
  (async () => {
    let r; try { await enviarRede(); r = await comConta('amigos_painel', { p_data: hoje() }); } catch (e) { if (corpo.isConnected) falhouRede(corpo, () => menuAmigos()); return; } if (!corpo.isConnected) return; if (r.erro) { perfilPerdido(corpo, () => menuAmigos()); return; }
    if (r.eu.nome != DES.conta.nome || r.eu.codigo != DES.conta.codigo) { DES.conta.nome = r.eu.nome; DES.conta.codigo = r.eu.codigo; salvarDes(); }
    const eu = el('section', 'ficha_ eu'), h = el('header'), cod = botao(r.eu.codigo, async () => { try { await navigator.clipboard.writeText(r.eu.codigo); aviso.textContent = 'Código copiado. Mande para quem quer jogar com você.'; } catch (e) { aviso.textContent = `Seu código é ${r.eu.codigo}.`; } }, 'codigo'), nome = el('div'); cod.setAttribute('aria-label', `Copiar meu código de amigo: ${r.eu.codigo}`); nome.append(el('b', '', r.eu.nome), el('span', '', 'Seu código de amigo:')); nome.lastChild.append(' ', cod); h.append(nome, botao('Perfil', () => menuNome(() => temConta() ? menuAmigos() : titulo()), 'curta')); eu.append(h, progressoDe(r.eu));
    corpo.replaceChildren(eu, formulario('Adicionar amigo', 'Nome ou código', 'Adicionar', async v => { const x = await comConta('amigo_pedir', { p_alvo: v }); if (x.erro) return ERROS_REDE[x.erro] || SEM_REDE; menuAmigos(x.aceito ? `Você e ${x.nome} agora são amigos.` : `Pedido enviado para ${x.nome}.`); }, { vazio: 'Escreva o nome ou o código da pessoa.' }), aviso);
    if (r.recebidos.length) { corpo.append(el('h2', '', 'Pedidos para você')); for (const n of r.recebidos) { const d = el('div', 'pedido'), a = botao('Aceitar', () => fazer(a, 'amigo_responder', { p_nome: n, p_aceita: true }, `Você e ${n} agora são amigos.`), 'forte'), b = botao('Recusar', () => fazer(b, 'amigo_responder', { p_nome: n, p_aceita: false }, 'Pedido recusado.')); d.append(el('b', '', n), a, b); corpo.append(d); } }
    corpo.append(el('h2', '', r.amigos.length ? `Seus amigos (${r.amigos.length})` : 'Seus amigos')); if (!r.amigos.length) corpo.append(el('p', 'vazio', 'Nenhum por enquanto. Mande seu código para alguém e adicione o código dessa pessoa aqui.')); const g = el('div', 'fichas'); corpo.append(g);
    for (const f of r.amigos) { const s = el('section', 'ficha_'), c = el('header'), i = el('div'); let certeza = false; const x = botao('Remover', () => { if (!certeza) { certeza = true; x.textContent = 'Remover mesmo?'; return; } fazer(x, 'amigo_remover', { p_nome: f.nome }, `${f.nome} saiu da sua lista.`); }, 'curta'); i.append(el('b', '', f.nome), el('span', '', `Visto ${haQuanto(f.visto)}`)); c.append(i, x); s.append(c, progressoDe(f)); g.append(s); }
    if (r.enviados.length) { corpo.append(el('h2', '', 'Esperando resposta')); for (const n of r.enviados) { const d = el('div', 'pedido'), b = botao('Cancelar', () => fazer(b, 'amigo_remover', { p_nome: n }, 'Pedido cancelado.')); d.append(el('b', '', n), b); corpo.append(d); } }
  })();
}
