
/* ==============================
   Event Listeners and Actions
================================ */

// Handle button clicks
document.addEventListener("click", e => {
  const t = e.target.closest("button");

  if (!t) return;

  const {
    file,
    folder: fo,
    mode,
    act
  } = t.dataset;

  const col = db.cols.find(
    c => `colecao-${c.id}` === route()
  );

  const cur = db.folders.find(
    p => p.id === folder
  );

  // Open file details
  if (file) {
    details(db.files.find(x => x.id === file));
  }

  // Navigate between folders
  if (fo !== undefined) {
    folder = fo || null;
    render();
  }

  // Change view mode
  if (mode) {
    db.view = mode;
    commit();
  }

  // Close dialog
  if (act === "close") {
    dlg.close();
  }

  // Create collection
  if (act === "newcol") {
    ask("Nova coleção", "", v => {
      db.cols.unshift({
        id: "c" + ++db.seq,
        name: v
      });
    });
  }

  // Rename collection
  if (act === "rencol") {
    ask("Renomear coleção", col.name, v => {
      col.name = v;
    });
  }

  // Delete collection
  if (act === "delcol") {
    sure(
      "Excluir a coleção? Os arquivos serão mantidos.",
      () => {
        db.cols = db.cols.filter(c => c !== col);

        db.files.forEach(x => {
          x.cols = x.cols.filter(i => i !== col.id);
        });

        location.hash = "colecoes";
      }
    );
  }

  // Rename folder
  if (act === "renfolder") {
    ask("Renomear pasta", cur.name, v => {
      cur.name = v;
    });
  }

  // Delete folder
  if (act === "delfolder") {
    sure(
      "Excluir a pasta? O conteúdo sobe um nível.",
      () => {
        [...db.files].forEach(x => {
          if (x.folder === cur.id) {
            x.folder = cur.parent;
          }
        });

        db.folders.forEach(p => {
          if (p.parent === cur.id) {
            p.parent = cur.parent;
          }
        });

        db.folders = db.folders.filter(p => p !== cur);
        folder = cur.parent;
      }
    );
  }

  // Restore demonstration data
  if (act === "reset") {
    sure(
      "Apagar todos os seus arquivos e restaurar a demonstração?",
      () => {
        db = seed();
        folder = null;

        for (const k in urls) {
          delete urls[k];
        }

        Blobs.run("readwrite", s => s.clear()).catch(() => {});
      }
    );
  }
});


// Handle browser controls
$("#view").onchange = e => {
  if (e.target.id === "sort") {
    sort = e.target.value;
  }

  if (e.target.id === "kind") {
    kind = e.target.value;
  }

  render();
};


// Search files
$("#q").oninput = render;


// Create new folder
$("#newf").onclick = () => {
  ask("Nova pasta", "", v => {
    db.folders.push({
      id: "p" + ++db.seq,
      name: v,
      parent: folder
    });

    location.hash = "todos";
  });
};


// Open file picker
$("#up").onclick = () => {
  $("#file").click();
};


// Upload files
$("#file").onchange = e => {
  for (const file of e.target.files) {
    const m = file.type.split("/")[0];
    const id = ++db.seq;

    // Create temporary file URL
    urls[id] = URL.createObjectURL(file);

    // Save file in browser storage
    Blobs.run("readwrite", s => {
      s.put(file, id);
    }).catch(() => {
      modal(
        "Arquivo não salvo",
        `
          <p>
            O navegador não conseguiu guardar
            “${esc(file.name)}”.
            Ele ficará disponível só até fechar a página.
            Verifique o espaço livre e se a janela não é anônima.
          </p>
        `
      );
    });

    // Add file metadata to database
    db.files.push({
      id,
      name: file.name,
      type: {
        image: "img",
        video: "vid",
        audio: "aud"
      }[m] || "doc",
      size: file.size,
      date: new Date().toLocaleDateString("sv"),
      fav: false,
      cols: [],
      folder: route() === "todos" ? folder : null
    });
  }

  // Reset upload controls
  e.target.value = "";
  $("#q").value = "";
  kind = "";

  // Update file browser
  if (route() === "todos") {
    commit();
  } else {
    Repo.save(db);
    location.hash = "recentes";
    render();
  }
};


// Handle navigation changes
addEventListener("hashchange", () => {
  kind = "";
  $("#q").value = "";
  render();
});


// Initialize application
render();
restore();


// Request persistent browser storage
navigator.storage?.persist?.().catch(() => {});
