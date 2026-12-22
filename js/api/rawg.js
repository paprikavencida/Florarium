// Game search.

async function searchGames(query) {
  const key = encodeURIComponent(prefs.rawgKey);
  const data = await getJson(`https://api.rawg.io/api/games?key=${key}&page_size=10&search=${encodeURIComponent(query)}`);
  return data.results.map((g) => ({
    rawgId: g.id,
    title: g.name,
    published: g.released,
    platform: g.platforms?.map((p) => p.platform.name).join(", "),
    coverUrl: g.background_image
  }));
}

async function gameDescription(id) {
  return (await getJson(`https://api.rawg.io/api/games/${id}?key=${encodeURIComponent(prefs.rawgKey)}`)).description_raw;
}
