// Series search without a key.

async function searchTvMaze(query) {
  const data = await getJson(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`);
  return data.map(({ show }) => ({
    title: show.name,
    year: show.premiered?.slice(0, 4),
    coverUrl: show.image?.medium,
    description: new DOMParser().parseFromString(show.summary || "", "text/html").body.textContent
  }));
}
