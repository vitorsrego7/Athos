import { createClient } from '@supabase/supabase-js';
import './style.css';
import './activities.css';
import { createCalculator } from './calculator.js';
import { comparisonMarkup, mountComparisons } from './comparison.js';
import { kpiTrend } from './kpi-trend.js';
import { closeDateFilter, focusDateFilter, mountDateFilters } from './date-filter.js';
import { mountTrends, trendMarkup } from './trend.js';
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
  vw: 'notes',
  nf: null,
  activitySearch: '',
  calendar: { work: { date: today(), view: 'month' }, overview: { date: today(), view: 'month' } },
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
  balanceMonth: null,
  dw: null,
  cfg: false,
  mcat: null,
  motoCompareMode: 'month',
  motoHorizon: { month: 6, week: 8 },
  motoPlatformMetric: 'received',
  motoColumns: {},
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
  grid: `<rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='3' y='14' width='7' height='7' rx='1'/><rect x='14' y='14' width='7' height='7' rx='1'/>`,
  search: `<circle cx='10.5' cy='10.5' r='6.5'/><path d='m16 16 4 4'/>`,
  comment: `<path d='M20 11a7 7 0 0 1-7 7H7l-4 3v-6a7 7 0 0 1 7-11h3a7 7 0 0 1 7 7Z'/>`,
  cal: `<rect x='3' y='4' width='18' height='18' rx='2'/><path d='M16 2v4M8 2v4M3 10h18'/>`,
  gantt: `<path d='M8 6h10M6 12h9M11 18h7M3 3v18'/>`,
  bar: `<path d='M3 3v18h18'/><path d='M18 17V9M13 17V5M8 17v-3'/>`,
  receipt: `<path d='M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z'/><path d='M8 8h8M8 12h8M8 16h5'/>`,
  card: `<rect x='2' y='5' width='20' height='14' rx='2'/><path d='M2 10h20'/>`,
  calculator: `<rect x='5' y='2' width='14' height='20' rx='2'/><path d='M8 7h8M8 12h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1m3.9 0h.1'/>`,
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
  filter: `<path d='M4 5h16l-6 7v5l-4 2v-7z'/>`,
  bike: `<circle cx='18.5' cy='17.5' r='3.5'/><circle cx='5.5' cy='17.5' r='3.5'/><circle cx='15' cy='5' r='1'/><path d='M12 17.5V14l-3-3 4-3 2 3h2'/>`,
};
const ic = (n, s = 18) =>
  `<svg class='i' width='${s}' height='${s}' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${P[n]}</svg>`;
const ST = ['parado', 'aberto', 'concluido'],
  STL = ['Parado', 'Aberto', 'Concluído'],
  GC = ['var(--amb)', 'var(--pt)', 'var(--grn)'];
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
  return `<div class='top'><div><h1>${t}</h1><div class='sub'>${s}</div></div><div class='acts'>${x || ''}<div class='top-tools' role='group' aria-label='Ações da conta'><button class='ib' data-a='bell' title='Central de notificações'>${ic('bell')}${n ? `<span class='bd'>${n}</span>` : ''}</button><button class='ib' data-a='th' title='Tema claro/escuro'>${ic(dk() ? 'sun' : 'moon')}</button><button class='ib' data-a='out' title='Sair'>${ic('out')}</button></div></div></div>`;
};
const filterButton = (target) =>
  `<button type='button' class='kpi-filter' data-a='kfilter' data-v='${target}' title='${target.startsWith('section-') ? 'Ver atividades do período' : 'Filtrar período'}'>${ic('filter', 16)}</button>`;
const card = (label, value, color, icon, status, performance, filter) =>
  `<div class='c kpi-card ${status || ''}${performance ? ' c-performance' : ''}' style='--kpi-tone:${color}'>
    <div class='ch2'>
      <em aria-hidden='true'>${ic(icon, 15)}</em>
      <span>${label}</span>
      ${filter ? filterButton(filter) : ''}
    </div>
    <div class='kpi-readout'>
      <b class='kpi-value'>${value}</b>
      ${performance?.change || ''}
      ${performance?.chart || ''}
    </div>
  </div>`;
const sec = (t, c, n, b, filter) =>
  `<div class='sec'><h3><span class='dot' style='background:${c}'></span>${t} <span class='mut'>(${n})</span>${filter ? filterButton(filter) : ''}</h3>${b}</div>`;
