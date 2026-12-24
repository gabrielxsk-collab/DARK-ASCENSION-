// ===== Inimigos: atributos e comportamentos (ver sistemas/inimigos.js) =====
const INIMIGOS = {
  slimeP:    { nome: 'Slime Pequeno',    r: 9,  v: 83, vida: 17, dano: 11,  xp: 1, faz: [] },
  morcego:   { nome: 'Morcego Sombrio',  r: 9,  v: 110, vida: 16, dano: 11,  xp: 1, faz: ['investida'] },
  zumbi:     { nome: 'Zumbi',            r: 13, v: 53, vida: 36, dano: 14, xp: 1, faz: [] },
  esqueleto: { nome: 'Esqueleto',        r: 12, v: 67, vida: 25, dano: 12,  xp: 2, faz: ['atira'] },
  aranha:    { nome: 'Aranha Gigante',   r: 15, v: 87, vida: 31, dano: 14, xp: 2, faz: ['investida'] },
  fantasma:  { nome: 'Fantasma',         r: 12, v: 74, vida: 25, dano: 12,  xp: 2, faz: ['atravessa'] },
  golem:     { nome: 'Golem de Pedra',   r: 18, v: 44, vida: 64, dano: 19, xp: 3, faz: ['pancada', 'guarda'] },
  ogro:      { nome: 'Ogro',             r: 19, v: 57, vida: 58, dano: 19, xp: 3, faz: ['pancada'] },
  slimeM:    { nome: 'Slime Mutante',    r: 17, v: 48, vida: 46, dano: 15, xp: 3, faz: ['divide'] },
  mago:      { nome: 'Mago das Sombras', r: 12, v: 60, vida: 30, dano: 14, xp: 3, faz: ['atira', 'invoca'] },
};
const AFIXOS = {
  veloz:     { nome: 'Veloz',     aplica: o => { o.v *= 1.35; } },
  blindado:  { nome: 'Blindado',  aplica: o => { for (const e of ESCOLAS) o.res[e] = (o.res[e] || 0) + .3; } },
  explosivo: { nome: 'Explosivo', aplica: o => { o.faz = [...o.faz, 'explode']; } },
};
