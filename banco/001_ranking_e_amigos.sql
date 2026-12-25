-- Ranking, nomes e amigos do Dark Ascension (Supabase).
-- As tabelas ficam em um esquema que a API não mostra. O jogo só conversa com as funções do fim do arquivo,
-- e cada jogador se identifica por um segredo sorteado aqui: o banco guarda apenas o resumo (hash) dele.
create schema if not exists jogo;
revoke all on schema jogo from public, anon, authenticated;

create table jogo.jogadores (
  id bigint generated always as identity primary key,
  nome text not null,
  chave text not null unique,              -- nome sem maiúsculas, acentos e separadores: evita nomes quase iguais
  codigo text not null unique,             -- código curto para adicionar amigos
  segredo bytea not null unique,
  criado timestamptz not null default now(),
  visto timestamptz not null default now(),
  torre_andar int not null default 0, torre_tempo int not null default 0, torre_nivel int not null default 0, torre_magia text not null default '',
  corrida_tempo int not null default 0, corrida_chefes int not null default 0,
  agora jsonb
);
create index on jogo.jogadores (torre_andar desc, torre_tempo) where torre_andar > 0;
create index on jogo.jogadores (corrida_chefes desc, corrida_tempo) where corrida_chefes > 0;
create index on jogo.jogadores (criado);

create table jogo.dias (
  data date not null,
  jogador bigint not null references jogo.jogadores on delete cascade,
  pontos int not null, tempo int not null, chefes int not null, venceu boolean not null default false,
  primary key (data, jogador)
);
create index on jogo.dias (data, pontos desc, tempo);
create index on jogo.dias (jogador);

create table jogo.amigos (
  de bigint not null references jogo.jogadores on delete cascade,
  para bigint not null references jogo.jogadores on delete cascade,
  aceito boolean not null default false,
  criado timestamptz not null default now(),
  primary key (de, para), check (de <> para)
);
create index on jogo.amigos (para);

alter table jogo.jogadores enable row level security;
alter table jogo.dias enable row level security;
alter table jogo.amigos enable row level security;

-- ===== apoio (não chamável de fora) =====
create function jogo.quem(p_segredo text) returns bigint language sql stable set search_path = '' as
$$ select id from jogo.jogadores where segredo = sha256(convert_to(coalesce(p_segredo, ''), 'UTF8')) $$;

create function jogo.chave(p text) returns text language sql immutable set search_path = '' as
$$ select regexp_replace(translate(lower(p), 'áàâãäåéèêëíìîïóòôõöúùûüçñýÿÁÀÂÃÄÅÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑÝ', 'aaaaaaeeeeiiiiooooouuuucnyyaaaaaaeeeeiiiiooooouuuucny'), '[^a-z0-9]', '', 'g') $$;

-- devolve o motivo da recusa, ou nulo quando o nome serve
create function jogo.recusar(p_nome text, p_eu bigint default null) returns text language plpgsql stable set search_path = '' as $$
declare k text := jogo.chave(p_nome); solto text := translate(k, '013457', 'oieast');
begin
  if p_nome is null or char_length(p_nome) not between 3 and 16 or char_length(k) < 3 then return 'tamanho'; end if;
  if p_nome !~ '^[A-Za-z0-9À-ÖØ-öø-ÿ]([A-Za-z0-9À-ÖØ-öø-ÿ]|[ _.-](?![ _.-]))*[A-Za-z0-9À-ÖØ-öø-ÿ]$' then return 'letras'; end if;
  if solto ~ '(caralh|buceta|piroca|foder|fodase|arrombad|viado|traveco|putaria|estupr|pedofil|nazis|hitler|nigger|nigga|faggot|fuck|cunt|rapist)' or solto ~ '^(puta|puto|cu|merda|porra|bosta|admin|administrador|moderador|moderacao|suporte|oficial|darkascension|sistema)$' then return 'proibido'; end if;
  if exists (select 1 from jogo.jogadores where chave = k and id is distinct from p_eu) then return 'usado'; end if;
  return null;
end $$;

