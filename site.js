function searchWords(text) {
  return text.normalize('NFKD').replace(/\p{M}/gu, '')
    .toLocaleLowerCase('en-CA').match(/[\p{L}\p{N}]+/gu) ?? [];
}

for (const section of document.querySelectorAll('[data-filter-area]')) {
  const buttons = [...section.querySelectorAll('[data-filter]')];
  const items = [...section.querySelectorAll('[data-topics]')];
  const search = section.querySelector('[data-search]');
  const kind = section.querySelector('[data-kind-filter]');
  const entries = items.map(item => ({
    item,
    topics: item.dataset.topics.split(' '),
    kinds: item.dataset.kind?.split(' ') ?? [],
    text: search ? searchWords([...item.querySelectorAll('.pub-year, .pub-source, h3, .pub-authors, .pub-links a')]
      .map(field => field.textContent).join(' ')) : [],
  }));
  const count = section.querySelector('[data-count]');
  const empty = section.querySelector('[data-empty]');
  let activeTopic = 'all';

  function updateResults() {
    const words = searchWords(search?.value ?? '');
    let visibleCount = 0;
    for (const { item, topics, kinds, text } of entries) {
      const matchesTopic = activeTopic === 'all' || topics.includes(activeTopic);
      const matchesSearch = words.every(word => text.some(term => term.includes(word)));
      const matchesKind = !kind || kind.value === 'all' || kinds.includes(kind.value);
      item.hidden = !(matchesTopic && matchesSearch && matchesKind);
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
  kind?.addEventListener('change', updateResults);
  section.querySelector('[data-reset]')?.addEventListener('click', () => {
    search.value = '';
    if (kind) kind.value = 'all';
    search.focus();
    selectTopic('all');
  });
  updateResults();
  section.querySelector('.filter-bar').hidden = false;
  count.hidden = false;
}
