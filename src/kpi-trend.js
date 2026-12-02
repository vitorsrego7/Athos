import { smoothPath } from './chart-path.js';

const percent = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

export function kpiTrend(key, values, format) {
  const cents = (value) => Math.round(value * 100);
  const current = cents(values.at(-1));
  const previous = cents(values.at(-2));
  const change = previous === 0 ? null : (current - previous) / Math.abs(previous);
  const variation =
    change === null ? null : (Math.sign(change) * Math.round(Math.abs(change) * 1000)) / 1000;
  const direction = variation > 0 ? '↑' : variation < 0 ? '↓' : '→';
  const comparison = variation === null ? 'Sem base' : percent.format(variation);
  const period = 'vs. mês anterior';
  const low = Math.min(...values);
  const high = Math.max(...values);
  const minX = 3;
  const maxX = 197;
  const bottom = 44;
  const curve = smoothPath(
    values.map((value, i) => [
      minX + (i / (values.length - 1)) * (maxX - minX),
      high === low ? 24 : 36 - ((value - low) / (high - low)) * 29,
    ]),
  );
  return `<div class='kpi-performance'>
    <div class='kpi-comparison'>
      <strong title='${variation === null ? 'O mês financeiro anterior tem valor zero' : 'Variação em relação ao mês financeiro anterior'}'>${variation === null ? '' : `<span aria-hidden='true'>${direction}</span> `}${comparison}</strong>
      <span>${period}</span>
    </div>
    <svg class='kpi-spark' viewBox='0 0 200 46' preserveAspectRatio='none' role='img' aria-label='Últimos seis meses financeiros: ${values.map(format).join(' · ')}'>
      <defs><linearGradient id='kpi-fill-${key}' x1='0' y1='0' x2='0' y2='1'>
        <stop offset='0' stop-color='var(--kpi-tone)' stop-opacity='.3'/>
        <stop offset='1' stop-color='var(--kpi-tone)' stop-opacity='0'/>
      </linearGradient></defs>
      <path d='${curve} L${maxX} ${bottom} H${minX} Z' fill='url(#kpi-fill-${key})'/>
      <path class='kpi-curve' d='${curve}'/>
    </svg>
  </div>`;
}
