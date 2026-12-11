const operations = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
};

export function createCalculation() {
  let entry = '0';
  let subtotal = 0;
  let operator = '';
  let fresh = false;

  function setResult(value) {
    entry = Number.isFinite(value) ? String(Number(value.toPrecision(12))) : 'Erro';
  }

  return (key) => {
    if (key === 'AC' || entry === 'Erro') {
      entry = '0';
      subtotal = 0;
      operator = '';
      fresh = false;
    }
    if (/^\d$/.test(key) || key === '.') {
      if (fresh) entry = '0';
      fresh = false;
      if (key === '.') {
        if (!entry.includes('.')) entry += '.';
      } else if (entry === '0' || entry === '-0') {
        entry = entry.slice(0, -1) + key;
      } else if (entry.length < 16) {
        entry += key;
      }
    } else if (key === 'Backspace' && !fresh) {
      entry = entry.slice(0, -1);
      if (!entry || entry === '-') entry = '0';
    } else if (key === '±') {
      if (fresh && operator) {
        entry = '0';
        fresh = false;
      }
      entry = entry.startsWith('-') ? entry.slice(1) : '-' + entry;
    } else if (key === '%' && !(fresh && operator)) {
      const percentage = Number(entry) / 100;
      setResult(operator === '+' || operator === '-' ? subtotal * percentage : percentage);
      fresh = !operator;
    } else if (key === '=' || Object.hasOwn(operations, key)) {
      if (operator && !fresh) setResult(operations[operator](subtotal, Number(entry)));
      if (entry === 'Erro') operator = '';
      else if (key !== '=') {
        subtotal = Number(entry);
        operator = key;
      } else {
        operator = '';
      }
      fresh = true;
    }
    return entry.replace('.', ',');
  };
}

const keys = [
  ['AC', 'Limpar'],
  ['±', 'Trocar sinal'],
  ['%', 'Porcentagem'],
  ['/', 'Dividir', '÷'],
  ['7'],
  ['8'],
  ['9'],
  ['*', 'Multiplicar', '×'],
  ['4'],
  ['5'],
  ['6'],
  ['-', 'Subtrair', '−'],
  ['1'],
  ['2'],
  ['3'],
  ['+', 'Somar'],
  ['0'],
  ['.', 'Vírgula', ','],
  ['=', 'Igual'],
];

export function createCalculator(icon, onOpen) {
  const calculate = createCalculation();
  const element = document.createElement('div');
  element.innerHTML = `
    <button type='button' class='fab calculator-fab' aria-label='Calculadora' title='Calculadora' aria-controls='calculator-panel' aria-expanded='false'>${icon('calculator', 22)}</button>
    <section class='mc calculator-panel' id='calculator-panel' aria-labelledby='calculator-title' tabindex='-1' hidden>
      <header class='mh'>${icon('calculator', 16)}<span id='calculator-title'>Calculadora</span><button type='button' class='x calculator-close' aria-label='Fechar calculadora'>${icon('x', 16)}</button></header>
      <div class='calculator-body'>
        <output class='calculator-result' aria-label='Resultado'>0</output>
        <div class='calculator-keys'>${keys.map(([key, label, text]) => `<button type='button' data-calc-key='${key}' aria-label='${label || key}'>${text || key}</button>`).join('')}</div>
      </div>
    </section>`;
  const trigger = element.querySelector('.calculator-fab');
  const panel = element.querySelector('.calculator-panel');
  const display = element.querySelector('output');

  function setOpen(open, restoreFocus = false) {
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      onOpen();
      panel.focus({ preventScroll: true });
    } else if (restoreFocus) {
      trigger.focus({ preventScroll: true });
    }
  }

  trigger.addEventListener('click', () => setOpen(panel.hidden, true));
  panel.addEventListener('click', (event) => {
    if (event.target.closest('.calculator-close')) setOpen(false, true);
    const button = event.target.closest('[data-calc-key]');
    if (button) display.textContent = calculate(button.dataset.calcKey);
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false, true);
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Enter' && event.target.closest('button')) return;
    const key = { Enter: '=', ',': '.', Delete: 'AC' }[event.key] || event.key;
    if (
      !/^\d$/.test(key) &&
      !['.', '%', '=', 'AC', 'Backspace'].includes(key) &&
      !Object.hasOwn(operations, key)
    )
      return;
    event.preventDefault();
    display.textContent = calculate(key);
  });
  return { element, close: () => setOpen(false) };
}
