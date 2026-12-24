import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const raiz = import.meta.dirname, src = path.join(raiz, 'src');

// No GitHub Pages o jogo fica em usuario.github.io/<repositorio>/. O nome vem do próprio GitHub Actions.
// Para testar isso no computador: BASE=/DARK-ASCENSION/ npm run build
const repo = (process.env.GITHUB_REPOSITORY || '').split('/')[1] || '';
const base = process.env.BASE || (repo && !repo.toLowerCase().endsWith('.github.io') ? `/${repo}/` : '/');

// Os módulos do jogo dividem o mesmo escopo e a ordem importa (modulos.json): aqui eles viram um módulo só.
function modulosDoJogo() {
  const ID = 'virtual:dark-ascension';
  return {
    name: 'modulos-do-jogo',
    resolveId: id => (id === ID ? '\0' + ID : null),
    load(id) {
      if (id !== '\0' + ID) return null;
      const lista = path.join(raiz, 'modulos.json'), { jogo, cena } = JSON.parse(fs.readFileSync(lista, 'utf8'));
      const usar = f => { this.addWatchFile(f); return fs.readFileSync(f, 'utf8'); };
      const junta = l => l.map(f => `\n// ----- ${f}.js -----\n${f === 'arte/cena_apoio' ? 'const rig = criarRig(THREE);\n' : ''}${usar(path.join(src, f + '.js'))}`).join('\n');
      usar(lista);
      return `import * as THREE from 'three';
import ATLAS_POS from '/src/arte/atlas.json';
import ATLAS_SRC from '/src/arte/atlas.webp';
window.THREE = THREE;
${junta(jogo)}
titulo();
requestAnimationFrame(loop);
${junta(cena)}
})();
`;
    },
  };
}

export default defineConfig({
  base,
  plugins: [modulosDoJogo()],
  build: { outDir: 'dist', chunkSizeWarningLimit: 1500 },
});
