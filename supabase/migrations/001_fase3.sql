-- Fase 3: accounts, favorieten, ruimtes en kamerfoto's.
-- Plak dit bestand in de Supabase SQL-editor (SQL Editor → New query → Run).
-- Daarna: Authentication → Providers → Email. Zet "Confirm email" uit als je meteen wilt inloggen zonder mail.

create extension if not exists pgcrypto;

create table if not exists public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.compare_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null,
  position integer not null default 0,
  primary key (user_id, product_id)
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  image_path text,
  share_token text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.room_visualizations (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  product_id text not null,
  tint text not null,
  created_at timestamptz not null default now()
);

alter table public.favorites enable row level security;
alter table public.compare_items enable row level security;
alter table public.rooms enable row level security;
alter table public.room_visualizations enable row level security;

drop policy if exists "favorites_select_own" on public.favorites;
drop policy if exists "favorites_insert_own" on public.favorites;
drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_select_own" on public.favorites for select to authenticated using (auth.uid() = user_id);
create policy "favorites_insert_own" on public.favorites for insert to authenticated with check (auth.uid() = user_id);
create policy "favorites_delete_own" on public.favorites for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "compare_select_own" on public.compare_items;
drop policy if exists "compare_insert_own" on public.compare_items;
drop policy if exists "compare_delete_own" on public.compare_items;
create policy "compare_select_own" on public.compare_items for select to authenticated using (auth.uid() = user_id);
create policy "compare_insert_own" on public.compare_items for insert to authenticated with check (auth.uid() = user_id);
create policy "compare_delete_own" on public.compare_items for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "rooms_select_own" on public.rooms;
drop policy if exists "rooms_insert_own" on public.rooms;
drop policy if exists "rooms_update_own" on public.rooms;
drop policy if exists "rooms_delete_own" on public.rooms;
create policy "rooms_select_own" on public.rooms for select to authenticated using (auth.uid() = user_id);
create policy "rooms_insert_own" on public.rooms for insert to authenticated with check (auth.uid() = user_id);
create policy "rooms_update_own" on public.rooms for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "rooms_delete_own" on public.rooms for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "viz_select_own" on public.room_visualizations;
drop policy if exists "viz_insert_own" on public.room_visualizations;
drop policy if exists "viz_delete_own" on public.room_visualizations;
create policy "viz_select_own" on public.room_visualizations for select to authenticated using (
  exists (select 1 from public.rooms r where r.id = room_id and r.user_id = auth.uid())
);
create policy "viz_insert_own" on public.room_visualizations for insert to authenticated with check (
  exists (select 1 from public.rooms r where r.id = room_id and r.user_id = auth.uid())
);
create policy "viz_delete_own" on public.room_visualizations for delete to authenticated using (
  exists (select 1 from public.rooms r where r.id = room_id and r.user_id = auth.uid())
);

grant select, insert, delete on public.favorites to authenticated;
grant select, insert, delete on public.compare_items to authenticated;
grant select, insert, update, delete on public.rooms to authenticated;
grant select, insert, delete on public.room_visualizations to authenticated;

-- Alleen-lezen delen: de app roept deze functie aan met de token uit de link.
-- De functie geeft één ruimte terug, nooit de hele lijst.
create or replace function public.get_shared_room(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if p_token is null or length(p_token) < 16 then
    return null;
  end if;

  select jsonb_build_object(
    'id', r.id,
    'name', r.name,
    'image_path', r.image_path,
    'created_at', r.created_at,
    'visualizations', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', v.id,
          'productId', v.product_id,
          'tint', v.tint,
          'createdAt', v.created_at
        )
        order by v.created_at
      )
      from public.room_visualizations v
      where v.room_id = r.id
    ), '[]'::jsonb)
  )
  into result
  from public.rooms r
  where r.share_token = p_token;

  return result;
end;
$$;

revoke all on function public.get_shared_room(text) from public;
grant execute on function public.get_shared_room(text) to anon, authenticated;

-- Foto's: privé-bucket. De eigenaar mag schrijven. Lezen mag de eigenaar,
-- of iemand die het pad kent van een ruimte die een deel-token heeft.
insert into storage.buckets (id, name, public)
values ('room-photos', 'room-photos', false)
on conflict (id) do nothing;

create or replace function public.room_photo_readable(object_name text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.rooms r
    where r.image_path = object_name
      and (
        r.user_id = auth.uid()
        or (r.share_token is not null and length(r.share_token) >= 16)
      )
  );
$$;

revoke all on function public.room_photo_readable(text) from public;
grant execute on function public.room_photo_readable(text) to anon, authenticated;

drop policy if exists "room_photos_select" on storage.objects;
drop policy if exists "room_photos_insert" on storage.objects;
drop policy if exists "room_photos_update" on storage.objects;
drop policy if exists "room_photos_delete" on storage.objects;

create policy "room_photos_select" on storage.objects
for select to anon, authenticated
using (bucket_id = 'room-photos' and public.room_photo_readable(name));

create policy "room_photos_insert" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'room-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "room_photos_update" on storage.objects
for update to authenticated
using (
  bucket_id = 'room-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'room-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "room_photos_delete" on storage.objects
for delete to authenticated
using (
  bucket_id = 'room-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);
