function searchWords(text) {
  return text.normalize('NFKD').replace(/\p{M}/gu, '')
    .toLocaleLowerCase('en-CA').match(/[\p{L}\p{N}]+/gu) ?? [];
}

for (const section of document.querySelectorAll('[data-filter-area]')) {
  const buttons = [...section.querySelectorAll('[data-filter]')];
  const items = [...section.querySelectorAll('[data-topics]')];
  const search = section.querySelector('[data-search]');
  const entries = items.map(item => ({
    item,
    topics: item.dataset.topics.split(' '),
    text: search ? searchWords([...item.querySelectorAll('.pub-year, .pub-source, h3, .pub-authors')]
      .map(field => field.textContent).join(' ')) : [],
  }));
  const count = section.querySelector('[data-count]');
  const empty = section.querySelector('[data-empty]');
  let activeTopic = 'all';

  function updateResults() {
    const words = searchWords(search?.value ?? '');
    let visibleCount = 0;
    for (const { item, topics, text } of entries) {
      const matchesTopic = activeTopic === 'all' || topics.includes(activeTopic);
      const matchesSearch = words.every(word => text.some(term => term.includes(word)));
      item.hidden = !(matchesTopic && matchesSearch);
      if (!item.hidden) visibleCount += 1;
    }
    const noun = visibleCount === 1 ? count.dataset.singular : count.dataset.plural;
    count.textContent = `${visibleCount} ${noun}`;
    empty.hidden = visibleCount !== 0;
  }

  function selectTopic(topic) {
    activeTopic = topic;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === topic));
    }
    updateResults();
  }

  for (const button of buttons) {
    button.addEventListener('click', () => selectTopic(button.dataset.filter));
  }

  search?.addEventListener('input', updateResults);
  section.querySelector('[data-reset]')?.addEventListener('click', () => {
    search.value = '';
    search.focus();
    selectTopic('all');
  });
  updateResults();
  section.querySelector('.filter-bar').hidden = false;
  count.hidden = false;
}

const originalProse = [...document.querySelectorAll([
  '.hero-summary',
  '.section-head > p',
  '.area-card p',
  '.project-card p:not(.tag):not(:has(cite))',
  '.career-list div > p',
  '.background-note',
  '.methods-intro p',
  '.method-list p',
].join(', '))];
const copyStatus = document.querySelector('.copy-status');
let copyStatusTimer;

document.addEventListener('copy', (event) => {
  if (event.target instanceof Element && event.target.closest('input, textarea, [contenteditable]')) return;

  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return;

  for (let index = 0; index < selection.rangeCount; index += 1) {
    const range = selection.getRangeAt(index);
    if (!originalProse.some(paragraph => range.intersectsNode(paragraph))) continue;

    event.preventDefault();
    copyStatus.textContent = 'Please request permission before republishing original site text.';
    window.clearTimeout(copyStatusTimer);
    copyStatusTimer = window.setTimeout(() => {
      copyStatus.textContent = '';
    }, 5000);
    break;
  }
});
