
/* ==============================
   Data and Persistence
   Replace Repo with an API in the future.
================================ */

// File categories
const TYPES = {
  img: ["Imagens", "❀"],
  vid: ["Vídeos", "▶"],
  aud: ["Áudios", "♫"],
  doc: ["Documentos", "≣"]
};


// Create a sample file entry
const f = (id, name, type, mb, day, fav, cols = []) => ({
  id,
  name,
  type,
  size: mb * 1048576,
  date: `2026-12-${day}`,
  fav,
  cols,
  folder: null
});


// Generate demonstration data
const seed = () => ({
  seq: 100,
  view: "grid",

  folders: [
    {
      id: "p1",
      name: "Rascunhos",
      parent: null
    }
  ],

  cols: [
    {
      id: "c1",
      name: "Herbário azul"
    },
    {
      id: "c2",
      name: "Sons de jardim"
    },
    {
      id: "c3",
      name: "Projetos Chroma"
    }
  ],

  files: [
    f(1, "samambaia-estudo.png", "img", 4.2, "20", true, ["c1"]),
    f(2, "hortensias.jpg", "img", 3.1, "18", false, ["c1"]),
    f(3, "timelapse-orquidea.mp4", "vid", 148, "15", true, ["c3"]),
    f(4, "chuva-na-estufa.mp3", "aud", 8.4, "14", false, ["c2"]),
    f(5, "passaros-manha.wav", "aud", 32, "09", true, ["c2"]),
    f(6, "manifesto-chroma-flower.pdf", "doc", 1.3, "12", false, ["c3"]),
    f(7, "catalogo-sementes.docx", "doc", 0.6, "05", false),
    f(8, "paleta-oceano.svg", "img", 0.1, "19", false, ["c3"])
  ]
});


// Local metadata repository
const Repo = {
  key: "florarium:v1",

  // Load saved data
  load() {
    try {
      return JSON.parse(localStorage.getItem(this.key)) || seed();
    } catch {
      return seed();
    }
  },

  // Save data
  save(d) {
    try {
      localStorage.setItem(this.key, JSON.stringify(d));
    } catch {}
  }
};


// Application state
let db = Repo.load();

let folder = null;
let sort = "date";
let kind = "";


// Temporary URLs for file previews
const urls = {};


// IndexedDB file storage
const Blobs = {

  // Open database connection
  open() {
    return this.p ||= new Promise((ok, no) => {
      const r = indexedDB.open("florarium", 1);

      r.onupgradeneeded = () => {
        r.result.createObjectStore("arquivos");
      };

      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
  },

  // Execute a database operation
  async run(mode, fn) {
    const d = await this.open();

    return new Promise((ok, no) => {
      const t = d.transaction("arquivos", mode);
      const q = fn(t.objectStore("arquivos"));

      t.oncomplete = () => ok(q.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  }
};


// Restore saved file previews
async function restore() {
  for (const x of db.files) {
    try {
      const b = await Blobs.run(
        "readonly",
        s => s.get(x.id)
      );

      if (b) {
        urls[x.id] = URL.createObjectURL(b);
      }
    } catch {}
  }

  render();
}
