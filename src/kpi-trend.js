import { smoothPath } from './chart-path.js';

const percent = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

export function kpiTrend(key, values, format) {
  const cents = values.map((value) => Math.round(value * 100));
  const previous = cents.at(-2);
  const difference = cents.at(-1) - previous;
  const variation = previous === 0 ? null : difference / Math.abs(previous);
  const direction = difference > 0 ? '↑' : difference < 0 ? '↓' : '→';
  const directionLabel = difference > 0 ? 'Alta' : difference < 0 ? 'Queda' : 'Estável';
  const tone = difference > 0 ? 'gain' : difference < 0 ? 'loss' : 'neutral';
  const comparison = variation === null
    ? 'Sem base'
    : variation !== 0 && Math.abs(variation) < 0.0005
      ? '&lt; 0,1%'
      : percent.format(variation);
  const low = Math.min(...cents);
  const high = Math.max(...cents);
  const minX = 3;
  const maxX = 197;
  const bottom = 44;
  const curve = smoothPath(
    cents.map((value, i) => [
      minX + (i / (values.length - 1)) * (maxX - minX),
      high === low ? 24 : 36 - ((value - low) / (high - low)) * 29,
    ]),
  );
  return {
    change: `<div class='kpi-comparison'>
      <strong class='kpi-change' data-tone='${tone}' title='${variation === null ? 'O mês financeiro anterior tem valor zero' : 'Variação em relação ao mês financeiro anterior'}'><span role='img' aria-label='${directionLabel}'>${direction}</span> ${comparison}</strong>
      <span>vs. mês anterior</span>
    </div>`,
    chart: `<svg class='kpi-spark' data-tone='${tone}' viewBox='0 0 200 46' preserveAspectRatio='none' role='img' aria-label='Últimos seis meses financeiros: ${values.map(format).join(' · ')}'>
      <defs>
        <linearGradient class='chart-gradient' id='kpi-fill-${key}' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stop-opacity='.25'/>
          <stop offset='1' stop-opacity='.02'/>
        </linearGradient>
        <linearGradient class='chart-gradient' id='kpi-line-${key}' gradientUnits='userSpaceOnUse' x1='0' y1='0' x2='0' y2='${bottom}'>
          <stop offset='0'/>
          <stop offset='1'/>
        </linearGradient>
      </defs>
      <path d='${curve} L${maxX} ${bottom} H${minX} Z' fill='url(#kpi-fill-${key})'/>
      <path class='kpi-curve' d='${curve}' stroke='url(#kpi-line-${key})'/>
    </svg>`,
  };
}
