// Junta os módulos de src/ em um único arquivo jogável: node montar.js
const fs = require('fs'), path = require('path'), src = path.join(__dirname, 'src'), le = f => fs.readFileSync(path.join(src, f), 'utf8');
const { jogo: JOGO, cena: CENA } = require('./modulos.json');   // a ordem importa; o Vite usa a mesma lista
const junta = l => l.map(f => `\n// ----- ${f}.js -----\n` + le(f + '.js')).join('\n');
const cena = junta(CENA).replace('// ----- arte/cena_apoio.js -----', 'const rig = criarRig(THREE);\n// ----- arte/cena_apoio.js -----') + '\n})();\n';
// fontes (licença OFL) e three.js r128 (MIT) vão embutidos: o jogo abre sem internet e igual em todo aparelho
const fonte = (nome, peso, arq) => `@font-face{font-family:'${nome}';font-weight:${peso};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(src, 'fontes', arq)).toString('base64')}) format('woff2')}\n`;
const FONTES = fonte('Alegreya Sans', 400, 'alegreya400.woff2') + fonte('Alegreya Sans', 700, 'alegreya700.woff2') + fonte('Grenze Gotisch', 600, 'grenze600.woff2');
// efeitos das magias: recortes da imagem de referência em um atlas só
const ATLAS = `const ATLAS_POS = ${le('arte/atlas.json')}, ATLAS_SRC = 'data:image/webp;base64,${fs.readFileSync(path.join(src, 'arte/atlas.webp')).toString('base64')}';\n`;
const html = le('index.html').replace('/*THREE*/', () => le('three.min.js')).replace('/*CSS*/', () => FONTES + le('estilo.css')).replace('/*JOGO*/', () => ATLAS + junta(JOGO) + '\ntitulo();\nrequestAnimationFrame(loop);\n').replace('/*CENA3D*/', () => cena);
const saida = path.join(__dirname, 'Dark_Ascension.html'); fs.writeFileSync(saida, html); console.log(saida, Math.round(html.length / 1024) + ' KB');
