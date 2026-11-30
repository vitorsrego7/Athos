import './wallet.css';

const pageSize = 3;

export function walletMarkup(cards, period, filterButton = '') {
  if (!cards.length) return '';
  return `<section class='sec wallet' data-wallet>
    <h3>Carteira <span class='mut'>· ${period}</span>${filterButton}</h3>
    <div class='wallet-body'>
      <div class='wallet-total' aria-hidden='true'></div>
      <p class='wallet-caption mut'></p>
      <span class='wallet-announcement' role='status'></span>
      <div class='wallet-stack'>
        ${cards
          .map(
            (
              { name, total },
              i,
            ) => `<button type='button' class='wallet-card' data-wallet-card='${i}' data-name='${name}' data-total='${total}' aria-label='Selecionar cartão ${name}'>
          <span class='wallet-name'>${name}</span>
          <span class='wallet-chip' aria-hidden='true'></span>
          <span class='wallet-card-label'>Crédito</span>
        </button>`,
          )
          .join('')}
      </div>
      <button type='button' class='wallet-details' data-wallet-details aria-controls='wallet-invoices' aria-expanded='false'>
        Detalhes da fatura <span aria-hidden='true' class='wallet-chevron'>⌄</span>
      </button>
      <div class='wallet-panel' id='wallet-invoices' aria-hidden='true'>
        <div>
          ${cards
            .map(
              ({ invoices }, i) => `<ul class='wallet-invoices' data-wallet-invoices='${i}' hidden>
            ${invoices.length ? invoices.map(({ date, status, value }) => `<li><span>${date} · ${status}</span><strong>${value}</strong></li>`).join('') : '<li>Sem fatura neste mês.</li>'}
          </ul>`,
            )
            .join('')}
        </div>
      </div>
      ${
        cards.length > pageSize
          ? `<div class='wallet-pager'>
        <button type='button' data-wallet-page='-1'>Anteriores</button>
        <span data-wallet-page-label></span>
        <button type='button' data-wallet-page='1'>Próximos</button>
      </div>`
          : ''
      }
    </div>
  </section>`;
}

function showTotal(element, previous, total, animate) {
  element.textContent = total;
  if (!animate || previous === total || !element.animate) return;
  const previousDigits = previous.replace(/\D/g, '');
  const characters = Array.from(total);
  const digitCount = total.replace(/\D/g, '').length;
  let digitIndex = 0;

  element.replaceChildren(
    ...characters.map((char) => {
      if (!/\d/.test(char)) return document.createTextNode(char);

      const index = digitIndex++;
      const before = Number(previousDigits.at(index - digitCount) ?? char);
      const after = Number(char);
      if (before === after) return document.createTextNode(char);

      const column = document.createElement('span');
      column.className = 'wallet-digit';
      const strip = document.createElement('span');
      column.append(strip);
      const forward = (after - before + 10) % 10;
      const steps = forward <= 5 ? forward : forward - 10;
      const first = steps > 0 ? before : after;
      for (let i = 0; i <= Math.abs(steps); i++) {
        const digit = document.createElement('span');
        digit.textContent = (first + i) % 10;
        strip.append(digit);
      }
      const shifted = `translateY(${-Math.abs(steps) * 100}%)`;
      strip.animate(
        steps > 0
          ? [
              { transform: 'translateY(0)', filter: 'blur(1.5px)' },
              { transform: shifted, filter: 'none' },
            ]
          : [
              { transform: shifted, filter: 'blur(1.5px)' },
              { transform: 'translateY(0)', filter: 'none' },
            ],
        { duration: 327, delay: index * 19, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'both' },
      );
      return column;
    }),
  );
}

export function mountWallet(wallet) {
  if (!wallet) return;
  const cards = Array.from(wallet.querySelectorAll('[data-wallet-card]'));
  const lists = wallet.querySelectorAll('[data-wallet-invoices]');
  const stack = wallet.querySelector('.wallet-stack');
  const total = wallet.querySelector('.wallet-total');
  const caption = wallet.querySelector('.wallet-caption');
  const announcement = wallet.querySelector('.wallet-announcement');
  const details = wallet.querySelector('[data-wallet-details]');
  const panel = wallet.querySelector('.wallet-panel');
  const previousPage = wallet.querySelector('[data-wallet-page="-1"]');
  const nextPage = wallet.querySelector('[data-wallet-page="1"]');
  const pageLabel = wallet.querySelector('[data-wallet-page-label]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let page = 0;
  let order = [];
  let expanded = false;
  let previousTotal = '';

  function render(animate = false) {
    const front = order.at(-1);
    const { name, total: amount } = cards[front].dataset;
    stack.style.setProperty('--peeks', order.length - 1);
    wallet.dataset.expanded = expanded;
    for (const [i, card] of cards.entries()) {
      const position = order.indexOf(i);
      const active = i === front;
      card.hidden = position < 0;
      card.style.setProperty('--position', position);
      card.dataset.front = active;
      card.setAttribute(
        'aria-label',
        active ? `Detalhes do cartão ${name}` : `Selecionar cartão ${card.dataset.name}`,
      );
      if (active) {
        card.setAttribute('aria-expanded', expanded);
        card.setAttribute('aria-controls', panel.id);
      } else {
        card.removeAttribute('aria-expanded');
        card.removeAttribute('aria-controls');
      }
      lists[i].hidden = !active;
    }
    panel.setAttribute('aria-hidden', !expanded);
    details.setAttribute('aria-expanded', expanded);
    if (amount !== previousTotal) {
      showTotal(total, previousTotal, amount, animate && !reducedMotion.matches);
      previousTotal = amount;
    }
    const label = `Total da fatura de ${name}`;
    if (caption.textContent !== label) caption.textContent = label;
    const message = `${label} · ${amount}`;
    if (announcement.textContent !== message) announcement.textContent = message;
  }

  function showPage() {
    const start = page * pageSize;
    order = cards
      .slice(start, start + pageSize)
      .map((card) => Number(card.dataset.walletCard))
      .reverse();
    expanded = false;
    if (pageLabel) {
      previousPage.disabled = page === 0;
      nextPage.disabled = start + pageSize >= cards.length;
      pageLabel.textContent = `${start + 1}–${start + order.length} de ${cards.length}`;
    }
    render();
  }

  wallet.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.walletPage) {
      page += Number(button.dataset.walletPage);
      showPage();
      if (button.disabled) (button === nextPage ? previousPage : nextPage).focus();
      return;
    }
    if (button === details || Number(button.dataset.walletCard) === order.at(-1)) {
      expanded = !expanded;
    } else if (button.dataset.walletCard !== undefined) {
      const index = Number(button.dataset.walletCard);
      order = order.filter((cardIndex) => cardIndex !== index);
      order.push(index);
    } else {
      return;
    }
    render(true);
  });

  showPage();
}
