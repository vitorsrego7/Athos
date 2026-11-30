import { createClient } from '@supabase/supabase-js';
import './style.css';
import { mountWallet, walletMarkup } from './wallet.js';

const U = import.meta.env.VITE_SUPABASE_URL,
  K = import.meta.env.VITE_SUPABASE_ANON_KEY;
const $ = (s) => document.querySelector(s);
if (!U || !K) {
  $('#app').innerHTML = `<main class='setup'><section><h1>Configure o Supabase</h1><p>Para usar o Athos localmente, informe a URL do projeto e a chave pública (anon/publishable) do Supabase em <code>.env.local</code>.</p><p>Copie <code>.env.example</code> para <code>.env.local</code> e preencha as variáveis. Use de preferência um projeto Supabase separado para testes. Nunca use a chave <code>service_role</code> no navegador.</p><p>Depois, reinicie o servidor local. Consulte o README para mais instruções.</p></section></main>`;
} else {
const sb = createClient(U, K);
const esc = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/'/g, '&#39;');
const p2 = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const today = () => iso(new Date());
const addD = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};
const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fd = (s) => (s ? s.split('-').reverse().join('/') : 'sem prazo');
const sum = (a) => a.reduce((t, x) => t + Number(x.valor), 0);
const dk = () => document.documentElement.dataset.theme !== 'light';
const setTh = (t) => {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem('th', t);
  } catch (e) {}
};
let th0 = null;
try {
  th0 = localStorage.getItem('th');
} catch (e) {}
setTh(th0 || (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark'));
const S = {
  view: 'dia',
  tab: 'todas',
  vw: 'tab',
  nf: false,
  cur: today().slice(0, 7),
  day: null,
  per: 'm',
  bk: null,
  cat: null,
  sd: null,
  det: null,
  dt: 'det',
  oc: null,
  pf: { dia: 7 },
  fl: { c: { m: '', d1: '', d2: '' }, r: { m: '', d1: '', d2: '' }, g: { m: today().slice(0, 7) } },
  fo: null,
  dv: 'lista',
  dc: today().slice(0, 7),
  dd: null,
  mt: 'id',
  pd: null,
  pdt: 'ck',
  eg: null,
  ei: null,
  ec: null,
  er: null,
  sb: false,
  mn: false,
  mf: false,
  fxd: false,
  dtab: 'geral',
  dm: null,
  dw: null,
  cfg: false,
  mcat: null,
  acts: [],
  contas: [],
  gastos: [],
  chk: [],
  com: [],
  notas: [],
  rec: [],
  ci: [],
  pr: [],
  pi: [],
  pn: [],
  cartoes: [],
  user: null,
};
const DV = () => S.pf.dia || 1;
const fm = (s) => {
  const d = +s.slice(8),
    v = DV();
  if (v <= 1 || d >= v) return s.slice(0, 7);
  const x = new Date(+s.slice(0, 4), +s.slice(5, 7) - 2, 1);
  return x.getFullYear() + '-' + p2(x.getMonth() + 1);
};
const fmr = (k) => {
  const x = new Date(+k.slice(0, 4), +k.slice(5, 7), 1);
  return p2(DV()) + '/' + k.slice(5, 7) + ' a ' + p2(DV() - 1) + '/' + p2(x.getMonth() + 1);
};
const rule = () =>
  DV() > 1 ? ' · vencimentos até o dia ' + (DV() - 1) + ' contam no mês anterior' : '';
const addM = (s, k) => {
  const m = +s.slice(5, 7) - 1 + k,
    ty = +s.slice(0, 4) + Math.floor(m / 12),
    tm = ((m % 12) + 12) % 12,
    l = new Date(ty, tm + 1, 0).getDate();
  return ty + '-' + p2(tm + 1) + '-' + p2(Math.min(+s.slice(8), l));
};
const addMK = (k, n) => {
  const d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1 + n, 1);
  return d.getFullYear() + '-' + p2(d.getMonth() + 1);
};
const MN = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const uid = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 3) | 8).toString(16);
      });
const RC = [
  ['', 'Não repetir'],
  ['dia', 'Todo dia'],
  ['uteis', 'Dias úteis (seg a sex)'],
  ['w1', 'Toda segunda'],
  ['w2', 'Toda terça'],
  ['w3', 'Toda quarta'],
  ['w4', 'Toda quinta'],
  ['w5', 'Toda sexta'],
  ['w6', 'Todo sábado'],
  ['w0', 'Todo domingo'],
  ['mensal', 'Todo mês'],
];
const rcl = (v) => {
  const r = RC.find((x) => x[0] === v);
  return r ? r[1] : '';
};
const PR = [
  ['alta', 'Alta'],
  ['normal', 'Normal'],
  ['baixa', 'Baixa'],
];
const nextDate = (rec, from) => {
  const d = new Date(from + 'T00:00');
  for (let i = 0; i < 9; i++) {
    d.setDate(d.getDate() + 1);
    const w = d.getDay();
    if (rec === 'dia' || (rec === 'uteis' && w >= 1 && w <= 5) || (rec[0] === 'w' && w === +rec[1]))
      return iso(d);
  }
  return from;
};
const due = (c, d) => {
  const k = addMK(fm(d), 1),
    l = new Date(+k.slice(0, 4), +k.slice(5, 7), 0).getDate();
  return k + '-' + p2(Math.min(c.vencimento, l));
};
const toast = (m) => {
  const t = $('#toast');
  t.textContent = m;
  t.style.display = 'block';
  setTimeout(() => {
    t.style.display = 'none';
  }, 4000);
};
const P = {
  sun: `<circle cx='12' cy='12' r='4'/><path d='M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4'/>`,
  moon: `<path d='M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z'/>`,
  check: `<path d='M9 11l3 3L22 4'/><path d='M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'/>`,
  list: `<path d='M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'/>`,
  cols: `<rect x='3' y='3' width='18' height='18' rx='2'/><path d='M9 3v18M15 3v18'/>`,
  cal: `<rect x='3' y='4' width='18' height='18' rx='2'/><path d='M16 2v4M8 2v4M3 10h18'/>`,
  gantt: `<path d='M8 6h10M6 12h9M11 18h7M3 3v18'/>`,
  bar: `<path d='M3 3v18h18'/><path d='M18 17V9M13 17V5M8 17v-3'/>`,
  receipt: `<path d='M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z'/><path d='M8 8h8M8 12h8M8 16h5'/>`,
  card: `<rect x='2' y='5' width='20' height='14' rx='2'/><path d='M2 10h20'/>`,
  out: `<path d='M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9'/>`,
  plus: `<path d='M12 5v14M5 12h14'/>`,
  trash: `<path d='M3 6h18M19 6l-1 14H6L5 6M8 6V4h8v2'/>`,
  warn: `<path d='M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01'/>`,
  clock: `<circle cx='12' cy='12' r='9'/><path d='M12 7v5l3 2'/>`,
  chL: `<path d='M15 18l-6-6 6-6'/>`,
  chR: `<path d='M9 18l6-6-6-6'/>`,
  chD: `<path d='M6 9l6 6 6-6'/>`,
  chU: `<path d='M18 15l-6-6-6 6'/>`,
  tick: `<path d='M5 12l5 5L20 7'/>`,
  down: `<circle cx='12' cy='12' r='10'/><path d='M8 12l4 4 4-4M12 8v8'/>`,
  bulb: `<path d='M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z'/>`,
  x: `<path d='M18 6L6 18M6 6l12 12'/>`,
  users: `<path d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/><circle cx='9' cy='7' r='4'/><path d='M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8'/>`,
  bell: `<path d='M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0'/>`,
  grip: `<circle cx='9' cy='6' r='1'/><circle cx='15' cy='6' r='1'/><circle cx='9' cy='12' r='1'/><circle cx='15' cy='12' r='1'/><circle cx='9' cy='18' r='1'/><circle cx='15' cy='18' r='1'/>`,
  wallet: `<path d='M20 7H5a2 2 0 0 1 0-4h13v4zM3 5v14a2 2 0 0 0 2 2h15V7'/><circle cx='16' cy='14' r='1'/>`,
  edit: `<path d='M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'/>`,
  folder: `<path d='M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/>`,
  sliders: `<path d='M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6'/>`,
  bike: `<circle cx='18.5' cy='17.5' r='3.5'/><circle cx='5.5' cy='17.5' r='3.5'/><circle cx='15' cy='5' r='1'/><path d='M12 17.5V14l-3-3 4-3 2 3h2'/>`,
};
const ic = (n, s = 18) =>
  `<svg class='i' width='${s}' height='${s}' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${P[n]}</svg>`;
const ST = ['parado', 'aberto', 'concluido'],
  STL = ['Parado', 'Aberto', 'Concluído'],
  GC = ['var(--amb)', 'var(--pur)', 'var(--grn)'];
const NAV = [
  ['T', 'TRABALHO'],
  ['dia', 'Meu Dia', 'sun'],
  ['atv', 'Atividades', 'check'],
  ['F', 'FINANÇAS'],
  ['dash', 'Dashboard', 'bar'],
  ['contas', 'Contas a pagar', 'receipt'],
  ['receber', 'Contas a receber', 'down'],
  ['gastos', 'Gastos', 'card'],
  ['E', 'EXTRAS'],
  ['notas', 'Melhorias', 'bulb'],
];
const nav = () =>
  NAV.map((n) =>
    n.length == 2
      ? `<div class='grp'>${n[1]}</div>`
      : `<button class='ni ${S.view == n[0] ? 'on' : ''}' data-a='go' data-v='${n[0]}'>${ic(n[2])}<span>${n[1]}</span></button>`,
  ).join('');
const bnav = () =>
  NAV.filter((n) => n.length == 3)
    .map(
      (n) =>
        `<button class='ni ${S.view == n[0] ? 'on' : ''}' data-a='go' data-v='${n[0]}'>${ic(n[2])}<span>${n[1].replace('Contas a pagar', 'A pagar').replace('Contas a receber', 'A receber')}</span></button>`,
    )
    .join('');
