// Item window: About, Review and Journal tabs.

async function saveItem(item, tab) {
  try {
    await database.put(item);
  } catch {
    return alert(t("saveError"));
  }
  await refresh();
  openDetails(item, tab);
}

function openDetails(item, tab = "about", editing = -1) {
  const isMovie = item.category === "movies", diary = getDiary(item), entry = diary[editing] || {};
  let body;
  if (tab === "review") {
    body = `<form id="review"><label>${t("rating")}<select name="rating">${optionsHtml([0, 1, 2, 3, 4, 5].map((n) => [String(n), stars(n) || t("noRating")]), String(item.rating || 0))}</select></label>
      <label>${t("review")}<textarea name="text" rows="6">${escapeHtml(item.review)}</textarea></label><button class="primary">${t("save")}</button></form>`;
  } else if (tab === "diary") {
    const rows = diary.map((e, i) => `<li><span>${formatDate(e.start)}${isMovie ? "" : ` – ${formatDate(e.end)}`}</span><button data-edit="${i}">${t("edit")}</button><button data-remove="${i}">${t("remove")}</button></li>`).join("");
    body = `<ul class="journal">${rows || `<li>${t("empty")}</li>`}</ul><form id="entry" class="toolbar">
      <label>${t(isMovie ? "watchedDate" : "startDate")}<input type="date" name="start" value="${escapeHtml(entry.start)}" required></label>
      ${isMovie ? "" : `<label>${t("endDate")}<input type="date" name="end" value="${escapeHtml(entry.end)}"></label>`}
      <button class="primary">${t(editing < 0 ? "addEntry" : "save")}</button></form><p id="status" role="alert"></p>`;
  } else {
    body = CATEGORIES[item.category].fields.filter((f) => item[f]).map((f) => `<p><b>${t(f)}:</b> ${escapeHtml(item[f])}</p>`).join("") + `<button id="edit">${t("edit")}</button> <button id="delete">${t("remove")}</button>`;
  }
  openDialog(`<div class="hero">${coverHtml(item)}<div><h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item[CATEGORIES[item.category].sub])}</p><p class="stars">${stars(item.rating)}</p><button id="favorite">${t(item.favorite ? "unfavorite" : "favorite")}</button></div></div>
    <div class="tabs">${["about", "review", "diary"].map((name) => `<button data-tab="${name}" aria-pressed="${name === tab}">${t(name)}</button>`).join("")}</div>${body}`);
  $("#favorite").onclick = () => {
    item.favorite = !item.favorite;
    saveItem(item, tab);
  };
  dialog.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => openDetails(item, b.dataset.tab));
  dialog.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => openDetails(item, "diary", Number(b.dataset.edit)));
  dialog.querySelectorAll("[data-remove]").forEach((b) => b.onclick = () => {
    if (!confirm(t("confirm"))) return;
    item.diary = diary.filter((e, i) => i !== Number(b.dataset.remove));
    saveItem(item, "diary");
  });
  if (tab === "review") $("#review").onsubmit = (event) => {
    event.preventDefault();
    const form = event.target;
    item.rating = Number(form.elements.rating.value);
    item.review = form.elements.text.value.trim();
    saveItem(item, "review");
  };
  if (tab === "diary") $("#entry").onsubmit = (event) => {
    event.preventDefault();
    const value = Object.fromEntries(new FormData(event.target));
    if (value.end && value.end < value.start) return $("#status").textContent = t("invalidDates");
    item.diary = [...diary];
    item.diary[editing < 0 ? diary.length : editing] = value;
    item.diary.sort((a, b) => b.start.localeCompare(a.start));
    saveItem(item, "diary");
  };
  if (tab === "about") {
    $("#edit").onclick = () => openForm(item.category, item);
    $("#delete").onclick = async () => {
      if (!confirm(t("confirm"))) return;
      await database.remove(item.id);
      dialog.close();
      refresh();
    };
  }
}
