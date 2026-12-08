const filters = document.querySelectorAll('[data-filter]');
const papers = document.querySelectorAll('.publication');
const count = document.querySelector('#publication-count');

for (const button of filters) {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    let visible = 0;
    for (const paper of papers) {
      const matches = filter === 'all' || (filter === 'first' && paper.dataset.first === 'true') || (filter === 'recent' && Number(paper.dataset.year) >= 2026);
      paper.hidden = !matches;
      if (matches) visible += 1;
    }
    for (const item of filters) {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    }
    count.textContent = `${visible} ${visible === 1 ? 'paper' : 'papers'}`;
  });
}
