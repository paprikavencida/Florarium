// Window for one uploaded file: preview, information and actions.

function previewHtml(file, url) {
  if (file.type === 'images') return `<img class="preview" src="${url}" alt="">`;
  if (file.type === 'videos') return `<video class="preview" src="${url}" controls></video>`;
  if (file.type === 'audio') return `<audio class="preview" src="${url}" controls></audio>`;
  if (file.blob.type === 'application/pdf') return `<iframe class="preview" src="${url}" title="PDF"></iframe>`;
  if (file.blob.type.startsWith('text/')) return '<pre class="preview" id="text-preview"></pre>';
  return `<p>${t('noPreview')}</p>`;
}

async function updateFile(file, changes) {
  Object.assign(file, changes);
  try { await fileRepository.put(file); } catch { alert(t('saveError')); }
  refresh();
}

function openFileDetails(file, folders) {
  const url = URL.createObjectURL(file.blob);
  const folderOptions = [['', t('root')], ...folders.map((folder) => [folder.id, folder.name])];
  openDialog(`<h2>${escapeHtml(file.name)}</h2>${previewHtml(file, url)}
    <p>${t(file.type)}, ${extension(file.name)}, ${formatSize(file.size)}<br>${t('addedOn')}: ${new Date(file.addedAt).toLocaleDateString(locale())}</p>
    <label>${t('folder')} <select id="move">${optionsHtml(folderOptions, file.folderId)}</select></label>
    <div class="toolbar">
      <button id="favorite">${t(file.favorite ? 'unfavorite' : 'favorite')}</button>
      <button id="rename">${t('rename')}</button>
      <a class="button" href="${url}" download="${escapeHtml(file.name)}">${t('download')}</a>
      <button id="delete">${t('remove')}</button>
    </div>`);
  if ($('#text-preview')) file.blob.slice(0, 20000).text().then((text) => { $('#text-preview').textContent = text; });

  $('#move').onchange = (event) => updateFile(file, { folderId: event.target.value });
  $('#favorite').onclick = async () => {
    await updateFile(file, { favorite: !file.favorite });
    openFileDetails(file, folders);
  };
  $('#rename').onclick = async () => {
    const name = prompt(t('rename'), file.name)?.trim();
    if (!name) return;
    await updateFile(file, { name });
    openFileDetails(file, folders);
  };
  $('#delete').onclick = async () => {
    if (!confirm(t('confirm'))) return;
    await fileRepository.remove(file.id);
    dialog.close();
    refresh();
  };
}
