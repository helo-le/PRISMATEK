create table public.docs (col text, id text, data jsonb not null, primary key (col, id));
create table public.admins (user_id uuid primary key references auth.users on delete cascade);
alter table public.docs enable row level security;
alter table public.admins enable row level security;

create function public.is_admin() returns boolean language sql security definer set search_path = '' stable
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

grant select on public.docs to anon, authenticated;
grant insert, update, delete on public.docs to authenticated;
create policy "leitura publica" on public.docs for select using (true);
create policy "admin grava" on public.docs for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public) values ('midia', 'midia', true);
create policy "admin midia" on storage.objects for all to authenticated
using (bucket_id = 'midia' and public.is_admin()) with check (bucket_id = 'midia' and public.is_admin());

alter publication supabase_realtime add table public.docs;
