-- Memo Family: schema per Supabase (incolla tutto nel SQL Editor e premi Run)
create extension if not exists pgcrypto with schema extensions;

create table if not exists families (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  name text not null,
  color text not null default '#FDBA74',
  is_admin boolean not null default false,
  last_seen timestamptz not null default now(),
  joined timestamptz not null default now(),
  unique (family_id, name)
);

create table if not exists sessions (
  token uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  member_id uuid not null references members(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  kind text not null,
  data jsonb not null default '{}'::jsonb,
  by_member uuid references members(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists items_family_idx on items(family_id, kind);

create table if not exists activity (
  id bigserial primary key,
  family_id uuid not null references families(id) on delete cascade,
  member_id uuid references members(id) on delete set null,
  kind text not null,
  summary text not null,
  created_at timestamptz not null default now()
);
create index if not exists activity_family_idx on activity(family_id, created_at desc);

-- Nessun accesso diretto alle tabelle: tutto passa dalle funzioni qui sotto
alter table families enable row level security;
alter table members enable row level security;
alter table sessions enable row level security;
alter table items enable row level security;
alter table activity enable row level security;

create or replace function _session(p_token uuid)
returns sessions language plpgsql security definer set search_path = public, extensions as $$
declare s sessions;
begin
  select * into s from sessions where token = p_token;
  if not found then raise exception 'sessione_non_valida'; end if;
  update members set last_seen = now() where id = s.member_id;
  return s;
end $$;

create or replace function _member_color(n int) returns text language sql immutable as $$
  select (array['#FDBA74','#F9A8D4','#93C5FD','#86EFAC','#C4B5FD','#FDE68A','#99F6E4','#FCA5A5'])[1 + (n % 8)];
$$;

create or replace function create_family(p_name text, p_password text, p_member text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare f families; m members; t uuid; s text;
begin
  if length(trim(p_name)) = 0 or length(trim(p_member)) = 0 then raise exception 'dati_mancanti'; end if;
  if length(p_password) < 4 then raise exception 'password_corta'; end if;
  s := lower(regexp_replace(trim(p_name), '[^a-zA-Z0-9]+', '-', 'g'));
  s := trim(both '-' from s) || '-' || substr(md5(random()::text), 1, 5);
  insert into families(slug, name, password_hash) values (s, trim(p_name), crypt(p_password, gen_salt('bf')))
    returning * into f;
  insert into members(family_id, name, color, is_admin) values (f.id, trim(p_member), _member_color(0), true) returning * into m;
  insert into sessions(family_id, member_id) values (f.id, m.id) returning token into t;
  insert into activity(family_id, member_id, kind, summary) values (f.id, m.id, 'famiglia', 'ha creato la famiglia');
  return json_build_object('token', t, 'slug', f.slug);
end $$;

create or replace function family_info(p_slug text)
returns json language sql security definer set search_path = public, extensions as $$
  select json_build_object('name', f.name, 'members', (select coalesce(json_agg(json_build_object('name', name, 'color', color) order by name), '[]') from members where family_id = f.id))
  from families f where f.slug = p_slug;
$$;

create or replace function join_family(p_slug text, p_password text, p_member text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare f families; m members; t uuid; n int;
begin
  select * into f from families where slug = p_slug;
  if not found or f.password_hash <> crypt(p_password, f.password_hash) then
    perform pg_sleep(1);
    raise exception 'password_errata';
  end if;
  if length(trim(p_member)) = 0 then raise exception 'dati_mancanti'; end if;
  select * into m from members where family_id = f.id and lower(name) = lower(trim(p_member));
  if not found then
    select count(*) into n from members where family_id = f.id;
    insert into members(family_id, name, color) values (f.id, trim(p_member), _member_color(n)) returning * into m;
    insert into activity(family_id, member_id, kind, summary) values (f.id, m.id, 'famiglia', 'è entrato in famiglia');
  end if;
  insert into sessions(family_id, member_id) values (f.id, m.id) returning token into t;
  return json_build_object('token', t, 'slug', f.slug);
end $$;

create or replace function get_state(p_token uuid)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare s sessions;
begin
  s := _session(p_token);
  return json_build_object(
    'family', (select json_build_object('name', name, 'slug', slug) from families where id = s.family_id),
    'me', s.member_id,
    'members', (select coalesce(json_agg(json_build_object('id', id, 'name', name, 'color', color, 'is_admin', is_admin, 'last_seen', last_seen, 'joined', joined) order by joined), '[]') from members where family_id = s.family_id),
    'items', (select coalesce(json_agg(json_build_object('id', id, 'kind', kind, 'data', data, 'by', by_member, 'created_at', created_at, 'updated_at', updated_at) order by created_at), '[]') from items where family_id = s.family_id),
    'activity', (select coalesce(json_agg(a order by a.created_at desc), '[]') from (select id, member_id as by, kind, summary, created_at from activity where family_id = s.family_id order by created_at desc limit 80) a)
  );
end $$;

create or replace function save_item(p_token uuid, p_id uuid, p_kind text, p_data jsonb, p_summary text)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare s sessions; new_id uuid;
begin
  s := _session(p_token);
  if length(p_data::text) > 20000 then raise exception 'troppo_grande'; end if;
  if p_id is null then
    insert into items(family_id, kind, data, by_member) values (s.family_id, p_kind, p_data, s.member_id) returning id into new_id;
  else
    update items set data = p_data, updated_at = now() where id = p_id and family_id = s.family_id returning id into new_id;
    if new_id is null then raise exception 'non_trovato'; end if;
  end if;
  if p_summary is not null and length(p_summary) > 0 then
    insert into activity(family_id, member_id, kind, summary) values (s.family_id, s.member_id, p_kind, left(p_summary, 300));
    delete from activity where family_id = s.family_id and id < (select min(id) from (select id from activity where family_id = s.family_id order by id desc limit 300) x);
  end if;
  return new_id;
end $$;

create or replace function delete_item(p_token uuid, p_id uuid, p_summary text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare s sessions;
begin
  s := _session(p_token);
  delete from items where id = p_id and family_id = s.family_id;
  if p_summary is not null and length(p_summary) > 0 then
    insert into activity(family_id, member_id, kind, summary) values (s.family_id, s.member_id, 'eliminato', left(p_summary, 300));
  end if;
end $$;

create or replace function update_me(p_token uuid, p_name text, p_color text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare s sessions;
begin
  s := _session(p_token);
  if length(trim(p_name)) = 0 then raise exception 'dati_mancanti'; end if;
  if p_color !~ '^#[0-9A-Fa-f]{6}$' then raise exception 'dati_mancanti'; end if;
  update members set name = trim(p_name), color = p_color where id = s.member_id;
end $$;

create or replace function rename_family(p_token uuid, p_name text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare s sessions;
begin
  s := _session(p_token);
  if length(trim(p_name)) = 0 then raise exception 'dati_mancanti'; end if;
  update families set name = trim(p_name) where id = s.family_id;
end $$;

create or replace function change_password(p_token uuid, p_password text, p_new_link boolean)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare s sessions; adm boolean; f families; newslug text;
begin
  s := _session(p_token);
  select is_admin into adm from members where id = s.member_id;
  if not adm then raise exception 'solo_admin'; end if;
  if length(p_password) < 4 then raise exception 'password_corta'; end if;
  select * into f from families where id = s.family_id;
  newslug := f.slug;
  if p_new_link then newslug := regexp_replace(f.slug, '-[a-z0-9]{5}$', '') || '-' || substr(md5(random()::text), 1, 5); end if;
  update families set password_hash = crypt(p_password, gen_salt('bf')), slug = newslug where id = s.family_id;
  -- tutti gli altri devono rientrare con la nuova password
  delete from sessions where family_id = s.family_id and token <> p_token;
  return json_build_object('slug', newslug);
end $$;

create or replace function leave_session(p_token uuid)
returns void language sql security definer set search_path = public, extensions as $$
  delete from sessions where token = p_token;
$$;

revoke all on function _session(uuid) from public, anon, authenticated;
grant execute on function create_family(text, text, text), family_info(text), join_family(text, text, text),
  get_state(uuid), save_item(uuid, uuid, text, jsonb, text), delete_item(uuid, uuid, text),
  change_password(uuid, text, boolean), leave_session(uuid), update_me(uuid, text, text), rename_family(uuid, text) to anon, authenticated;
