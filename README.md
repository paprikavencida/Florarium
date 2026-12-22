# Florarium

*Your personal garden of digital media.*

Florarium organizes your digital files and catalogs your books, music, games, movies and TV series, right in your browser. No account, no server, no cloud.

## Features

**File library**
- Upload images, videos, audio and documents
- Preview images, videos, audio, PDF and text files
- Folders: create, rename, delete and move files
- Rename, download and delete files
- Search, sort by date, name or size, grid or list view

**Media catalog**
- Books, CDs, Vinyl Records, Games, Movies and TV Series
- Online search for covers and information, or add them by hand with your own cover
- Reading progress for books
- Ratings and written reviews
- Journal with several start and end dates per item (watched dates for movies)
- Search, filter and sort

**Also**
- Favorites for files and media
- Home screen with favorites, current reading, recent movies and games, and reviews
- Backup export and import
- English and Brazilian Portuguese
- Steam-inspired library layout

## How to run
1. Download the project (**Code > Download ZIP**) and extract it.
2. Double-click `index.html`.

Internet is needed for online search, and for covers that could not be saved locally.

## API keys
Enter them in **Settings**. Never write them in the code.

| Category | Service | Key |
|---|---|---|
| Books | [Google Books](https://developers.google.com/books), with [Open Library](https://openlibrary.org/developers/api) as fallback | Optional |
| Movies | [TMDB](https://developer.themoviedb.org/) | Required |
| TV Series | TMDB, or [TVmaze](https://www.tvmaze.com/api) without a key | Optional |
| Games | [RAWG](https://rawg.io/apidocs) | Required |
| CDs and Vinyl | [MusicBrainz](https://musicbrainz.org/doc/MusicBrainz_API) and [Cover Art Archive](https://coverartarchive.org/) | None |

Keys are meant for personal local use. If you host Florarium publicly, move keyed requests to a backend proxy.

## Your data
- Files, records and folders are stored in your browser (IndexedDB). Preferences and API keys use localStorage.
- Downloading this repository gives you an empty library.
- Clearing browser data erases everything, so export backups and keep your original files.
- Backups do not include API keys. Very large libraries may be too big to back up.
- Never commit your `florarium-backup.json`.

## Project structure
```
index.html          page and script order
css/main.css        colors, layout, navigation
css/components.css  buttons, cards, dialogs
js/config.js        fields of each category
js/api/             online search services
js/components/      cards and item windows
js/data/            storage
js/screens/         one file per screen
js/services/        file and cover rules
js/utils/           translations and helpers
build.py            optional single-file build
```

## Development
Plain HTML, CSS and JavaScript, with no dependencies. Scripts are not modules, so their order in `index.html` matters.

All interface text lives in `js/utils/translations.js`.

`python build.py` creates `florarium-single.html`, a one-file version, next to the project folder.

---

*Part of the Chroma Flower creative ecosystem.*
