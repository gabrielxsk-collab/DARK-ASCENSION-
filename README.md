# Dark Ascension

Roguelike de ação em 3D voxel e pixel art. O mago começa sem magia nenhuma: aprenda a primeira em um cartão, suba uma torre de dez andares, sobreviva às hordas e monte seu poder com cartas e relíquias. Funciona no computador e no celular.

**Controles:** ande com WASD, setas ou o analógico na tela. As magias disparam sozinhas. Esquive com Espaço ou o botão Esquiva.

## Rodar no computador

Precisa do Node.js 22.12 ou mais novo.

```bash
npm install
npm run dev
```

`npm run build` gera a versão de produção em `dist/`. `npm run arquivo-unico` gera o jogo inteiro em um só arquivo, `Dark_Ascension.html`, que abre sem internet.

## Modo de teste

Abra o jogo com `?debug` no fim do endereço. Um painel libera qualquer habilidade, cria inimigos, aplica estados e dispara combinações. Nada do que acontece nele é salvo.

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
