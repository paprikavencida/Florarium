// Favorite media and files.

function renderFavorites({ media, files }) {
  const favoriteMedia = media.filter((item) => item.favorite);
  const favoriteFiles = files.filter((file) => file.favorite);
  return `<h1>${t('favorites')}</h1>
    ${shelfHtml('collections', favoriteMedia.map((item) => cardHtml(item, true)))}
    ${shelfHtml('files', favoriteFiles.map(fileCardHtml))}`;
}