-- número inteiro dentro do limite, ou nulo se veio qualquer outra coisa
create function jogo.num(p jsonb, p_min int, p_max int) returns int language sql immutable set search_path = '' as
$$ select case when jsonb_typeof(p) = 'number' and (p #>> '{}')::numeric between p_min and p_max then floor((p #>> '{}')::numeric)::int end $$;

create function jogo.ficha(p_id bigint, p_data date) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('nome', j.nome,
    'torre', case when j.torre_andar > 0 then jsonb_build_object('andar', j.torre_andar, 'tempo', j.torre_tempo, 'nivel', j.torre_nivel, 'magia', j.torre_magia) end,
    'corrida', case when j.corrida_chefes > 0 then jsonb_build_object('tempo', j.corrida_tempo, 'chefes', j.corrida_chefes) end,
    'dia', (select jsonb_build_object('pontos', d.pontos, 'tempo', d.tempo, 'chefes', d.chefes, 'venceu', d.venceu) from jogo.dias d where d.jogador = j.id and d.data = p_data),
    'agora', j.agora, 'visto', floor(extract(epoch from now() - j.visto))::int)
  from jogo.jogadores j where j.id = p_id $$;

-- ===== o que o jogo pode chamar =====
create function public.jogador_criar(p_nome text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare n text := btrim(regexp_replace(coalesce(p_nome, ''), '\s+', ' ', 'g')); m text; s text; c text; letras constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  m := jogo.recusar(n); if m is not null then return jsonb_build_object('erro', m); end if;
  if (select count(*) from jogo.jogadores where criado > now() - interval '1 hour') >= 300 then return jsonb_build_object('erro', 'cheio'); end if;
  s := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  loop
    select string_agg(substr(letras, 1 + floor(random() * 31)::int, 1), '') into c from generate_series(1, 6);
    exit when not exists (select 1 from jogo.jogadores where codigo = c);
  end loop;
  insert into jogo.jogadores (nome, chave, codigo, segredo) values (n, jogo.chave(n), c, sha256(convert_to(s, 'UTF8')));
  return jsonb_build_object('nome', n, 'codigo', c, 'segredo', s);
exception when unique_violation then return jsonb_build_object('erro', 'usado');
end $$;

create function public.jogador_renomear(p_segredo text, p_nome text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu bigint := jogo.quem(p_segredo); n text := btrim(regexp_replace(coalesce(p_nome, ''), '\s+', ' ', 'g')); m text;
begin
  if eu is null then return jsonb_build_object('erro', 'conta'); end if;
  m := jogo.recusar(n, eu); if m is not null then return jsonb_build_object('erro', m); end if;
  update jogo.jogadores set nome = n, chave = jogo.chave(n) where id = eu;
  return jsonb_build_object('nome', n);
exception when unique_violation then return jsonb_build_object('erro', 'usado');
end $$;

create function public.jogador_apagar(p_segredo text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin delete from jogo.jogadores where id = jogo.quem(p_segredo); return jsonb_build_object('ok', true); end $$;

-- recebe os melhores resultados do jogador. Pode ser repetida à vontade: só guarda o que melhora
create function public.jogador_enviar(p_segredo text, p_dados jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  eu bigint := jogo.quem(p_segredo); a int; tp int; nv int; mg text; ch int; pts int; d date; v boolean; ag jsonb; magias constant text[] := array['raio', 'fogo', 'gelo', 'veneno'];
begin
  if eu is null then return jsonb_build_object('erro', 'conta'); end if;
  if pg_column_size(p_dados) > 4000 then return jsonb_build_object('erro', 'dados'); end if;
  -- torre: ninguém passa do andar 10 em menos de 45 segundos por andar
  a := jogo.num(p_dados #> '{torre,andar}', 1, 300); tp := coalesce(jogo.num(p_dados #> '{torre,tempo}', 0, 2000000), 0); nv := coalesce(jogo.num(p_dados #> '{torre,nivel}', 0, 2000), 0); mg := p_dados #>> '{torre,magia}'; if mg is null or mg <> all (magias) then mg := ''; end if;
  if a is not null and (a <= 10 and (tp = 0 or tp >= (a - 1) * 25) or a > 10 and tp >= (a - 1) * 45) then
    update jogo.jogadores set torre_andar = a, torre_tempo = tp, torre_nivel = nv, torre_magia = mg
    where id = eu and (a > torre_andar or a = torre_andar and tp > 0 and (torre_tempo = 0 or tp < torre_tempo));
  end if;
  -- corrida: o tempo só vale com os dez chefes vencidos
  ch := jogo.num(p_dados #> '{corrida,chefes}', 1, 10); tp := coalesce(jogo.num(p_dados #> '{corrida,tempo}', 150, 36000), 0); if ch < 10 then tp := 0; end if;
  if ch is not null then
    update jogo.jogadores set corrida_chefes = greatest(corrida_chefes, ch), corrida_tempo = case when tp = 0 then corrida_tempo when corrida_tempo = 0 then tp else least(corrida_tempo, tp) end where id = eu;
  end if;
  -- desafio do dia: vale o dia de hoje, com folga de um dia por causa do fuso horário
  pts := jogo.num(p_dados #> '{dia,pontos}', 1, 15000); ch := coalesce(jogo.num(p_dados #> '{dia,chefes}', 0, 4), 0); tp := coalesce(jogo.num(p_dados #> '{dia,tempo}', 0, 36000), 0); v := coalesce(p_dados #>> '{dia,venceu}', '') in ('true', '1') and ch = 4;
  if pts is not null and (p_dados #>> '{dia,data}') ~ '^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$' then
    begin d := (p_dados #>> '{dia,data}')::date; exception when others then d := null; end;
    if abs(d - current_date) <= 1 then
      insert into jogo.dias as x values (d, eu, pts, tp, ch, v)
      on conflict (data, jogador) do update set pontos = excluded.pontos, tempo = excluded.tempo, chefes = excluded.chefes, venceu = x.venceu or excluded.venceu where excluded.pontos > x.pontos;
    end if;
  end if;
  -- partida em andamento, para os amigos verem
  a := jogo.num(p_dados #> '{agora,andar}', 1, 300); mg := p_dados #>> '{agora,magia}';
  if a is not null and mg = any (magias) then
    ag := jsonb_build_object('modo', case when p_dados #>> '{agora,modo}' in ('corrida', 'dia') then p_dados #>> '{agora,modo}' else '' end, 'andar', a, 'nivel', coalesce(jogo.num(p_dados #> '{agora,nivel}', 1, 2000), 1), 'magia', mg);
  end if;
  update jogo.jogadores set agora = ag, visto = now() where id = eu;
  return jsonb_build_object('ok', true);
end $$;

create function public.ranking(p_tipo text, p_data date default null, p_segredo text default null) returns jsonb language sql stable security definer set search_path = '' as $$
  with eu as (select jogo.quem(p_segredo) id),
  amigos as (select case when a.de = eu.id then a.para else a.de end id from jogo.amigos a, eu where a.aceito and eu.id in (a.de, a.para)),
  todos as (
    select j.id, j.nome, row_number() over (order by j.torre_andar desc, nullif(j.torre_tempo, 0) nulls last, j.id) pos, jsonb_build_object('andar', j.torre_andar, 'tempo', j.torre_tempo, 'nivel', j.torre_nivel, 'magia', j.torre_magia) d
      from jogo.jogadores j where p_tipo = 'torre' and j.torre_andar > 0
    union all
    select j.id, j.nome, row_number() over (order by j.corrida_chefes desc, nullif(j.corrida_tempo, 0) nulls last, j.id), jsonb_build_object('tempo', j.corrida_tempo, 'chefes', j.corrida_chefes)
      from jogo.jogadores j where p_tipo = 'corrida' and j.corrida_chefes > 0
    union all
    select j.id, j.nome, row_number() over (order by x.pontos desc, nullif(x.tempo, 0) nulls last, j.id), jsonb_build_object('pontos', x.pontos, 'tempo', x.tempo, 'chefes', x.chefes, 'venceu', x.venceu)
      from jogo.dias x join jogo.jogadores j on j.id = x.jogador where p_tipo = 'dia' and x.data = coalesce(p_data, current_date)
  ),
  linhas as (select t.id, t.pos, t.d || jsonb_build_object('pos', t.pos, 'nome', t.nome, 'eu', t.id is not distinct from eu.id, 'amigo', exists (select 1 from amigos where amigos.id = t.id)) l from todos t, eu)
  select jsonb_build_object('total', (select count(*) from linhas), 'topo', coalesce((select jsonb_agg(l order by pos) from linhas where pos <= 50), '[]'), 'meu', (select l from linhas, eu where linhas.id = eu.id)) $$;

create function public.amigos_painel(p_segredo text, p_data date default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu bigint := jogo.quem(p_segredo); d date := coalesce(p_data, current_date);
begin
  if eu is null then return jsonb_build_object('erro', 'conta'); end if;
  return jsonb_build_object(
    'eu', jogo.ficha(eu, d) || (select jsonb_build_object('codigo', codigo) from jogo.jogadores where id = eu),
    'amigos', coalesce((select jsonb_agg(f order by (f ->> 'visto')::int) from (select jogo.ficha(case when a.de = eu then a.para else a.de end, d) f from jogo.amigos a where a.aceito and eu in (a.de, a.para)) q), '[]'),
    'recebidos', coalesce((select jsonb_agg(j.nome order by a.criado) from jogo.amigos a join jogo.jogadores j on j.id = a.de where a.para = eu and not a.aceito), '[]'),
    'enviados', coalesce((select jsonb_agg(j.nome order by a.criado) from jogo.amigos a join jogo.jogadores j on j.id = a.para where a.de = eu and not a.aceito), '[]'));
end $$;

-- pede amizade pelo nome ou pelo código; se a outra pessoa já tinha pedido, vira amizade na hora
create function public.amigo_pedir(p_segredo text, p_alvo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu bigint := jogo.quem(p_segredo); ele bigint; n text;
begin
  if eu is null then return jsonb_build_object('erro', 'conta'); end if;
  select id, nome into ele, n from jogo.jogadores where codigo = upper(btrim(p_alvo)) or chave = jogo.chave(btrim(p_alvo)) order by (codigo = upper(btrim(p_alvo))) desc limit 1;
  if ele is null then return jsonb_build_object('erro', 'ninguem'); end if;
  if ele = eu then return jsonb_build_object('erro', 'voce'); end if;
  if exists (select 1 from jogo.amigos where aceito and (de, para) in ((eu, ele), (ele, eu))) then return jsonb_build_object('erro', 'ja', 'nome', n); end if;
  update jogo.amigos set aceito = true where de = ele and para = eu; if found then return jsonb_build_object('nome', n, 'aceito', true); end if;
  if exists (select 1 from jogo.amigos where de = eu and para = ele) then return jsonb_build_object('erro', 'pedido', 'nome', n); end if;
  if (select count(*) from jogo.amigos where de = eu and not aceito) >= 30 or (select count(*) from jogo.amigos where eu in (de, para) and aceito) >= 100 or (select count(*) from jogo.amigos where para = ele and not aceito) >= 100 then return jsonb_build_object('erro', 'limite'); end if;
  insert into jogo.amigos (de, para) values (eu, ele) on conflict do nothing;
  return jsonb_build_object('nome', n, 'aceito', false);
end $$;

create function public.amigo_responder(p_segredo text, p_nome text, p_aceita boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu bigint := jogo.quem(p_segredo); ele bigint := (select id from jogo.jogadores where chave = jogo.chave(p_nome));
begin
  if eu is null then return jsonb_build_object('erro', 'conta'); end if;
  if p_aceita then update jogo.amigos set aceito = true where de = ele and para = eu; else delete from jogo.amigos where de = ele and para = eu and not aceito; end if;
  return jsonb_build_object('ok', found);
end $$;

-- desfaz a amizade ou cancela um pedido
create function public.amigo_remover(p_segredo text, p_nome text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu bigint := jogo.quem(p_segredo); ele bigint := (select id from jogo.jogadores where chave = jogo.chave(p_nome));
begin
  if eu is null then return jsonb_build_object('erro', 'conta'); end if;
  delete from jogo.amigos where (de, para) in ((eu, ele), (ele, eu)); return jsonb_build_object('ok', found);
end $$;

-- só o papel público do jogo chama as funções acima, e nada além delas
revoke all on all tables in schema jogo from public, anon, authenticated;
revoke all on all functions in schema jogo from public, anon, authenticated;
revoke all on function public.jogador_criar(text), public.jogador_renomear(text, text), public.jogador_apagar(text), public.jogador_enviar(text, jsonb), public.ranking(text, date, text), public.amigos_painel(text, date), public.amigo_pedir(text, text), public.amigo_responder(text, text, boolean), public.amigo_remover(text, text) from public, anon, authenticated;
grant execute on function public.jogador_criar(text), public.jogador_renomear(text, text), public.jogador_apagar(text), public.jogador_enviar(text, jsonb), public.ranking(text, date, text), public.amigos_painel(text, date), public.amigo_pedir(text, text), public.amigo_responder(text, text, boolean), public.amigo_remover(text, text) to anon;
