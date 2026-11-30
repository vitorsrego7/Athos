# Athos

Gerenciador pessoal de **tarefas** e **finanças**, instalável como app (PWA) no iPhone, iPad e PC.
Front-end estático em JavaScript puro (Vite) + banco, login e permissões no **Supabase**.

## O que o app faz

**Trabalho**
- **Meu Dia**: resumo do dia (atrasadas, hoje, semana), central de notificações e calendário que mostra atividades, contas a pagar e a receber.
- **Atividades**: visões em tabela, kanban (arrastar e soltar), calendário e linha do tempo (Gantt); checklist, chat, equipe, prioridade e **repetição** (diária, dias úteis, semanal, mensal).

**Finanças**
- **Gastos**: é onde você lança tudo. Aceita parcelas (nº de parcelas + parcela atual) e cartão.
  - Com cartão: entra como item na **fatura** daquele cartão (aba Contas a pagar).
  - Sem cartão: vira uma conta a pagar própria.
- **Contas a pagar**: lista (e marca como paga) o que veio de Gastos. O total de cada conta é a soma dos seus itens.
- **Contas a receber**: recebimentos, com parcelas, tipo e observação.
- **Dashboard**
  - *Geral*: saldo previsto do período (gráfico de área), gastos por mês/semana, por categoria, filtro de mês.
  - *Moto*: ganhos (recebimentos cujo nome contém "99" ou "Uber") × gastos com categoria contendo "moto".
- **Mês financeiro**: vencimentos antes do dia configurado (padrão 7) contam no mês anterior. Ex.: com virada no dia 8, um salário recebido dia 5/12 conta em novembro.

**Extras**: **Melhorias** (ideias e projetos com checklist e notas) e um botão flutuante para anotar ideias em qualquer tela. Tema claro/escuro.

## Tecnologias

