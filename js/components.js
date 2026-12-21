
/* ==============================
   Utilities and Components
================================ */

// Query selector
const $ = selector => document.querySelector(selector);


// Escape HTML special characters
const esc = value =>
  String(value).replace(/[&<>"]/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  }[char]));


// Format file size
const size = bytes =>
  bytes >= 1048576
    ? (bytes / 1048576).toLocaleString("pt-BR", {
        maximumFractionDigits: 1
      }) + " MB"
    : Math.ceil(bytes / 1024) + " KB";


// Extract file extension
const ext = name =>
  name.includes(".")
    ? name.split(".").pop().toUpperCase()
    : "—";


// Format date
const date = value =>
  value.split("-").reverse().join("/");


// Get current navigation route
const route = () =>
  location.hash.slice(1) || "inicio";


// Generate file thumbnail
const thumb = file => `
  <div class="thumb">
    ${
      urls[file.id] && file.type === "img"
        ? `
          <img
            src="${urls[file.id]}"
            alt=""
          >
        `
        : urls[file.id] && file.type === "vid"
          ? `
            <video
              src="${urls[file.id]}"
              muted
            ></video>
          `
          : TYPES[file.type][1]
    }
  </div>
`;


// Generate individual file card
const card = file => `
  <button
    class="card"
    data-file="${file.id}"
  >
    ${thumb(file)}

    <div>
      <b title="${esc(file.name)}">
        ${file.fav ? "★ " : ""}${esc(file.name)}
      </b>

      <span>
        ${ext(file.name)}, ${size(file.size)}
      </span>
    </div>

    ${
      db.view === "list"
        ? `<span>${date(file.date)}</span>`
        : ""
    }
  </button>
`;


// Generate file card collection
const cards = (
  list,
  empty = "Nenhum arquivo aqui. Envie um arquivo ou ajuste a pesquisa."
) =>
  list.length
    ? `
      <div class="${db.view === "list" ? "list" : "grid"}">
        ${list.map(card).join("")}
      </div>
    `
    : `<p>${empty}</p>`;


// Generate collection cards
const colCards = () => `
  <div class="grid">
    ${
      db.cols
        .map(c => `
          <a
            href="#colecao-${c.id}"
            class="folder"
            style="color:inherit;text-decoration:none"
          >
            <span class="tag">
              <b>${esc(c.name)}</b>
              <br>
              ${db.files.filter(x => x.cols.includes(c.id)).length}
              arquivo(s)
            </span>
          </a>
        `)
        .join("")
    }
  </div>
`;


// Get recently added files
const recent = () =>
  [...db.files].sort((a, b) =>
    b.date.localeCompare(a.date)
  );


// Calculate and display storage usage
function storage() {
  const total = db.files.reduce(
    (sum, file) => sum + file.size,
    0
  );

  const quota = Math.max(1024 ** 3, total);

  const colors = [
    "--deep",
    "--ocean",
    "--soft",
    "--dark"
  ];

  // Calculate storage used by category
  const sum = type =>
    db.files
      .filter(file => file.type === type)
      .reduce((total, file) => total + file.size, 0);

  // Generate storage information
  return `
    <p>
      ${size(total)} usados de ${size(quota)} (cota simulada)
    </p>

    <div class="meter">
      ${
        Object.keys(TYPES)
          .map((type, index) => `
            <div
              style="
                width:${sum(type) / quota * 100}%;
                background:var(${colors[index]})
              "
            ></div>
          `)
          .join("")
      }
    </div>

    <p>
      ${
        Object.entries(TYPES)
          .map(([key, type]) => `
            ${type[1]} ${type[0]}: ${size(sum(key))}
          `)
          .join(" &nbsp; ")
      }
    </p>
  `;
}