const disclosure = (key, title, color, count, body, total = '') =>
  `<details class='sec disclosure' data-disclosure='${key}'>
    <summary><span class='dot' style='background:${color}'></span><span class='disclosure-title'>${title}</span><span class='disclosure-count'>${count}</span>${total ? `<strong class='disclosure-total'>${total}</strong>` : ''}${ic('chD', 17)}</summary>
    <div class='disclosure-body'>${body}</div>
  </details>`;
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
  `<span class='av'>${esc(ini(n))}</span>`;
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
function activityCard(a, lane) {
  const checklist = S.chk.filter((item) => item.atividade_id === a.id);
  const checked = checklist.filter((item) => item.feito).length;
  const progress = checklist.length ? Math.round(100 * checked / checklist.length) : null;
  const comments = S.com.filter((item) => item.atividade_id === a.id).length;
  const team = a.equipe || [];
  const status = ST.indexOf(a.status);
  return `<article class='kcard activity-card' data-id='${a.id}'>
    <div class='activity-card-head'>
      <button type='button' class='activity-title' data-a='op' data-id='${a.id}'>${esc(a.titulo)}</button>
      ${lane == null ? '' : `<span class='gp' title='Arraste para mover'>${ic('grip', 16)}</span>`}
    </div>
    ${a.descricao ? `<p class='activity-excerpt'>${esc(a.descricao)}</p>` : ''}
    ${lane == null && checklist.length ? `<ul class='activity-preview-list'>${checklist.slice(0, 3).map((item) => `<li class='${item.feito ? 'done' : ''}'>${ic(item.feito ? 'tick' : 'list', 14)}${esc(item.titulo)}</li>`).join('')}</ul>` : ''}
    ${team.length || progress != null ? `<div class='activity-progress'>
      <div class='activity-team'>${team.slice(0, 3).map((person) => `<span title='${esc(person)}'>${av(person)}</span>`).join('')}${team.length > 3 ? `<span class='mut'>+${team.length - 3}</span>` : ''}</div>
      ${progress == null ? '' : `<div class='activity-progress-badge' title='Checklist: ${checked} de ${checklist.length}'><span class='activity-progress-ring' style='--progress:${progress}%'></span>${progress}%</div>`}
    </div>` : ''}
    <div class='activity-meta'>
      <span class='tag ${a.prioridade}'>${PR.find(([value]) => value === a.prioridade)?.[1] || 'Normal'}</span>
      ${a.projeto ? `<span class='activity-project'>${esc(a.projeto)}</span>` : ''}
      ${a.prazo ? `<span class='${lt(a) ? 'late' : ''}'>${ic('cal', 14)}${fd(a.prazo).slice(0, 5)}</span>` : ''}
      ${comments ? `<span class='activity-comments' title='Comentários'>${ic('comment', 14)}${comments}</span>` : ''}
      ${lane == null ? `<span class='activity-status' style='--lane-tone:${GC[status] || 'var(--mut)'}'>${STL[status] || 'Aberto'}</span>` : ''}
    </div>
    ${lane == null ? '' : `<div class='activity-move'>
      ${lane > 0 ? `<button type='button' class='x' data-a='mv' data-id='${a.id}' data-v='-1' title='Mover para ${STL[lane - 1]}'>${ic('chL', 15)}</button>` : ''}
      ${lane < ST.length - 1 ? `<button type='button' class='x' data-a='mv' data-id='${a.id}' data-v='1' title='Mover para ${STL[lane + 1]}'>${ic('chR', 15)}</button>` : ''}
    </div>`}
  </article>`;
}
const fAct = (F) => !!(F.m || F.d1 || F.d2);
const fOk = (F, v) => (!F.m || fm(v) === F.m) && (!F.d1 || v >= F.d1) && (!F.d2 || v <= F.d2);
function fbar(t, arr) {
  const F = S.fl[t],
    dr = !!(F.d1 || F.d2),
    cur = fm(today()),
    ks = [...new Set(arr.map((x) => fm(x.vencimento)).concat([cur], F.m || []))].sort();
  return (
    `<div class='fl'><select data-date-filter='month-${t}' data-c='fmo' data-t='${t}' title='Filtrar mês'><option value=''>Todos os meses</option>${ks.map((k) => `<option value='${k}' ${F.m === k && !dr ? 'selected' : ''}>${MN[+k.slice(5, 7) - 1]}/${k.slice(0, 4)}${k === cur ? ' (atual)' : ''}</option>`).join('')}</select><button type='button' class='date-filter date-range-toggle' data-a='fdr' data-t='${t}' aria-expanded='${S.fo === t}' aria-controls='date-range-${t}'>${ic('cal', 15)}<span>${dr ? (F.d1 ? fd(F.d1).slice(0, 5) : '…') + ' – ' + (F.d2 ? fd(F.d2).slice(0, 5) : '…') : 'Intervalo'}</span>${ic('chD', 14)}</button>${dr ? `<button class='x' data-a='fcl' data-t='${t}' title='Limpar intervalo'>${ic('x', 14)}</button>` : ''}</div>` +
    (S.fo === t
      ? `<div class='fl date-range' id='date-range-${t}'><label>De <input type='date' data-c='fd' data-t='${t}' data-k='d1' value='${F.d1}'></label><label>Até <input type='date' data-c='fd' data-t='${t}' data-k='d2' value='${F.d2}'></label></div>`
      : '')
  );
}
function gbar() {
  const F = S.fl.g,
    cur = today().slice(0, 7),
    ks = [...new Set(S.gastos.map((g) => g.data.slice(0, 7)).concat([cur], F.m || []))].sort();
  return `<div class='fl'><select data-date-filter='month-g' data-c='gmo' title='Filtrar mês'><option value=''>Todos os meses</option>${ks.map((k) => `<option value='${k}' ${F.m === k ? 'selected' : ''}>${MN[+k.slice(5, 7) - 1]}/${k.slice(0, 4)}${k === cur ? ' (atual)' : ''}</option>`).join('')}</select></div>`;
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
const calendarDate = (date) => new Date(date + 'T00:00');
const shiftCalendarDate = (date, days) => {
  const result = calendarDate(date);
  result.setDate(result.getDate() + days);
  return iso(result);
};
const calendarFormat = (date, options) => calendarDate(date).toLocaleDateString('pt-BR', options);
const calendarViews = [['month', 'Mês'], ['week', 'Semana'], ['day', 'Dia']];

function calendarPage(scope, activities) {
  const { date, view } = S.calendar[scope];
  const current = today();
  const month = date.slice(0, 7);
  const overview = scope === 'overview';
  const payables = overview ? S.contas : [];
  const receivables = overview ? S.rec : [];
  const first = month + '-01';
  const firstWeek = shiftCalendarDate(first, -calendarDate(first).getDay());
  const monthDays = new Date(+month.slice(0, 4), +month.slice(5, 7), 0).getDate();
  const visibleDays = view === 'month' ? Math.ceil((calendarDate(first).getDay() + monthDays) / 7) * 7
    : view === 'week' ? 7 : 1;
  const start = view === 'month' ? firstWeek : view === 'week' ? shiftCalendarDate(date, -calendarDate(date).getDay()) : date;
  const title = view === 'month' ? calendarFormat(first, { month: 'long', year: 'numeric' })
    : view === 'week' ? fd(start) + ' a ' + fd(shiftCalendarDate(start, 6))
    : calendarFormat(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const events = new Map();
  const add = (day, text, tone, done) => {
    if (!day) return;
    if (!events.has(day)) events.set(day, []);
    events.get(day).push({ text, tone, done });
  };
  for (const activity of activities) add(activity.prazo, activity.titulo, 'work', activity.concluida);
  for (const bill of payables) add(bill.vencimento, bill.nome + ' · ' + brl(bill.valor), 'pay', bill.paga);
  for (const income of receivables) add(income.vencimento, income.nome + ' · ' + brl(income.valor), 'receive', income.recebida);
  const days = Array.from({ length: visibleDays }, (_, i) => {
    const day = shiftCalendarDate(start, i);
    const items = events.get(day) || [];
    const shown = view === 'day' ? items : items.slice(0, 3);
    return `<button type='button' class='calendar-day${day === current ? ' is-today' : ''}${day.slice(0, 7) !== month && view === 'month' ? ' is-adjacent' : ''}' data-a='calendarPick' data-id='${scope}' data-v='${day}' aria-pressed='${day === date}' aria-label='${fd(day)}, ${items.length} eventos'>
      <span class='calendar-day-number'>${Number(day.slice(8))}</span>
      ${shown.map(({ text, tone, done }) => `<span class='calendar-event ${done ? 'is-done' : day < current ? 'is-overdue' : ''}' data-tone='${tone}' title='${esc(text)}'>${esc(text)}</span>`).join('')}
      ${shown.length < items.length ? `<small>+${items.length - shown.length}</small>` : ''}
    </button>`;
  }).join('');
  const a = activities.filter((item) => item.prazo === date);
  const p = payables.filter((item) => item.vencimento === date);
  const r = receivables.filter((item) => item.vencimento === date);
  const details = sec('Atividades de ' + fd(date), 'var(--pri)', a.length, list(a, arow, 'Nenhuma atividade neste dia.')) +
    (overview ? sec('Contas a pagar', 'var(--amb)', p.length, list(p, crow, 'Nenhuma conta a pagar neste dia.')) +
      sec('Contas a receber', 'var(--pt)', r.length, list(r, rrow, 'Nenhum recebimento neste dia.')) : '');
  return `<section class='sec calendar-board'>
    <header class='calendar-toolbar'>
      <div class='calendar-nav'>
        <button type='button' class='btn g' data-a='calendarNav' data-id='${scope}' data-v='today'>Hoje</button>
        <button type='button' class='x' data-a='calendarNav' data-id='${scope}' data-v='-1' title='Período anterior'>${ic('chL', 16)}</button>
        <button type='button' class='x' data-a='calendarNav' data-id='${scope}' data-v='1' title='Próximo período'>${ic('chR', 16)}</button>
        <h2>${title}</h2>
      </div>
      <div class='calendar-actions'>
        <select data-date-filter='calendar-view-${scope}' data-c='calendarView' data-id='${scope}' title='Visualização do calendário'>${calendarViews.map(([value, label]) => `<option value='${value}' ${view === value ? 'selected' : ''}>${label}</option>`).join('')}</select>
        <button type='button' class='btn' data-a='nf' data-date='${date}'>${ic('plus', 16)}Nova atividade</button>
      </div>
    </header>
    <div class='calendar-grid calendar-${view}-view'>
      ${view === 'day' ? '' : ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((day) => `<div class='calendar-weekday'><span>${day}</span><abbr title='${day}'>${day.slice(0, 3)}</abbr></div>`).join('')}
      ${days}
    </div>
    ${overview ? `<div class='calendar-legend'><span data-tone='work'>Atividades</span><span data-tone='pay'>A pagar</span><span data-tone='receive'>A receber</span></div>` : ''}
  </section>${details}`;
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
const activityOptions = (options, value) =>
  options.map(([key, label]) => `<option value='${key}' ${key === value ? 'selected' : ''}>${label}</option>`).join('');
const activityStatuses = ST.map((status, i) => [status, STL[i]]);
const activityDialog = (title, body) => `<dialog class='dr activity-sheet' aria-labelledby='activity-sheet-title'>
  <header class='activity-sheet-head'><h2 id='activity-sheet-title'>${title}</h2>
  <button type='button' class='x' data-a='closeActivity' title='Fechar'>${ic('x')}</button></header>
  ${body}
</dialog>`;

function activityCreate() {
  const draft = S.nf;
  return activityDialog('Nova atividade', `<form class='activity-editor' data-f='atv'>
    <label>Título<input name='titulo' value='${esc(draft.titulo)}' placeholder='Título da atividade' required autofocus></label>
    <label>Descrição<textarea name='descricao' rows='5' placeholder='Adicione os detalhes da atividade'>${esc(draft.descricao)}</textarea></label>
    <div class='activity-fields'>
      <label>Projeto<input name='projeto' value='${esc(draft.projeto)}' placeholder='Nome do projeto'></label>
      <label>Prazo<input type='date' name='prazo' value='${esc(draft.prazo)}'></label>
      <label>Prioridade<select name='prioridade'>${activityOptions(PR, draft.prioridade)}</select></label>
      <label>Status<select name='status'>${activityOptions(activityStatuses, draft.status)}</select></label>
      <label>Repetir<select name='rec'>${activityOptions(RC, draft.rec)}</select></label>
    </div>
    <p class='activity-save-error' role='alert' ${draft.error ? '' : 'hidden'}>${esc(draft.error || '')}</p>
    <footer class='activity-sheet-actions'>
      <button type='button' class='btn g' data-a='closeActivity'>Cancelar</button>
      <button class='btn' ${draft.saving ? 'disabled' : ''}>${draft.saving ? 'Salvando…' : 'Salvar atividade'}</button>
    </footer>
  </form>`);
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
  return activityDialog('Detalhes da atividade', `<div class='activity-editor'>
    <label>Título<input data-c='f' data-k='titulo' data-id='${a.id}' value='${esc(a.titulo)}'></label>
    <div class='activity-fields'>
      <label>Projeto<input data-c='f' data-k='projeto' data-id='${a.id}' placeholder='Nome do projeto' value='${esc(a.projeto || '')}'></label>
      <label>Status<select data-c='st' data-id='${a.id}'>${so(a.status)}</select></label>
    </div>
    <div class='activity-detail-toolbar'>
      <div class='seg'>${tb.map(([key, label]) => `<button class='${S.dt === key ? 'on' : ''}' aria-pressed='${S.dt === key}' data-a='dt' data-v='${key}'>${label}</button>`).join('')}</div>
      <button class='btn ${a.concluida ? 'g' : ''}' data-a='tgA' data-id='${a.id}'>${ic('tick', 16)}${a.concluida ? 'Reabrir' : 'Concluir'}</button>
    </div>
    <div>${b}</div>
  </div>`);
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
function trendWidth(withWallet = false) {
  const desktop = innerWidth > 760;
  const content = Math.min(1360, innerWidth - (desktop ? 232 : 0)) - (desktop ? 56 : 24);
  const panel = withWallet && innerWidth >= 1150
    ? Math.min((content - 16) * 2 / 3, content - 308)
    : content;
  return Math.max(270, Math.round(panel - (desktop ? 40 : 28)));
}
const lastSixMonths = (period) => Array.from({ length: 6 }, (_, i) => addMK(period, i - 5));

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
  const tIn = days.indexOf(t);
  const ti = tIn >= 0 ? tIn : t > days.at(-1) ? days.length - 1 : 0;
  const currentMonth = fm(t);
  const lk = new Set(S.ci.filter((i) => i.gasto_id).map((i) => i.gasto_id));
  const transactions = [
    ...S.rec.map((r) => ({ d: r.vencimento, v: Number(r.valor), done: r.recebida, k: 'e' })),
    ...S.contas.map((c) => ({ d: c.vencimento, v: -Number(c.valor), done: c.paga, k: 's' })),
    ...S.gastos
      .filter((g) => !lk.has(g.id) && !g.cartao_id)
      .map((g) => ({ d: g.data, v: -Number(g.valor), done: true, k: 's' })),
  ];
  const history = lastSixMonths(mk).map((month) => {
    const events = transactions.flatMap((item) => {
      if (!item.d) return [];
      const d = month === currentMonth && !item.done && item.d < t ? t : item.d;
      return fm(d) === month ? [{ ...item, d }] : [];
    });
    const totals = { eD: 0, eP: 0, sD: 0, sP: 0 };
    for (const { v, done, k } of events) {
      totals[k + (done ? 'D' : 'P')] += Math.abs(v);
    }
    const { eD, eP, sD, sP } = totals;
    return { events, eD, eP, sD, sP, prev: eD + eP - sD - sP, real: eD - sD };
  });
  const { events, eD, eP, sD, sP, prev, real } = history.at(-1);
  const ent = eD + eP;
  const sai = sD + sP;
  const col = (v) => (v >= 0 ? 'var(--grn)' : 'var(--red)');
  let entries = 0;
  let exits = 0;
  const rows = days.map((id, i) => {
    for (const event of events) {
      if (event.d !== id) continue;
      if (event.k === 'e') entries += event.v;
      else exits -= event.v;
    }
    const label = fd(id).slice(0, 5);
    return {
      id,
      label,
      caption: i === tIn ? label + ' · Hoje' : label,
      values: [entries, exits, entries - exits],
    };
  });
  const selected = S.sd && days.includes(S.sd) ? days.indexOf(S.sd) : ti;
  const period = dv > 1
    ? fd(days[0]).slice(0, 5) + ' a ' + fd(days.at(-1)).slice(0, 5)
    : new Date(y, mo - 1, 1).toLocaleDateString('pt-BR', { month: 'long' });
  const maxFlow = Math.max(1, ent, sai);
  const chart = trendMarkup({
    key: 'sd',
    title: 'Saldo previsto',
    period,
    width: trendWidth(S.cartoes.length > 0),
    picker: 'Dia',
    series: [
      { label: 'Entradas', tone: 'green', projected: true },
      { label: 'Saídas', tone: 'red', projected: true },
      { label: 'Saldo', tone: 'blue', projected: true },
    ],
    rows,
    selected,
    format: brl,
    todayIndex: tIn,
    historyEnd: tIn < 0 && t < days[0] ? -1 : ti,
    footer: `<div class='trend-flow'><div class='fb'><span>Entradas previstas</span><div class='tr'><i style='width:${(ent / maxFlow) * 100}%;--chart-color:var(--grn)'></i></div><b>${brl(ent)}</b></div><div class='fb'><span>Saídas previstas</span><div class='tr'><i style='width:${(sai / maxFlow) * 100}%;--chart-color:var(--red)'></i></div><b>${brl(sai)}</b></div></div>`,
  });
  const performance = (metric) => kpiTrend('balance-' + metric, history.map((month) => month[metric]), brl);
  const cards = `<div class='cards'>
    ${card('A receber', brl(eP), 'var(--pt)', 'down', '', performance('eP'), 'dashboard-month')}
    ${card('A pagar (previsto)', brl(sP), 'var(--amb)', 'receipt', '', performance('sP'), 'dashboard-month')}
    ${card('Saldo previsto', brl(prev), col(prev), 'wallet', prev < 0 ? 'hot' : '', performance('prev'), 'dashboard-month')}
    ${card('Saldo realizado', brl(real), col(real), 'clock', '', performance('real'), 'dashboard-month')}
  </div>`;
  return { cards, chart };
}
function pie(cs, PAL, sk, act, nm) {
  if (!cs.length) return none(nm);
  const tc = cs.reduce((s, c) => s + c[1], 0),
    mc = cs[0][1],
    R = 70,
    CC = 2 * Math.PI * R;
  const gradients = PAL.slice(0, cs.length).map((color, i) => `
    <linearGradient class='chart-gradient' id='${act}-slice-${i}' style='--chart-color:${color}'
      gradientUnits='userSpaceOnUse' x1='185' y1='100' x2='15' y2='100'>
      <stop offset='0'/><stop offset='1'/>
    </linearGradient>`).join('');
  let off = 0;
  const arcs = cs
      .map((c, i) => {
        const len = (c[1] / tc) * CC,
          s = sk === c[0],
          o = off;
        off += len;
        return `<circle class='sl ${sk && !s ? 'dim' : ''}' cx='100' cy='100' r='${R}' fill='none' stroke='url(#${act}-slice-${i % PAL.length})' stroke-width='${s ? 36 : 26}' stroke-dasharray='${Math.max(0.5, len - (cs.length > 1 ? 2 : 0))} ${CC}' stroke-dashoffset='${-o}' transform='rotate(-90 100 100)' data-a='${act}' data-id='${esc(c[0])}'><title>${esc(c[0])}: ${brl(c[1])} (${Math.round((c[1] / tc) * 100)}%)</title></circle>`;
      })
      .join(''),
    sv = cs.find((c) => c[0] === sk),
    ctr = `<text class='tx b pc' x='100' y='97' text-anchor='middle'>${sv ? esc(sk).slice(0, 14) : 'Total'}</text><text class='tx pc' x='100' y='116' text-anchor='middle'>${brl(sv ? sv[1] : tc)}</text>`;
  return `<div class='pie'><svg viewBox='0 0 200 200' role='img'><defs>${gradients}</defs>${arcs}${ctr}</svg><div class='pl'>${cs.map((c, i) => `<button class='cb ${sk === c[0] ? 'on' : ''}' style='--chart-color:${PAL[i % PAL.length]}' data-a='${act}' data-id='${esc(c[0])}'><span>${esc(c[0])}</span><i style='width:${Math.max(3, (c[1] / mc) * 100)}%'></i><b>${brl(c[1])} <span class='mut'>${Math.round((c[1] / tc) * 100)}%</span></b></button>`).join('')}</div></div>`;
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
    sel = m ? S.dm || cur0 : B.includes(S.bk) ? S.bk : B[N - 1],
    selectedPeriod = Math.max(0, B.indexOf(sel)),
    lastActualPeriod = m ? B.filter((k) => k <= cur0).length - 1 : N - 1;
  const PAL = [
    'var(--trend-line)', 'var(--pur)', 'var(--grn)', 'var(--amb)',
    'var(--pt)', 'var(--red)', 'var(--mut)', 'color-mix(in srgb, var(--trend-line), var(--mut))',
  ];
  const dashMonth = m ? sel : S.balanceMonth || cur0;
  const months = Array.from({ length: 37 }, (_, i) => addMK(cur0, i - 12));
  if (!months.includes(dashMonth)) months.push(dashMonth);
  const msel = `<select data-date-filter='dashboard-month' data-c='${m ? 'dm' : 'bm'}' title='${m ? 'Filtrar mês' : 'Filtrar mês do saldo e da carteira'}'>${months.sort()
          .map(
            (k) =>
              `<option value='${k}' ${k === dashMonth ? 'selected' : ''}>${MN[+k.slice(5, 7) - 1]}/${k.slice(0, 4)}${k === cur0 ? ' (atual)' : ''}</option>`,
          )
          .join('')}</select>`,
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
        }));
    const emptyMonth = { received: 0, pending: 0, expenses: 0 };
    const monthly = new Map();
    const addAmount = (month, field, value) => {
      if (!monthly.has(month)) monthly.set(month, { ...emptyMonth });
      monthly.get(month)[field] += value;
    };
    for (const gain of gn) addAmount(gain.k, gain.done ? 'received' : 'pending', gain.v);
    for (const expense of ex) addAmount(expense.k, 'expenses', expense.v);
    const valuesFor = (month) => monthly.get(month) || emptyMonth;
    const result = ({ received, expenses }) => received - expenses;
    const history = lastSixMonths(sel).map(valuesFor);
    const newest = [...monthly]
      .filter(([, month]) => month.received || month.expenses)
      .map(([month]) => month)
      .sort()
      .at(-1) || cur0;
    const accumulatedMonths = lastSixMonths(newest);
    let running = 0;
    for (const [month, values] of monthly) {
      if (month < accumulatedMonths[0]) running += result(values);
    }
    const accumulated = accumulatedMonths.map((month) => (running += result(valuesFor(month))));
    const acc = accumulated.at(-1);
    const tot = (a, f) => a.filter(f).reduce((s, x) => s + x.v, 0),
      sGn = gn.filter((x) => x.k === sel),
      sEx = ex.filter((x) => x.k === sel),
      { received: sGR, pending: sGP, expenses: sET } = valuesFor(sel),
      res = result(valuesFor(sel)),
      col = (v) => (v >= 0 ? 'var(--grn)' : 'var(--red)');
    const motoTrend = trendMarkup({
      key: 'moto',
      title: 'Ganhos × gastos por mês',
      period: lab(B[0]) + ' a ' + lab(B[N - 1]),
      width: trendWidth(),
      picker: 'Mês',
      series: [
        { label: 'Ganhos recebidos', tone: 'green' },
        { label: 'Gastos', tone: 'red', projected: true },
        { label: 'Resultado', tone: 'blue', projected: true },
      ],
      rows: B.map((k) => {
        const month = valuesFor(k);
        return {
          id: k,
          label: lab(k),
          caption: lab(k) + (k > cur0 ? ' · Previsto' : ''),
          values: [month.received, month.expenses, result(month)],
          note: month.pending
            ? 'A receber ' + brl(month.pending) + ' · Resultado se receber ' + brl(result(month) + month.pending)
            : '',
        };
      }),
      selected: selectedPeriod,
      format: brl,
      historyEnd: lastActualPeriod,
    });
    const shift = (date, days) => {
      const d = new Date(date + 'T00:00');
      d.setDate(d.getDate() + days);
      return iso(d);
    };
    const monthStart = sel + '-' + p2(DV());
    const monthEnd = shift(addM(monthStart, 1), -1);
    const weeks = new Map();
    const weeklyHistory = new Map();
    const addWeek = (target, date, field, value) => {
      const week = mon(date);
      if (!target.has(week)) target.set(week, { ...emptyMonth });
      target.get(week)[field] += value;
    };
    for (let week = mon(monthStart); week <= monthEnd; week = shift(week, 7)) {
      weeks.set(week, { ...emptyMonth });
    }
    for (const gain of gn) {
      const field = gain.done ? 'received' : 'pending';
      addWeek(weeklyHistory, gain.d, field, gain.v);
      if (gain.k === sel) addWeek(weeks, gain.d, field, gain.v);
    }
    const purchasesByMonth = new Map();
    const addPurchase = (date, amount) => {
      const month = fm(date);
      const value = Number(amount);
      purchasesByMonth.set(month, (purchasesByMonth.get(month) || 0) + value);
      addWeek(weeklyHistory, date, 'expenses', value);
      if (month === sel) addWeek(weeks, date, 'expenses', value);
    };
    // A compra pode aparecer nos gastos e como item de uma fatura. Conte-a pela origem.
    for (const expense of S.gastos) {
      if (expense.data && isM(expense.categoria)) {
        addPurchase(expense.data, expense.valor);
      }
    }
    for (const item of S.ci) {
      if (!item.gasto_id && item.data && isM(item.categoria)) {
        addPurchase(item.data, item.valor);
      }
    }
    const weekRow = (week, values) => {
      const end = fd(shift(week, 6));
      return {
        id: week,
        label: fd(week).slice(0, 5),
        caption: fd(week).slice(0, 5) + ' a ' + end,
        values: [values.received, values.expenses],
        note: values.pending ? 'A receber ' + brl(values.pending) : '',
      };
    };
    const weekRows = [...weeks].map(([week, values]) => weekRow(week, values));
    const currentWeek = mon(t);
    const weekSelection = weekRows.find((row) => row.id === S.motoColumns.weekly)
      || weekRows.find((row) => row.id === currentWeek)
      || weekRows.findLast((row) => row.values.some(Boolean)) || weekRows[0];
    const peak = (index) => weekRows.reduce((best, row) => row.values[index] > best.values[index] ? row : best);
    const peaks = ['Maior ganho', 'Maior gasto'].map((label, index) => {
      const row = peak(index);
      return row.values[index] > 0
        ? `<span>${label} <strong>${brl(row.values[index])}</strong> · ${row.caption}</span>`
        : '';
    }).filter(Boolean).join('');
    const weeklySeries = [
      { label: 'Ganhos recebidos', tone: 'green' },
      { label: 'Gastos lançados', tone: 'red' },
    ];
    const weeklyMotoTrend = comparisonMarkup({
      key: 'weekly',
      title: 'Ganhos × gastos por semana',
      subtitle: lab(sel) + ' · recorte do mês financeiro · gastos pela data da compra',
      series: weeklySeries,
      rows: weekRows,
      selected: weekSelection.id,
      format: brl,
      footer: peaks ? `<div class='weekly-peaks'>${peaks}</div>` : '',
    });
    const mode = S.motoCompareMode;
    const weeklyComparison = mode === 'week';
    const horizon = S.motoHorizon[mode];
    const lastWeek = sel === cur0 ? currentWeek : mon(monthEnd);
    const periodRows = Array.from({ length: horizon }, (_, i) => {
      const offset = i - horizon + 1;
      if (weeklyComparison) {
        const week = shift(lastWeek, 7 * offset);
        return weekRow(week, weeklyHistory.get(week) || emptyMonth);
      }
      const month = addMK(sel, offset);
      return {
        id: month, label: lab(month), caption: lab(month),
        values: [valuesFor(month).received, purchasesByMonth.get(month) || 0],
      };
    });
    const range = periodRows[0].label + ' a ' + periodRows.at(-1).label;
    const horizonOptions = weeklyComparison ? [8, 12] : [6, 12];
    const periodComparison = comparisonMarkup({
      key: 'period',
      title: 'Comparativo por período',
      subtitle: range + (weeklyComparison ? ' · semanas de segunda a domingo' : ' · meses financeiros') + ' · gastos pela data da compra',
      controls: `<div class='comparison-controls'>
        <div class='seg' role='group' aria-label='Tipo de período'>
          <button type='button' data-a='motoCompareMode' data-v='month' aria-pressed='${!weeklyComparison}' class='${weeklyComparison ? '' : 'on'}'>Meses</button>
          <button type='button' data-a='motoCompareMode' data-v='week' aria-pressed='${weeklyComparison}' class='${weeklyComparison ? 'on' : ''}'>Semanas</button>
        </div>
        <select data-date-filter='moto-horizon' data-c='motoHorizon' title='Intervalo dos comparativos'>
          ${horizonOptions.map((count) => `<option value='${count}' ${count === horizon ? 'selected' : ''}>${weeklyComparison ? 'Últimas ' + count + ' semanas' : 'Últimos ' + count + ' meses'}</option>`).join('')}
        </select>
      </div>`,
      series: [...weeklySeries, { label: 'Resultado', tone: 'blue' }],
      rows: periodRows.map((row) => ({
        ...row, values: [...row.values, row.values[0] - row.values[1]], note: '',
      })),
      selected: S.motoColumns.period,
      format: brl,
    });
    const platforms = new Map(periodRows.map(({ id }) => [id, [0, 0]]));
    const platformMetric = S.motoPlatformMetric;
    for (const gain of gn) {
      if (Boolean(gain.done) !== (platformMetric === 'received')) continue;
      const period = platforms.get(weeklyComparison ? mon(gain.d) : gain.k);
      if (!period) continue;
      const is99 = /(?:^|[^\d])99(?!\d)/.test(gain.n);
      const isUber = /\buber/i.test(gain.n);
      if (is99 !== isUber) period[is99 ? 0 : 1] += gain.v;
    }
    const platformComparison = comparisonMarkup({
      key: 'platform',
      title: '99 × Uber',
      subtitle: range + ' · lançamentos identificados pelo nome',
      controls: `<div class='seg' role='group' aria-label='Status dos recebimentos'>
        ${[['received', 'Recebido'], ['pending', 'A receber']].map(([key, label]) => `<button type='button' data-a='motoPlatformMetric' data-v='${key}' aria-pressed='${key === platformMetric}' class='${key === platformMetric ? 'on' : ''}'>${label}</button>`).join('')}
      </div>`,
      series: [{ label: '99', tone: 'blue' }, { label: 'Uber', tone: 'green' }],
      rows: periodRows.map(({ id, label, caption }) => ({ id, label, caption, values: platforms.get(id) })),
      selected: S.motoColumns.platform,
      format: brl,
    });
    const dg = {};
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
      `<div class='cards'>
        ${card('Ganhos · ' + lab(sel), brl(sGR), 'var(--grn)', 'down', '', kpiTrend('moto-received', history.map((month) => month.received), brl), 'dashboard-month')}
        ${card('Gastos da moto', brl(sET), 'var(--red)', 'receipt', '', kpiTrend('moto-expenses', history.map((month) => month.expenses), brl), 'dashboard-month')}
        ${card('Resultado', brl(res), col(res), 'wallet', res < 0 ? 'hot' : '', kpiTrend('moto-result', history.map(result), brl), 'dashboard-month')}
        ${card('Acumulado', brl(acc), col(acc), 'bar', '', kpiTrend('moto-accumulated', accumulated, brl))}
      </div>` +
      `<div class='moto-comparisons'>${periodComparison}${platformComparison}</div>` +
      motoTrend +
      weeklyMotoTrend +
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
        'dashboard-month',
      ) +
      disclosure(
        'section-moto-earnings',
        'Ganhos · ' + lab(sel),
        'var(--grn)',
        gl.length,
        list(
          gl,
          gRow,
          'Nenhum ganho neste mês. Lance em Contas a receber com nome “99 Motorista” ou “Uber”.',
        ),
        brl(sGR + sGP),
      ) +
      disclosure(
        'section-moto-expenses',
        'Gastos da moto · ' + lab(sel) + (S.mcat ? ' · ' + esc(S.mcat) : ''),
        'var(--red)',
        exl.length,
        list(exl, eRow, 'Nenhum gasto da moto neste mês.'),
        brl(tot(exl, () => true)),
      )
    );
  }
  const si = it.filter((x) => x.k === sel),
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
  const spending = trendMarkup({
    key: 'bk',
    title: m ? 'Gastos por mês' : 'Gastos por semana',
    period: m ? lab(B[0]) + ' a ' + lab(B[N - 1]) : 'Últimas oito semanas',
    width: trendWidth(),
    picker: m ? 'Mês' : 'Semana',
    series: [
      { label: 'Total', tone: 'blue', projected: true },
      { label: 'Pago', tone: 'green' },
      { label: 'A pagar', tone: 'amber', projected: true },
    ],
    rows: B.map((k, i) => ({
      id: k,
      label: lab(k),
      caption: lab(k) + (m && i > lastActualPeriod ? ' · Previsto' : ''),
      values: [fx[k] + vr[k], fx[k], vr[k]],
    })),
    selected: selectedPeriod,
    format: brl,
    historyEnd: lastActualPeriod,
  });
  const cg = {};
  si.forEach((x) => {
    cg[x.c] = (cg[x.c] || 0) + x.v;
  });
  const cs = Object.entries(cg).sort((a, b) => b[1] - a[1]),
    sl = (m ? '' : 'Semana de ') + lab(sel) + (m && DV() > 1 ? ' (contas ' + fmr(sel) + ')' : ''),
    cfgb = `<button class='ib' data-a='cfg' title='Regra de fechamento do mês'>${ic('sliders', 16)}</button>`,
    cfgp = S.cfg
      ? `<div class='fl date-range'><span>Contas até o dia</span> <select data-date-filter='closing-day' data-c='dv' title='Selecionar dia de fechamento'>${Array.from(
          { length: 28 },
          (_, i) => i + 1,
        )
          .map(
            (d) =>
              `<option value='${d}' ${DV() === d ? 'selected' : ''}>${d === 1 ? '—' : d - 1}</option>`,
          )
          .join('')}</select> <span>do mês seguinte contam no mês anterior</span></div>`
      : '';
  const walletMonth = dashMonth;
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
  const balance = saldo(walletMonth);
  const wallet = walletMarkup(walletCards, walletPeriod, filterButton('dashboard-month'));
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
    balance.cards +
    `<div class='dashboard-grid${wallet ? ' has-wallet' : ''}'>${balance.chart}${wallet}</div>` +
    spending +
    sec(
      'Por categoria · ' + sl + (S.cat ? ' · filtro: ' + esc(S.cat) : ''),
      'var(--pri)',
      cs.length,
      pie(cs, PAL, S.cat, 'cat', 'Sem gastos neste período.'),
      m ? 'dashboard-month' : 'trend-bk',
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
        ? calendarPage('overview', S.acts)
        : `<div class='cards'>${card('Atrasadas', l.length, 'var(--red)', 'warn', l.length ? 'hot' : '', '', 'section-day-late')}${card('Para hoje', h.length, 'var(--amb)', 'clock', h.length ? 'warm' : '', '', 'section-day-today')}${card('Esta semana', w.length, 'var(--pt)', 'cal', '', '', 'section-day-week')}${card('Abertas (total)', o.length, 'var(--pt)', 'list')}</div>` +
          disclosure('section-day-late', 'Atrasadas', 'var(--red)', l.length, list(l, arow, 'Nada atrasado. Tudo em dia!')) +
          disclosure('section-day-today', 'Para hoje', 'var(--amb)', h.length, list(h, arow, 'Nada com prazo para hoje.')) +
          disclosure('section-day-week', 'Esta semana', 'var(--pt)', w.length, list(w, arow, 'Nada nos próximos 7 dias.')))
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
      query = S.activitySearch.trim().toLocaleLowerCase('pt-BR'),
      L = F[S.tab].filter((a) => [a.titulo, a.projeto, a.descricao].some(
        (value) => (value || '').toLocaleLowerCase('pt-BR').includes(query),
      )),
      VB = [
        ['notes', 'grid', 'Cartões'],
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
    const bt = S.vw === 'cal' ? '' : `<button class='btn' data-a='nf'>${ic('plus', 16)}Nova atividade</button>`;
    const tools = `<div class='activity-tools'>
      <div class='seg activity-views' aria-label='Visualizações de atividades'>${VB.map(([key, icon, label]) => `<button class='${S.vw === key ? 'on' : ''}' aria-pressed='${S.vw === key}' data-a='vw' data-v='${key}' title='${label}'>${ic(icon, 16)}<span>${label}</span></button>`).join('')}</div>
      <label class='activity-search'>${ic('search', 16)}<input inputmode='search' id='activity-search' aria-label='Buscar atividades' placeholder='Buscar atividades' value='${esc(S.activitySearch)}'></label>
    </div>`;
    const tabs = `<div class='tabs'>${TB.map((x) => `<button class='tb ${S.tab == x[0] ? 'on' : ''}' data-a='tab' data-v='${x[0]}'>${x[1]} (${F[x[0]].length})</button>`).join('')}</div>`;
    let b;
    if (S.vw === 'notes')
      b = L.length ? `<div class='activity-notes'>${L.map((a) => activityCard(a)).join('')}</div>` : none('Nenhuma atividade encontrada.');
    else if (S.vw === 'tab')
      b = ST.map((s, i) => {
        const r = L.filter((a) => a.status === s);
        return disclosure('section-activities-' + s, STL[i], GC[i], r.length, list(r, arow, 'Nenhuma atividade.'));
      }).join('');
    else if (S.vw === 'kan')
      b = `<div class='kan'>${ST.map((s, i) => {
        const r = L.filter((a) => a.status === s);
        return `<section class='kc' data-s='${s}'><header class='kanban-lane-head'><h3><span class='dot' style='background:${GC[i]}'></span>${STL[i]} <span class='kanban-count'>${r.length}</span></h3><button class='x' data-a='nf' data-status='${s}' title='Nova atividade em ${STL[i]}'>${ic('plus', 16)}</button></header>${r.map((a) => activityCard(a, i)).join('') || none('Nenhuma atividade.')}</section>`;
      }).join('')}</div>`;
    else if (S.vw === 'cal') b = calendarPage('work', L);
    else b = gan(L);
    return head('Atividades', S.acts.length + ' atividades', bt) + tools + tabs + b;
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
      `<div class='cards'>${card('A pagar', brl(sum(ab)), 'var(--amb)', 'receipt', '', '', 'month-c')}${card(act ? 'Pago' : 'Pago no período', brl(sum(pg)), 'var(--grn)', 'tick', '', '', 'month-c')}${card('Atrasadas', l.length, 'var(--red)', 'warn', l.length ? 'hot' : '', '', 'month-c')}${card('Total de contas', base.length, 'var(--pt)', 'list', '', '', 'month-c')}</div>` +
      disclosure('section-bills-late', 'Atrasadas', 'var(--red)', l.length, list(l, crow, 'Nada atrasado. Tudo em dia!'), brl(sum(l))) +
      disclosure('section-bills-due', 'A pagar', 'var(--amb)', p.length, list(p, crow, 'Nenhuma conta pendente.'), brl(sum(p))) +
      disclosure(
        'section-bills-paid',
        act ? 'Pagas' : 'Pagas no período',
        'var(--grn)',
        pg.length,
        list(pg, crow, 'Nenhuma ainda.'),
        brl(sum(pg)),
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
      `<form class='f entry-form' data-f='rec'><input name='nome' placeholder='Quem vai pagar / descrição' required><input name='valor' placeholder='Valor da parcela' inputmode='decimal' required><input type='date' name='vencimento' required title='Data prevista da parcela atual'><input name='tipo' list='tp' placeholder='Tipo (ex: Salário)'><datalist id='tp'><option value='Salário'><option value='Freelance'><option value='Reembolso'><option value='Aluguel'><option value='Venda'><option value='Outros'></datalist><input name='observacao' placeholder='Observação: detalhe que tipo de conta é esta'><input class='sm' name='total' type='number' min='1' max='120' placeholder='Nº de parcelas'><input class='sm' name='atual' type='number' min='1' max='120' placeholder='Parcela atual (1)'><button class='btn'>${ic('plus', 16)}Receber</button></form>` +
      fbar('r', S.rec) +
      `<div class='cards'>${card('A receber', brl(sum(ab)), 'var(--pt)', 'down', '', '', 'month-r')}${card(act ? 'Recebido' : 'Recebido no período', brl(sum(rc)), 'var(--grn)', 'tick', '', '', 'month-r')}${card('Atrasadas', l.length, 'var(--red)', 'warn', l.length ? 'hot' : '', '', 'month-r')}${card('Total de contas', base.length, 'var(--pt)', 'list', '', '', 'month-r')}</div>` +
      disclosure('section-receipts-late', 'Atrasadas', 'var(--red)', l.length, list(l, rrow, 'Nada atrasado.'), brl(sum(l))) +
      disclosure('section-receipts-due', 'A receber', 'var(--pt)', p.length, list(p, rrow, 'Nenhuma conta a receber.'), brl(sum(p))) +
      disclosure(
        'section-receipts-paid',
        act ? 'Recebidas' : 'Recebidas no período',
        'var(--grn)',
        rc.length,
        list(rc, rrow, 'Nenhuma ainda.'),
        brl(sum(rc)),
      )
    );
  },
  gastos() {
    const F = S.fl.g,
      gl = S.gastos.filter((g) => !F.m || g.data.slice(0, 7) === F.m);
    return (
      head('Gastos', 'Lance aqui: tudo aparece em Contas a pagar · com cartão entra na fatura') +
      `<form class='f entry-form' data-f='gasto'><input name='descricao' placeholder='Descrição' required><input name='valor' placeholder='Valor (da parcela)' inputmode='decimal' required><input type='date' name='data' value='${today()}' title='Data da compra / vencimento (da parcela atual)'><input name='categoria' placeholder='Categoria'><select name='cartao' title='Cartão'>${copts('')}</select><input class='sm' name='total' type='number' min='1' max='120' placeholder='Nº de parcelas'><input class='sm' name='atual' type='number' min='1' max='120' placeholder='Parcela atual (1)'><button class='btn'>${ic('plus', 16)}Gasto</button></form>` +
      disclosure(
        'section-cards',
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
      disclosure(
        'section-expenses',
        'Lançamentos',
        'var(--pt)',
        gl.length,
        list(gl, grow, 'Nenhum gasto neste período.'),
        brl(sum(gl)),
      )
    );
  },
  notas() {
    const tb = `<div class='seg'><button class='${S.mt === 'id' ? 'on' : ''}' data-a='mt' data-v='id'>${ic('bulb', 16)}Ideias</button><button class='${S.mt === 'pj' ? 'on' : ''}' data-a='mt' data-v='pj'>${ic('folder', 16)}Projetos</button></div>`;
    if (S.mt === 'pj')
      return (
        head('Projetos', 'Checklist e bloco de notas de cada projeto', tb) +
        `<form class='f entry-form' data-f='pj'><input name='nome' placeholder='Nome do projeto' required style='flex:1'><button class='btn'>${ic('plus', 16)}Projeto</button></form>` +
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
      `<form class='f entry-form' data-f='nota'><input name='texto' placeholder='Ex: adicionar gráfico de pizza nos gastos...' required><button class='btn'>${ic('plus', 16)}Anotar</button></form>` +
      disclosure('section-ideas-open', 'Para fazer', 'var(--pri)', a.length, list(a, nrow, 'Nenhuma ideia ainda.')) +
      disclosure('section-ideas-done', 'Feitas', 'var(--grn)', b.length, list(b, nrow, 'Nada concluído.'))
    );
  },
  dash,
};
const authV = () =>
  `<form class='au' data-f='auth'><div class='logo'><em>${ic('tick', 18)}</em>Athos</div><input name='email' type='email' placeholder='E-mail' required><input name='senha' type='password' placeholder='Senha (mín. 6)' minlength='6' required><button class='btn' value='in'>Entrar</button><button class='btn g' value='up'>Criar conta</button></form>`;
