-- Partida de Sendero de cada jugador. Vive en el mismo proyecto de Supabase que Cornville
-- para que la cuenta de Google sea común; no toca ninguna de sus tablas.
create table public.sendero_saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and length(data::text) < 60000),
  version integer not null default 1 check (version >= 1), -- sube en cada guardado; evita que dos móviles se pisen
  updated_at timestamptz not null default now()
);

alter table public.sendero_saves enable row level security;
revoke all on public.sendero_saves from anon, authenticated;
grant select, insert, update on public.sendero_saves to authenticated;

create policy "Ver mi partida de Sendero" on public.sendero_saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Crear mi partida de Sendero" on public.sendero_saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Guardar mi partida de Sendero" on public.sendero_saves
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create function public.sendero_saves_fecha() returns trigger
  language plpgsql set search_path to '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
revoke execute on function public.sendero_saves_fecha() from public, anon, authenticated;
create trigger sendero_saves_fecha before update on public.sendero_saves
  for each row execute function public.sendero_saves_fecha();
