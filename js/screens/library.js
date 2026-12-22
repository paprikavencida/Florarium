// Digital file library: folders, upload, search, sort, grid or list.

const library = { query: '', sort: 'date', folderId: '' };

function visibleFiles(files, type) {
  const query = library.query.toLowerCase();
  const compare = {
    date: (a, b) => b.addedAt - a.addedAt,
    name: (a, b) => a.name.localeCompare(b.name),
    size: (a, b) => b.size - a.size,
  }[library.sort];
  return files
    .filter((file) => (type ? file.type === type : query || file.folderId === library.folderId))
    .filter((file) => file.name.toLowerCase().includes(query))
    .sort(compare);
}

function fileListHtml(files, type) {
  const list = visibleFiles(files, type);
  if (!list.length) return `<p>${t('empty')}</p>`;
  return `<div class="${prefs.view === 'list' ? 'list' : 'grid'}">${list.map(fileCardHtml).join('')}</div>`;
}

function folderBarHtml(folders) {
  const current = folders.find((folder) => folder.id === library.folderId);
  const children = folders.filter((folder) => folder.parentId === library.folderId);
  const actions = current
    ? `<button data-folder="${current.parentId}">${t('back')}</button> <b>${escapeHtml(current.name)}</b>
       <button id="rename-folder">${t('rename')}</button> <button id="delete-folder">${t('remove')}</button>`
    : '';
  return `<div class="toolbar">${actions}<button id="new-folder">${t('newFolder')}</button>
    ${children.map((folder) => `<button data-folder="${folder.id}">📁 ${escapeHtml(folder.name)}</button>`).join('')}</div>`;
}

function renderLibrary(files, folders, type) {
  const tabs = ['', ...FILE_TYPES].map((name) => `<a href="#files${name && `/${name}`}" class="${name === (type || '') ? 'active' : ''}">${t(name || 'allFiles')}</a>`);
  const sorts = [['date', t('byDate')], ['name', t('byName')], ['size', t('bySize')]];
  return `<div class="subnav">${tabs.join('')}</div>
    <div class="toolbar">
      <label class="button primary">${t('upload')}<input id="upload" type="file" multiple hidden></label>
      <input id="file-query" type="search" placeholder="${t('searchFiles')}" aria-label="${t('searchFiles')}" value="${escapeHtml(library.query)}">
      <select id="file-sort">${optionsHtml(sorts, library.sort)}</select>
      <button data-view="grid">${t('grid')}</button><button data-view="list">${t('list')}</button>
    </div>
    ${type ? '' : folderBarHtml(folders)}
    <div id="files">${fileListHtml(files, type)}</div>`;
}

function bindLibrary(data, type) {
  const current = data.folders.find((folder) => folder.id === library.folderId);
  const redraw = () => {
    $('#files').innerHTML = fileListHtml(data.files, type);
    bindCards(data);
  };
  $('#file-query').oninput = (event) => { library.query = event.target.value; redraw(); };
  $('#file-sort').onchange = (event) => { library.sort = event.target.value; redraw(); };
  $('#upload').onchange = async (event) => {
    try { await addFiles(event.target.files, type ? '' : library.folderId); } catch { alert(t('saveError')); }
    refresh();
  };
  document.querySelectorAll('[data-view]').forEach((button) => {
    button.onclick = () => { prefs.view = button.dataset.view; savePrefs(); refresh(); };
  });
  document.querySelectorAll('[data-folder]').forEach((button) => {
    button.onclick = () => { library.folderId = button.dataset.folder; refresh(); };
  });
  if (type) return;
  $('#new-folder').onclick = async () => {
    const name = prompt(t('folderName'))?.trim();
    if (name) await folderRepository.put({ id: crypto.randomUUID(), name, parentId: library.folderId });
    refresh();
  };
  if (!current) return;
  $('#rename-folder').onclick = async () => {
    const name = prompt(t('folderName'), current.name)?.trim();
    if (name) await folderRepository.put({ ...current, name });
    refresh();
  };
  $('#delete-folder').onclick = async () => {
    if (!confirm(t('confirmFolder'))) return;
    await removeFolder(current);
    library.folderId = current.parentId;
    refresh();
  };
}
