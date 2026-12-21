
/* ==============================
   Dialogs and File Details
================================ */

// Main dialog element
const dlg = $("#dlg");


// Display a modal dialog
function modal(title, body) {
  dlg.innerHTML = `
    <header>
      ${esc(title)}
    </header>

    <div class="body">
      ${body}

      <button data-act="close">
        Fechar
      </button>
    </div>
  `;

  if (!dlg.open) {
    dlg.showModal();
  }
}


// Display a text input dialog
function ask(title, value, done) {
  modal(
    title,
    `
      <input
        id="ans"
        aria-label="Nome"
        value="${esc(value)}"
      >

      <button id="ok" class="main-btn">
        Salvar
      </button>
    `
  );

  const go = () => {
    const v = $("#ans").value.trim();

    if (v) {
      dlg.close();
      done(v);
      commit();
    }
  };

  // Save button
  $("#ok").onclick = go;

  // Enter key support
  $("#ans").onkeydown = e => {
    if (e.key === "Enter") {
      go();
    }
  };
}


// Display a confirmation dialog
function sure(title, done) {
  modal(
    title,
    `
      <button id="ok" class="main-btn">
        Excluir
      </button>
    `
  );

  $("#ok").onclick = () => {
    dlg.close();
    done();
    commit();
  };
}


// Display file details
function details(x) {
  const u = urls[x.id];

  // File preview elements
  const tag = {
    img: `
      <img
        class="full"
        src="${u}"
        alt=""
      >
    `,

    vid: `
      <video
        class="full"
        controls
        src="${u}"
      ></video>
    `,

    aud: `
      <audio
        controls
        src="${u}"
      ></audio>
    `
  }[x.type];

  // Dialog content
  modal(
    x.name,
    `
      ${
        u && tag
          ? tag
          : `
            ${thumb(x)}
            <small>Pré-visualização ilustrativa.</small>
          `
      }

      <div>
        Categoria: ${TYPES[x.type][0]}<br>
        Formato: ${ext(x.name)}<br>
        Tamanho: ${size(x.size)}<br>
        Adicionado em: ${date(x.date)}
      </div>

      <label>
        Pasta

        <select id="move">
          ${opts(
            [
              ["", "Raiz"],
              ...db.folders.map(p => [
                p.id,
                esc(p.name)
              ])
            ],
            x.folder || ""
          )}
        </select>
      </label>

      <div>
        Coleções<br>

        ${
          db.cols
            .map(c => `
              <label>
                <input
                  type="checkbox"
                  data-col="${c.id}"
                  ${x.cols.includes(c.id) ? "checked" : ""}
                >

                ${esc(c.name)}
              </label>
              <br>
            `)
            .join("")
        }
      </div>

      <div class="row">
        <button id="fav">
          ${x.fav ? "★ Remover dos favoritos" : "☆ Favoritar"}
        </button>

        <button id="ren">
          Renomear
        </button>

        <button id="del">
          Excluir
        </button>
      </div>
    `
  );


  // Move file between folders
  $("#move").onchange = e => {
    x.folder = e.target.value || null;
    commit();
  };


  // Update collection assignments
  dlg.querySelectorAll("[data-col]").forEach(c => {
    c.onchange = () => {
      x.cols = c.checked
        ? [...x.cols, c.dataset.col]
        : x.cols.filter(i => i !== c.dataset.col);

      commit();
    };
  });


  // Toggle favorite status
  $("#fav").onclick = () => {
    x.fav = !x.fav;

    commit();
    details(x);
  };


  // Rename file
  $("#ren").onclick = () => {
    ask(
      "Renomear arquivo",
      x.name,
      v => {
        x.name = v;
      }
    );
  };


  // Delete file
  $("#del").onclick = () => {
    sure(
      `Excluir “${x.name}”?`,
      () => {
        db.files = db.files.filter(y => y !== x);

        delete urls[x.id];

        Blobs.run("readwrite", s => {
          s.delete(x.id);
        }).catch(() => {});
      }
    );
  };
}