function alerts() {
  const t = today(),
    tm = addD(1),
    d3 = addD(3),
    A = [],
    L = { red: 0, amb: 1, blue: 2 };
  S.acts
    .filter((a) => !a.concluida && a.prazo)
    .forEach((a) => {
      if (a.prazo < t)
        A.push({
          lv: 'red',
          ic: 'warn',
          txt: 'Atrasada: ' + a.titulo,
          sub: 'Venceu em ' + fd(a.prazo),
          a: 'op',
          id: a.id,
        });
      else if (a.prazo === t)
        A.push({
          lv: 'amb',
          ic: 'clock',
          txt: 'Vence hoje: ' + a.titulo,
          sub: 'Prioridade ' + a.prioridade,
          a: 'op',
          id: a.id,
        });
      else if (a.prazo === tm)
        A.push({
          lv: 'blue',
          ic: 'cal',
          txt: 'Vence amanhã: ' + a.titulo,
          sub: fd(a.prazo),
          a: 'op',
          id: a.id,
        });
    });
  S.contas
    .filter((c) => !c.paga)
    .forEach((c) => {
      const b = ' (' + brl(c.valor) + ')';
      if (c.vencimento < t)
        A.push({
          lv: 'red',
          ic: 'receipt',
          txt: 'Conta atrasada: ' + c.nome + b,
          sub: 'Venceu em ' + fd(c.vencimento),
          a: 'go',
          v: 'contas',
        });
      else if (c.vencimento === t)
        A.push({
          lv: 'amb',
          ic: 'receipt',
          txt: 'Conta vence hoje: ' + c.nome + b,
          sub: 'Pagar hoje',
          a: 'go',
          v: 'contas',
        });
      else if (c.vencimento <= d3)
        A.push({
          lv: 'blue',
          ic: 'receipt',
          txt: 'Conta vence em breve: ' + c.nome + b,
          sub: 'Vence em ' + fd(c.vencimento),
          a: 'go',
          v: 'contas',
        });
    });
  S.rec
    .filter((r) => !r.recebida)
    .forEach((r) => {
      const b = ' (' + brl(r.valor) + ')';
      if (r.vencimento < t)
        A.push({
          lv: 'red',
          ic: 'down',
          txt: 'Recebimento atrasado: ' + r.nome + b,
          sub: 'Previsto em ' + fd(r.vencimento),
          a: 'go',
          v: 'receber',
        });
      else if (r.vencimento === t)
        A.push({
          lv: 'amb',
          ic: 'down',
          txt: 'Receber hoje: ' + r.nome + b,
          sub: 'Previsto para hoje',
          a: 'go',
          v: 'receber',
        });
    });
  return A.sort((x, y) => L[x.lv] - L[y.lv]);
}
const head = (t, s, x) => {
  const n = alerts().filter((a) => a.lv !== 'blue').length;
  return `<div class='top'><div><h1>${t}</h1><div class='sub'>${s}</div></div><div class='acts'>${x || ''}<button class='ib' data-a='bell' title='Central de notificações'>${ic('bell')}${n ? `<span class='bd'>${n}</span>` : ''}</button><button class='ib' data-a='th' title='Tema claro/escuro'>${ic(dk() ? 'sun' : 'moon')}</button><button class='ib' data-a='out' title='Sair'>${ic('out')}</button></div></div>`;
};
const card = (l, v, c, i, h, s) =>
  `<div class='c ${h || ''}'><div class='ch2'><span>${l}</span><em style='color:${c}'>${ic(i, 18)}</em></div><b style='color:${c}'>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
const sec = (t, c, n, b) =>
  `<div class='sec'><h3><span class='dot' style='background:${c}'></span>${t} <span class='mut'>(${n})</span></h3>${b}</div>`;
const none = (m) => `<div class='mut' style='padding:8px 4px'>${m}</div>`;
const lt = (a) => !a.concluida && a.prazo && a.prazo < today();
const ini = (n) =>
  String(n || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
const av = (n) =>
  `<span class='av' style='background:hsl(${[...String(n)].reduce((s, c) => s + c.charCodeAt(0), 0) % 360},45%,34%)'>${esc(ini(n))}</span>`;
const cl = (a) => {
  const r = S.chk.filter((c) => c.atividade_id === a.id);
  return (
    (r.length ? ' · ' + r.filter((c) => c.feito).length + '/' + r.length : '') +
    (a.projeto ? ' · ' + esc(a.projeto) : '') +
    (a.recorrencia ? ' · ↻ ' + rcl(a.recorrencia) : '')
  );
};
const cn = (id) => {
  const c = S.cartoes.find((x) => x.id === id);
  return c ? c.nome : '';
};
const copts = (sel) =>
  `<option value=''>Sem cartão</option>` +
  (S.cartoes.length ? '' : `<option value='__new'>Cartão</option>`) +
  S.cartoes
    .map((c) => `<option value='${c.id}' ${sel === c.id ? 'selected' : ''}>${esc(c.nome)}</option>`)
    .join('');
const dnum = (v) => String(v).replace('.', ',');
const arow = (a) =>
  `<div class='row'><button class='ck ${a.concluida ? 'on' : ''}' data-a='tgA' data-id='${a.id}' title='Concluir'>${a.concluida ? ic('tick', 12) : ''}</button><div class='t' data-a='op' data-id='${a.id}' style='cursor:pointer'>${esc(a.titulo)}<small class='${lt(a) ? 'late' : ''}'>${fd(a.prazo)}${cl(a)}</small></div><span class='tag ${a.prioridade}'>${a.prioridade}</span><button class='x' data-a='dlA' data-id='${a.id}' title='Excluir'>${ic('trash', 16)}</button></div>`;
const irow = (i) =>
  S.ei === i.id
    ? `<form class='f' data-f='ied' data-id='${i.id}' style='margin:6px 0'><input name='descricao' value='${esc(i.descricao)}' required><input class='sm' name='valor' value='${dnum(i.valor)}' inputmode='decimal' required><input name='categoria' value='${esc(i.categoria || '')}' placeholder='Categoria'><input type='date' name='data' value='${i.data || today()}'><button class='btn'>Salvar</button><button type='button' class='btn g' data-a='eix'>Cancelar</button></form>`
    : `<div class='row'><div class='t'>${esc(i.descricao)}${i.gasto_id ? ` <span class='tag'>gasto</span>` : ''}<small>${fd(i.data)}${i.categoria ? ' · ' + esc(i.categoria) : ''}</small></div><b>${brl(i.valor)}</b><button class='x' data-a='ei' data-id='${i.id}' title='Editar'>${ic('edit', 16)}</button><button class='x' data-a='dlI' data-id='${i.id}' title='Excluir item'>${ic('trash', 16)}</button></div>`;
const crow = (c) => {
  const it = S.ci.filter((i) => i.conta_id === c.id),
    op = S.oc === c.id;
  if (S.ec === c.id)
    return `<form class='f' data-f='ced' data-id='${c.id}' style='margin:8px 0'><input name='nome' value='${esc(c.nome)}' required>${it.length ? '' : `<input class='sm' name='valor' value='${dnum(c.valor)}' inputmode='decimal' required>`}<button class='btn'>Salvar</button><button type='button' class='btn g' data-a='ecx'>Cancelar</button></form>`;
  return (
    `<div class='row'><button class='ck ${c.paga ? 'on' : ''}' data-a='tgC' data-id='${c.id}' title='Marcar como paga'>${c.paga ? ic('tick', 12) : ''}</button><div class='t'>${esc(c.nome)}${c.parcela ? ` <span class='tag'>${c.parcela}/${c.total_parcelas}</span>` : ''}<small class='${!c.paga && c.vencimento < today() ? 'late' : ''}'>pagar em <input type='date' class='di' data-c='dc' data-id='${c.id}' value='${c.vencimento}' title='Alterar data de pagamento'>${it.length ? ' · ' + it.length + (it.length > 1 ? ' itens' : ' item') : ''}</small></div><b>${brl(c.valor)}</b><button class='x' data-a='oc' data-id='${c.id}' title='Detalhar itens'>${ic(op ? 'chU' : 'chD', 16)}</button>${it.length ? '' : `<button class='x' data-a='ec' data-id='${c.id}' title='Editar'>${ic('edit', 16)}</button>`}<button class='x' data-a='dlC' data-id='${c.id}' title='Excluir'>${ic('trash', 16)}</button></div>` +
    (op
      ? `<div class='dtl'>${it.map(irow).join('') || none('Nenhum item ainda. Adicione abaixo e o total da conta será a soma deles.')}<form class='f' data-f='item'><input name='descricao' placeholder='Compra (ex: Mercado)' required><input name='valor' placeholder='Valor' inputmode='decimal' required><input name='categoria' placeholder='Categoria'><input type='date' name='data' value='${today()}'><button class='btn'>${ic('plus', 16)}Item</button></form></div>`
      : '')
  );
};
const rrow = (r) => {
  if (S.er === r.id)
    return `<form class='f' data-f='red' data-id='${r.id}' style='margin:8px 0'><input name='nome' value='${esc(r.nome)}' required><input class='sm' name='valor' value='${dnum(r.valor)}' inputmode='decimal' required><input name='tipo' value='${esc(r.tipo || '')}' placeholder='Tipo'><input name='observacao' value='${esc(r.observacao || '')}' placeholder='Observação'><button class='btn'>Salvar</button><button type='button' class='btn g' data-a='erx'>Cancelar</button></form>`;
  return `<div class='row'><button class='ck ${r.recebida ? 'on' : ''}' data-a='tgR' data-id='${r.id}' title='Marcar como recebida'>${r.recebida ? ic('tick', 12) : ''}</button><div class='t'>${esc(r.nome)}${r.parcela ? ` <span class='tag'>${r.parcela}/${r.total_parcelas}</span>` : ''}<small class='${!r.recebida && r.vencimento < today() ? 'late' : ''}'>previsto <input type='date' class='di' data-c='dr' data-id='${r.id}' value='${r.vencimento}' title='Alterar data de recebimento'>${r.tipo ? ' · ' + esc(r.tipo) : ''}</small>${r.observacao ? `<small>${esc(r.observacao)}</small>` : ''}</div><b style='color:var(--grn)'>${brl(r.valor)}</b><button class='x' data-a='er' data-id='${r.id}' title='Editar'>${ic('edit', 16)}</button><button class='x' data-a='dlR' data-id='${r.id}' title='Excluir'>${ic('trash', 16)}</button></div>`;
};
const nrow = (n) =>
  `<div class='row'><button class='ck ${n.feita ? 'on' : ''}' data-a='tgN' data-id='${n.id}' title='Marcar como feita'>${n.feita ? ic('tick', 12) : ''}</button><div class='t'>${esc(n.texto)}<small>${new Date(n.criado_em).toLocaleDateString('pt-BR')}</small></div><button class='x' data-a='dlN' data-id='${n.id}' title='Excluir'>${ic('trash', 16)}</button></div>`;
const grow = (g) =>
  S.eg === g.id
    ? `<form class='f' data-f='ged' data-id='${g.id}' style='margin:8px 0'><input name='descricao' value='${esc(g.descricao)}' required><input class='sm' name='valor' value='${dnum(g.valor)}' inputmode='decimal' required><input type='date' name='data' value='${g.data}' required><input name='categoria' value='${esc(g.categoria || '')}' placeholder='Categoria'><select name='cartao'>${copts(g.cartao_id)}</select><button class='btn'>Salvar</button><button type='button' class='btn g' data-a='egx'>Cancelar</button></form>`
    : `<div class='row'><div class='t'>${esc(g.descricao)}${g.parcela ? ` <span class='tag'>${g.parcela}/${g.total_parcelas}</span>` : ''}${g.cartao_id ? ` <span class='tag'>${esc(cn(g.cartao_id))}</span>` : ''}<small>${fd(g.data)}${g.categoria ? ' · ' + esc(g.categoria) : ''}</small></div><b>${brl(g.valor)}</b><button class='x' data-a='eg' data-id='${g.id}' title='Editar'>${ic('edit', 16)}</button><button class='x' data-a='dlG' data-id='${g.id}' title='Excluir'>${ic('trash', 16)}</button></div>`;
const cartRow = (c) =>
  `<div class='row'><div class='t'>${esc(c.nome)}<small>fatura vence todo dia <input type='number' class='di' min='1' max='28' data-c='cve' data-id='${c.id}' value='${c.vencimento}' style='width:60px'></small></div><button class='x' data-a='dlCt' data-id='${c.id}' title='Excluir cartão'>${ic('trash', 16)}</button></div>`;
const list = (a, f, m) => (a.length ? a.map(f).join('') : none(m));
const kcard = (a, n) =>
  `<div class='kcard' data-id='${a.id}'><div class='kt'><span class='gp' title='Arraste para mover'>${ic('grip', 16)}</span><div class='t' data-a='op' data-id='${a.id}' style='cursor:pointer'>${esc(a.titulo)}</div></div><small class='${lt(a) ? 'late' : ''}'>${fd(a.prazo)}${cl(a)}</small><div class='kb'>${n > 0 ? `<button class='x' data-a='mv' data-id='${a.id}' data-v='-1' title='Mover'>${ic('chL', 16)}</button>` : '<span></span>'}<span class='tag ${a.prioridade}'>${a.prioridade}</span>${n < 2 ? `<button class='x' data-a='mv' data-id='${a.id}' data-v='1' title='Mover'>${ic('chR', 16)}</button>` : '<span></span>'}</div></div>`;
const fAct = (F) => !!(F.m || F.d1 || F.d2);
const fOk = (F, v) => (!F.m || fm(v) === F.m) && (!F.d1 || v >= F.d1) && (!F.d2 || v <= F.d2);
function fbar(t, arr) {
  const F = S.fl[t],
    dr = !!(F.d1 || F.d2),
    cur = fm(today()),
    ks = [...new Set(arr.map((x) => fm(x.vencimento)).concat([cur]))].sort();
  return (
    `<div class='fl'><select data-c='fmo' data-t='${t}' title='Mês'><option value=''>Todos os meses</option>${ks.map((k) => `<option value='${k}' ${F.m === k && !dr ? 'selected' : ''}>${MN[+k.slice(5, 7) - 1]}/${k.slice(0, 4)}${k === cur ? ' (atual)' : ''}</option>`).join('')}</select><button class='ib' data-a='fdr' data-t='${t}' title='Filtrar por datas'>${ic('cal', 16)}</button>${dr ? `<span class='mut'>${F.d1 ? fd(F.d1).slice(0, 5) : '…'} – ${F.d2 ? fd(F.d2).slice(0, 5) : '…'}</span><button class='x' data-a='fcl' data-t='${t}' title='Limpar'>${ic('x', 14)}</button>` : ''}</div>` +
    (S.fo === t
      ? `<div class='fl'><label>De <input type='date' data-c='fd' data-t='${t}' data-k='d1' value='${F.d1}'></label><label>Até <input type='date' data-c='fd' data-t='${t}' data-k='d2' value='${F.d2}'></label></div>`
      : '')
  );
}
function gbar() {
  const F = S.fl.g,
    cur = today().slice(0, 7),
    ks = [...new Set(S.gastos.map((g) => g.data.slice(0, 7)).concat([cur]))].sort();
  return `<div class='fl'><select data-c='gmo' title='Mês'><option value=''>Todos os meses</option>${ks.map((k) => `<option value='${k}' ${F.m === k ? 'selected' : ''}>${MN[+k.slice(5, 7) - 1]}/${k.slice(0, 4)}${k === cur ? ' (atual)' : ''}</option>`).join('')}</select></div>`;
}
function mchat() {
  const A = S.notas
      .filter((n) => !n.feita)
      .slice()
      .reverse(),
    lb = (v) => {
      const x = NAV.find((n) => n[0] === v && n.length === 3);
      return x ? x[1] : '';
    };
  return (
    `<button class='fab' data-a='mn' title='Anotar uma melhoria'>${ic(S.mn ? 'x' : 'bulb', 22)}${A.length && !S.mn ? `<span class='bd'>${A.length}</span>` : ''}</button>` +
    (S.mn
      ? `<div class='mc'><div class='mh'>${ic('bulb', 16)}<span>Melhorias</span><span class='mut'>(${A.length})</span></div><div class='ml'>${A.map((n) => `<div class='bub'><div>${esc(n.texto)}</div><div class='bm'><small>${lb(n.origem) ? esc(lb(n.origem)) + ' · ' : ''}${new Date(n.criado_em).toLocaleDateString('pt-BR')}</small><span><button class='x' data-a='tgN' data-id='${n.id}' title='Feito'>${ic('tick', 14)}</button><button class='x' data-a='dlN' data-id='${n.id}' title='Excluir'>${ic('trash', 14)}</button></span></div></div>`).join('') || none('Anote aqui o que identificar em qualquer tela. As ideias ficam salvas em Melhorias.')}</div><form data-f='mn'><input name='texto' placeholder='Escreva e envie...' required autocomplete='off'><button class='btn'>${ic('plus', 16)}</button></form></div>`
      : '')
  );
}
function central() {
  const A = alerts(),
    np = 'Notification' in window ? Notification.permission : 'na',
    nt =
      np === 'default'
        ? `<button class='btn g' data-a='ntf' style='margin-top:10px'>${ic('bell', 16)}Ativar notificações no aparelho</button>`
        : np === 'denied'
          ? `<small class='mut'>As notificações estão bloqueadas nas configurações do navegador.</small>`
          : '';
  return `<div class='sec'><h3>${ic('bell', 16)} Central de notificações <span class='mut'>(${A.length})</span></h3>${A.length ? A.map((x) => `<div class='row al ${x.lv}' data-a='${x.a}' data-id='${x.id || ''}' data-v='${x.v || ''}'><em class='ai'>${ic(x.ic, 18)}</em><div class='t'>${esc(x.txt)}<small>${esc(x.sub)}</small></div>${ic('chR', 16)}</div>`).join('') : none('Nenhum alerta. Tudo em dia!')}${nt}</div>`;
}
function calDia() {
  const y = +S.dc.slice(0, 4),
    m = +S.dc.slice(5, 7),
    off = new Date(y, m - 1, 1).getDay(),
    dim = new Date(y, m, 0).getDate(),
    t = today();
  const ev = (k) => [
    ...S.acts
      .filter((a) => a.prazo === k)
      .map((a) => ({
        c: 'ev ' + (a.concluida ? 'ok' : a.prazo < t ? 'lt' : ''),
        t: (a.concluida ? '✓ ' : '') + a.titulo,
      })),
    ...S.contas
      .filter((c) => c.vencimento === k)
      .map((c) => ({
        c: 'ev ' + (c.paga ? 'ok' : c.vencimento < t ? 'lt' : 'ap'),
        t: (c.paga ? '✓ ' : '') + c.nome + ' ' + brl(c.valor),
      })),
    ...S.rec
      .filter((r) => r.vencimento === k)
      .map((r) => ({
        c: 'ev ' + (r.recebida ? 'ok' : r.vencimento < t ? 'lt' : 'ar'),
        t: (r.recebida ? '✓ ' : '') + r.nome + ' ' + brl(r.valor),
      })),
  ];
  let c = '';
  for (let i = 0; i < off; i++) c += `<div class='dc e'></div>`;
  for (let d = 1; d <= dim; d++) {
    const k = y + '-' + p2(m) + '-' + p2(d),
      e = ev(k);
    c += `<button class='dc ${k === t ? 'td' : ''} ${k === S.dd ? 'sel' : ''}' data-a='dday' data-v='${k}'><b>${d}</b>${e
      .slice(0, 3)
      .map((x) => `<span class='${x.c}'>${esc(x.t)}</span>`)
      .join('')}${e.length > 3 ? `<small>+${e.length - 3}</small>` : ''}</button>`;
  }
  let det = '';
  if (S.dd) {
    const a = S.acts.filter((x) => x.prazo === S.dd),
      p = S.contas.filter((x) => x.vencimento === S.dd),
      r = S.rec.filter((x) => x.vencimento === S.dd);
    det =
      sec(
        'Atividades · ' + fd(S.dd),
        'var(--pri)',
        a.length,
        list(a, arow, 'Nenhuma atividade neste dia.'),
      ) +
      sec(
        'Contas a pagar',
        'var(--amb)',
        p.length,
        list(p, crow, 'Nenhuma conta a pagar neste dia.'),
      ) +
      sec(
        'Contas a receber',
        'var(--grn)',
        r.length,
        list(r, rrow, 'Nenhum recebimento neste dia.'),
      );
  }
  return (
    `<div class='sec'><div class='calh'><button class='x' data-a='dmo' data-v='-1' title='Mês anterior'>${ic('chL')}</button><b>${new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</b><button class='x' data-a='dmo' data-v='1' title='Próximo mês'>${ic('chR')}</button></div><div class='cg'>${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d) => `<div class='dh'>${d}</div>`).join('')}${c}</div><div class='lgd'><span style='color:var(--pt)'><i></i>Atividades</span><span style='color:var(--amb)'><i></i>A pagar</span><span style='color:var(--grn)'><i></i>A receber</span><span style='color:var(--red)'><i></i>Atrasada</span><span style='color:var(--grn);opacity:.7'>✓ Concluído / pago</span></div></div>` +
    det
  );
}
function pdrawer() {
  const p = S.pr.find((r) => r.id === S.pd);
  if (!p) return '';
  const it = S.pi.filter((i) => i.projeto_id === p.id),
    dn = it.filter((i) => i.feito).length,
    nt = S.pn.filter((n) => n.projeto_id === p.id),
    tb = [
      ['ck', 'Checklist'],
      ['nt', 'Notas'],
    ];
  let b;
  if (S.pdt === 'ck')
    b = `<div class='dt'>${ic('check', 16)}Checklist <span class='mut'>${dn}/${it.length}</span></div><div class='pg'><i style='width:${it.length ? (dn / it.length) * 100 : 0}%'></i></div>${it.map((i) => `<div class='row'><button class='ck ${i.feito ? 'on' : ''}' data-a='tgPI' data-id='${i.id}'>${i.feito ? ic('tick', 12) : ''}</button><input class='ed' data-c='pit' data-id='${i.id}' value='${esc(i.titulo)}'><button class='x' data-a='dlPI' data-id='${i.id}' title='Excluir'>${ic('trash', 16)}</button></div>`).join('') || none('Sem itens ainda.')}<form class='f' data-f='pi' style='margin-top:10px'><input name='titulo' placeholder='Novo item...' required><button class='btn'>${ic('plus', 16)}</button></form>`;
  else
    b = `${nt.map((n) => `<div class='kcard'><small>${new Date(n.criado_em).toLocaleString('pt-BR')}</small><textarea class='nt' data-c='pnt' data-id='${n.id}'>${esc(n.texto)}</textarea><div class='kb'><span></span><button class='x' data-a='dlPN' data-id='${n.id}' title='Excluir'>${ic('trash', 16)}</button></div></div>`).join('') || none('Escreva abaixo: as anotações ficam em ordem, como um bloco de notas.')}<form class='f' data-f='pn' style='margin-top:10px'><textarea name='texto' placeholder='Escreva uma anotação...' required style='flex:1;min-width:200px;min-height:60px'></textarea><button class='btn'>Enviar</button></form>`;
  return `<div class='ov' data-a='pov'><div class='dr'><div class='dtop'><input class='ttl' data-c='pnm' data-id='${p.id}' value='${esc(p.nome)}'><button class='x' data-a='dlP' data-id='${p.id}' title='Excluir projeto'>${ic('trash')}</button><button class='x' data-a='pcl' title='Fechar'>${ic('x')}</button></div><div class='seg' style='margin:4px 0 12px'>${tb.map((x) => `<button class='${S.pdt === x[0] ? 'on' : ''}' data-a='pdt' data-v='${x[0]}'>${x[1]}</button>`).join('')}</div>${b}</div></div>`;
}
function drawer() {
  const a = S.acts.find((r) => r.id === S.det);
  if (!a) return '';
  const ck = S.chk.filter((c) => c.atividade_id === a.id),
    dn = ck.filter((c) => c.feito).length,
    cm = S.com.filter((c) => c.atividade_id === a.id),
    so = (v) =>
      ST.map((s, i) => `<option value='${s}' ${v === s ? 'selected' : ''}>${STL[i]}</option>`).join(
        '',
      ),
    tb = [
      ['det', 'Detalhes'],
      ['chat', 'Chat'],
      ['info', 'Info'],
    ];
  let b;
  if (S.dt === 'det')
    b = `<h3 class='dt'>Descrição</h3><textarea data-c='f' data-k='descricao' data-id='${a.id}' placeholder='Descreva a atividade...'>${esc(a.descricao || '')}</textarea><h3 class='dt'>${ic('check', 16)} Checklist <span class='mut'>${dn}/${ck.length}</span></h3><div class='pg'><i style='width:${ck.length ? (dn / ck.length) * 100 : 0}%'></i></div>${ck.map((c) => `<div class='kcard'><div class='row' style='border:0;padding:0'><button class='ck ${c.feito ? 'on' : ''}' data-a='tgK' data-id='${c.id}'>${c.feito ? ic('tick', 12) : ''}</button><div class='t'>${esc(c.titulo)}</div><button class='x' data-a='dlK' data-id='${c.id}' title='Excluir'>${ic('trash', 16)}</button></div><div class='kb' style='justify-content:flex-start;gap:8px'>${c.responsavel ? `<span class='chip'>${av(c.responsavel)}${esc(c.responsavel)}</span>` : ''}<select data-c='ks' data-id='${c.id}'>${so(c.status)}</select></div></div>`).join('')}<form class='f' data-f='chk' style='margin-top:10px'><input name='titulo' placeholder='Novo item...' required><input name='resp' placeholder='Responsável'><button class='btn'>${ic('plus', 16)}</button></form><h3 class='dt'>${ic('users', 16)} Equipe</h3><div>${(a.equipe || []).map((n, i) => `<span class='chip'>${av(n)}${esc(n)}<button class='x' data-a='dlE' data-v='${i}' title='Remover'>${ic('x', 14)}</button></span>`).join('')}</div><form class='f' data-f='eq'><input name='nome' placeholder='Adicionar pessoa...' required><button class='btn'>${ic('plus', 16)}</button></form>`;
  else if (S.dt === 'chat')
    b = `${cm.map((c) => `<div class='kcard'><small>${new Date(c.criado_em).toLocaleString('pt-BR')}</small>${esc(c.texto)}<div class='kb'><span></span><button class='x' data-a='dlM' data-id='${c.id}' title='Excluir'>${ic('trash', 16)}</button></div></div>`).join('') || none('Nenhum comentário ainda.')}<form class='f' data-f='com' style='margin-top:10px'><input name='texto' placeholder='Escreva um comentário...' required><button class='btn'>Enviar</button></form>`;
  else
    b = `<div class='kcard'><small>Prazo</small><input type='date' data-c='f' data-k='prazo' data-id='${a.id}' value='${a.prazo || ''}'></div><div class='kcard'><small>Prioridade</small><select data-c='f' data-k='prioridade' data-id='${a.id}'>${PR.map((p) => `<option value='${p[0]}' ${a.prioridade === p[0] ? 'selected' : ''}>${p[1]}</option>`).join('')}</select></div><div class='kcard'><small>Repetir</small><select data-c='f' data-k='recorrencia' data-id='${a.id}'>${RC.map((r) => `<option value='${r[0]}' ${(a.recorrencia || '') === r[0] ? 'selected' : ''}>${r[1]}</option>`).join('')}</select></div><div class='kcard'><small>Criada em</small>${new Date(a.criado_em).toLocaleDateString('pt-BR')}</div><div class='kcard'><small>Checklist</small>${dn} de ${ck.length} itens concluídos</div>`;
  return `<div class='ov' data-a='ov'><div class='dr'><div class='dtop'><select data-c='st' data-id='${a.id}'>${so(a.status)}</select><span style='flex:1'></span><button class='btn ${a.concluida ? 'g' : ''}' data-a='tgA' data-id='${a.id}'>${ic('tick', 16)}${a.concluida ? 'Reabrir' : 'Concluir'}</button><button class='x' data-a='cl' title='Fechar'>${ic('x')}</button></div><div class='pj'><span class='dot' style='background:var(--grn)'></span><input data-c='f' data-k='projeto' data-id='${a.id}' placeholder='Projeto' value='${esc(a.projeto || '')}'></div><input class='ttl' data-c='f' data-k='titulo' data-id='${a.id}' value='${esc(a.titulo)}'><div class='seg' style='margin:12px 0'>${tb.map((x) => `<button class='${S.dt == x[0] ? 'on' : ''}' data-a='dt' data-v='${x[0]}'>${x[1]}</button>`).join('')}</div>${b}</div></div>`;
}
function cal(L) {
  const y = +S.cur.slice(0, 4),
    m = +S.cur.slice(5, 7),
    off = new Date(y, m - 1, 1).getDay(),
    dim = new Date(y, m, 0).getDate();
  let c = '';
  for (let i = 0; i < off; i++) c += `<div class='dc e'></div>`;
  for (let d = 1; d <= dim; d++) {
    const k = y + '-' + p2(m) + '-' + p2(d),
      r = L.filter((a) => a.prazo === k);
    c += `<button class='dc ${k === today() ? 'td' : ''} ${k === S.day ? 'sel' : ''}' data-a='day' data-v='${k}'><b>${d}</b>${r
      .slice(0, 2)
      .map(
        (a) =>
          `<span class='ev ${a.concluida ? 'ok' : a.prazo < today() ? 'lt' : ''}'>${esc(a.titulo)}</span>`,
      )
      .join('')}${r.length > 2 ? `<small>+${r.length - 2}</small>` : ''}</button>`;
  }
  const dl = S.day ? L.filter((a) => a.prazo === S.day) : [];
  return (
    `<div class='sec'><div class='calh'><button class='x' data-a='mo' data-v='-1' title='Mês anterior'>${ic('chL')}</button><b>${new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</b><button class='x' data-a='mo' data-v='1' title='Próximo mês'>${ic('chR')}</button></div><div class='cg'>${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d) => `<div class='dh'>${d}</div>`).join('')}${c}</div></div>` +
    (S.day ? sec(fd(S.day), 'var(--pri)', dl.length, list(dl, arow, 'Nada neste dia.')) : '')
  );
}
function gan(L) {
  const ws = addD(-7),
    W = 35,
    x = (s) => Math.round((new Date(s + 'T00:00') - new Date(ws + 'T00:00')) / 864e5),
    tl = `<span class='tl' style='left:${(7 / W) * 100}%'></span>`;
  const tk = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 7 + i * 5);
    return `<span class='k' style='left:${((i * 5) / W) * 100}%'>${p2(d.getDate())}/${p2(d.getMonth() + 1)}</span>`;
  }).join('');
  const rows = L.filter((a) => a.prazo)
    .sort((a, b) => (a.prazo < b.prazo ? -1 : 1))
    .map((a) => {
      const e = x(a.prazo) + 1,
        s = Math.min(x((a.criado_em || a.prazo).slice(0, 10)), e - 1),
        cs = Math.max(0, s),
        ce = Math.min(W, e);
      if (ce <= cs) return '';
      return `<div class='gr'><div class='gl' title='${esc(a.titulo)}'>${esc(a.titulo)}</div><div class='gb'><span class='bar ${a.concluida ? 'ok' : lt(a) ? 'lt' : ''}' style='left:${(cs / W) * 100}%;width:${((ce - cs) / W) * 100}%' title='${esc(a.titulo)} · prazo ${fd(a.prazo)}'></span>${tl}</div></div>`;
    })
    .join('');
  return `<div class='sec'><h3>Linha do tempo <span class='mut'>(da criação até o prazo · 5 semanas)</span></h3><div class='gh'><div></div><div class='gb'>${tk}</div></div>${rows || none('Nenhuma atividade com prazo neste período.')}</div>`;
}
function mono(p) {
  const n = p.length;
  if (n < 2) return '';
  const dx = [],
    dy = [],
    m = [],
    t = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = p[i + 1][0] - p[i][0];
    dy[i] = p[i + 1][1] - p[i][1];
    m[i] = dy[i] / dx[i];
  }
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
    } else {
      const a = t[i] / m[i],
        b = t[i + 1] / m[i],
        s = a * a + b * b;
      if (s > 9) {
        const k = 3 / Math.sqrt(s);
        t[i] = k * a * m[i];
        t[i + 1] = k * b * m[i];
      }
    }
  }
  let d = 'M' + p[0][0] + ' ' + p[0][1];
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d +=
      ' C' +
      (p[i][0] + h) +
      ' ' +
      (p[i][1] + t[i] * h) +
      ' ' +
      (p[i + 1][0] - h) +
      ' ' +
      (p[i + 1][1] - t[i + 1] * h) +
      ' ' +
      p[i + 1][0] +
      ' ' +
      p[i + 1][1];
  }
  return d;
}
const sh2 = (v) =>
  (v < 0 ? '−' : '') +
  (Math.abs(v) >= 1000
    ? (Math.abs(v) / 1000).toFixed(1).replace('.', ',') + 'k'
    : String(Math.round(Math.abs(v))));
function saldo(mk) {
  const t = today(),
    dv = DV(),
    y = +mk.slice(0, 4),
    mo = +mk.slice(5, 7),
    days = [];
  for (
    let d = new Date(y, mo - 1, dv), en = new Date(y, mo, dv - 1);
    d <= en;
    d.setDate(d.getDate() + 1)
  )
    days.push(iso(d));
  const N = days.length,
    tIn = days.indexOf(t),
    ti = tIn >= 0 ? tIn : t > days[N - 1] ? N - 1 : 0,
    ev = [];
  const add = (d, v, done, k) => {
    const i = days.indexOf(d);
    if (i >= 0) ev.push({ i, v, done, k });
  };
  const lk = new Set(S.ci.filter((i) => i.gasto_id).map((i) => i.gasto_id));
  S.rec.forEach((r) =>
    add(
      tIn >= 0 && !r.recebida && r.vencimento < t ? t : r.vencimento,
      Number(r.valor),
      r.recebida,
      'e',
    ),
  );
  S.contas.forEach((c) =>
    add(tIn >= 0 && !c.paga && c.vencimento < t ? t : c.vencimento, -Number(c.valor), c.paga, 's'),
  );
  S.gastos.forEach((g) => {
    if (!lk.has(g.id) && !g.cartao_id) add(g.data, -Number(g.valor), true, 's');
  });
  const sm = (f) => ev.filter(f).reduce((s, e) => s + Math.abs(e.v), 0),
    eD = sm((e) => e.k === 'e' && e.done),
    eP = sm((e) => e.k === 'e' && !e.done),
    sD = sm((e) => e.k === 's' && e.done),
    sP = sm((e) => e.k === 's' && !e.done),
    ent = eD + eP,
    sai = sD + sP,
    prev = ent - sai,
    real = eD - sD,
    col = (v) => (v >= 0 ? 'var(--grn)' : 'var(--red)'),
    late = tIn >= 0 ? S.contas.filter((c) => !c.paga && c.vencimento < t).length : 0;
  const cum = [];
  let s = 0;
  for (let i = 0; i < N; i++) {
    let a = 0,
      b = 0;
    ev.forEach((e) => {
      if (e.i === i) {
        if (e.v > 0) a += e.v;
        else b -= e.v;
      }
    });
    s += a - b;
    cum.push(s);
  }
  const si = S.sd && days.indexOf(S.sd) >= 0 ? days.indexOf(S.sd) : ti,
    sw = innerWidth <= 760,
    cw = Math.max(
      280,
      Math.round(Math.min(1040, sw ? innerWidth : innerWidth - 232) - (sw ? 28 : 44) - 30),
    ),
    Hh = 170,
    tp = 28,
    Lp = 46,
    Rp = 18,
    mxv = Math.max(0, ...cum),
    mnv = Math.min(0, ...cum),
    rg = mxv - mnv || 1,
    X = (i) => Lp + (N > 1 ? (i / (N - 1)) * (cw - Lp - Rp) : 0),
    Y = (v) => tp + ((mxv - v) / rg) * Hh,
    y0 = Y(0),
    pts = cum.map((v, i) => [X(i), Y(v)]),
    area = mono(pts) + ' L' + X(N - 1) + ' ' + y0 + ' L' + X(0) + ' ' + y0 + ' Z',
    past = mono(pts.slice(0, ti + 1)),
    fut = mono(pts.slice(ti)),
    wH = (cw - Lp - Rp) / Math.max(1, N - 1),
    hits = cum
      .map(
        (v, i) =>
          `<rect x='${X(i) - wH / 2}' y='0' width='${wH}' height='${tp + Hh + 26}' fill='transparent' data-a='sd' data-id='${days[i]}' style='cursor:pointer'><title>${fd(days[i]).slice(0, 5)} · ${brl(v)}</title></rect>`,
      )
      .join(''),
    lbs = [0, 5, 10, 15, 20, 25]
      .filter((i) => i < N - 3)
      .concat(N - 1)
      .map(
        (i) =>
          `<text class='tx' x='${X(i)}' y='${tp + Hh + 18}' text-anchor='middle'>${fd(days[i]).slice(0, 5)}</text>`,
      )
      .join(''),
    grid = [0, 1, 2, 3]
      .map((j) => {
        const v = mnv + (rg * j) / 3,
          yy = Y(v);
        return `<path d='M${Lp} ${yy}H${cw - Rp}' stroke='var(--bd)' fill='none'/><text class='tx' x='${Lp - 6}' y='${yy + 4}' text-anchor='end'>${sh2(v)}</text>`;
      })
      .join(''),
    mxb = Math.max(1, ent, sai),
    per =
      dv > 1
        ? fd(days[0]).slice(0, 5) + ' a ' + fd(days[N - 1]).slice(0, 5)
        : new Date(y, mo - 1, 1).toLocaleDateString('pt-BR', { month: 'long' }),
    lbl = fd(days[si]).slice(0, 5) + ' · ' + brl(cum[si]),
    pw = lbl.length * 6.4 + 18,
    px = Math.min(cw - Rp - pw, Math.max(Lp, X(si) - pw / 2)),
    py = Math.max(2, Y(cum[si]) - 34);
  return `<div class='cards'>${card('A receber', brl(eP), 'var(--grn)', 'down', '', 'Já recebido ' + brl(eD))}${card('A pagar (previsto)', brl(sP), 'var(--amb)', 'receipt', '', 'Já pago ' + brl(sD) + (late ? ' · inclui ' + late + ' atrasada' + (late > 1 ? 's' : '') : ''))}${card('Saldo previsto', brl(prev), col(prev), 'wallet', prev < 0 ? 'hot' : '', prev >= 0 ? 'Vai sobrar no fim do período' : 'Vai faltar no fim do período')}${card('Saldo realizado', brl(real), col(real), 'clock', '', 'Recebido − pago')}</div><div class='sec'><h3><span class='dot' style='background:${col(prev)}'></span>Saldo previsto · ${per}</h3><svg class='chart' viewBox='0 0 ${cw} ${tp + Hh + 26}' role='img'><defs><linearGradient id='sGu' gradientUnits='userSpaceOnUse' x1='0' y1='${Y(mxv)}' x2='0' y2='${y0}'><stop offset='0' style='stop-color:var(--grn);stop-opacity:.5'/><stop offset='1' style='stop-color:var(--grn);stop-opacity:0'/></linearGradient><linearGradient id='sGd' gradientUnits='userSpaceOnUse' x1='0' y1='${y0}' x2='0' y2='${Y(mnv)}'><stop offset='0' style='stop-color:var(--red);stop-opacity:0'/><stop offset='1' style='stop-color:var(--red);stop-opacity:.5'/></linearGradient><clipPath id='cu'><rect x='0' y='0' width='${cw}' height='${y0}'/></clipPath><clipPath id='cd'><rect x='0' y='${y0}' width='${cw}' height='${tp + Hh + 26 - y0}'/></clipPath></defs>${grid}<path d='M${Lp} ${y0}H${cw - Rp}' stroke='var(--mut)' stroke-width='1' stroke-dasharray='3 3' fill='none'/><path d='${area}' fill='url(#sGu)' clip-path='url(#cu)'/><path d='${area}' fill='url(#sGd)' clip-path='url(#cd)'/>${tIn >= 0 ? `<path d='M${X(ti)} ${tp - 6}V${tp + Hh}' stroke='var(--amb)' stroke-width='1.2' stroke-dasharray='3 3' fill='none'/><text class='tx' x='${X(ti)}' y='${tp - 10}' text-anchor='middle'>hoje</text>` : ''}${past ? `<path d='${past}' fill='none' stroke='var(--pri)' stroke-width='2.6' stroke-linecap='round'/>` : ''}${fut ? `<path d='${fut}' fill='none' stroke='var(--pri)' stroke-width='2.6' stroke-dasharray='6 6' stroke-linecap='round' opacity='.9'/>` : ''}<path d='M${X(si)} ${tp - 6}V${tp + Hh}' stroke='var(--pri)' stroke-opacity='.35' fill='none'/><circle cx='${X(si)}' cy='${Y(cum[si])}' r='5.5' fill='${col(cum[si])}' stroke='var(--card)' stroke-width='2'/><rect x='${px}' y='${py}' width='${pw}' height='22' rx='8' fill='var(--card)' stroke='${col(cum[si])}' stroke-width='1'/><text class='tx b' x='${px + pw / 2}' y='${py + 15}' text-anchor='middle'>${lbl}</text>${lbs}${hits}</svg><div style='margin-top:10px'><div class='fb'><span>Entradas previstas</span><div class='tr'><i style='width:${(ent / mxb) * 100}%;background:var(--grn)'></i></div><b>${brl(ent)}</b></div><div class='fb'><span>Saídas previstas</span><div class='tr'><i style='width:${(sai / mxb) * 100}%;background:var(--red)'></i></div><b>${brl(sai)}</b></div></div></div>`;
}
function pie(cs, PAL, sk, act, nm) {
  if (!cs.length) return none(nm);
  const tc = cs.reduce((s, c) => s + c[1], 0),
    mc = cs[0][1],
    R = 70,
    CC = 2 * Math.PI * R;
  let off = 0;
  const arcs = cs
      .map((c, i) => {
        const len = (c[1] / tc) * CC,
          s = sk === c[0],
          o = off;
        off += len;
        return `<circle class='sl ${sk && !s ? 'dim' : ''}' cx='100' cy='100' r='${R}' fill='none' stroke='${PAL[i % 8]}' stroke-width='${s ? 36 : 26}' stroke-dasharray='${Math.max(0.5, len - (cs.length > 1 ? 2 : 0))} ${CC}' stroke-dashoffset='${-o}' transform='rotate(-90 100 100)' data-a='${act}' data-id='${esc(c[0])}'><title>${esc(c[0])}: ${brl(c[1])} (${Math.round((c[1] / tc) * 100)}%)</title></circle>`;
      })
      .join(''),
    sv = cs.find((c) => c[0] === sk),
    ctr = `<text class='tx b pc' x='100' y='97' text-anchor='middle'>${sv ? esc(sk).slice(0, 14) : 'Total'}</text><text class='tx pc' x='100' y='116' text-anchor='middle'>${brl(sv ? sv[1] : tc)}</text>`;
  return `<div class='pie'><svg viewBox='0 0 200 200' role='img'>${arcs}${ctr}</svg><div class='pl'>${cs.map((c, i) => `<button class='cb ${sk === c[0] ? 'on' : ''}' data-a='${act}' data-id='${esc(c[0])}'><span>${esc(c[0])}</span><i style='width:${Math.max(3, (c[1] / mc) * 100)}%;background:${PAL[i % 8]}'></i><b>${brl(c[1])} <span class='mut'>${Math.round((c[1] / tc) * 100)}%</span></b></button>`).join('')}</div></div>`;
}
function dash() {
  const mo2 = S.dtab === 'moto',
    m = mo2 || S.per === 'm',
    t = today();
  const mon = (s) => {
      const d = new Date(s + 'T00:00');
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      return iso(d);
    },
    bk = (s, c) => (m ? (c ? fm(s) : s.slice(0, 7)) : mon(s)),
    lab = (k) =>
      m ? MN[+k.slice(5, 7) - 1] + '/' + k.slice(2, 4) : k.slice(8) + '/' + k.slice(5, 7);
  const lk = new Set(S.ci.filter((i) => i.gasto_id).map((i) => i.gasto_id));
  const it = [
    ...S.gastos
      .filter((g) => !lk.has(g.id) && !g.cartao_id)
      .map((g) => ({
        d: g.data,
        k: bk(g.data, 0),
        v: Number(g.valor),
        p: 1,
        c: g.categoria || 'Outros',
        rc: g.categoria || '',
        n: g.descricao,
      })),
    ...S.contas.flatMap((c) => {
      const k = S.ci.filter((i) => i.conta_id === c.id),
        kk = bk(c.vencimento, 1),
        p = c.paga ? 1 : 0;
      return k.length
        ? k.map((i) => ({
            d: i.data || c.vencimento,
            k: kk,
            v: Number(i.valor),
            p,
            c: i.categoria || c.nome,
            rc: i.categoria || '',
            n: i.descricao,
          }))
        : [{ d: c.vencimento, k: kk, v: Number(c.valor), p, c: 'Contas', rc: '', n: c.nome }];
    }),
  ];
  const cur0 = fm(t),
    B = [];
  if (m) {
    const st = S.dw || addMK(cur0, -4);
    for (let i = 0; i < 8; i++) B.push(addMK(st, i));
  } else {
    let c0 = mon(t);
    for (let i = 0; i < 8; i++) {
      B.unshift(c0);
      const d = new Date(c0 + 'T00:00');
      d.setDate(d.getDate() - 7);
      c0 = iso(d);
    }
  }
  const N = B.length,
    sel = m ? S.dm || cur0 : B.includes(S.bk) ? S.bk : B[N - 1];
  const sw = innerWidth <= 760,
    cw = Math.max(
      280,
      Math.round(Math.min(1040, sw ? innerWidth : innerWidth - 232) - (sw ? 28 : 44) - 30),
    ),
    H = 165,
    BS = 195,
    bw = cw / N,
    sh = (v) => (v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + 'k' : String(Math.round(v)));
  const PAL = dk()
    ? ['#0798F2', '#a78bfa', '#fbbf24', '#34d399', '#ff6b7a', '#2dd4bf', '#f472b6', '#94a3b8']
    : ['#0569AB', '#6740d1', '#b7791f', '#0c7a54', '#c4263a', '#0f766e', '#be185d', '#475569'];
  const msel = m
      ? `<select data-c='dm' title='Ver outro mês'>${Array.from({ length: 37 }, (_, i) =>
          addMK(cur0, i - 12),
        )
          .map(
            (k) =>
              `<option value='${k}' ${k === sel ? 'selected' : ''}>${MN[+k.slice(5, 7) - 1]}/${k.slice(0, 4)}${k === cur0 ? ' (atual)' : ''}</option>`,
          )
          .join('')}</select>`
      : '',
    tabs = `<div class='seg'><button class='${mo2 ? '' : 'on'}' data-a='dtb' data-v='geral'>${ic('bar', 16)}Geral</button><button class='${mo2 ? 'on' : ''}' data-a='dtb' data-v='moto'>${ic('bike', 16)}Moto</button></div>`;
  if (mo2) {
    const isM = (s) =>
        String(s || '')
          .toLowerCase()
          .includes('moto'),
      isG = (r) => {
        const n = String(r.nome || '').toLowerCase();
        return n.includes('99') || n.includes('uber');
      },
      ex = it.filter((x) => isM(x.rc)),
      gn = S.rec
        .filter(isG)
        .map((r) => ({
          d: r.vencimento,
          k: bk(r.vencimento, 1),
          v: Number(r.valor),
          done: r.recebida,
          n: r.nome,
        })),
      gR = {},
      gP = {},
      eT = {};
    B.forEach((k) => {
      gR[k] = 0;
      gP[k] = 0;
      eT[k] = 0;
    });
    gn.forEach((x) => {
      if (x.k in gR) {
        if (x.done) gR[x.k] += x.v;
        else gP[x.k] += x.v;
      }
    });
    ex.forEach((x) => {
      if (x.k in eT) eT[x.k] += x.v;
    });
    const tot = (a, f) => a.filter(f).reduce((s, x) => s + x.v, 0),
      sGn = gn.filter((x) => x.k === sel),
      sEx = ex.filter((x) => x.k === sel),
      sGR = tot(sGn, (x) => x.done),
      sGP = tot(sGn, (x) => !x.done),
      sET = tot(sEx, () => true),
      sEQ = tot(sEx, (x) => !x.p),
      aG = tot(gn, (x) => x.done),
      aE = tot(ex, () => true),
      res = sGR - sET,
      acc = aG - aE,
      col = (v) => (v >= 0 ? 'var(--grn)' : 'var(--red)'),
      sg = (v) => (v >= 0 ? '+' : '−') + sh(Math.abs(v)),
      mxm = Math.max(1, ...B.map((k) => Math.max(gR[k] + gP[k], eT[k])));
    const bars = B.map((k, i) => {
        const hR = (gR[k] / mxm) * H,
          hP = (gP[k] / mxm) * H,
          hE = (eT[k] / mxm) * H,
          x0 = i * bw + bw / 2,
          wd = Math.min(26, bw * 0.34),
          s = k === sel,
          fu = k > cur0,
          r = gR[k] - eT[k];
        return `<g class='bg ${s ? 'sel' : ''} ${fu ? 'ft' : ''}' data-a='bk' data-id='${k}'><rect x='${i * bw}' y='0' width='${bw}' height='244' fill='transparent'/><rect x='${x0 - wd - 1.5}' y='${BS - hR - hP}' width='${wd}' height='${hP}' rx='3' fill='var(--grn)' fill-opacity='.4'/><rect x='${x0 - wd - 1.5}' y='${BS - hR}' width='${wd}' height='${hR}' rx='3' fill='var(--grn)'/><rect x='${x0 + 1.5}' y='${BS - hE}' width='${wd}' height='${hE}' rx='3' fill='var(--red)'/><text class='tx ${s ? 'b' : ''}' x='${x0}' y='214' text-anchor='middle'>${lab(k)}</text><text class='tx b' x='${x0}' y='232' text-anchor='middle' style='fill:${col(r)}'>${gR[k] || eT[k] ? sg(r) : ''}</text><title>${lab(k)}: ganhos ${brl(gR[k])}${gP[k] ? ' (+ a receber ' + brl(gP[k]) + ')' : ''} · gastos ${brl(eT[k])} · resultado ${brl(r)}</title></g>`;
      }).join(''),
      dg = {};
    sEx.forEach((x) => {
      const n = String(x.n || 'Outros').trim() || 'Outros';
      dg[n] = (dg[n] || 0) + x.v;
    });
    let ds = Object.entries(dg).sort((a, b) => b[1] - a[1]);
    const over = ds.length > 6,
      top = new Set(ds.slice(0, 5).map((x) => x[0]));
    if (over) ds = ds.slice(0, 5).concat([['Outros', ds.slice(5).reduce((s, x) => s + x[1], 0)]]);
    const exl = sEx
        .filter((x) => {
          if (!S.mcat) return true;
          const n = String(x.n || 'Outros').trim() || 'Outros';
          return over && S.mcat === 'Outros' ? !top.has(n) : n === S.mcat;
        })
        .sort((a, b) => (a.d < b.d ? 1 : -1)),
      gl = sGn.slice().sort((a, b) => (a.d < b.d ? 1 : -1)),
      gRow = (x) =>
        `<div class='row'><div class='t'>${esc(x.n)}<small>${fd(x.d)}${x.done ? ' · recebido' : ' · a receber'}</small></div><b style='color:var(--grn)'>${brl(x.v)}</b></div>`,
      eRow = (x) =>
        `<div class='row'><div class='t'>${esc(x.n)}<small>${fd(x.d)}${x.p ? '' : ' · a pagar'}</small></div><b style='color:var(--red)'>${brl(x.v)}</b></div>`;
    return (
      head('Resultado da Moto', 'Ganhos (99 e Uber) × gastos da categoria Moto', tabs + msel) +
      `<div class='cards'>${card('Ganhos · ' + lab(sel), brl(sGR), 'var(--grn)', 'down', '', 'A receber ' + brl(sGP))}${card('Gastos da moto', brl(sET), 'var(--red)', 'receipt', '', 'A pagar ' + brl(sEQ))}${card('Resultado', brl(res), col(res), 'wallet', res < 0 ? 'hot' : '', 'Com o que falta receber: ' + brl(sGR + sGP - sET))}${card('Acumulado', brl(acc), col(acc), 'bar', '', 'Ganhos ' + brl(aG) + ' · Gastos ' + brl(aE))}</div><div class='sec'><h3>Ganhos × gastos por mês <span class='mut'>(toque numa barra)</span></h3><svg class='chart' viewBox='0 0 ${cw} 244' role='img'><path d='M0 ${BS}H${cw}M0 ${BS - H / 2}H${cw}M0 ${BS - H}H${cw}' stroke='var(--bd)' fill='none'/>${bars}</svg><div class='lg m'><span>Ganhos</span><span>Gastos</span></div><div class='mut' style='font-size:12px;margin-top:4px'>O número embaixo de cada mês é o resultado (ganhos recebidos − gastos). Parte clara = ainda a receber.</div></div>` +
      sec(
        'Gastos por tipo · ' + lab(sel),
        'var(--red)',
        ds.length,
        pie(
          ds,
          PAL,
          S.mcat,
          'mcat',
          'Sem gastos da moto neste mês. Lance em Gastos com a categoria “Moto”.',
        ),
      ) +
      sec(
        'Ganhos · ' + lab(sel),
        'var(--grn)',
        gl.length,
        list(
          gl,
          gRow,
          'Nenhum ganho neste mês. Lance em Contas a receber com nome “99 Motorista” ou “Uber”.',
        ),
      ) +
      sec(
        'Gastos da moto · ' + lab(sel) + (S.mcat ? ' · ' + esc(S.mcat) : ''),
        'var(--red)',
        exl.length,
        list(exl, eRow, 'Nenhum gasto da moto neste mês.'),
      )
    );
  }
  const tk = (k) => it.filter((x) => x.k === k).reduce((s, x) => s + x.v, 0),
    pvk = m
      ? addMK(sel, -1)
      : (() => {
          const d = new Date(sel + 'T00:00');
          d.setDate(d.getDate() - 7);
          return iso(d);
        })(),
    cur = tk(sel),
    pv = tk(pvk),
    pc = pv ? ((cur - pv) / pv) * 100 : null,
    si = it.filter((x) => x.k === sel),
    pgd = si.filter((x) => x.p).reduce((s, x) => s + x.v, 0),
    pend = cur - pgd,
    fx = {},
    vr = {};
  B.forEach((k) => {
    fx[k] = 0;
    vr[k] = 0;
  });
  it.forEach((x) => {
    const k = x.k;
    if (k in fx) {
      if (x.p) fx[k] += x.v;
      else vr[k] += x.v;
    }
  });
  const tt = (k) => fx[k] + vr[k],
    mx = Math.max(1, ...B.map(tt)),
    LP = 46,
    RP = 16,
    PT = 30,
    PB = 192,
    PH = PB - PT,
    xs = (i) => LP + (N > 1 ? (i / (N - 1)) * (cw - LP - RP) : 0),
    ys = (v) => PB - (v / mx) * PH,
    pts = B.map((k, i) => [xs(i), ys(tt(k))]),
    ptp = B.map((k, i) => [xs(i), ys(fx[k])]);
  let ci = m ? B.indexOf(cur0) : N - 1;
  if (m && ci < 0) ci = cur0 < B[0] ? -1 : N - 1;
  const sI = B.indexOf(sel),
    aA = mono(pts) + ' L' + xs(N - 1) + ' ' + PB + ' L' + xs(0) + ' ' + PB + ' Z',
    lP = ci >= 1 ? mono(pts.slice(0, ci + 1)) : '',
    lF = mono(pts.slice(Math.max(ci, 0))),
    lG = ci >= 1 ? mono(ptp.slice(0, ci + 1)) : '',
    grid = [0, 1, 2, 3]
      .map((j) => {
        const v = (mx * j) / 3,
          yy = ys(v);
        return `<path d='M${LP} ${yy}H${cw - RP}' stroke='var(--bd)' fill='none'/><text class='tx' x='${LP - 6}' y='${yy + 4}' text-anchor='end'>${sh(v)}</text>`;
      })
      .join(''),
    wH = (cw - LP - RP) / Math.max(1, N - 1),
    dots = B.map((k, i) => {
      const s = k === sel,
        fu = m && ci < i;
      return `<circle cx='${pts[i][0]}' cy='${pts[i][1]}' r='${s ? 6 : 3.5}' fill='${s ? 'var(--pri)' : 'var(--card)'}' stroke='${fu && !s ? 'var(--mut)' : 'var(--pri)'}' stroke-width='2'/>${tt(k) ? `<text class='tx ${s ? 'b' : ''}' x='${pts[i][0]}' y='${pts[i][1] - 11}' text-anchor='middle'>${sh(tt(k))}</text>` : ''}<text class='tx ${s ? 'b' : ''}' x='${pts[i][0]}' y='${PB + 18}' text-anchor='middle'>${lab(k)}</text>`;
    }).join(''),
    hitz = B.map(
      (k, i) =>
        `<rect x='${xs(i) - wH / 2}' y='0' width='${wH}' height='${PB + 26}' fill='transparent' data-a='bk' data-id='${k}' style='cursor:pointer'><title>${lab(k)}${m && DV() > 1 ? ' (contas ' + fmr(k) + ')' : ''}${m && ci < i ? ' · previsto' : ''}: ${brl(tt(k))} (pago ${brl(fx[k])} · a pagar ${brl(vr[k])})</title></rect>`,
    ).join(''),
    cg = {};
  si.forEach((x) => {
    cg[x.c] = (cg[x.c] || 0) + x.v;
  });
  const cs = Object.entries(cg).sort((a, b) => b[1] - a[1]),
    tc = cs.reduce((s, c) => s + c[1], 0),
    sl = (m ? '' : 'Semana de ') + lab(sel) + (m && DV() > 1 ? ' (contas ' + fmr(sel) + ')' : ''),
    cfgb = `<button class='ib' data-a='cfg' title='Regra de fechamento do mês'>${ic('sliders', 16)}</button>`,
    cfgp = S.cfg
      ? `<div class='fl'><label>Contas até o dia <select data-c='dv'>${Array.from(
          { length: 28 },
          (_, i) => i + 1,
        )
          .map(
            (d) =>
              `<option value='${d}' ${DV() === d ? 'selected' : ''}>${d === 1 ? '—' : d - 1}</option>`,
          )
          .join('')}</select> do mês seguinte contam no mês anterior</label></div>`
      : '';
  const walletMonth = m ? sel : cur0;
  const walletPeriod = MN[+walletMonth.slice(5, 7) - 1] + '/' + walletMonth.slice(0, 4);
  const invoicesByCard = new Map();
  for (const bill of S.contas) {
    if (!bill.cartao_id || fm(bill.vencimento) !== walletMonth) continue;
    if (!invoicesByCard.has(bill.cartao_id)) invoicesByCard.set(bill.cartao_id, []);
    invoicesByCard.get(bill.cartao_id).push(bill);
  }
  const walletCards = S.cartoes.map((card) => {
    const invoices = invoicesByCard.get(card.id) || [];
    return {
      name: esc(card.nome),
      total: brl(sum(invoices)),
      invoices: invoices.map((bill) => ({
        date: fd(bill.vencimento),
        status: bill.paga ? 'Paga' : 'A pagar',
        value: brl(bill.valor),
      })),
    };
  });
  return (
    head(
      'Dashboard',
      'Saldo previsto e visão geral',
      tabs +
        msel +
        `<div class='seg'><button class='${m ? 'on' : ''}' data-a='per' data-v='m'>Mensal</button><button class='${m ? '' : 'on'}' data-a='per' data-v='w'>Semanal</button></div>` +
        cfgb,
    ) +
    cfgp +
    saldo(m ? sel : cur0) +
    walletMarkup(walletCards, walletPeriod) +
    `<div class='cards'>${card('Total · ' + sl, brl(cur), 'var(--pt)', 'card', '', 'A pagar ' + brl(pend))}${card('Pago', brl(pgd), 'var(--grn)', 'tick')}${card('Vs. período anterior', pc == null ? '—' : (pc > 0 ? '+' : '') + pc.toFixed(0) + '%', pc == null ? 'var(--mut)' : pc > 0 ? 'var(--red)' : 'var(--grn)', 'bar')}${card('Maior categoria', cs.length ? esc(cs[0][0]) : '—', 'var(--amb)', 'list', '', cs.length ? brl(cs[0][1]) + ' (' + Math.round((cs[0][1] / tc) * 100) + '%)' : '')}</div><div class='sec'><h3>Gastos por ${m ? 'mês' : 'semana'} <span class='mut'>(toque em um ponto)</span></h3><svg class='chart' viewBox='0 0 ${cw} ${PB + 28}' role='img'><defs><linearGradient id='gA' x1='0' y1='0' x2='0' y2='1'><stop offset='0' style='stop-color:var(--pri);stop-opacity:.5'/><stop offset='1' style='stop-color:var(--pri);stop-opacity:0'/></linearGradient></defs>${grid}<path d='${aA}' fill='url(#gA)'/>${sI >= 0 ? `<path d='M${xs(sI)} ${PT - 10}V${PB}' stroke='var(--pri)' stroke-opacity='.35' stroke-dasharray='3 3' fill='none'/>` : ''}${lF ? `<path d='${lF}' fill='none' stroke='var(--pri)' stroke-width='2.6' stroke-dasharray='6 6' stroke-linecap='round' opacity='.9'/>` : ''}${lP ? `<path d='${lP}' fill='none' stroke='var(--pri)' stroke-width='2.8' stroke-linecap='round'/>` : ''}${lG ? `<path d='${lG}' fill='none' stroke='var(--grn)' stroke-width='2' stroke-linecap='round'/>` : ''}${dots}${hitz}</svg><div class='lg t'><span>Total</span><span>Pago</span></div>${m ? `<div class='mut' style='font-size:12px;margin-top:4px'>Linha tracejada = meses futuros (o que já está lançado, como as parcelas)</div>` : ''}</div>` +
    sec(
      'Por categoria · ' + sl + (S.cat ? ' · filtro: ' + esc(S.cat) : ''),
      'var(--pri)',
      cs.length,
      pie(cs, PAL, S.cat, 'cat', 'Sem gastos neste período.'),
    )
  );
}
const V = {
  dia() {
    const o = S.acts.filter((a) => !a.concluida),
      t = today(),
      l = o.filter((a) => a.prazo && a.prazo < t),
      h = o.filter((a) => a.prazo === t),
      w = o.filter((a) => a.prazo > t && a.prazo <= addD(7));
    const hr = new Date().getHours(),
      g = hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
    const nm = (S.user.email || '').split('@')[0];
    const tg = `<div class='seg'><button class='${S.dv === 'lista' ? 'on' : ''}' data-a='dvw' data-v='lista' title='Lista'>${ic('list')}</button><button class='${S.dv === 'cal' ? 'on' : ''}' data-a='dvw' data-v='cal' title='Calendário'>${ic('cal')}</button></div>`;
    return (
      head(
        `${g}, ${esc(nm)}!`,
        new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }),
        tg,
      ) +
      central() +
      (S.dv === 'cal'
        ? calDia()
        : `<div class='cards'>${card('Atrasadas', l.length, 'var(--red)', 'warn', l.length ? 'hot' : '')}${card('Para hoje', h.length, 'var(--pt)', 'clock', h.length ? 'warm' : '')}${card('Esta semana', w.length, 'var(--pur)', 'cal')}${card('Abertas (total)', o.length, 'var(--grn)', 'list')}</div>` +
          sec('Atrasadas', 'var(--red)', l.length, list(l, arow, 'Nada atrasado. Tudo em dia!')) +
          sec('Para hoje', 'var(--pri)', h.length, list(h, arow, 'Nada com prazo para hoje.')) +
          sec('Esta semana', 'var(--pur)', w.length, list(w, arow, 'Nada nos próximos 7 dias.')))
    );
  },
  atv() {
    const t = today(),
      o = S.acts.filter((a) => !a.concluida),
      F = {
        todas: S.acts,
        atraso: o.filter((a) => a.prazo && a.prazo < t),
        semana: o.filter((a) => a.prazo >= t && a.prazo <= addD(7)),
        conc: S.acts.filter((a) => a.concluida),
      },
      L = F[S.tab],
      VB = [
        ['tab', 'list', 'Tabela'],
        ['kan', 'cols', 'Kanban'],
        ['cal', 'cal', 'Calendário'],
        ['gan', 'gantt', 'Linha do tempo'],
      ],
      TB = [
        ['todas', 'Todas'],
        ['atraso', 'Em atraso'],
        ['semana', 'Esta semana'],
        ['conc', 'Concluídas'],
      ];
    const bt = `<div class='seg'>${VB.map((x) => `<button class='${S.vw == x[0] ? 'on' : ''}' data-a='vw' data-v='${x[0]}' title='${x[2]}'>${ic(x[1])}</button>`).join('')}</div><button class='btn' data-a='nf'>${ic('plus', 16)}<span class='hm'>Nova Atividade</span></button>`;
    const fm2 = S.nf
      ? `<form class='f' data-f='atv'><input name='titulo' placeholder='Nova atividade...' required><input name='projeto' placeholder='Projeto'><input type='date' name='prazo' title='Prazo (opcional se repetir)'><select name='prioridade' title='Prioridade'>${PR.map((p) => `<option value='${p[0]}' ${p[0] === 'normal' ? 'selected' : ''}>${p[1]}</option>`).join('')}</select><select name='status'><option value='aberto'>Aberto</option><option value='parado'>Parado</option></select><select name='rec' title='Repetir'>${RC.map((r) => `<option value='${r[0]}'>${r[0] ? '↻ ' : ''}${r[1]}</option>`).join('')}</select><button class='btn'>Salvar</button></form>`
      : '';
    const tabs = `<div class='tabs'>${TB.map((x) => `<button class='tb ${S.tab == x[0] ? 'on' : ''}' data-a='tab' data-v='${x[0]}'>${x[1]} (${F[x[0]].length})</button>`).join('')}</div>`;
    let b;
    if (S.vw === 'tab')
      b = ST.map((s, i) => {
        const r = L.filter((a) => a.status === s);
        return sec(STL[i], GC[i], r.length, list(r, arow, 'Nenhuma atividade.'));
      }).join('');
    else if (S.vw === 'kan')
      b = `<div class='kan'>${ST.map((s, i) => {
        const r = L.filter((a) => a.status === s);
        return `<div class='kc' data-s='${s}'><h3><span class='dot' style='background:${GC[i]}'></span>${STL[i]} <span class='mut'>(${r.length})</span></h3>${r.map((a) => kcard(a, i)).join('') || none('Arraste um cartão para cá')}</div>`;
      }).join('')}</div>`;
    else if (S.vw === 'cal') b = cal(L);
    else b = gan(L);
    return head('Atividades', S.acts.length + ' atividades', bt) + fm2 + tabs + b;
  },
  contas() {
    const t = today(),
      F = S.fl.c,
      act = fAct(F),
      cmk = fm(t),
      base = S.contas.filter((c) => fOk(F, c.vencimento)),
      ab = base.filter((c) => !c.paga),
      l = ab.filter((c) => c.vencimento < t),
      p = ab.filter((c) => c.vencimento >= t),
      pg = base.filter((c) => c.paga && (act || fm(c.vencimento) === cmk));
    return (
      head(
        'Contas a pagar',
        'Tudo o que você lança em Gastos aparece aqui · marque como paga · seta = itens' + rule(),
      ) +
      fbar('c', S.contas) +
      `<div class='cards'>${card('A pagar', brl(sum(ab)), 'var(--amb)', 'receipt')}${card(act ? 'Pago' : 'Pago no período', brl(sum(pg)), 'var(--grn)', 'tick')}${card('Atrasadas', l.length, 'var(--red)', 'warn', l.length ? 'hot' : '')}${card('Total de contas', base.length, 'var(--pur)', 'list')}</div>` +
      sec('Atrasadas', 'var(--red)', l.length, list(l, crow, 'Nada atrasado. Tudo em dia!')) +
      sec('A pagar', 'var(--pri)', p.length, list(p, crow, 'Nenhuma conta pendente.')) +
      sec(
        act ? 'Pagas' : 'Pagas no período',
        'var(--grn)',
        pg.length,
        list(pg, crow, 'Nenhuma ainda.'),
      )
    );
  },
  receber() {
    const t = today(),
      F = S.fl.r,
      act = fAct(F),
      cmk = fm(t),
      base = S.rec.filter((r) => fOk(F, r.vencimento)),
      ab = base.filter((r) => !r.recebida),
      l = ab.filter((r) => r.vencimento < t),
      p = ab.filter((r) => r.vencimento >= t),
      rc = base.filter((r) => r.recebida && (act || fm(r.vencimento) === cmk));
    return (
      head('Contas a receber', 'Toque na data para alterar o dia do recebimento' + rule()) +
      `<form class='f' data-f='rec'><input name='nome' placeholder='Quem vai pagar / descrição' required><input name='valor' placeholder='Valor da parcela' inputmode='decimal' required><input type='date' name='vencimento' required title='Data prevista da parcela atual'><input name='tipo' list='tp' placeholder='Tipo (ex: Salário)'><datalist id='tp'><option value='Salário'><option value='Freelance'><option value='Reembolso'><option value='Aluguel'><option value='Venda'><option value='Outros'></datalist><input name='observacao' placeholder='Observação: detalhe que tipo de conta é esta'><input class='sm' name='total' type='number' min='1' max='120' placeholder='Nº de parcelas'><input class='sm' name='atual' type='number' min='1' max='120' placeholder='Parcela atual (1)'><button class='btn'>${ic('plus', 16)}Receber</button></form>` +
      fbar('r', S.rec) +
      `<div class='cards'>${card('A receber', brl(sum(ab)), 'var(--pt)', 'down')}${card(act ? 'Recebido' : 'Recebido no período', brl(sum(rc)), 'var(--grn)', 'tick')}${card('Atrasadas', l.length, 'var(--red)', 'warn', l.length ? 'hot' : '')}${card('Total de contas', base.length, 'var(--pur)', 'list')}</div>` +
      sec('Atrasadas', 'var(--red)', l.length, list(l, rrow, 'Nada atrasado.')) +
      sec('A receber', 'var(--pri)', p.length, list(p, rrow, 'Nenhuma conta a receber.')) +
      sec(
        act ? 'Recebidas' : 'Recebidas no período',
        'var(--grn)',
        rc.length,
        list(rc, rrow, 'Nenhuma ainda.'),
      )
    );
  },
  gastos() {
    const F = S.fl.g,
      gl = S.gastos.filter((g) => !F.m || g.data.slice(0, 7) === F.m);
    return (
      head('Gastos', 'Lance aqui: tudo aparece em Contas a pagar · com cartão entra na fatura') +
      `<form class='f' data-f='gasto'><input name='descricao' placeholder='Descrição' required><input name='valor' placeholder='Valor (da parcela)' inputmode='decimal' required><input type='date' name='data' value='${today()}' title='Data da compra / vencimento (da parcela atual)'><input name='categoria' placeholder='Categoria'><select name='cartao' title='Cartão'>${copts('')}</select><input class='sm' name='total' type='number' min='1' max='120' placeholder='Nº de parcelas'><input class='sm' name='atual' type='number' min='1' max='120' placeholder='Parcela atual (1)'><button class='btn'>${ic('plus', 16)}Gasto</button></form>` +
      sec(
        'Meus cartões',
        'var(--pri)',
        S.cartoes.length,
        `<div class='mut' style='font-size:12px;margin-bottom:8px'>${DV() > 1 ? 'Compras até o dia ' + (DV() - 1) + ' entram na fatura do mês anterior. ' : ''}A fatura vence no dia indicado do mês seguinte.</div><form class='f' data-f='ct'><input name='nome' placeholder='Cartão (ex: Nubank)' required><input class='sm' name='ve' type='number' min='1' max='28' placeholder='Vence dia (6)'><button class='btn'>${ic('plus', 16)}Cartão</button></form>` +
          list(
            S.cartoes,
            cartRow,
            'Sem cartão cadastrado: ao escolher “Cartão” num gasto, eu crio um para você (fatura vence dia 6).',
          ),
      ) +
      gbar() +
      sec(
        'Lançamentos · ' + brl(sum(gl)),
        'var(--pur)',
        gl.length,
        list(gl, grow, 'Nenhum gasto neste período.'),
      )
    );
  },
  notas() {
    const tb = `<div class='seg'><button class='${S.mt === 'id' ? 'on' : ''}' data-a='mt' data-v='id'>${ic('bulb', 16)}Ideias</button><button class='${S.mt === 'pj' ? 'on' : ''}' data-a='mt' data-v='pj'>${ic('folder', 16)}Projetos</button></div>`;
    if (S.mt === 'pj')
      return (
        head('Projetos', 'Checklist e bloco de notas de cada projeto', tb) +
        `<form class='f' data-f='pj'><input name='nome' placeholder='Nome do projeto' required style='flex:1'><button class='btn'>${ic('plus', 16)}Projeto</button></form>` +
        (S.pr.length
          ? `<div class='cards' style='grid-template-columns:repeat(auto-fill,minmax(220px,1fr))'>${S.pr
              .map((p) => {
                const it = S.pi.filter((i) => i.projeto_id === p.id),
                  dn = it.filter((i) => i.feito).length,
                  nn = S.pn.filter((n) => n.projeto_id === p.id).length;
                return `<div class='c' data-a='pop' data-id='${p.id}' style='cursor:pointer'><div class='ch2'><span>${nn} nota${nn === 1 ? '' : 's'}</span><em style='color:var(--pt)'>${ic('folder', 18)}</em></div><b style='font-size:17px'>${esc(p.nome)}</b><div class='pg'><i style='width:${it.length ? (dn / it.length) * 100 : 0}%'></i></div><small>${dn}/${it.length} itens</small></div>`;
              })
              .join('')}</div>`
          : none('Nenhum projeto ainda. Crie o primeiro acima.'))
      );
    const a = S.notas.filter((n) => !n.feita),
      b = S.notas.filter((n) => n.feita);
    return (
      head(
        'Melhorias do Athos',
        'Anote ideias para o futuro · o balão ao lado acompanha você em todas as telas',
        tb,
      ) +
      `<form class='f' data-f='nota'><input name='texto' placeholder='Ex: adicionar gráfico de pizza nos gastos...' required><button class='btn'>${ic('plus', 16)}Anotar</button></form>` +
      sec('Para fazer', 'var(--pri)', a.length, list(a, nrow, 'Nenhuma ideia ainda.')) +
      sec('Feitas', 'var(--grn)', b.length, list(b, nrow, 'Nada concluído.'))
    );
  },
  dash,
};
const authV = () =>
  `<form class='au' data-f='auth'><div class='logo'><em>${ic('tick', 18)}</em>Athos</div><input name='email' type='email' placeholder='E-mail' required><input name='senha' type='password' placeholder='Senha (mín. 6)' minlength='6' required><button class='btn' value='in'>Entrar</button><button class='btn g' value='up'>Criar conta</button></form>`;
function render() {
  const o = $('.dr'),
    st = o ? o.scrollTop : 0,
    mi0 = $('.mc input'),
    mv = mi0 ? mi0.value : '';
  $('#app').innerHTML = S.user
    ? `<div class='shell'><aside><div class='logo'><em>${ic('tick', 18)}</em>Athos</div>${nav()}</aside><main>${V[S.view]()}</main></div><nav class='bot'>${bnav()}</nav>${S.det ? drawer() : ''}${S.pd ? pdrawer() : ''}${mchat()}`
    : authV();
  mountWallet($('[data-wallet]'));
  const n = $('.dr');
  if (n) {
    n.scrollTop = S.sb ? n.scrollHeight : st;
    S.sb = false;
  }
  const mi = $('.mc input');
  if (mi) {
    if (mv) mi.value = mv;
    const l = $('.mc .ml');
    if (S.mf) {
      mi.focus();
      if (l) l.scrollTop = l.scrollHeight;
      S.mf = false;
    }
  }
}
function notify() {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const a = alerts().filter((x) => x.lv !== 'blue');
    if (!a.length) return;
    const k = today() + ':' + a.length;
    if (localStorage.getItem('nk') === k) return;
    localStorage.setItem('nk', k);
    const t = 'Athos: ' + a.length + (a.length > 1 ? ' alertas' : ' alerta'),
      o = {
        body: a
          .slice(0, 3)
          .map((x) => x.txt)
          .join(' | '),
        icon: '/icon.svg',
      };
    if (import.meta.env.PROD && 'serviceWorker' in navigator)
      navigator.serviceWorker.ready.then((r) => r.showNotification(t, o));
    else new Notification(t, o);
  } catch (e) {}
}
async function load() {
  const r = await Promise.all([
    sb.from('atividades').select('*').order('prazo', { ascending: true, nullsFirst: false }),
    sb.from('contas_pagar').select('*').order('vencimento'),
    sb.from('gastos').select('*').order('data', { ascending: false }),
    sb.from('checklist').select('*').order('criado_em'),
    sb.from('comentarios').select('*').order('criado_em'),
    sb.from('notas').select('*').order('criado_em', { ascending: false }),
    sb.from('contas_receber').select('*').order('vencimento'),
    sb.from('conta_itens').select('*').order('data'),
    sb.from('preferencias').select('*').maybeSingle(),
    sb.from('projetos').select('*').order('criado_em'),
    sb.from('projeto_itens').select('*').order('criado_em'),
    sb.from('projeto_notas').select('*').order('criado_em'),
    sb.from('cartoes').select('*').order('criado_em'),
  ]);
  const e = r.find((x) => x.error);
  if (e) toast(e.error.message);
  S.acts = r[0].data || [];
  S.contas = r[1].data || [];
  S.gastos = r[2].data || [];
  S.chk = r[3].data || [];
  S.com = r[4].data || [];
  S.notas = r[5].data || [];
  S.rec = r[6].data || [];
  S.ci = r[7].data || [];
  S.pf = { dia: r[8].data ? r[8].data.dia_virada : 7 };
  S.pr = r[9].data || [];
  S.pi = r[10].data || [];
  S.pn = r[11].data || [];
  S.cartoes = r[12].data || [];
  if (!S.fxd) {
    S.fxd = true;
    try {
      let ch = false;
      if (!localStorage.getItem('fx2')) {
        ch = (await fixBills()) || ch;
        localStorage.setItem('fx2', '1');
      }
      if (!localStorage.getItem('fx3')) {
        ch = (await backfill()) || ch;
        localStorage.setItem('fx3', '1');
      }
      if (ch) {
        toast('Contas atualizadas a partir dos seus gastos');
        return load();
      }
    } catch (x) {}
  }
  render();
  notify();
}
async function run(q) {
  const r = await q;
  if (r.error) toast(r.error.message);
  await load();
}
async function syncDB(id) {
  const a = await sb.from('conta_itens').select('valor').eq('conta_id', id),
    b = await sb.from('contas_pagar').select('cartao_id').eq('id', id).maybeSingle(),
    rows = a.data || [];
  if (b.data && b.data.cartao_id && !rows.length) {
    await sb.from('contas_pagar').delete().eq('id', id);
    return;
  }
  await sb
    .from('contas_pagar')
    .update({ valor: rows.reduce((t, i) => t + Number(i.valor), 0) })
    .eq('id', id);
}
async function cartId(v) {
  if (v !== '__new') return v || null;
  const r = await sb
    .from('cartoes')
    .insert({ nome: 'Cartão', fechamento: 12, vencimento: 6 })
    .select()
    .single();
  if (r.error) {
    toast(r.error.message);
    return null;
  }
  S.cartoes.push(r.data);
  return r.data.id;
}
async function linkG(g) {
  const it = S.ci.find((i) => i.gasto_id === g.id),
    old = it ? it.conta_id : null,
    oc = old ? S.contas.find((x) => x.id === old) : null;
  let tgt = null;
  if (g.cartao_id) {
    const c = S.cartoes.find((x) => x.id === g.cartao_id);
    if (c) {
      const dd = due(c, g.data);
      let b = S.contas.find((x) => x.cartao_id === c.id && x.vencimento === dd);
      if (!b) {
        const r = await sb
          .from('contas_pagar')
          .insert({
            nome: /^cart/i.test(c.nome) ? c.nome : 'Cartão ' + c.nome,
            valor: 0,
            tipo: 'variavel',
            vencimento: dd,
            cartao_id: c.id,
          })
          .select()
          .single();
        if (r.error) {
          toast(r.error.message);
          return;
        }
        b = r.data;
        S.contas.push(b);
      }
      tgt = b.id;
    }
  } else if (oc && !oc.cartao_id) {
    tgt = oc.id;
    await sb
      .from('contas_pagar')
      .update({
        nome: g.descricao,
        vencimento: g.data,
        parcela: g.parcela,
        total_parcelas: g.total_parcelas,
      })
      .eq('id', oc.id);
  } else {
    const r = await sb
      .from('contas_pagar')
      .insert({
        nome: g.descricao,
        valor: 0,
        tipo: 'variavel',
        vencimento: g.data,
        paga: g.data < today(),
        parcela: g.parcela,
        total_parcelas: g.total_parcelas,
      })
      .select()
      .single();
    if (r.error) {
      toast(r.error.message);
      return;
    }
    S.contas.push(r.data);
    tgt = r.data.id;
  }
  if (!tgt) return;
  const row = { descricao: g.descricao, valor: g.valor, categoria: g.categoria, data: g.data };
  if (it)
    await sb
      .from('conta_itens')
      .update({ ...row, conta_id: tgt })
      .eq('id', it.id);
  else await sb.from('conta_itens').insert({ ...row, conta_id: tgt, gasto_id: g.id });
  await syncDB(tgt);
  if (old && old !== tgt) {
    if (oc && !oc.cartao_id) await sb.from('contas_pagar').delete().eq('id', old);
    else await syncDB(old);
  }
}
async function fixBills() {
  let ch = false;
  for (const g of S.gastos.filter((x) => x.cartao_id)) {
    const c = S.cartoes.find((x) => x.id === g.cartao_id),
      it = S.ci.find((i) => i.gasto_id === g.id);
    if (!c || !it) continue;
    const b = S.contas.find((x) => x.id === it.conta_id);
    if (b && b.vencimento === due(c, g.data)) continue;
    await linkG(g);
    ch = true;
  }
  return ch;
}
async function backfill() {
  let ch = false;
  const lk = new Set(S.ci.filter((i) => i.gasto_id).map((i) => i.gasto_id));
  for (const g of S.gastos) {
    if (lk.has(g.id)) continue;
    await linkG(g);
    ch = true;
  }
  return ch;
}
async function spawn(x) {
  let nd;
  if (x.recorrencia === 'mensal') {
    nd = addM(x.prazo || today(), 1);
    while (nd <= today()) nd = addM(nd, 1);
  } else nd = nextDate(x.recorrencia, x.prazo && x.prazo > today() ? x.prazo : today());
  const r = await sb
    .from('atividades')
    .insert({
      titulo: x.titulo,
      projeto: x.projeto,
      prazo: nd,
      prioridade: x.prioridade,
      status: 'aberto',
      descricao: x.descricao,
      equipe: x.equipe || [],
      recorrencia: x.recorrencia,
      serie: x.serie,
    })
    .select()
    .single();
  if (r.error) return toast(r.error.message);
  const it = S.chk
    .filter((c) => c.atividade_id === x.id)
    .map((c) => ({ atividade_id: r.data.id, titulo: c.titulo, responsavel: c.responsavel }));
  if (it.length) await sb.from('checklist').insert(it);
  toast('Próxima repetição criada para ' + fd(nd));
}
async function setSt(id, s) {
  const x = S.acts.find((r) => r.id === id);
  if (!x) return;
  const r = await sb
    .from('atividades')
    .update({ status: s, concluida: s === 'concluido' })
    .eq('id', id);
  if (r.error) toast(r.error.message);
  else if (
    s === 'concluido' &&
    !x.concluida &&
    x.recorrencia &&
    !S.acts.some((a) => a.serie === x.serie && !a.concluida && a.id !== id)
  )
    await spawn(x);
  await load();
}
const del = (t, i) => confirm('Excluir?') && run(sb.from(t).delete().eq('id', i));
const delS = (t, arr, i) => {
  const x = arr.find((r) => r.id === i);
  if (x && x.grupo) {
    const nx = arr.filter((c) => c.grupo === x.grupo && c.parcela > x.parcela).length;
    if (
      nx &&
      confirm('Excluir esta parcela e as ' + nx + ' seguintes? (Cancelar = escolher só esta)')
    )
      return run(sb.from(t).delete().eq('grupo', x.grupo).gte('parcela', x.parcela));
  }
  return del(t, i);
};
const parc = (d) => {
  const T = Math.max(1, parseInt(d.total) || 1),
    A = Math.min(T, Math.max(1, parseInt(d.atual) || 1));
  return { T, A, g: T > 1 ? uid() : null };
};
const mkP = (d, n, extra) => {
  const { T, A, g } = parc(d),
    rows = [];
  for (let p = A; p <= T; p++)
    rows.push({
      ...extra,
      nome: d.nome,
      valor: n(d.valor),
      vencimento: addM(d.vencimento, p - A),
      parcela: T > 1 ? p : null,
      total_parcelas: T > 1 ? T : null,
      grupo: g,
    });
  return rows;
};
const mkG = (d, n) => {
  const { T, A, g } = parc(d),
    rows = [];
  for (let p = A; p <= T; p++)
    rows.push({
      descricao: d.descricao,
      valor: n(d.valor),
      tipo: 'variavel',
      data: addM(d.data, p - A),
      categoria: d.categoria || null,
      cartao_id: d.cartao || null,
      parcela: T > 1 ? p : null,
      total_parcelas: T > 1 ? T : null,
      grupo: g,
    });
  return rows;
};
let NOCLK = 0;
const H = {
  go: (i, e) => {
    S.view = e.dataset.v;
    S.det = null;
    S.pd = null;
    S.fo = null;
    render();
    scrollTo(0, 0);
  },
  bell: () => {
    S.view = 'dia';
    S.det = null;
    S.pd = null;
    render();
    scrollTo(0, 0);
  },
  mn: () => {
    S.mn = !S.mn;
    S.mf = S.mn;
    render();
  },
  cfg: () => {
    S.cfg = !S.cfg;
    render();
  },
  dtb: (i, e) => {
    S.dtab = e.dataset.v;
    S.cat = null;
    S.mcat = null;
    render();
  },
  mcat: (i) => {
    S.mcat = S.mcat === i ? null : i;
    render();
  },
  ntf: () => {
    Notification.requestPermission().then(() => {
      render();
      notify();
    });
  },
  tab: (i, e) => {
    S.tab = e.dataset.v;
    render();
  },
  vw: (i, e) => {
    S.vw = e.dataset.v;
    render();
  },
  nf: () => {
    S.nf = !S.nf;
    render();
  },
  th: () => {
    setTh(dk() ? 'light' : 'dark');
    render();
  },
  op: (i) => {
    S.det = i;
    S.dt = 'det';
    render();
  },
  cl: () => {
    S.det = null;
    render();
  },
  ov: (i, e, ev) => {
    if (ev.target === e) {
      S.det = null;
      render();
    }
  },
  dt: (i, e) => {
    S.dt = e.dataset.v;
    render();
  },
  oc: (i) => {
    S.oc = S.oc === i ? null : i;
    render();
  },
  sd: (i) => {
    S.sd = i;
    render();
  },
  dvw: (i, e) => {
    S.dv = e.dataset.v;
    render();
  },
  dmo: (i, e) => {
    S.dc = addMK(S.dc, +e.dataset.v);
    S.dd = null;
    render();
  },
  dday: (i, e) => {
    S.dd = S.dd === e.dataset.v ? null : e.dataset.v;
    render();
  },
  mt: (i, e) => {
    S.mt = e.dataset.v;
    render();
  },
  pop: (i) => {
    S.pd = i;
    S.pdt = 'ck';
    render();
  },
  pcl: () => {
    S.pd = null;
    render();
  },
  pov: (i, e, ev) => {
    if (ev.target === e) {
      S.pd = null;
      render();
    }
  },
  pdt: (i, e) => {
    S.pdt = e.dataset.v;
    render();
  },
  tgPI: (i) => {
    const x = S.pi.find((r) => r.id === i);
    return run(sb.from('projeto_itens').update({ feito: !x.feito }).eq('id', i));
  },
  dlPI: (i) => del('projeto_itens', i),
  dlPN: (i) => del('projeto_notas', i),
  dlP: (i) => {
    if (!confirm('Excluir o projeto e tudo o que está dentro dele?')) return;
    S.pd = null;
    return run(sb.from('projetos').delete().eq('id', i));
  },
  eg: (i) => {
    S.eg = i;
    render();
  },
  egx: () => {
    S.eg = null;
    render();
  },
  ei: (i) => {
    S.ei = i;
    render();
  },
  eix: () => {
    S.ei = null;
    render();
  },
  ec: (i) => {
    S.ec = i;
    render();
  },
  ecx: () => {
    S.ec = null;
    render();
  },
  er: (i) => {
    S.er = i;
    render();
  },
  erx: () => {
    S.er = null;
    render();
  },
  dlCt: (i) => {
    if (!confirm('Excluir o cartão? Os gastos continuam, mas deixam de ser ligados a ele.')) return;
    return run(sb.from('cartoes').delete().eq('id', i));
  },
  fdr: (i, e) => {
    S.fo = S.fo === e.dataset.t ? null : e.dataset.t;
    render();
  },
  fcl: (i, e) => {
    S.fl[e.dataset.t] = { m: '', d1: '', d2: '' };
    S.fo = null;
    render();
  },
  dlI: async (i) => {
    const x = S.ci.find((r) => r.id === i);
    if (!x) return;
    if (x.gasto_id) {
      if (!confirm('Este item veio de um gasto. Excluir o gasto também?')) return;
      await sb.from('gastos').delete().eq('id', x.gasto_id);
    } else {
      if (!confirm('Excluir este item?')) return;
      await sb.from('conta_itens').delete().eq('id', i);
    }
    const cc = S.contas.find((c) => c.id === x.conta_id);
    if (x.gasto_id && cc && !cc.cartao_id)
      await sb.from('contas_pagar').delete().eq('id', x.conta_id);
    else await syncDB(x.conta_id);
    await load();
  },
  mo: (i, e) => {
    const d = new Date(+S.cur.slice(0, 4), +S.cur.slice(5, 7) - 1 + Number(e.dataset.v), 1);
    S.cur = d.getFullYear() + '-' + p2(d.getMonth() + 1);
    S.day = null;
    render();
  },
  day: (i, e) => {
    S.day = S.day === e.dataset.v ? null : e.dataset.v;
    render();
  },
  mv: (i, e) => {
    const x = S.acts.find((r) => r.id === i),
      n = Math.min(2, Math.max(0, ST.indexOf(x.status) + Number(e.dataset.v)));
    return setSt(i, ST[n]);
  },
  per: (i, e) => {
    S.per = e.dataset.v;
    S.bk = null;
    S.cat = null;
    render();
  },
  bk: (i) => {
    S.bk = i;
    if (S.per === 'm' || S.dtab === 'moto') S.dm = i;
    S.cat = null;
    S.mcat = null;
    render();
  },
  cat: (i) => {
    S.cat = S.cat === i ? null : i;
    render();
  },
  tgA: (i) => {
    const x = S.acts.find((r) => r.id === i);
    return setSt(i, x.concluida ? 'aberto' : 'concluido');
  },
  dlA: (i) => {
    if (S.det === i) S.det = null;
    return del('atividades', i);
  },
  tgC: (i) => {
    const x = S.contas.find((r) => r.id === i);
    return run(sb.from('contas_pagar').update({ paga: !x.paga }).eq('id', i));
  },
  dlC: async (i) => {
    const c = S.contas.find((r) => r.id === i);
    if (!c) return;
    if (S.oc === i) S.oc = null;
    const gi = S.ci.filter((x) => x.conta_id === i && x.gasto_id);
    if (gi.length) {
      if (
        !confirm(
          'Esta conta vem de Gastos (' +
            gi.length +
            (gi.length > 1 ? ' lançamentos' : ' lançamento') +
            '). Excluir também os gastos?',
        )
      )
        return;
      await sb
        .from('gastos')
        .delete()
        .in(
          'id',
          gi.map((x) => x.gasto_id),
        );
      await sb.from('contas_pagar').delete().eq('id', i);
      await load();
      return;
    }
    return delS('contas_pagar', S.contas, i);
  },
  dlG: async (i) => {
    const x = S.gastos.find((r) => r.id === i);
    if (!x) return;
    let ids = [i];
    if (x.grupo) {
      const nx = S.gastos.filter((c) => c.grupo === x.grupo && c.parcela > x.parcela);
      if (
        nx.length &&
        confirm(
          'Excluir esta parcela e as ' + nx.length + ' seguintes? (Cancelar = escolher só esta)',
        )
      )
        ids = [i, ...nx.map((c) => c.id)];
      else if (!confirm('Excluir?')) return;
    } else if (!confirm('Excluir?')) return;
    const cs = [...new Set(S.ci.filter((c) => ids.includes(c.gasto_id)).map((c) => c.conta_id))];
    await sb.from('gastos').delete().in('id', ids);
    for (const c of cs) {
      const cc = S.contas.find((y) => y.id === c);
      if (cc && !cc.cartao_id) await sb.from('contas_pagar').delete().eq('id', c);
      else await syncDB(c);
    }
    await load();
  },
  tgR: (i) => {
    const x = S.rec.find((r) => r.id === i);
    return run(sb.from('contas_receber').update({ recebida: !x.recebida }).eq('id', i));
  },
  dlR: (i) => delS('contas_receber', S.rec, i),
  tgN: (i) => {
    const x = S.notas.find((r) => r.id === i);
    return run(sb.from('notas').update({ feita: !x.feita }).eq('id', i));
  },
  dlN: (i) => del('notas', i),
  tgK: (i) => {
    const x = S.chk.find((r) => r.id === i),
      f = !x.feito;
    return run(
      sb
        .from('checklist')
        .update({ feito: f, status: f ? 'concluido' : 'parado' })
        .eq('id', i),
    );
  },
  dlK: (i) => del('checklist', i),
  dlM: (i) => del('comentarios', i),
  dlE: (i, e) => {
    const a = S.acts.find((r) => r.id === S.det);
    return run(
      sb
        .from('atividades')
        .update({ equipe: (a.equipe || []).filter((n, k) => k !== +e.dataset.v) })
        .eq('id', a.id),
    );
  },
  out: () => sb.auth.signOut(),
};
document.addEventListener('click', (e) => {
  if (Date.now() < NOCLK) return;
  const el = e.target.closest('[data-a]');
  if (el && H[el.dataset.a]) H[el.dataset.a](el.dataset.id, el, e);
});
let DR = null;
document.addEventListener('pointerdown', (e) => {
  const c = e.target.closest('.kan .kcard[data-id]');
  if (!c || e.target.closest('button,select,input') || e.button > 0) return;
  if (e.pointerType === 'touch' && !e.target.closest('.gp')) return;
  DR = { id: c.dataset.id, el: c, x: e.clientX, y: e.clientY, on: false, g: null };
});
document.addEventListener('pointermove', (e) => {
  if (!DR) return;
  if (!DR.on) {
    if (Math.hypot(e.clientX - DR.x, e.clientY - DR.y) < 6) return;
    DR.on = true;
    const r = DR.el.getBoundingClientRect(),
      g = DR.el.cloneNode(true);
    g.style.cssText =
      'position:fixed;left:' +
      r.left +
      'px;top:' +
      r.top +
      'px;width:' +
      r.width +
      'px;opacity:.92;pointer-events:none;z-index:50;box-shadow:0 8px 24px rgba(0,0,0,.45)';
    document.body.appendChild(g);
    DR.g = g;
    DR.ox = e.clientX - r.left;
    DR.oy = e.clientY - r.top;
    DR.el.style.opacity = '.35';
  }
  DR.g.style.left = e.clientX - DR.ox + 'px';
  DR.g.style.top = e.clientY - DR.oy + 'px';
  document.querySelectorAll('.kc').forEach((k) => k.classList.remove('ov2'));
  const t = document.elementFromPoint(e.clientX, e.clientY),
    k = t && t.closest('.kc');
  if (k) k.classList.add('ov2');
});
const endDrag = (e, ok) => {
  if (!DR) return;
  const d = DR;
  DR = null;
  document.querySelectorAll('.kc').forEach((k) => k.classList.remove('ov2'));
  if (!d.on) return;
  NOCLK = Date.now() + 350;
  d.g.remove();
  d.el.style.opacity = '';
  if (!ok) return;
  const t = document.elementFromPoint(e.clientX, e.clientY),
    k = t && t.closest('.kc');
  if (!k) return;
  const s = k.dataset.s,
    x = S.acts.find((r) => r.id === d.id);
  if (x && x.status !== s) setSt(d.id, s);
};
document.addEventListener('pointerup', (e) => endDrag(e, true));
document.addEventListener('pointercancel', (e) => endDrag(e, false));
let RT;
addEventListener('resize', () => {
  clearTimeout(RT);
  RT = setTimeout(() => {
    if (S.user && S.view === 'dash') render();
  }, 150);
});
const C = {
  f: (id, v, el) => {
    const k = el.dataset.k,
      x = S.acts.find((r) => r.id === id);
    if (k === 'titulo' && !v.trim()) return render();
    const u = { [k]: v === '' && (k === 'prazo' || k === 'recorrencia') ? null : v };
    if (k === 'recorrencia' && v && x && !x.serie) u.serie = uid();
    return run(sb.from('atividades').update(u).eq('id', id));
  },
  st: (id, v) => setSt(id, v),
  ks: (id, v) =>
    run(
      sb
        .from('checklist')
        .update({ status: v, feito: v === 'concluido' })
        .eq('id', id),
    ),
  dc: async (id, v) => {
    if (!v) return render();
    const c = S.contas.find((r) => r.id === id),
      gi = S.ci.filter((x) => x.conta_id === id && x.gasto_id);
    if (c && !c.cartao_id && gi.length === 1) {
      await sb.from('gastos').update({ data: v }).eq('id', gi[0].gasto_id);
      await sb.from('conta_itens').update({ data: v }).eq('id', gi[0].id);
    }
    return run(sb.from('contas_pagar').update({ vencimento: v }).eq('id', id));
  },
  dr: (id, v) =>
    v ? run(sb.from('contas_receber').update({ vencimento: v }).eq('id', id)) : render(),
  dv: (id, v) =>
    run(
      sb
        .from('preferencias')
        .upsert({ user_id: S.user.id, dia_virada: +v }, { onConflict: 'user_id' }),
    ),
  fmo: (id, v, el) => {
    S.fl[el.dataset.t] = { m: v, d1: '', d2: '' };
    render();
  },
  gmo: (id, v) => {
    S.fl.g.m = v;
    render();
  },
  dm: (id, v) => {
    S.dm = v;
    S.dw = addMK(v, -3);
    S.cat = null;
    S.mcat = null;
    render();
  },
  fd: (id, v, el) => {
    const F = S.fl[el.dataset.t];
    F[el.dataset.k] = v;
    F.m = '';
    render();
  },
  pit: (id, v) =>
    v.trim() ? run(sb.from('projeto_itens').update({ titulo: v }).eq('id', id)) : render(),
  pnt: (id, v) => run(sb.from('projeto_notas').update({ texto: v }).eq('id', id)),
  pnm: (id, v) => (v.trim() ? run(sb.from('projetos').update({ nome: v }).eq('id', id)) : render()),
  cve: (id, v) =>
    run(
      sb
        .from('cartoes')
        .update({ vencimento: Math.min(28, Math.max(1, +v || 6)) })
        .eq('id', id),
    ),
};
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-c]');
  if (el && C[el.dataset.c]) C[el.dataset.c](el.dataset.id, el.value, el);
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target,
    d = Object.fromEntries(new FormData(f)),
    k = f.dataset.f,
    n = (s) => parseFloat(String(s).replace(',', '.'));
  if (k === 'auth') {
    const up = e.submitter && e.submitter.value === 'up';
    const r = up
      ? await sb.auth.signUp({ email: d.email, password: d.senha })
      : await sb.auth.signInWithPassword({ email: d.email, password: d.senha });
    if (r.error) return toast(r.error.message);
    if (up && !r.data.session)
      toast('Conta criada! Confirme pelo link enviado ao seu e-mail e depois entre.');
    return;
  }
  if (k === 'mn') {
    S.mf = true;
    await run(sb.from('notas').insert({ texto: d.texto, origem: S.view }));
  }
  if (k === 'atv') {
    S.nf = false;
    const rc = d.rec || null;
    let pz = d.prazo || null;
    if (rc && !pz) pz = rc === 'mensal' ? today() : nextDate(rc, addD(-1));
    await run(
      sb
        .from('atividades')
        .insert({
          titulo: d.titulo,
          projeto: d.projeto || null,
          prazo: pz,
          prioridade: d.prioridade,
          status: d.status,
          recorrencia: rc,
          serie: rc ? uid() : null,
        }),
    );
  }
  if (k === 'ced') {
    S.ec = null;
    const u = { nome: d.nome };
    if (d.valor !== undefined) u.valor = n(d.valor);
    await run(sb.from('contas_pagar').update(u).eq('id', f.dataset.id));
  }
  if (k === 'red') {
    S.er = null;
    await run(
      sb
        .from('contas_receber')
        .update({
          nome: d.nome,
          valor: n(d.valor),
          tipo: d.tipo || null,
          observacao: d.observacao || null,
        })
        .eq('id', f.dataset.id),
    );
  }
  if (k === 'item') {
    const cid = S.oc,
      r = await sb
        .from('conta_itens')
        .insert({
          conta_id: cid,
          descricao: d.descricao,
          valor: n(d.valor),
          categoria: d.categoria || null,
          data: d.data || today(),
        });
    if (r.error) toast(r.error.message);
    await syncDB(cid);
    await load();
  }
  if (k === 'ied') {
    const id = f.dataset.id,
      it = S.ci.find((r) => r.id === id);
    S.ei = null;
    const row = {
        descricao: d.descricao,
        valor: n(d.valor),
        categoria: d.categoria || null,
        data: d.data,
      },
      r = await sb.from('conta_itens').update(row).eq('id', id);
    if (r.error) toast(r.error.message);
    if (it && it.gasto_id) {
      const g = await sb.from('gastos').update(row).eq('id', it.gasto_id).select().single();
      if (!g.error) await linkG(g.data);
    } else if (it) await syncDB(it.conta_id);
    await load();
  }
  if (k === 'gasto') {
    d.cartao = await cartId(d.cartao);
    const r = await sb.from('gastos').insert(mkG(d, n)).select();
    if (r.error) toast(r.error.message);
    else for (const g of r.data || []) await linkG(g);
    await load();
  }
  if (k === 'ged') {
    const id = f.dataset.id,
      cid = await cartId(d.cartao);
    S.eg = null;
    const r = await sb
      .from('gastos')
      .update({
        descricao: d.descricao,
        valor: n(d.valor),
        data: d.data,
        categoria: d.categoria || null,
        cartao_id: cid,
      })
      .eq('id', id)
      .select()
      .single();
    if (r.error) toast(r.error.message);
    else await linkG(r.data);
    await load();
  }
  if (k === 'ct')
    await run(
      sb
        .from('cartoes')
        .insert({
          nome: d.nome,
          fechamento: 12,
          vencimento: Math.min(28, Math.max(1, +d.ve || 6)),
        }),
    );
  if (k === 'rec')
    await run(
      sb
        .from('contas_receber')
        .insert(mkP(d, n, { tipo: d.tipo || null, observacao: d.observacao || null })),
    );
  if (k === 'nota') await run(sb.from('notas').insert({ texto: d.texto, origem: 'notas' }));
  if (k === 'pj') await run(sb.from('projetos').insert({ nome: d.nome }));
  if (k === 'pi')
    await run(sb.from('projeto_itens').insert({ projeto_id: S.pd, titulo: d.titulo }));
  if (k === 'pn') {
    S.sb = true;
    await run(sb.from('projeto_notas').insert({ projeto_id: S.pd, texto: d.texto }));
  }
  if (k === 'chk')
    await run(
      sb
        .from('checklist')
        .insert({ atividade_id: S.det, titulo: d.titulo, responsavel: d.resp || null }),
    );
  if (k === 'com')
    await run(sb.from('comentarios').insert({ atividade_id: S.det, texto: d.texto }));
  if (k === 'eq') {
    const a = S.acts.find((r) => r.id === S.det);
    await run(
      sb
        .from('atividades')
        .update({ equipe: [...(a.equipe || []), d.nome] })
        .eq('id', a.id),
    );
  }
});
sb.auth.onAuthStateChange((ev, s) => {
  S.user = s ? s.user : null;
  if (S.user) setTimeout(load, 0);
  else render();
});
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');
}
