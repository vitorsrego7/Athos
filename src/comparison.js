export function comparisonMarkup({ title, subtitle, controls = '', labels, metrics, format }) {
  const values = metrics.flatMap(({ values }) => values);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = max - min || 1;
  const position = (value) => ((value - min) / span) * 100;
  const zero = position(0);
  const sharedScale = `--comparison-zero:${zero}%`;

  return `<section class='sec comparison'>
    <header class='comparison-head'>
      <div><h3>${title}</h3><p class='trend-period'>${subtitle}</p></div>
      ${controls}
    </header>
    <ul class='comparison-legend'>${labels.map((label, i) => `<li class='comparison-tone-${i}'>${label}</li>`).join('')}</ul>
    <div class='comparison-metrics' style='${sharedScale}'>
      ${metrics
        .map(
          ({ label, values }) => `<div class='comparison-metric'>
        <h4>${label}</h4>
        ${values
          .map((value, i) => {
            const point = position(value);
            const left = Math.min(zero, point);
            const width = Math.abs(point - zero);
            return `<div class='comparison-row comparison-tone-${i}' role='group' aria-label='${labels[i]}'>
            <span class='comparison-track' aria-hidden='true'><i style='left:${left}%;width:${width}%'></i></span>
            <strong>${format(value)}</strong>
          </div>`;
          })
          .join('')}
      </div>`,
        )
        .join('')}
    </div>
  </section>`;
}
