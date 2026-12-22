// Movie and series search.

async function searchTmdb(type, query) {
  const isToken = prefs.tmdbKey.startsWith("eyJ");
  const auth = isToken ? "" : `api_key=${encodeURIComponent(prefs.tmdbKey)}&`;
  const data = await getJson(`https://api.themoviedb.org/3/search/${type}?${auth}language=${locale()}&query=${encodeURIComponent(query)}`, isToken ? { headers: { Authorization: `Bearer ${prefs.tmdbKey}` } } : void 0);
  return data.results.slice(0, 10).map((r) => ({
    title: r.title || r.name,
    year: (r.release_date || r.first_air_date || "").slice(0, 4),
    description: r.overview,
    coverUrl: r.poster_path && `https://image.tmdb.org/t/p/w342${r.poster_path}`
  }));
}