let calculator;
let activityOrigin;
function render() {
  const app = $('#app');
  const kanbanScroll = $('.kan')?.scrollLeft;
  const openFilter = closeDateFilter();
  const openSections = new Set(Array.from(
    app.querySelectorAll('details[data-disclosure][open]'),
    (details) => details.dataset.disclosure,
  ));
  const previousTrends = new Map(
    Array.from(app.querySelectorAll('[data-trend]'), ({ dataset }) => [dataset.trend, dataset]),
  );
  const o = $('.dr'),
    st = o ? o.scrollTop : 0,
    mi0 = $('.mc input'),
    mv = mi0 ? mi0.value : '';
  app.innerHTML = S.user
    ? `<div class='shell'><aside><div class='logo'><em>${ic('tick', 18)}</em>Athos</div>${nav()}</aside><main>${V[S.view]()}</main></div><nav class='bot'>${bnav()}</nav>${S.nf ? activityCreate() : S.det ? drawer() : ''}${S.pd ? pdrawer() : ''}${mchat()}`
    : authV();
  if (S.user && !calculator) {
    calculator = createCalculator(ic, () => {
      if (S.mn) {
        S.mn = false;
        render();
      }
    });
    document.body.append(calculator.element);
  } else if (!S.user && calculator) {
    calculator.element.remove();
    calculator = undefined;
  }
  for (const details of app.querySelectorAll('details[data-disclosure]')) {
    details.open = openSections.has(details.dataset.disclosure);
  }
  mountWallet($('[data-wallet]'));
  if (S.view === 'dash') {
    mountTrends(app, previousTrends, (action, id) => H[action === 'moto' ? 'bk' : action](id));
    mountComparisons(app, (chart, period) => { S.motoColumns[chart] = period; });
  }
  mountDateFilters(app, ic);
  if (kanbanScroll && $('.kan')) $('.kan').scrollLeft = kanbanScroll;
  if (openFilter) focusDateFilter(app, openFilter, { preventScroll: true })?.click();
  const sheet = $('.activity-sheet');
  if (sheet) {
    sheet.showModal();
    sheet.addEventListener('cancel', (event) => {
      event.preventDefault();
      H.closeActivity();
    });
  }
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
  kfilter: (i, el) => {
    const key = el.dataset.v;
    const trigger = focusDateFilter($('#app'), key);
    if (trigger) {
      trigger.click();
      return;
    }
    const section = document.querySelector(`[data-disclosure='${key}']`);
    if (section) {
      section.open = true;
      section.querySelector('summary').focus();
    }
  },
  go: (i, e) => {
    S.view = e.dataset.v;
    S.nf = null;
    S.det = null;
    S.pd = null;
    S.fo = null;
    render();
    scrollTo(0, 0);
  },
  bell: () => {
    S.view = 'dia';
    S.nf = null;
    S.det = null;
    S.pd = null;
    render();
    scrollTo(0, 0);
  },
  mn: () => {
    S.mn = !S.mn;
    if (S.mn) calculator?.close();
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
    if (S.mcat) $('[data-disclosure="section-moto-expenses"]').open = true;
  },
  motoCompareMode: (i, el) => {
    S.motoCompareMode = el.dataset.v;
    render();
    $(`[data-a='motoCompareMode'][data-v='${S.motoCompareMode}']`)?.focus({ preventScroll: true });
  },
  motoPlatformMetric: (i, el) => {
    S.motoPlatformMetric = el.dataset.v;
    render();
    $(`[data-a='motoPlatformMetric'][data-v='${S.motoPlatformMetric}']`)?.focus({ preventScroll: true });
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
    $(`[data-a='vw'][data-v='${S.vw}']`)?.focus({ preventScroll: true });
  },
  nf: (i, el) => {
    activityOrigin = el.dataset.status ? `[data-a='nf'][data-status='${el.dataset.status}']`
      : el.dataset.date ? '.calendar-actions [data-a="nf"]' : '[data-a="nf"]';
    S.det = null;
    S.pd = null;
    S.nf = {
      titulo: '', descricao: '', projeto: '', prazo: el.dataset.date || '',
      prioridade: 'normal', status: el.dataset.status || 'aberto', rec: '',
    };
    render();
  },
  th: () => {
    setTh(dk() ? 'light' : 'dark');
    render();
  },
  op: (i) => {
    activityOrigin = `[data-a='op'][data-id='${i}']`;
    S.nf = null;
    S.pd = null;
    S.det = i;
    S.dt = 'det';
    render();
  },
  closeActivity: () => {
    S.nf = null;
    S.det = null;
    render();
    if (activityOrigin) $(activityOrigin)?.focus({ preventScroll: true });
    activityOrigin = undefined;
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
  calendarNav: (scope, el) => {
    const state = S.calendar[scope];
    const direction = el.dataset.v;
    if (direction === 'today') state.date = today();
    else if (state.view === 'month') state.date = addMK(state.date.slice(0, 7), Number(direction)) + '-01';
    else state.date = shiftCalendarDate(state.date, Number(direction) * (state.view === 'week' ? 7 : 1));
    render();
    $(`[data-a='calendarNav'][data-id='${scope}'][data-v='${direction}']`)?.focus({ preventScroll: true });
  },
  calendarPick: (scope, el) => {
    S.calendar[scope].date = el.dataset.v;
    render();
    $(`[data-a='calendarPick'][data-id='${scope}'][data-v='${el.dataset.v}']`)?.focus({ preventScroll: true });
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
    $(`[data-a='fdr'][data-t='${e.dataset.t}']`).focus({ preventScroll: true });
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
      'px;opacity:.92;pointer-events:none;z-index:50;box-shadow:var(--float-shadow)';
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
let dashboardWidth = innerWidth;
addEventListener('resize', () => {
  if (dashboardWidth === innerWidth) return;
  dashboardWidth = innerWidth;
  clearTimeout(RT);
  RT = setTimeout(() => {
    if (S.user && S.view === 'dash') render();
  }, 150);
});
const C = {
  calendarView: (scope, view) => {
    S.calendar[scope].view = view;
    render();
    focusDateFilter($('#app'), 'calendar-view-' + scope, { preventScroll: true });
  },
  motoHorizon: (i, value) => {
    S.motoHorizon[S.motoCompareMode] = Number(value);
    render();
    focusDateFilter($('#app'), 'moto-horizon', { preventScroll: true });
  },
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
  bm: (id, v) => {
    S.balanceMonth = v;
    render();
  },
  fd: (id, v, el) => {
    const { t, k } = el.dataset;
    const F = S.fl[t];
    const hadFocus = document.activeElement === el;
    F[k] = v;
    F.m = '';
    render();
    if (hadFocus) $(`[data-c='fd'][data-t='${t}'][data-k='${k}']`)?.focus({ preventScroll: true });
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
document.addEventListener('input', (e) => {
  const field = e.target;
  if (field.form?.dataset.f === 'atv' && S.nf) S.nf[field.name] = field.value;
  if (field.id === 'activity-search') {
    const caret = field.selectionStart;
    S.activitySearch = field.value;
    render();
    const search = $('#activity-search');
    search.focus({ preventScroll: true });
    search.setSelectionRange(caret, caret);
  }
});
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
    const draft = S.nf;
    if (!draft || draft.saving || !d.titulo.trim()) {
      if (draft && !draft.saving) toast('Informe o título da atividade.');
      return;
    }
    const rc = d.rec || null;
    let pz = d.prazo || null;
    if (rc && !pz) pz = rc === 'mensal' ? today() : nextDate(rc, addD(-1));
    draft.saving = true;
    draft.error = '';
    f.querySelector('.activity-save-error').hidden = true;
    const submit = f.querySelector('button:not([type])');
    submit.disabled = true;
    submit.textContent = 'Salvando…';
    const result = await sb.from('atividades').insert({
      titulo: d.titulo.trim(),
      descricao: d.descricao.trim() || null,
      projeto: d.projeto.trim() || null,
      prazo: pz,
      prioridade: d.prioridade,
      status: d.status,
      concluida: d.status === 'concluido',
      recorrencia: rc,
      serie: rc ? uid() : null,
    });
    draft.saving = false;
    if (result.error) {
      draft.error = result.error.message;
      if (S.nf === draft) {
        const current = $('.activity-editor[data-f="atv"]');
        const button = current.querySelector('button:not([type])');
        const error = current.querySelector('.activity-save-error');
        button.disabled = false;
        button.textContent = 'Salvar atividade';
        error.textContent = draft.error;
        error.hidden = false;
      }
      return;
    }
    if (S.nf === draft) H.closeActivity();
    await load();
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
