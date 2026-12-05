const filters = document.querySelector('#filters');
const cards = [...document.querySelectorAll('[data-category]')];
const feedback = document.querySelector('#filter-status');

filters.hidden = false;
filters.addEventListener('click', (event) => {
  const selected = event.target.closest('button[data-filter]');
  if (!selected) return;

  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  const category = selected.dataset.filter;
  for (const card of cards) {
    card.hidden = category !== 'Todos' && card.dataset.category !== category;
  }
  const count = cards.filter((card) => !card.hidden).length;
  feedback.textContent = count === 1 ? '1 projeto exibido.' : `${count} projetos exibidos.`;
});
