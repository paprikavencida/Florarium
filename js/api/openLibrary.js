// Book search fallback.

async function searchOpenLibrary(query) {
  const data = await getJson(`https://openlibrary.org/search.json?limit=10&fields=title,author_name,first_publish_year,cover_i&q=${encodeURIComponent(query)}`);
  return data.docs.map((d) => ({
    title: d.title,
    author: d.author_name?.join(", "),
    published: d.first_publish_year,
    coverUrl: d.cover_i && `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`
  }));
}
