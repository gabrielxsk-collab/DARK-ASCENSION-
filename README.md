# Dark Ascension

Roguelike de ação em 3D voxel e pixel art. O mago começa sem magia nenhuma: aprenda a primeira em um cartão, suba uma torre de dez andares, sobreviva às hordas e monte seu poder com cartas e relíquias. Depois do andar 10 começa o Além do Eclipse, que não tem fim, e o ranking mostra quem foi mais longe. Funciona no computador e no celular.

**Controles:** ande com WASD, setas ou o analógico na tela. As magias disparam sozinhas. Esquive com Espaço ou o botão Esquiva.

## Rodar no computador

Precisa do Node.js 22.12 ou mais novo.

```bash
npm install
npm run dev
```

`npm run build` gera a versão de produção em `dist/`. `npm run arquivo-unico` gera o jogo inteiro em um só arquivo, `Dark_Ascension.html`, que abre sem internet.

## Modo de teste

Abra o jogo com `?debug` no fim do endereço. Nada do que acontece nele é salvo. O painel permite:

- liberar qualquer habilidade e disparar combinações;
- criar cada tipo de monstro, comum ou de elite, e mandar usar cada golpe;
- chamar cada um dos dez chefes, passar para a próxima fase e usar cada golpe exclusivo;
- mostrar áreas de colisão, alcances, recargas, estados dos inimigos e quadros por segundo.

## Atualizar o jogo publicado

Todo envio para a branch `main` gera uma nova versão e atualiza o GitHub Pages:

```bash
git add .
git commit -m "descreva a mudança"
git push
```

## Onde fica cada coisa

- `src/dados`: números de equilíbrio, magias, inimigos, chefes, cartas e relíquias
- `src/nucleo`: estado, salvamento, som e controles
- `src/sistemas`: combate, hordas, mapas, progressão
- `src/arte`: modelos em voxels, cenário, efeitos e shaders
- `src/ui`: menus, painel e indicadores
- `modulos.json`: ordem em que os módulos são reunidos

## Combate: onde mexer

| O que mudar | Arquivo |
| --- | --- |
| Multiplicadores gerais de dano, recarga, alcance, duração e quantidade de tiros dos inimigos | `CONFIG.golpes` em `src/dados/config.js` |
| Reações do chão, corpos lançados, estilhaços e contágio | `CONFIG.combate` em `src/dados/config.js` |
| Eventos (textos e escolhas) e seus números | `src/dados/eventos.js` e `CONFIG.eventos` |
| Objetivos de sala (chance, tempo, vida, prêmio) | `CONFIG.objetivos` em `src/dados/config.js` e `src/sistemas/objetivos.js` |
| Desafios da Torre (Corrida dos Chefes e Desafio do Dia) | `CONFIG.desafios`, `src/dados/desafios.js` e `src/sistemas/desafios.js` |
| Além do Eclipse (andares 11 em diante, leis e dádivas) | `CONFIG.alem`, `src/dados/alem.js` e `src/sistemas/alem.js` |
| Ranking, nome do jogador e amigos | `src/sistemas/rede.js` e `src/ui/menus_rede.js`; tabelas e funções do Supabase em `banco/` |
| Tela cheia e tamanho da tela | `src/ui/tela.js` |
| Golpes de cada monstro (tempo de aviso, área, dano, versão de elite) | `src/dados/golpes.js` |
| Golpes exclusivos de cada chefe, por fase | `src/dados/golpes_chefes.js` |
| O que cada golpe faz | `src/sistemas/golpes.js` e `src/sistemas/golpes_chefes.js` |
| Formas de ataque e avisos no chão (círculo, linha, cone, anel, rastro) | `src/sistemas/ataques.js` |
| O que cada magia faz ao tocar poças, teias, lava e esporos | `src/sistemas/ambiente.js` |
| Recuo, tremor, congelamento em etapas e estados | `src/sistemas/reacoes.js` |
| Visual dos golpes | `src/arte/golpes3d.js` (monstros) e `src/arte/chefes3d.js` (chefes) |

Todo golpe passa por aviso, ataque e recuperação. `CONFIG.golpes.avisoMin` garante o tempo mínimo de aviso, e `CONFIG.golpes.controle` define quanto cada categoria resiste a atordoamento.
