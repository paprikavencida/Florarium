// Rules for uploaded files and folders.

const FILE_TYPES = ['images', 'videos', 'audio', 'documents'];

function detectType(mime) {
  const group = mime.split('/')[0];
  return { image: 'images', video: 'videos', audio: 'audio' }[group] || 'documents';
}

const extension = (name) => (name.includes('.') ? name.split('.').pop().toUpperCase() : '—');

function formatSize(bytes) {
  if (bytes < 1048576) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / 1048576).toLocaleString(locale(), { maximumFractionDigits: 1 })} MB`;
}

async function addFiles(fileList, folderId) {
  for (const file of fileList) {
    await fileRepository.put({
      id: crypto.randomUUID(),
      name: file.name,
      type: detectType(file.type),
      size: file.size,
      addedAt: Date.now(),
      folderId,
      favorite: false,
      blob: file,
    });
  }
}

// The content of a deleted folder moves to its parent.
async function removeFolder(folder) {
  for (const file of await fileRepository.all()) {
    if (file.folderId === folder.id) await fileRepository.put({ ...file, folderId: folder.parentId });
  }
  for (const child of await folderRepository.all()) {
    if (child.parentId === folder.id) await folderRepository.put({ ...child, parentId: folder.parentId });
  }
  await folderRepository.remove(folder.id);
}
