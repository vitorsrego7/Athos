let activeMenu;
let menuId = 0;

export function closeDateFilter() {
  if (!activeMenu) return;
  const { trigger, list } = activeMenu;
  trigger.setAttribute('aria-expanded', 'false');
  trigger.removeAttribute('aria-activedescendant');
  list.remove();
  activeMenu = undefined;
  return trigger.dataset.filterTrigger;
}

export function focusDateFilter(root, key, options) {
  const trigger = [...root.querySelectorAll('[data-filter-trigger]')].find(
    (button) => button.dataset.filterTrigger === key,
  );
  trigger?.focus(options);
  return trigger;
}

function positionMenu() {
  if (!activeMenu) return;
  const { trigger, list } = activeMenu;
  const rect = trigger.getBoundingClientRect();
  const viewport = window.visualViewport;
  const leftEdge = viewport?.offsetLeft ?? 0;
  const topEdge = viewport?.offsetTop ?? 0;
  const width = viewport?.width ?? document.documentElement.clientWidth;
  const height = viewport?.height ?? document.documentElement.clientHeight;
  if (rect.bottom <= topEdge || rect.top >= topEdge + height) {
    closeDateFilter();
    return;
  }
  const gap = 6;
  const margin = 10;
  const below = topEdge + height - rect.bottom - margin - gap;
  const above = rect.top - topEdge - margin - gap;
  const up = below < 220 && above > below;
  const menuWidth = Math.min(width - 2 * margin, Math.max(rect.width, 200));
  list.style.width = menuWidth + 'px';
  list.style.left =
    Math.max(leftEdge + margin, Math.min(rect.left, leftEdge + width - menuWidth - margin)) + 'px';
  list.style.maxHeight = Math.max(0, Math.min(300, up ? above : below)) + 'px';
  list.style.top = (up ? rect.top - gap - list.offsetHeight : rect.bottom + gap) + 'px';
}

document.addEventListener('pointerdown', (event) => {
  if (!activeMenu) return;
  const { trigger, list } = activeMenu;
  if (!trigger.contains(event.target) && !list.contains(event.target)) closeDateFilter();
});
document.addEventListener('focusin', (event) => {
  if (activeMenu && event.target !== activeMenu.trigger) closeDateFilter();
});
window.addEventListener('resize', positionMenu);
window.visualViewport?.addEventListener('resize', positionMenu);
document.addEventListener(
  'scroll',
  (event) => {
    if (activeMenu && event.target !== activeMenu.list) positionMenu();
  },
  true,
);

export function mountDateFilters(root, icon) {
  for (const select of root.querySelectorAll('select[data-date-filter]')) {
    const key = select.dataset.dateFilter;
    const label = select.getAttribute('aria-label') || select.title;
    const options = Array.from(select.options);
    const listId = 'date-options-' + ++menuId;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'date-filter';
    trigger.dataset.filterTrigger = key;
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-controls', listId);
    trigger.setAttribute('aria-label', label + ': ' + options[select.selectedIndex].textContent);
    const description = select.getAttribute('aria-describedby');
    if (description) trigger.setAttribute('aria-describedby', description);
    trigger.innerHTML = icon('filter', 15) + '<span></span>' + icon('chD', 14);
    trigger.querySelector('span').textContent = options[select.selectedIndex].textContent;
    select.after(trigger);
    select.hidden = true;

    let index = select.selectedIndex;
    let items = [];
    let search = '';
    let lastKey = 0;

    function highlight(next, scroll = true) {
      items[index]?.classList.remove('is-active');
      index = Math.max(0, Math.min(items.length - 1, next));
      const item = items[index];
      item.classList.add('is-active');
      trigger.setAttribute('aria-activedescendant', item.id);
      if (!scroll) return;
      const list = activeMenu.list;
      const itemBox = item.getBoundingClientRect();
      const listBox = list.getBoundingClientRect();
      if (itemBox.top < listBox.top) list.scrollTop -= listBox.top - itemBox.top + 5;
      if (itemBox.bottom > listBox.bottom) list.scrollTop += itemBox.bottom - listBox.bottom + 5;
    }

    function choose(next) {
      const changed = select.selectedIndex !== next;
      closeDateFilter();
      if (changed) {
        select.selectedIndex = next;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
      focusDateFilter(root, key);
    }

    function open() {
      closeDateFilter();
      trigger.focus({ preventScroll: true });
      const list = document.createElement('div');
      list.id = listId;
      list.className = 'date-options';
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-label', label);
      items = options.map((option, i) => {
        const item = document.createElement('div');
        item.className = 'date-option';
        item.id = listId + '-' + i;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', i === select.selectedIndex);
        const text = document.createElement('span');
        text.textContent = option.textContent;
        item.append(text);
        if (i === select.selectedIndex) item.insertAdjacentHTML('beforeend', icon('tick', 15));
        item.addEventListener('pointermove', (event) => {
          if (event.pointerType !== 'touch' && i !== index) highlight(i, false);
        });
        item.addEventListener('click', () => choose(i));
        return item;
      });
      list.addEventListener('mousedown', (event) => {
        if (event.target.closest('.date-option')) event.preventDefault();
      });
      list.append(...items);
      root.append(list);
      activeMenu = { trigger, list };
      trigger.setAttribute('aria-expanded', 'true');
      positionMenu();
      if (!activeMenu) return;
      highlight(select.selectedIndex, false);
      const selected = items[index];
      const visible = Math.max(1, Math.floor((list.clientHeight - 10) / selected.offsetHeight));
      const first = items[Math.max(0, index - Math.floor(visible / 2))];
      list.scrollTop = first.offsetTop - items[0].offsetTop;
    }

    trigger.addEventListener('click', () => {
      if (activeMenu?.trigger === trigger) closeDateFilter();
      else open();
    });
    trigger.addEventListener('keydown', (event) => {
      const { key } = event;
      const opened = activeMenu?.trigger === trigger;
      if (key === 'Tab') {
        if (opened) closeDateFilter();
        return;
      }
      if (key === 'Escape' && opened) closeDateFilter();
      else if (key === 'ArrowDown' || key === 'ArrowUp') {
        if (!opened) open();
        else highlight(index + (key === 'ArrowDown' ? 1 : -1));
      } else if (opened && (key === 'Home' || key === 'End')) {
        highlight(key === 'Home' ? 0 : items.length - 1);
      } else if (opened && (key === 'Enter' || key === ' ')) choose(index);
      else if (opened && key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
        const now = performance.now();
        search = (now - lastKey < 650 ? search : '') + key.toLocaleLowerCase('pt-BR');
        lastKey = now;
        const match = options.findIndex((option) =>
          option.textContent.toLocaleLowerCase('pt-BR').startsWith(search),
        );
        if (match >= 0) highlight(match);
      } else return;
      event.preventDefault();
    });
  }
}
