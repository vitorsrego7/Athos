export function trendMarkup({
  key,
  seriesKey,
  title,
  period,
  amount,
  formatted,
  width,
  height,
  chart,
  points,
  selected,
  bottom,
  picker,
  footer,
}) {
  const current = points[selected];
  const id = 'trend-' + key;
  const position = (point) =>
    `--trend-x:${(point.x / width) * 100}%;--trend-y:${(point.y / height) * 100}%;`;
  return `<section class='sec trend' data-trend='${key}' data-series='${seriesKey}' aria-labelledby='${id}-title'>
    <header class='trend-head'>
      <div><h3 id='${id}-title'>${title}</h3><p class='trend-period'>${period}</p></div>
      <label class='trend-picker'>${picker}
        <select aria-describedby='${id}-details'>
          ${points.map((point, index) => `<option value='${point.id}' data-x='${point.x}' data-y='${point.y}' data-amount='${point.amount}' data-detail='${point.detail || ''}' ${index === selected ? 'selected' : ''}>${point.label}</option>`).join('')}
        </select>
      </label>
    </header>
    <strong class='trend-total' data-amount='${amount}'>${formatted}</strong>
    <div class='trend-plot' style='${position(current)}' aria-hidden='true'>
      <svg class='chart' viewBox='0 0 ${width} ${height}'>
        <defs>
          <linearGradient id='${id}-shade' x2='0' y2='1'>
            <stop offset='0' stop-color='var(--trend-line)' stop-opacity='.33'/>
            <stop offset='1' stop-color='var(--trend-line)' stop-opacity='0'/>
          </linearGradient>
          <clipPath id='${id}-reveal'><rect class='trend-reveal' width='${width}' height='${height}'/></clipPath>
        </defs>
        ${chart(id)}
        <path class='trend-cursor' d='M${current.x} ${current.y}V${bottom}' data-bottom='${bottom}'/>
        <circle class='trend-marker' cx='${current.x}' cy='${current.y}' r='4'/>
      </svg>
      <div class='trend-tooltip'>
        <small class='trend-date'>${current.label}</small>
        <b>${current.amount}</b><small class='trend-breakdown'>${current.detail || ''}</small>
      </div>
    </div>
    <span class='trend-reader' id='${id}-details' aria-live='polite'>${current.label} · ${current.amount}${current.detail ? ' · ' + current.detail : ''}</span>
    ${footer}
  </section>`;
}

function animateAmount(element, format) {
  const amount = Number(element.dataset.amount);
  if (!amount) return;
  const start = performance.now();
  function frame(now) {
    if (!element.isConnected) return;
    const progress = Math.min(1, (now - start) / 550);
    element.textContent = format(amount * (1 - (1 - progress) ** 3));
    if (progress < 1) requestAnimationFrame(frame);
  }
  element.textContent = format(0);
  requestAnimationFrame(frame);
}

export function mountTrends(root, previous, format, onPick) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const trend of root.querySelectorAll('[data-trend]')) {
    const { trend: key, series } = trend.dataset;
    const plot = trend.querySelector('.trend-plot');
    const svg = plot.querySelector('svg');
    const marker = svg.querySelector('.trend-marker');
    const cursor = svg.querySelector('.trend-cursor');
    const tooltipDate = plot.querySelector('.trend-date');
    const tooltipAmount = plot.querySelector('.trend-tooltip b');
    const tooltipDetail = plot.querySelector('.trend-breakdown');
    const picker = trend.querySelector('select');
    const options = Array.from(picker.options);
    const { width, height } = svg.viewBox.baseVal;
    let active = picker.selectedIndex;

    function paint(index) {
      if (active === index) return;
      active = index;
      const option = options[index];
      const { x, y, amount, detail } = option.dataset;
      marker.setAttribute('cx', x);
      marker.setAttribute('cy', y);
      cursor.setAttribute('d', `M${x} ${y}V${cursor.dataset.bottom}`);
      plot.style.setProperty('--trend-x', (Number(x) / width) * 100 + '%');
      plot.style.setProperty('--trend-y', (Number(y) / height) * 100 + '%');
      tooltipDate.textContent = option.textContent;
      tooltipAmount.textContent = amount;
      tooltipDetail.textContent = detail;
    }

    function nearest(event) {
      const bounds = svg.getBoundingClientRect();
      const last = options.length - 1;
      const firstX = Number(options[0].dataset.x);
      const lastX = Number(options[last].dataset.x);
      const x = ((event.clientX - bounds.left) / bounds.width) * width;
      const index = Math.round(((x - firstX) / (lastX - firstX)) * last);
      return last ? Math.min(last, Math.max(0, index)) : 0;
    }

    const preview = (event) => paint(nearest(event));
    plot.addEventListener('pointermove', preview);
    plot.addEventListener('pointerdown', preview);
    plot.addEventListener('pointerleave', () => paint(picker.selectedIndex));
    plot.addEventListener('pointercancel', () => paint(picker.selectedIndex));
    plot.addEventListener('click', (event) => {
      const index = nearest(event);
      if (index !== picker.selectedIndex) onPick(key, options[index].value);
    });
    picker.addEventListener('change', () => {
      onPick(key, picker.value);
      root.querySelector(`[data-trend='${key}'] select`)?.focus({ preventScroll: true });
    });

    if (!reduced && previous.get(key) !== series) {
      trend.classList.add('trend-draw');
      animateAmount(trend.querySelector('.trend-total'), format);
    }
  }
}
