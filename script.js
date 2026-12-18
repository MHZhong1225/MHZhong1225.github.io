'use strict';

const one = (selector, base = document) => base.querySelector(selector);
const all = (selector, base = document) => [...base.querySelectorAll(selector)];
const menu = one('.menu');
const navigation = one('.navigation');
function toggleMenu(open) {
  navigation.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open ? 'Close menu' : 'Open menu');
}
menu.addEventListener('click',() => toggleMenu(!navigation.classList.contains('open')));
document.addEventListener('click',event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin',event => {
  if (!one('header').contains(event.target)) toggleMenu(false);
});
const navItems = all('a', navigation).map(link => [link,one(link.hash)]);
let pending = false;
function updateNav() {
  pending = false;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  const threshold = one('header').offsetHeight + 58;
  const current = atEnd ? navItems.at(-1) : navItems.filter(([,section]) => section.getBoundingClientRect().top <= threshold).at(-1) || navItems[0];
  navItems.forEach(([link]) => {
    if (current[0] === link) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function scheduleUpdate() {
  if (!pending) requestAnimationFrame(updateNav);
  pending = true;
}
window.addEventListener('scroll',scheduleUpdate,{passive:true});
window.addEventListener('resize',scheduleUpdate);
window.addEventListener('load',updateNav);
updateNav();

const papers = all('.paper');
const filters = all('[data-filter]');
function filterPapers(topic) {
  let count = 0;
  papers.forEach(paper => {
    paper.hidden = topic !== 'all' && paper.dataset.category !== topic;
    if (!paper.hidden) count++;
  });
  filters.forEach(filter => filter.setAttribute('aria-pressed',String(filter.dataset.filter === topic)));
  one('.count').textContent = count + ' first-author ' + (count === 1 ? 'paper' : 'papers');
  scheduleUpdate();
}
filters.forEach(filter => filter.addEventListener('click',() => filterPapers(filter.dataset.filter)));
const paperForHash = hash => papers.find(p => '#' + p.id === hash);
all('a[href^="#"]').forEach(link => link.addEventListener('click',() => {
  if (paperForHash(link.hash)?.hidden) filterPapers('all');
}));
window.addEventListener('hashchange',() => {
  const paper = paperForHash(location.hash);
  if (paper?.hidden) {
    filterPapers('all');
    paper.scrollIntoView();
  }
});

all('dialog').forEach(dialog => {
  one('.close',dialog).addEventListener('click',() => dialog.close());
  dialog.addEventListener('click',event => {
    const area = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < area.left || event.clientX > area.right || event.clientY < area.top || event.clientY > area.bottom)) dialog.close();
  });
});
const view = one('#image-view');
const image = one('img',view);
const zoom = one('.zoom',view);
function setZoom(zoomed) {
  view.classList.toggle('zoomed',zoomed);
  zoom.textContent = zoomed ? 'Zoom out' : 'Zoom in';
  one('.image-scroll',view).scrollTo(0,0);
}
[zoom,image].forEach(el => el.addEventListener('click',() => setZoom(!view.classList.contains('zoomed'))));
view.addEventListener('close',() => {
  image.removeAttribute('src');
  setZoom(false);
});

const citation = one('#citation');
const citationText = one('pre',citation);
const citationStatus = one('[role=status]',citation);
const formats = all('[data-type]');
let selectedPaper;
function showCitation(type) {
  citationText.textContent = one('template.' + type,selectedPaper).content.textContent;
  citationText.scrollTop = 0;
  citationStatus.textContent = '';
  formats.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.type === type)));
}
formats.forEach(button => button.addEventListener('click',() => showCitation(button.dataset.type)));
one('#copy').addEventListener('click',async () => {
  try {
    await navigator.clipboard.writeText(citationText.textContent);
    citationStatus.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(citationText);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    citationStatus.textContent = 'Text selected. Use your device’s Copy command.';
  }
});

for (const paper of papers) {
  const overview = one('.overview',paper);
  const description = one('.description',paper);
  overview.addEventListener('click',() => {
    description.hidden = !description.hidden;
    overview.setAttribute('aria-expanded',String(!description.hidden));
    one('span',overview).textContent = description.hidden ? 'Overview' : 'Hide overview';
  });
  one('.cite',paper).addEventListener('click',() => {
    selectedPaper = paper;
    showCitation('bib');
    citation.showModal();
  });
  const diagram = one('.pub-figure-image',paper);
  diagram.addEventListener('click',event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || typeof view.showModal !== 'function') return;
    event.preventDefault();
    image.alt = one('img',diagram).alt;
    image.src = diagram.href;
    one('.original',view).href = diagram.href;
    one('#figure-heading',view).textContent = image.alt.split(':')[0].replace(/^Complete /,'');
    view.showModal();
  });
}

