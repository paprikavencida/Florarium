// Media categories. Add or remove form fields here.

const CATEGORIES = {
  books: { fields: ["title", "author", "description", "published", "progress"], sub: "author", api: "books" },
  cds: { fields: ["title", "artist", "year", "label"], sub: "artist", api: "music" },
  vinyl: { fields: ["title", "artist", "year", "label"], sub: "artist", api: "music" },
  games: { fields: ["title", "platform", "description", "published"], sub: "platform", api: "games" },
  movies: { fields: ["title", "year", "description"], sub: "year", api: "movie" },
  series: { fields: ["title", "year", "description"], sub: "year", api: "tv" }
};
