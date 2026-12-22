// Home screen. Reviews are the last section on purpose.

function shelfHtml(title, cards) {
  const content = cards.length ? `<div class="shelf grid">${cards.join('')}</div>` : `<p>${t('empty')}</p>`;
  return `<h2>${t(title)}</h2>${content}`;
}

const reviewHtml = (item) => `<button class="review" data-id="${escapeHtml(item.id)}">
  ${coverHtml(item)}
  <span><b>${escapeHtml(item.title)}</b><span class="tag">${t(item.category)}</span>
  <span class="stars">${stars(item.rating)}</span><span class="review-text">${escapeHtml(item.review)}</span></span>
</button>`;

function renderHome({ media, files }) {
  const recent = (category) => media
    .filter((item) => item.category === category && lastDate(item))
    .sort((a, b) => lastDate(b).localeCompare(lastDate(a)))
    .slice(0, 12);
  const reading = media.filter((item) => item.category === 'books'
    && (Number(item.progress) || 0) < 100
    && getDiary(item).some((entry) => entry.start && !entry.end));
  const favorites = [
    ...media.filter((item) => item.favorite).map((item) => cardHtml(item, true)),
    ...files.filter((file) => file.favorite).map(fileCardHtml),
  ];
  const reviews = media.filter((item) => item.review || item.rating);
  const toCards = (list) => list.map((item) => cardHtml(item, true));

  return `<div class="banner"><h1>Florarium</h1><p>${t('total')}: ${media.length} · ${t('totalFiles')}: ${files.length}</p></div>
    ${shelfHtml('favorites', favorites)}
    ${shelfHtml('reading', toCards(reading))}
    ${shelfHtml('watched', toCards(recent('movies')))}
    ${shelfHtml('played', toCards(recent('games')))}
    <h2>${t('reviews')}</h2>
    ${reviews.length ? reviews.map(reviewHtml).join('') : `<p>${t('empty')}</p>`}`;
}
