-- =====================================================================
-- Athos – esquema do banco (Supabase / PostgreSQL)
-- Rode este arquivo UMA vez no SQL Editor de um projeto Supabase novo.
-- Todas as tabelas usam RLS: cada usuário só enxerga as próprias linhas.
-- =====================================================================

-- ---------- Projetos (aba Melhorias) ----------
create table if not exists public.projetos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null,
  criado_em timestamptz default now()
);

create table if not exists public.projeto_itens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  projeto_id uuid not null references public.projetos(id) on delete cascade,
  titulo text not null,
  feito boolean not null default false,
  criado_em timestamptz default now()
);

create table if not exists public.projeto_notas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  projeto_id uuid not null references public.projetos(id) on delete cascade,
  texto text not null,
  criado_em timestamptz default now()
);

-- ---------- Atividades ----------
create table if not exists public.atividades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null,
  projeto_id uuid references public.projetos(id) on delete set null,
  status text not null default 'aberto' check (status in ('aberto','parado','concluido')),
  prioridade text not null default 'normal' check (prioridade in ('baixa','normal','alta')),
  prazo date,
  concluida boolean not null default false,
  criado_em timestamptz default now(),
  descricao text,
  projeto text,
  equipe text[] not null default '{}',
  recorrencia text,   -- dia | uteis | w0..w6 | mensal
  serie uuid          -- agrupa as repetições de uma mesma atividade recorrente
);

create table if not exists public.checklist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  atividade_id uuid not null references public.atividades(id) on delete cascade,
  titulo text not null,
  responsavel text,
  status text not null default 'parado' check (status in ('parado','aberto','concluido')),
  feito boolean not null default false,
  criado_em timestamptz default now()
);

create table if not exists public.comentarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  atividade_id uuid not null references public.atividades(id) on delete cascade,
  texto text not null,
  criado_em timestamptz default now()
);

-- ---------- Cartões, gastos e contas ----------
create table if not exists public.cartoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null,
  fechamento integer not null default 12 check (fechamento between 1 and 28), -- não é mais usado pelo app
  vencimento integer not null default 5 check (vencimento between 1 and 28),   -- dia em que a fatura vence
  criado_em timestamptz default now()
);

create table if not exists public.gastos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  descricao text not null,
  valor numeric(12,2) not null,
  tipo text not null default 'variavel' check (tipo in ('fixo','variavel')),
  data date not null default current_date,
  categoria text,
  cartao_id uuid references public.cartoes(id) on delete set null,
  parcela integer,
  total_parcelas integer,
  grupo uuid,                          -- agrupa as parcelas de uma mesma compra
  paga boolean not null default false  -- legado (o app controla "paga" em contas_pagar)
);

create table if not exists public.contas_pagar (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null,
  valor numeric(12,2) not null,
  tipo text not null default 'fixo' check (tipo in ('fixo','variavel')),
  vencimento date not null,
  paga boolean not null default false,
  criado_em timestamptz default now(),
  parcela integer,
  parcelas integer,                    -- legado
  total_parcelas integer,
  grupo uuid,
  cartao_id uuid references public.cartoes(id) on delete set null, -- preenchido nas faturas de cartão
  mes_ref text                         -- legado
);

-- Itens de uma conta (compras de uma fatura ou o item único de um gasto sem cartão).
-- Quando veio de um gasto, gasto_id aponta para ele; o total da conta = soma dos itens.
create table if not exists public.conta_itens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  conta_id uuid not null references public.contas_pagar(id) on delete cascade,
  descricao text not null,
  valor numeric(12,2) not null,
  categoria text,
  data date default current_date,
  criado_em timestamptz default now(),
  gasto_id uuid references public.gastos(id) on delete cascade
);

create table if not exists public.contas_receber (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null,
  valor numeric(12,2) not null,
  tipo text,
  observacao text,
  vencimento date not null,
  recebida boolean not null default false,
  criado_em timestamptz default now(),
  parcela integer,
  parcelas integer,                    -- legado
  grupo uuid,
  total_parcelas integer
);

-- ---------- Notas rápidas e preferências ----------
create table if not exists public.notas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  texto text not null,
  feita boolean not null default false,
  criado_em timestamptz default now(),
  origem text                          -- aba onde a ideia foi anotada
);

create table if not exists public.preferencias (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  dia_virada integer not null default 7 check (dia_virada between 1 and 28)
  -- vencimentos antes deste dia contam no mês financeiro anterior
);

-- ---------- Índices ----------
create index if not exists atividades_user_id_prazo_idx on public.atividades (user_id, prazo);
create index if not exists checklist_atividade_id_idx on public.checklist (atividade_id);
create index if not exists comentarios_atividade_id_idx on public.comentarios (atividade_id);
create index if not exists conta_itens_conta_id_idx on public.conta_itens (conta_id);
create index if not exists conta_itens_gasto_idx on public.conta_itens (gasto_id);
create index if not exists contas_pagar_cartao_idx on public.contas_pagar (cartao_id, vencimento);
create index if not exists contas_pagar_grupo_idx on public.contas_pagar (grupo);
create index if not exists contas_pagar_user_id_vencimento_idx on public.contas_pagar (user_id, vencimento);
create index if not exists contas_receber_grupo_idx on public.contas_receber (grupo);
create index if not exists contas_receber_user_id_vencimento_idx on public.contas_receber (user_id, vencimento);
create index if not exists gastos_grupo_idx on public.gastos (grupo);
create index if not exists gastos_user_id_data_idx on public.gastos (user_id, data);
create index if not exists projeto_itens_projeto_id_idx on public.projeto_itens (projeto_id);
create index if not exists projeto_notas_projeto_id_idx on public.projeto_notas (projeto_id);

-- ---------- Segurança: RLS em todas as tabelas ----------
do $$
declare t text;
begin
  foreach t in array array[
    'projetos','projeto_itens','projeto_notas','atividades','checklist','comentarios',
    'cartoes','gastos','contas_pagar','conta_itens','contas_receber','notas','preferencias'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_proprios', t);
    execute format(
      'create policy %I on public.%I for all to authenticated
         using ((select auth.uid()) = user_id)
         with check ((select auth.uid()) = user_id)',
      t || '_proprios', t);
  end loop;
end $$;