- [Vite](https://vite.dev) (build e servidor de desenvolvimento)
- [`@supabase/supabase-js`](https://supabase.com/docs/reference/javascript) (Auth + Postgres)
- JavaScript/CSS puros, sem framework. Ícones SVG embutidos no código.

## Pré-requisitos

- [Node.js](https://nodejs.org) 20.19+ ou 22.12+ (requisito do Vite 8; com npm)
- Uma conta gratuita no [Supabase](https://supabase.com)
- (Opcional) Git e uma conta no GitHub; uma conta na Vercel para publicar

## Instalação

```bash
npm.cmd install
```

## Configurar o Supabase

1. Para desenvolvimento, crie e use um **projeto Supabase separado** do projeto de produção. O app executa ajustes/backfill de contas a partir dos gastos existentes na primeira carga autenticada; usar as credenciais de produção localmente pode alterar dados reais.
2. No projeto de testes novo, abra **SQL Editor**, cole o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e execute. Isso cria as tabelas, índices e as regras de segurança (RLS): cada usuário só enxerga os próprios dados. **Não execute esse script no projeto de produção**; este projeto local não modifica o schema automaticamente.
3. Em **Authentication > Providers**, deixe **Email** ativado. Se não quiser confirmar o e-mail, desative "Confirm email" (opcional).
4. Em **Project Settings > API**, copie:
   - **Project URL**
   - **anon / publishable key** (a chave pública; nunca use a `service_role`)
5. Crie `.env.local` a partir do modelo e preencha:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   ```env
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-publica
   ```

   O Vite carrega `.env.local` automaticamente. O arquivo está excluído do Git. Sem esses dois valores, o app exibe as instruções de configuração e não tenta conectar ao Supabase.
6. Rode o app, abra e use **Criar conta** na tela de login do projeto de testes.
7. Depois de criar a sua conta, desative novos cadastros em **Authentication > Sign In / Providers** ("Allow new users to sign up" desligado), para que só você tenha acesso.

> Observação: o plano gratuito do Supabase pausa o projeto após cerca de 7 dias sem uso. Basta reativar no painel.

Não compartilhe nem versione credenciais. A chave `anon/publishable` é pública e pode ser usada no navegador; a segurança dos dados depende das políticas RLS. Nunca use `service_role` no front-end.

## Executar localmente

```bash
npm.cmd run dev        # servidor em http://localhost:5173 com atualização automática
npm.cmd run build      # gera a versão de produção em dist/
npm.cmd run preview    # serve o dist/ localmente para conferir
npm.cmd run format     # formata src/ com Prettier
```

O servidor de desenvolvimento usa a porta 5173 e falha explicitamente se ela já estiver ocupada, sem mudar silenciosamente para outra porta. No terminal, interrompa-o com **Ctrl+C**. O service worker do PWA só é registrado na build de produção, para evitar que interfira no cache durante o desenvolvimento.

No PowerShell do Windows, use `npm.cmd` (como nos comandos acima) caso a política de execução bloqueie o script `npm.ps1`.

## Publicar na Vercel

1. Suba o projeto para um repositório no GitHub (veja abaixo).
2. Na Vercel: **Add New > Project**, importe o repositório. O framework **Vite** é detectado sozinho (build `npm run build`, saída `dist`).
3. Em **Settings > Environment Variables**, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` e faça um novo deploy.
4. No Supabase, em **Authentication > URL Configuration**, coloque o endereço do site em *Site URL* (necessário para links de confirmação de e-mail).

## Enviar para o GitHub

```bash
git init
git add .
git commit -m "Athos: versão inicial"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/athos.git
git push -u origin main
```

Crie o repositório antes, no GitHub, de preferência como **privado**. O `.gitignore` exclui `node_modules`, `dist` e os arquivos `.env.*` (exceto `.env.example`), incluindo `.env.local`.

## Instalar no iPhone / iPad

Abra o endereço do site no **Safari**, toque em **Compartilhar > Adicionar à Tela de Início**. O Athos passa a abrir como app, em tela cheia.

## Estrutura do projeto

```
athos/
├─ index.html            # página base (carrega src/main.js)
├─ src/
│  ├─ main.js            # toda a lógica do app (estado, telas, regras, eventos)
│  └─ style.css          # estilos e temas claro/escuro (variáveis CSS)
├─ public/
│  ├─ manifest.json      # configuração do PWA
│  ├─ sw.js              # service worker mínimo
│  └─ icon.svg           # ícone
├─ supabase/
│  └─ schema.sql         # tabelas, índices e RLS
├─ .env.example          # nomes das variáveis (sem valores)
├─ vite.config.js
└─ package.json
```

### Mapa do `src/main.js` (nesta ordem)

| Bloco | O que contém |
|---|---|
| Configuração | cliente Supabase, helpers de data/valor, estado global `S` |
| Mês financeiro | `fm()` (mês de um vencimento), `due()` (vencimento da fatura do cartão) |
| Componentes | ícones (`P`/`ic`), menu, alertas, linhas (`arow`, `crow`, `rrow`, `grow`...) |
| Telas auxiliares | filtros (`fbar`/`gbar`), central de notificações, calendários, gavetas de detalhe, Gantt |
| Gráficos | `mono()` (curva suave), `saldo()` (saldo previsto), `pie()`, `dash()` (Dashboard e Moto) |
| Páginas | objeto `V` (uma função por tela), `render()` |
| Dados | `load()`, `linkG()` (liga gasto a conta/fatura), `syncDB()`, `fixBills()`, `backfill()`, recorrência (`spawn`) |
| Eventos | objeto `H` (cliques), `C` (mudanças de campos), formulários, arrastar e soltar |

A interface é montada como texto HTML a cada `render()`; os eventos usam atributos `data-a` (clique), `data-c` (mudança) e `data-f` (formulário).

## Regras de negócio importantes

- **Gasto → conta**: ao salvar um gasto, `linkG()` cria/atualiza o item correspondente em `conta_itens` e recalcula o total da conta (`syncDB()`). Excluir o gasto remove o item; fatura sem itens é apagada.
- **Fatura do cartão**: a compra entra na fatura do **mês seguinte ao mês financeiro da compra**, no dia de vencimento do cartão (`due()`).
- **Saldo previsto** (Dashboard): para o período selecionado, soma entradas (recebidas + a receber) menos saídas (pagas + a pagar). Pendências atrasadas entram no dia de hoje.
- **Recorrência**: ao concluir uma atividade recorrente, a próxima ocorrência é criada automaticamente (com o checklist copiado).
- **Rotinas únicas por aparelho** (`localStorage`, chaves `fx2` e `fx3`): reorganizam faturas e geram contas para gastos antigos sem conta.

## Segurança

- A chave `anon/publishable` é **pública por definição** (fica no navegador). A proteção real está nas políticas **RLS** do `schema.sql`.
- Nunca coloque a `service_role key` no front-end nem no GitHub.
- Não versione o arquivo `.env`.

## Ideias pendentes

- Notificações push com o app fechado (exige Web Push: chaves VAPID, tabela de inscrições e função agendada no servidor).
- Abas Anexos e Log nas atividades.
- Dividir `src/main.js` em módulos (por tela) para facilitar a manutenção.
