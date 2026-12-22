// Cover and card markup.

const coverUrls = /* @__PURE__ */ new Map();
const coverClass = (category) => CATEGORIES[category]?.api === "music" ? "cover square" : "cover";

function coverHtml(item) {
  if (item.coverBlob && !coverUrls.has(item.id)) coverUrls.set(item.id, URL.createObjectURL(item.coverBlob));
  const src = coverUrls.get(item.id) || item.coverUrl;
  return src ? `<img class="${coverClass(item.category)}" src="${escapeHtml(src)}" alt="">` : `<span class="${coverClass(item.category)}">${t("noCover")}</span>`;
}
const cardHtml = (item, showTag) => `<button class="card" data-id="${escapeHtml(item.id)}">${coverHtml(item)}<span><b>${item.favorite ? "♥ " : ""}${escapeHtml(item.title)}</b><span>${escapeHtml(item[CATEGORIES[item.category].sub])}</span>${item.category === "books" ? `<progress max="100" value="${Number(item.progress) || 0}"></progress><span>${Number(item.progress) || 0}%</span>` : ""}</span>${item.rating ? `<span class="stars">${stars(item.rating)}</span>` : ""}${showTag === true ? `<span class="tag">${t(item.category)}</span>` : ""}</button>`;

function fileCardHtml(file) {
  if (file.type === 'images' && !coverUrls.has(file.id)) coverUrls.set(file.id, URL.createObjectURL(file.blob));
  const thumbnail = file.type === 'images'
    ? `<img class="cover square" src="${coverUrls.get(file.id)}" alt="">`
    : `<span class="cover square">${extension(file.name)}</span>`;
  return `<button class="card" data-file="${escapeHtml(file.id)}">${thumbnail}
    <span><b>${file.favorite ? '♥ ' : ''}${escapeHtml(file.name)}</b><span>${extension(file.name)}, ${formatSize(file.size)}</span></span></button>`;
}
