// CD and vinyl search. Each word may match title or artist; a rejected request is retried once.

function buildAlbumQuery(text) {
  return text.split(/\s+/).map((word) => word.replace(/[+\-&|!(){}\[\]^"~*?:\\\/]/g, "")).filter(Boolean).map((word) => `(release:"${word}" OR artist:"${word}")`).join(" AND ");
}

async function searchAlbums(text) {
  const url = `https://musicbrainz.org/ws/2/release?fmt=json&limit=15&query=${encodeURIComponent(buildAlbumQuery(text))}`;
  let data;
  try {
    data = await getJson(url);
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    data = await getJson(url);
  }
  return data.releases.map((r) => ({
    title: r.title,
    artist: r["artist-credit"]?.map((a) => a.name).join(", "),
    year: r.date?.slice(0, 4),
    label: r["label-info"]?.[0]?.label?.name,
    coverUrl: `https://coverartarchive.org/${r["release-group"] ? `release-group/${r["release-group"].id}` : `release/${r.id}`}/front-250`
  }));
}
