-- ============================================================
-- Setores (sectors)
-- Arquivo para execução manual no SQL Editor do Supabase
-- ============================================================

-- 1) Tabela de setores
create table if not exists public.sectors (
  id uuid primary key default gen_random_uuid(),
  name varchar(255) not null unique
);

-- 2) Dados iniciais
insert into public.sectors (name)
values
  ('Missões'),
  ('Coordenadoria'),
  ('Acampamento'),
  ('Investimento'),
  ('Comum')
on conflict (name) do nothing;

-- 3) Campo de setor (chave estrangeira) nas entradas
alter table public.inflows
  add column if not exists sector uuid references public.sectors (id);

-- 4) Campo de setor (chave estrangeira) nas saídas
alter table public.outflows
  add column if not exists sector uuid references public.sectors (id);

-- 5) Backfill: registros existentes passam a apontar para "Comum"
update public.inflows
  set sector = (select id from public.sectors where name = 'Comum')
  where sector is null;

update public.outflows
  set sector = (select id from public.sectors where name = 'Comum')
  where sector is null;

-- 6) Torna o campo obrigatório
alter table public.inflows  alter column sector set not null;
alter table public.outflows alter column sector set not null;
