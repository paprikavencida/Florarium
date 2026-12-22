// Chooses the search provider and downloads covers. A cover that cannot be downloaded stays as a link.

const PROVIDERS = {
  books: { search: async (q) => {
    try {
      const results = await searchBooks(q);
      if (results.length) return results;
    } catch {
    }
    return searchOpenLibrary(q);
  } },
  music: { search: searchAlbums },
  games: { search: searchGames, key: "rawgKey" },
  movie: { search: (q) => searchTmdb("movie", q), key: "tmdbKey" },
  tv: { search: (q) => prefs.tmdbKey ? searchTmdb("tv", q) : searchTvMaze(q) }
};

async function downloadCover(url) {
  try {
    const response = await fetch(url);
    const blob = response.ok ? await response.blob() : null;
    return blob?.type.startsWith("image/") ? blob : null;
  } catch {
    return null;
  }
}
