// Settings and backup.

function renderSettings() {
  const keys = [["booksKey", "Google Books"], ["tmdbKey", "TMDB (v3)"], ["rawgKey", "RAWG"]];
  return `<h1>${t("settings")}</h1>
  <p><label>${t("language")} <select data-pref="language">${optionsHtml([["", t("auto")], ["pt-BR", "Português"], ["en-US", "English"]], prefs.language || "")}</select></label></p>
  <p><label>${t("view")} <select data-pref="view">${optionsHtml([["grid", t("grid")], ["list", t("list")]], prefs.view || "grid")}</select></label></p>
  <h2>${t("keys")}</h2>${keys.map(([k, name]) => `<p><label>${name} <input type="password" data-pref="${k}" value="${escapeHtml(prefs[k])}"></label></p>`).join("")}
  <p>${t("storage")}: <span id="usage">…</span></p>
  <div class="toolbar"><button id="export">${t("export")}</button><label>${t("import")} <input id="import" type="file" accept=".json"></label><button id="clear">${t("clear")}</button></div>`;
}
const toDataUrl = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(r.result);
  r.onerror = reject;
  r.readAsDataURL(blob);
});

// Backup parts are built one record at a time to avoid one huge string.
async function exportBackup() {
  const parts = ['{"app":"florarium","version":2'];
  const sources = [['media', database, 'coverBlob'], ['files', fileRepository, 'blob'], ['folders', folderRepository]];
  for (const [name, repository, blobKey] of sources) {
    parts.push(`,"${name}":[`);
    for (const [index, record] of (await repository.all()).entries()) {
      const copy = { ...record };
      if (blobKey) copy[blobKey] = record[blobKey] ? await toDataUrl(record[blobKey]) : null;
      parts.push((index ? ',' : '') + JSON.stringify(copy));
    }
    parts.push(']');
  }
  parts.push('}');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(parts, { type: 'application/json' }));
  link.download = 'florarium-backup.json';
  link.click();
}

const toBlob = async (value) => (value?.startsWith('data:') ? (await fetch(value)).blob() : null);

function isValidBackup({ app, media, files = [], folders = [] }) {
  return app === 'florarium'
    && media.every((item) => item.id && typeof item.title === 'string' && CATEGORIES[item.category])
    && files.every((file) => file.id && typeof file.name === 'string' && FILE_TYPES.includes(file.type) && file.blob?.startsWith('data:'))
    && folders.every((folder) => folder.id && typeof folder.name === 'string');
}

// Older backups have no files, so the current files are left untouched.
async function importBackup(file) {
  try {
    const data = JSON.parse(await file.text());
    if (!isValidBackup(data)) throw new Error();
    for (const item of data.media) item.coverBlob = await toBlob(item.coverBlob);
    for (const record of data.files || []) record.blob = await toBlob(record.blob);
    if (!confirm(t('confirm'))) return;
    await replaceData(data);
    coverUrls.clear();
    library.folderId = '';
    refresh();
  } catch {
    alert(t('invalidBackup'));
  }
}

function bindSettings() {
  document.querySelectorAll("[data-pref]").forEach((el) => el.onchange = () => {
    prefs[el.dataset.pref] = el.value.trim();
    savePrefs();
    refresh();
  });
  $("#export").onclick = exportBackup;
  $("#import").onchange = (e) => importBackup(e.target.files[0]);
  $("#clear").onclick = async () => {
    if (confirm(t("confirm"))) {
      await replaceData({ media: [], files: [], folders: [] });
      localStorage.removeItem("florarium.prefs");
      location.reload();
    }
  };
  navigator.storage?.estimate?.().then((e) => {
    if ($("#usage")) $("#usage").textContent = `${(e.usage / 1048576).toFixed(1)} MB`;
  });
}
