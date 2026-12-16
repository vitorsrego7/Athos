const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });
const columnAmount = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function comparisonMarkup({
  key, title, subtitle, controls = '', series, rows, selected, format, footer = '',
}) {
  const values = rows.flatMap((row) => row.values);
  const valueLength = Math.max(...values.map((value) => columnAmount.format(value).length));
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const limit = (value) => {
    if (!value) return 0;
    const unit = 10 ** Math.floor(Math.log10(value));
    return Math.ceil(value / unit) * unit;
  };
  const low = -limit(-min);
  const high = limit(max) || (min === 0 ? 1 : 0);
  const position = (value) => ((value - low) / (high - low)) * 100;
  const zero = position(0);
  const ticks = [...new Set([low, 0, high])];
  const active = rows.some((row) => row.id === selected) ? selected : rows.at(-1).id;
  const tone = (item) => 'comparison-tone-' + item.tone;

  return `<section class='sec comparison' data-comparison='${key}'>
    <header class='comparison-head'>
      <div><h3>${title}</h3><p class='trend-period'>${subtitle}</p></div>
      ${controls}
    </header>
    <ul class='comparison-legend'>${series.map((item) => `<li class='${tone(item)}'>${item.label}</li>`).join('')}</ul>
    <div class='comparison-chart'>
      <div class='comparison-axis' aria-hidden='true'><span class='comparison-unit'>R$</span>${ticks.map((tick) => `<span style='bottom:${position(tick)}%'>${compact.format(tick)}</span>`).join('')}</div>
      <div class='comparison-scroll'>
        <div class='comparison-groups' style='--comparison-groups:${rows.length};--comparison-series-count:${series.length};--comparison-value-length:${valueLength}'>
          <div class='comparison-grid' aria-hidden='true'>${ticks.map((tick) => `<i class='${tick === 0 ? 'comparison-zero' : ''}' style='bottom:${position(tick)}%'></i>`).join('')}</div>
          ${rows.map((row) => `<button type='button' class='comparison-period' data-period='${row.id}' aria-pressed='${row.id === active}'
            title='${row.caption} · ${series.map((item, i) => item.label + ' ' + format(row.values[i])).join(' · ')}'>
            <span class='comparison-plot' aria-hidden='true'>${row.values.map((value, i) => {
              const point = position(value);
              return `<span class='comparison-series ${tone(series[i])}'>
                <span class='comparison-value' style='--column-top:${Math.max(zero, point)}%'>${columnAmount.format(value)}</span>
                <i style='bottom:${Math.min(zero, point)}%;height:${Math.abs(point - zero)}%'></i>
              </span>`;
            }).join('')}</span>
            <span class='comparison-period-label'>${row.label}</span>
          </button>`).join('')}
        </div>
      </div>
    </div>
    <div class='comparison-details' aria-live='polite'>
      ${rows.map((row) => `<div data-period-details='${row.id}' ${row.id === active ? '' : 'hidden'}>
        <strong>${row.caption}</strong>
        <dl>${series.map((item, i) => `<div class='${tone(item)}'><dt>${item.label}</dt><dd>${format(row.values[i])}</dd></div>`).join('')}</dl>
        ${row.note ? `<small>${row.note}</small>` : ''}
      </div>`).join('')}
    </div>
    ${footer}
  </section>`;
}

export function mountComparisons(root, onSelect) {
  for (const chart of root.querySelectorAll('[data-comparison]')) {
    const scroll = chart.querySelector('.comparison-scroll');
    const active = chart.querySelector("[aria-pressed='true'][data-period]");
    if (active && scroll.scrollWidth > scroll.clientWidth) {
      scroll.scrollLeft = active.offsetLeft - (scroll.clientWidth - active.offsetWidth) / 2;
    }
    chart.addEventListener('click', (event) => {
      const button = event.target.closest('[data-period]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      const period = button.dataset.period;
      chart.querySelector("[aria-pressed='true'][data-period]")?.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      for (const details of chart.querySelectorAll('[data-period-details]')) {
        details.hidden = details.dataset.periodDetails !== period;
      }
      onSelect(chart.dataset.comparison, period);
    });
  }
}
