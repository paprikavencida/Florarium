
/* ==============================
   Screens and Navigation
================================ */

// Navigation items
const NAV = [
  ["inicio", "⌂ Início"],
  ["todos", "▤ Todos os Arquivos"],
  ["img", "❀ Imagens"],
  ["vid", "▶ Vídeos"],
  ["aud", "♫ Áudios"],
  ["doc", "≣ Documentos"],
  ["colecoes", "▣ Coleções"],
  ["favoritos", "★ Favoritos"],
  ["recentes", "◷ Adicionados Recentemente"],
  ["config", "⚙ Configurações"]
];

// Main render function
function render() {
  const r = route();
  const col = db.cols.find(c => `colecao-${c.id}` === r);

  // Render navigation
  $("#nav").innerHTML = NAV
    .map(([k, l]) => `
      <a
        href="#${k}"
        class="${k === r || (col && k === "colecoes") ? "on" : ""}"
      >
        ${l}
      </a>
    `)
    .join("");

  // Search query
  const q = $("#q").value.trim().toLowerCase();

  let html;

  // Home screen
  if (r === "inicio" && !q) {
    html = `
      <div class="title">
        <h1>Bem-vindo ao Florarium</h1>
        Seu jardim pessoal de mídias digitais.
      </div>

      <div class="panel">
        <div class="grid">
          ${Object.entries(TYPES)
            .map(([k, t]) => `
              <a
                href="#${k}"
                class="card"
                style="color:inherit;text-decoration:none;border:1px solid var(--soft)"
              >
                <b>${t[1]} ${t[0]}</b>
                <span>
                  ${db.files.filter(x => x.type === k).length} arquivo(s)
                </span>
              </a>
            `)
            .join("")}
        </div>
      </div>

      <h2>Adicionados recentemente</h2>
      ${cards(recent().slice(0, 4))}

      <h2>Coleções recentes</h2>
      ${colCards()}

      <h2>Armazenamento</h2>
      ${storage()}
    `;
  }

  // Collections screen
  else if (r === "colecoes" && !q) {
    html = `
      <h2>Coleções</h2>
      <p>
        <button data-act="newcol">Nova coleção</button>
      </p>
      ${colCards()}
    `;
  }

  // Settings screen
  else if (r === "config") {
    html = `
      <h2>Configurações</h2>

      <p>
        Visualização padrão:
        ${toggle()}
      </p>

      ${storage()}

      <p>
        Arquivos, nomes, pastas e coleções ficam salvos neste navegador,
        neste aparelho. Guarde sempre uma cópia dos originais:
        limpar os dados do navegador apaga tudo.
      </p>

      <button data-act="reset">
        Restaurar demonstração
      </button>
    `;
  }

  // File browser and collection contents
  else {
    let list = db.files;

    let title = col
      ? col.name
      : (NAV.find(n => n[0] === r) || NAV[1])[1];

    if (q && (r === "inicio" || r === "colecoes")) {
      title = "Resultados da pesquisa";
    }

    // Apply filters
    if (col) {
      list = list.filter(x => x.cols.includes(col.id));
    }

    if (TYPES[r]) {
      list = list.filter(x => x.type === r);
    }

    if (r === "favoritos") {
      list = list.filter(x => x.fav);
    }

    if (r === "recentes") {
      list = recent().slice(0, 12);
    }

    // Folder navigation
    const inFolders = r === "todos" && !q;

    if (inFolders) {
      list = list.filter(x => x.folder === folder);
    }

    // Category filter
    if (kind && !TYPES[r]) {
      list = list.filter(x => x.type === kind);
    }

    // Search and sorting
    list = list
      .filter(x => x.name.toLowerCase().includes(q))
      .sort((a, b) => {
        if (sort === "name") {
          return a.name.localeCompare(b.name);
        }

        if (sort === "size") {
          return b.size - a.size;
        }

        return b.date.localeCompare(a.date);
      });

    const cur = db.folders.find(p => p.id === folder);

    // Browser toolbar
    html = `
      <h2>${esc(title)}</h2>

      <div class="bar">
        ${toggle()}

        <select id="sort" aria-label="Ordenar">
          ${opts([
            ["date", "Mais recentes"],
            ["name", "Nome"],
            ["size", "Maior tamanho"]
          ], sort)}
        </select>

        ${
          TYPES[r]
            ? ""
            : `
              <select id="kind" aria-label="Filtrar por categoria">
                ${opts([
                  ["", "Todas as categorias"],
                  ...Object.entries(TYPES).map(([k, t]) => [k, t[0]])
                ], kind)}
              </select>
            `
        }

        ${
          col
            ? `
              <button data-act="rencol">Renomear coleção</button>
              <button data-act="delcol">Excluir coleção</button>
            `
            : ""
        }
      </div>
    `;

    // Folder controls
    if (inFolders) {
      if (cur) {
        html += `
          <div class="row">
            <button data-folder="${cur.parent || ""}">
              Voltar
            </button>

            <b>${esc(cur.name)}</b>

            <button data-act="renfolder">
              Renomear pasta
            </button>

            <button data-act="delfolder">
              Excluir pasta
            </button>
          </div>

          <br>
        `;
      }

      html += `
        <div class="row">
          ${db.folders
            .filter(p => p.parent === folder)
            .map(p => `
              <button data-folder="${p.id}">
                🗀 ${esc(p.name)}
              </button>
            `)
            .join("")}
        </div>

        <br>
      `;
    }

    // Render file cards
    html += cards(
      list,
      col
        ? "Coleção vazia. Abra um arquivo e marque esta coleção."
        : undefined
    );
  }

  // Update screen
  $("#view").innerHTML = html;
}

// View mode controls
const toggle = () => `
  <span>
    <button
      data-mode="grid"
      class="${db.view === "grid" ? "on" : ""}"
    >
      Grade
    </button>

    <button
      data-mode="list"
      class="${db.view === "list" ? "on" : ""}"
    >
      Lista
    </button>
  </span>
`;

// Generate select options
const opts = (items, selected) =>
  items
    .map(([key, label]) => `
      <option
        value="${key}"
        ${key === selected ? "selected" : ""}
      >
        ${label}
      </option>
    `)
    .join("");

// Save database and refresh screen
const commit = () => {
  Repo.save(db);
  render();
};
