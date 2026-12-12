-- Runn: datos de cada persona (perfil, plan y entrenos) en una fila por usuario.
create table if not exists public.runn_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.runn_state enable row level security;

-- Cada persona solo puede ver y cambiar su propia fila.
drop policy if exists "runn_select_own" on public.runn_state;
drop policy if exists "runn_insert_own" on public.runn_state;
drop policy if exists "runn_update_own" on public.runn_state;
drop policy if exists "runn_delete_own" on public.runn_state;
create policy "runn_select_own" on public.runn_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "runn_insert_own" on public.runn_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "runn_update_own" on public.runn_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "runn_delete_own" on public.runn_state for delete to authenticated using ((select auth.uid()) = user_id);
