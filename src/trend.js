function axisAmount(value) {
  if (Math.abs(value) < 1000) return value.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  return (value / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'k';
}

function smoothPath(points) {
  const slopes = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0];
    if (i === points.length - 1) return slopes[i - 1];
    const before = slopes[i - 1];
    const after = slopes[i];
    return before * after <= 0 ? 0 : (before + after) / 2;
  });

  // Bound the tangents so each curve stays within the two values it joins.
  for (const [i, slope] of slopes.entries()) {
    if (!slope) {
      tangents[i] = tangents[i + 1] = 0;
      continue;
    }
    const length = Math.hypot(tangents[i] / slope, tangents[i + 1] / slope);
    if (length > 3) {
      tangents[i] *= 3 / length;
      tangents[i + 1] *= 3 / length;
    }
  }

  return points
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [fromX, fromY] = points[i - 1];
      const step = (x - fromX) / 3;
      return `C${fromX + step} ${fromY + step * tangents[i - 1]} ${x - step} ${y - step * tangents[i]} ${x} ${y}`;
    })
    .join(' ');
}

export function trendMarkup({
  key,
  title,
  period,
  width,
  series,
  rows,
  selected,
  picker,
  format,
  historyEnd = rows.length - 1,
  todayIndex = -1,
  footer = '',
}) {
  const id = 'trend-' + key;
  const top = 12;
  const bottom = 151;
  const height = bottom + 26;
  const left = 43;
  const right = width - 22;
  const last = rows.length - 1;
  const x = (i) => left + (i / last) * (right - left);
  const values = rows.flatMap((row) => row.values);
  const low = Math.min(0, ...values);
  const high = Math.max(0, ...values);
  const y = (value) => bottom - ((value - low) / (high - low || 1)) * (bottom - top);
  const projectionX = historyEnd < 0 ? 0 : historyEnd >= last ? width : x(historyEnd);
  const current = rows[selected];
  const note = current.note || '';
  const hasNotes = rows.some((row) => row.note);
  const signature =
    rows.map((row) => row.id + ':' + row.values.join(',')).join(';') + '/' + historyEnd;
  const paths = series.map((_, index) =>
    smoothPath(rows.map((row, i) => [x(i), y(row.values[index])])),
  );
  const grid = (high === low ? [0] : low < 0 ? [low, 0, high] : [0, high / 2, high])
    .filter((value, i, all) => all.indexOf(value) === i)
    .map(
      (value) =>
        `<path class='trend-grid${value === 0 ? ' trend-zero' : ''}' d='M${left} ${y(value)}H${right}'/><text class='tx' x='${left - 6}' y='${y(value) + 4}' text-anchor='end'>${axisAmount(value)}</text>`,
    )
    .join('');
  const tickStep = Math.ceil(last / (width < 440 ? 4 : 7));
  const ticks = rows
    .map((row, i) => {
      if (i < last && (i % tickStep || ((last - i) * (right - left)) / last < 33)) return '';
      return `<text class='tx' x='${x(i)}' y='${bottom + 19}' text-anchor='middle'>${row.label}</text>`;
    })
    .join('');
  const reads = series
    .map(
      (
        { label, tone },
        i,
      ) => `<button type='button' class='trend-read' data-trend-read='${i}' data-tone='${tone}' aria-pressed='false'>
    <span class='trend-read-label'>${label}</span>
    <strong>${format(current.values[i])}</strong>
  </button>`,
    )
    .join('');
  const fills = series
    .map(({ tone, projected }, i) => {
      const area = `${paths[i]} L${x(last)} ${y(0)} H${x(0)} Z`;
      const fill = `fill='url(#${id}-fill-${i})'`;
      return `<g class='trend-area-series' data-trend-series='${i}' data-tone='${tone}'>
        <path d='${area}' ${fill} ${projected ? `clip-path='url(#${id}-history)'` : ''}/>
        ${projected && historyEnd < last ? `<path class='trend-area-future' d='${area}' ${fill} clip-path='url(#${id}-future)'/>` : ''}
      </g>`;
    })
    .join('');
  const traces = series
    .map(({ tone, projected }, i) => {
      const d = paths[i];
      return `<g class='trend-trace' data-trend-series='${i}' data-tone='${tone}'>
      <path d='${d}' ${projected ? `clip-path='url(#${id}-history)'` : ''} />
      ${projected && historyEnd < last ? `<path class='trend-future' d='${d}' clip-path='url(#${id}-future)'/>` : ''}
    </g>`;
    })
    .join('');
  const markers = series
    .map(
      ({ tone }, i) =>
        `<circle class='trend-marker' data-trend-series='${i}' data-tone='${tone}' cx='${x(selected)}' cy='${y(current.values[i])}' r='4'/>`,
    )
    .join('');
  const options = rows
    .map(
      (row, i) =>
        `<option value='${row.id}' data-x='${x(i)}' data-y='${row.values.map(y).join(',')}' data-values='${row.values.map(format).join('|')}' data-note='${row.note || ''}' ${i === selected ? 'selected' : ''}>${row.caption || row.label}</option>`,
    )
    .join('');
  const summary = series.map(({ label }, i) => label + ' ' + format(current.values[i])).join(' · ');
  return `<section class='sec trend' data-trend='${key}' data-series='${signature}' aria-labelledby='${id}-title'>
    <header class='trend-head'>
      <div><h3 id='${id}-title'>${title}</h3><p class='trend-period'>${period}</p></div>
      <div class='trend-picker'><span aria-hidden='true'>${picker}</span><select data-date-filter='${id}' aria-label='Filtrar ${picker.toLowerCase()}' aria-describedby='${id}-details'>${options}</select></div>
    </header>
    <div class='trend-reads' role='group' aria-label='Destacar série do gráfico'>${reads}</div>
    <div class='trend-plot' aria-hidden='true'>
      <div class='trend-sample'><span class='trend-date'>${current.caption || current.label}</span>${hasNotes ? `<span class='trend-note'>${note}</span>` : ''}</div>
      <svg class='chart' viewBox='0 0 ${width} ${height}'>
        <defs>
          <clipPath id='${id}-reveal'><rect class='trend-reveal' width='${width}' height='${height}'/></clipPath>
          <clipPath id='${id}-history'><rect width='${projectionX}' height='${height}'/></clipPath>
          <clipPath id='${id}-future'><rect x='${projectionX}' width='${width - projectionX}' height='${height}'/></clipPath>
          ${series.map(({ tone }, i) => `<linearGradient id='${id}-fill-${i}' data-tone='${tone}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='var(--series-color)' stop-opacity='.42'/><stop offset='1' stop-color='var(--series-color)' stop-opacity='.12'/></linearGradient>`).join('')}
        </defs>
        ${grid}
        ${todayIndex >= 0 ? `<path class='trend-today' d='M${x(todayIndex)} ${top}V${bottom}'/>` : ''}
        <path class='trend-cursor' d='M${x(selected)} ${top}V${bottom}' data-top='${top}' data-bottom='${bottom}'/>
        <g clip-path='url(#${id}-reveal)'>${fills}${traces}</g>
        ${markers}${ticks}
      </svg>
    </div>
    <span class='trend-reader' id='${id}-details'>${current.caption || current.label} · ${summary}${note ? ' · ' + note : ''}</span>
    ${historyEnd < last && series.some(({ projected }) => projected) ? `<p class='trend-projection'>Tracejado: valores previstos</p>` : ''}
    ${footer}
  </section>`;
}

export function mountTrends(root, previous, onPick) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const trend of root.querySelectorAll('[data-trend]')) {
    const { trend: key, series } = trend.dataset;
    const plot = trend.querySelector('.trend-plot');
    const svg = plot.querySelector('svg');
    const markers = svg.querySelectorAll('.trend-marker');
    const cursor = svg.querySelector('.trend-cursor');
    const sampleDate = plot.querySelector('.trend-date');
    const sampleNote = plot.querySelector('.trend-note');
    const reads = Array.from(trend.querySelectorAll('[data-trend-read]'));
    const activeSeries = trend.querySelectorAll('[data-trend-series]');
    const picker = trend.querySelector('select');
    const options = Array.from(picker.options);
    const { width } = svg.viewBox.baseVal;
    const { top, bottom } = cursor.dataset;
    let active = picker.selectedIndex;

    function paint(index) {
      if (active === index) return;
      active = index;
      const option = options[index];
      const { x, y, values, note } = option.dataset;
      const coords = y.split(',');
      const amounts = values.split('|');
      for (const [i, marker] of markers.entries()) {
        marker.setAttribute('cx', x);
        marker.setAttribute('cy', coords[i]);
        reads[i].querySelector('strong').textContent = amounts[i];
      }
      cursor.setAttribute('d', `M${x} ${top}V${bottom}`);
      sampleDate.textContent = option.textContent;
      if (sampleNote) sampleNote.textContent = note;
    }

    function highlight(index) {
      trend.dataset.focus = index;
      for (const button of reads) {
        button.setAttribute('aria-pressed', button.dataset.trendRead === index);
      }
      for (const trace of activeSeries) {
        trace.classList.toggle('is-muted', index !== '' && trace.dataset.trendSeries !== index);
      }
    }

    function nearest(event) {
      const bounds = svg.getBoundingClientRect();
      const last = options.length - 1;
      const firstX = Number(options[0].dataset.x);
      const lastX = Number(options[last].dataset.x);
      const x = ((event.clientX - bounds.left) / bounds.width) * width;
      const index = Math.round(((x - firstX) / (lastX - firstX)) * last);
      return Math.min(last, Math.max(0, index));
    }

    const preview = (event) => paint(nearest(event));
    svg.addEventListener('pointermove', preview);
    svg.addEventListener('pointerdown', preview);
    svg.addEventListener('pointerleave', () => paint(picker.selectedIndex));
    svg.addEventListener('pointercancel', () => paint(picker.selectedIndex));
    svg.addEventListener('click', (event) => {
      const index = nearest(event);
      if (index !== picker.selectedIndex) onPick(key, options[index].value);
    });
    picker.addEventListener('change', () => {
      onPick(key, picker.value);
    });
    for (const button of reads) {
      button.addEventListener('click', () => {
        const index = button.dataset.trendRead;
        highlight(trend.dataset.focus === index ? '' : index);
      });
    }

    const before = previous.get(key);
    highlight(before?.focus || '');
    if (!reduced && before?.series !== series) trend.classList.add('trend-draw');
  }
}
