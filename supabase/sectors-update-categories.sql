-- ============================================================
-- Atualização de setores por categoria
-- Arquivo para execução manual no SQL Editor do Supabase
-- Aplica nas tabelas de entradas (inflows) e saídas (outflows)
-- ============================================================

-- Mapeamento 1
update public.inflows
  set sector = '714a66a3-a29a-4767-bc78-e2638d9a5ab8'
  where category = '567fc988-deeb-4127-8875-0f830aabd2b0';

update public.outflows
  set sector = '714a66a3-a29a-4767-bc78-e2638d9a5ab8'
  where category = '567fc988-deeb-4127-8875-0f830aabd2b0';

-- Mapeamento 2
update public.inflows
  set sector = 'a22cc342-6d71-4c04-ac2f-ccc07edde2a7'
  where category = 'bccb4285-5304-4da3-ba13-6d34aaf871c0';

update public.outflows
  set sector = 'a22cc342-6d71-4c04-ac2f-ccc07edde2a7'
  where category = 'bccb4285-5304-4da3-ba13-6d34aaf871c0';

-- Mapeamento 3
update public.inflows
  set sector = '597bbd5d-f1b6-4da5-9192-19c13815bc29'
  where category = '2531cffd-39b1-4de4-aac0-cb69fbc938b0';

update public.outflows
  set sector = '597bbd5d-f1b6-4da5-9192-19c13815bc29'
  where category = '2531cffd-39b1-4de4-aac0-cb69fbc938b0';
