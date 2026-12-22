// Book search.

async function searchBooks(query) {
  const key = prefs.booksKey ? `&key=${encodeURIComponent(prefs.booksKey)}` : "";
  const data = await getJson(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=10${key}`);
  return (data.items || []).map(({ volumeInfo: v }) => ({
    title: v.title,
    author: v.authors?.join(", "),
    description: v.description,
    published: v.publishedDate,
    coverUrl: v.imageLinks?.thumbnail?.replace("http:", "https:")
  }));
}
