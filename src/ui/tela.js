// ===== Tamanho da tela e tela cheia =====
// Android, computador e iPad entram em tela cheia de verdade. O iPhone não oferece isso a páginas da web:
// nele o jogo só fica sem as barras do navegador quando é aberto pelo ícone da Tela de Início.
const aoMedir = [];                            // a cena 3D se inscreve aqui para acompanhar o tamanho
const SITE = 'https://gabrielxsk-collab.github.io/DARK-ASCENSION-/';
const ehIPhone = /iPhone|iPod/.test(navigator.userAgent), emQuadro = (() => { try { return self !== top; } catch (e) { return true; } })();
const cheiaPode = () => !comoApp && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), cheiaAgora = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
// Uma troca de tela dispara vários avisos seguidos, alguns com medidas antigas. O jogo espera assentar, mede de novo
// um pouco depois e só refaz a imagem se o tamanho mudou: refazer a cada aviso gastava a memória do celular.
let esperaTela = []; function medirTela() { const [w, h] = areaVisivel(); if (w == W && h == H || w < 50 || h < 50) return; size(); folgaTopo(); soltarControles(); for (const f of aoMedir) f(); }
function telaMudou() { esperaTela.forEach(clearTimeout); esperaTela = [120, 450, 1100].map(ms => setTimeout(medirTela, ms)); }
for (const n of ['resize', 'orientationchange', 'pageshow']) addEventListener(n, telaMudou); if (window.visualViewport) visualViewport.addEventListener('resize', telaMudou);
// iOS 26: aberto pelo ícone, o relógio pode cobrir o topo sem que o sistema avise quanto espaço ocupa
function folgaTopo() { const r = document.documentElement; r.style.removeProperty('--st'); if (!comoApp || !ehIPhone || W > H) return; sonda.style.paddingTop = 'env(safe-area-inset-top,0px)'; const v = parseFloat(getComputedStyle(sonda).paddingTop) || 0; sonda.style.paddingTop = ''; if (v < 20 && H >= screen.height - 4) r.style.setProperty('--st', '54px'); }
folgaTopo();
function mudouCheia() { soltarControles(); if (!cheiaAgora()) pausar(); telaMudou(); atualizarBotaoCheia(); }
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, mudouCheia);
// devolve se conseguiu; nunca deixa um erro escapar para o jogo
async function alternarCheia() {
  const r = document.documentElement; soltarControles();
  try { if (cheiaAgora()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else await (r.requestFullscreen ? r.requestFullscreen({ navigationUI: 'hide' }) : r.webkitRequestFullscreen()); return true; }
  catch (e) { return false; } finally { telaMudou(); atualizarBotaoCheia(); }
}
// quem não tem tela cheia de verdade recebe o passo a passo
async function pedirCheia(voltar) { if (cheiaPode() && await alternarCheia()) return true; menuTelaCheia(voltar); return false; }
function menuTelaCheia(voltar) {
  const passos = emQuadro ? [`Abra o site do jogo no Safari: <a href="${SITE}" target="_blank" rel="noopener">${SITE.replace('https://', '')}</a>`, 'Lá, toque em <b>Tela cheia</b> e siga os próximos passos.'] : ehIPhone
    ? ['Toque em <b>Compartilhar</b>, o quadrado com uma seta para cima. Se não aparecer, toque antes nos três pontos do Safari.', 'Escolha <b>Adicionar à Tela de Início</b> e confirme.', 'Abra o jogo pelo novo ícone. Ele ocupa a tela toda, sem as barras.']
    : ['Abra o menu do navegador.', 'Escolha <b>Adicionar à tela inicial</b> ou <b>Instalar</b>.', 'Abra o jogo pelo novo ícone.'];
  menu('Tela cheia', ehIPhone ? 'No iPhone, o jogo só ocupa a tela toda quando é aberto por um ícone na Tela de Início.' : 'Este navegador não liberou a tela cheia. Dá para abrir o jogo por um ícone próprio.', [], 'painel');
  const l = document.createElement('ol'), n = document.createElement('p'), d = document.createElement('div'); l.className = 'passos'; l.innerHTML = passos.map(p => `<li><span>${p}</span></li>`).join(''); n.className = 'nota'; n.setAttribute('role', 'status'); d.className = 'rodape';
  const tem_ = !vazio(META) || RUN.dados; n.textContent = !tem_ ? '' : emQuadro ? 'O site guarda um progresso separado. Copie o seu código aqui e cole lá, em Configurações.' : 'Seu progresso vai junto com o ícone. Por garantia, copie também o código: se o ícone abrir do zero, cole em Configurações.';
  // o ícone guarda o endereço atual: o progresso viaja nele e é lido só se o jogo abrir vazio
  if (tem_ && !emQuadro) try { history.replaceState(null, '', '#p=' + encodeURIComponent(exportar())); } catch (e) {}
  const bt = (t_, f, c = '') => { const b = document.createElement('button'); b.textContent = t_; b.className = c; b.onclick = f; d.appendChild(b); };
  if (tem_) bt('Copiar código', async () => { try { await navigator.clipboard.writeText(exportar()); n.textContent = 'Código copiado.'; } catch (e) { n.textContent = 'Não consegui copiar. Use Exportar progresso, nas Configurações.'; } });
  bt('Voltar', () => { limparEndereco(); voltar(); }, 'volta'); box.append(l, n, d);
}
function limparEndereco() { if (/^#p=/.test(location.hash)) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
// aberto pelo ícone e sem nada salvo: traz o progresso que veio no endereço
if (comoApp && /^#p=/.test(location.hash) && vazio(META) && !RUN.dados && !META.melhor) { try { importar(decodeURIComponent(location.hash.slice(3))); } catch (e) {} } limparEndereco();
// botão da tela inicial: some quando já está em tela cheia
const btCheia = document.createElement('button'); btCheia.id = 'btCheia'; btCheia.innerHTML = '<i></i>Tela cheia'; btCheia.onclick = () => pedirCheia(titulo); document.body.appendChild(btCheia);
function atualizarBotaoCheia() { btCheia.classList.toggle('some', comoApp || cheiaAgora() || !(matchMedia('(pointer:coarse)').matches)); } atualizarBotaoCheia();
