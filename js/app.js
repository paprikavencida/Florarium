// Router: reads the URL hash and draws the matching screen.

let currentRoute = '';

async function loadData() {
  const [media, files, folders] = await Promise.all([database.all(), fileRepository.all(), folderRepository.all()]);
  return { media, files, folders };
}

function renderNavigation(page) {
  const links = ['home', 'files', 'collections', 'favorites', 'settings'];
  $('#nav').innerHTML = links.map((name) => `<a href="#${name}" class="${name === page ? 'active' : ''}">${t(name)}</a>`).join('');
}

function collectionTabs(category) {
  const tabs = Object.keys(CATEGORIES).map((name) => `<a href="#collections/${name}" class="${name === category ? 'active' : ''}">${t(name)}</a>`);
  return `<div class="subnav">${tabs.join('')}</div>`;
}

function showCategory(data, category) {
  $('#view').innerHTML = collectionTabs(category) + renderCategory(data.media, category);
  $('#add').onclick = () => openForm(category);
  for (const name of ['query', 'sub', 'sort']) {
    $(`#filter-${name}`).oninput = (event) => {
      filters[name] = event.target.value;
      $('#media').innerHTML = renderResults(data.media, category);
      bindCards(data);
    };
  }
}

function bindCards({ media, files, folders }) {
  document.querySelectorAll('#view [data-id]').forEach((card) => {
    card.onclick = () => openDetails(media.find((item) => item.id === card.dataset.id));
  });
  document.querySelectorAll('#view [data-file]').forEach((card) => {
    card.onclick = () => openFileDetails(files.find((file) => file.id === card.dataset.file), folders);
  });
}

async function refresh() {
  const [page, section] = (location.hash.slice(1) || 'home').split('/');
  if (currentRoute !== location.hash) {
    Object.assign(filters, { query: '', sub: '' });
    library.query = '';
  }
  currentRoute = location.hash;
  document.documentElement.lang = locale();
  renderNavigation(page);

  const view = $('#view');
  let data;
  const slow = setTimeout(() => { if (!view.textContent) view.textContent = t('closeTabs'); }, 4000);
  try { data = await loadData(); } catch (error) { showError(`${t('saveError')} ${error?.message || error}`); return; } finally { clearTimeout(slow); }

  if (page === 'settings') {
    view.innerHTML = renderSettings();
    bindSettings();
  } else if (page === 'files') {
    view.innerHTML = renderLibrary(data.files, data.folders, section);
    bindLibrary(data, section);
  } else if (page === 'favorites') {
    view.innerHTML = renderFavorites(data);
  } else if (page === 'collections') {
    showCategory(data, CATEGORIES[section] ? section : 'books');
  } else {
    view.innerHTML = renderHome(data);
  }
  bindCards(data);
}

addEventListener('hashchange', refresh);
navigator.storage?.persist?.().catch(() => {});
refresh();
