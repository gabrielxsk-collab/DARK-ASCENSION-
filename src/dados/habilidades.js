// ===== Habilidades: cada magia tem cinco, uma por nível. A 1 é o ataque básico; as outras disparam sozinhas =====
// recarga em segundos; dano multiplica o dano da magia; raio/alcance em unidades do mundo
const HABILIDADES = {
  raio: [
    { nome: 'Descarga Elétrica', arte: 'raio5', desc: 'Um raio cai no inimigo mais próximo e salta para outro' },
    { nome: 'Raio Direcionado', arte: 'raioLado', desc: 'Um feixe atravessa todos os inimigos em linha reta', recarga: 4.2, dano: 1.1, alcance: 330, largura: 20 },
    { nome: 'Explosão Elétrica', arte: 'raioEstrela', desc: 'Eletricidade acumula e explode no meio do grupo', recarga: 5.2, dano: 1.15, raio: 80, alcance: 340 },
    { nome: 'Campo Elétrico', arte: 'raioAnel', desc: 'O chão fica eletrificado e paralisa quem pisa', recarga: 8, dano: .32, raio: 74, dura: 3.5, alcance: 320 },
    { nome: 'Coluna da Tempestade', arte: 'raioColuna', desc: 'Uma coluna de raios desaba sobre o grupo', recarga: 9, dano: 2.6, raio: 88, alcance: 380 }],
  fogo: [
    { nome: 'Bola de Fogo', arte: 'fogoBola', desc: 'Uma bola de fogo atinge o alvo e deixa queimadura' },
    { nome: 'Coluna Flamejante', arte: 'fogoColuna', desc: 'O chão se abre em chamas embaixo do inimigo', recarga: 4.4, dano: 1.25, raio: 44, alcance: 340 },
    { nome: 'Explosão', arte: 'fogoExplosao', desc: 'Uma grande explosão no meio do grupo', recarga: 5.6, dano: 1.05, raio: 80, alcance: 340 },
    { nome: 'Chuva de Meteoros', arte: 'fogoMet1', desc: 'Seis meteoros caem sobre os inimigos', recarga: 8.5, dano: .7, raio: 44, quantos: 6, alcance: 380 },
    { nome: 'Meia-lua Flamejante', arte: 'fogoCorte', desc: 'Um corte de fogo varre tudo à sua frente', recarga: 7, dano: 2.1, raio: 78, alcance: 170 }],
  gelo: [
    { nome: 'Lança Congelante', arte: 'geloLanca', desc: 'Uma lança de gelo atravessa um inimigo e reduz a velocidade' },
    { nome: 'Espinhos de Gelo', arte: 'geloCampo', desc: 'Espinhos brotam do chão em linha até o inimigo', recarga: 4.4, dano: 1.15, raio: 34, quantos: 5, alcance: 280 },
    { nome: 'Tempestade', arte: 'geloTornado', desc: 'Um tornado de neve persegue e esfria os inimigos', recarga: 8.5, dano: .33, raio: 50, dura: 4.5, alcance: 340 },
    { nome: 'Prisão Congelante', arte: 'geloPrisao', desc: 'Prende o inimigo mais forte em um bloco de gelo', recarga: 7, dano: 1.9, raio: 60, alcance: 360 },
    { nome: 'Cristais Gigantes', arte: 'geloCristal', desc: 'Cristais crescem sob o grupo e se estilhaçam', recarga: 9, dano: 1.4, raio: 88, alcance: 360 }],
  veneno: [
    { nome: 'Nuvem Tóxica', arte: 'venBola', desc: 'Um projétil persegue o alvo, envenena e solta uma nuvem' },
    { nome: 'Poça Venenosa', arte: 'venPoca', desc: 'Uma poça borbulhante corrói quem passa por ela', recarga: 6.5, dano: .3, raio: 60, dura: 4, alcance: 330 },
    { nome: 'Explosão Química', arte: 'venExplosao', desc: 'Explode no grupo. Quanto mais veneno no alvo, mais dano', recarga: 5.6, dano: 1.1, raio: 80, alcance: 340 },
    { nome: 'Espinhos Venenosos', arte: 'venEspinhos', desc: 'Espinhos perfuram até 4 inimigos de uma vez', recarga: 5.2, dano: 1.4, raio: 26, quantos: 4, alcance: 340 },
    { nome: 'Redemoinho Tóxico', arte: 'venTornado', desc: 'Puxa os inimigos para o centro e os envenena', recarga: 10, dano: .45, raio: 66, dura: 4.5, alcance: 340 }],
};
const habilidadesDe = e => HABILIDADES[e].slice(0, Math.min(5, P.magia[e]));
for (const e in HABILIDADES) for (const h of HABILIDADES[e]) if (h.dano) h.dano *= CONFIG.magia.habilidade;
