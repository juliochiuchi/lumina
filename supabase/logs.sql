-- ============================================================
-- Logs de auditoria (logs)
-- Arquivo para execução manual no SQL Editor do Supabase
-- Registra toda ação do usuário no sistema.
--
-- Valores esperados para a coluna "action":
--   access  -> acessou uma página/tela
--   view    -> consultou/listou dados
--   create  -> criou um registro
--   update  -> editou um registro
--   delete  -> removeu um registro
--   export  -> exportou dados (Excel/DOCX)
--   notify  -> enviou notificação
--   print   -> imprimiu/gerou recibo
--   login   -> entrou no sistema
--   logout  -> encerrou a sessão
-- ============================================================

-- 1) Tabela de logs
create table if not exists public.logs (
  id uuid primary key default gen_random_uuid(),
  user_email varchar(255),
  action varchar(50) not null,
  entity varchar(100),
  entity_id uuid,
  description text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- 2) Índices para consulta
create index if not exists logs_created_at_idx on public.logs (created_at desc);
create index if not exists logs_user_email_idx on public.logs (user_email);
create index if not exists logs_action_idx on public.logs (action);
create index if not exists logs_entity_idx on public.logs (entity);

-- 3) Comentários
comment on table public.logs is 'Trilha de auditoria com todas as ações realizadas pelos usuários.';
comment on column public.logs.user_email is 'E-mail do usuário que executou a ação.';
comment on column public.logs.action is 'Tipo da ação: access, view, create, update, delete, export, notify, print, login, logout.';
comment on column public.logs.entity is 'Entidade/recurso afetado (ex.: inflow, outflow, member, category, sector, cash_flow, contribution, receipt).';
comment on column public.logs.entity_id is 'Identificador do registro afetado, quando aplicável.';
comment on column public.logs.description is 'Descrição legível da ação executada.';
comment on column public.logs.metadata is 'Dados adicionais da ação em formato JSON.';
