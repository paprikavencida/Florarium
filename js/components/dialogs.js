// Add and edit form.

const dialog = $("#dialog");

function openDialog(html) {
  dialog.innerHTML = `${html}<p><button type="button" data-close>${t("close")}</button></p>`;
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
}

function inputHtml(field, value) {
  if (field === "description") return `<textarea name="${field}" rows="4">${escapeHtml(value)}</textarea>`;
  const type = field.endsWith("Date") ? "date" : field === "progress" ? 'number" min="0" max="100' : "text";
  return `<input name="${field}" type="${type}" value="${escapeHtml(value)}" ${field === "title" ? "required" : ""}>`;
}

function openForm(category, item = {}) {
  const { fields, api } = CATEGORIES[category];
  let remoteCover = item.coverUrl, picked = false;
  openDialog(`<h2>${t(category)}</h2><div class="toolbar"><input id="query" placeholder="${t("searchOnline")}" aria-label="${t("searchOnline")}"><button id="lookup">${t("search")}</button></div><p id="status" role="status"></p><div id="results" class="grid"></div>
    <form>${fields.map((f) => `<label>${t(f)}${inputHtml(f, item[f])}</label>`).join("")}<label>${t("cover")}<input name="file" type="file" accept="image/*"></label><button class="primary">${t("save")}</button></form>`);
  const form = dialog.querySelector("form"), status = $("#status");
  $("#query").onkeydown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      $("#lookup").click();
    }
  };
  $("#lookup").onclick = async () => {
    const provider = PROVIDERS[api], query = $("#query").value.trim();
    if (!query) return;
    if (provider.key && !prefs[provider.key]) return status.textContent = t("missingKey");
    status.textContent = t("searching");
    try {
      const results = await provider.search(query);
      status.textContent = results.length ? "" : t("noResults");
      $("#results").innerHTML = results.map((r, i) => `<button class="card" data-i="${i}">${r.coverUrl ? `<img class="${coverClass(category)}" src="${escapeHtml(r.coverUrl)}" alt="" onerror="this.remove()">` : ""}<b>${escapeHtml(r.title)}</b><span>${escapeHtml(r.author || r.artist || r.platform || r.year)}</span><span>${escapeHtml(r.label || r.year || r.published)}</span></button>`).join("");
      $("#results").querySelectorAll("button").forEach((button) => button.onclick = async () => {
        const result = results[button.dataset.i];
        fields.forEach((f) => {
          if (form.elements[f]) form.elements[f].value = result[f] || "";
        });
        remoteCover = result.coverUrl;
        picked = true;
        $("#results").innerHTML = "";
        if (result.rawgId) try {
          form.elements.description.value = await gameDescription(result.rawgId) || "";
        } catch (error) {
          status.textContent = `${t("apiError")} (${error.message})`;
        }
      });
    } catch (error) {
      status.textContent = `${t("apiError")} (${error.message})`;
    }
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form)), file = values.file;
    delete values.file;
    if (!values.title.trim()) return;
    if (values.startDate && values.endDate && values.endDate < values.startDate) return status.textContent = t("invalidDates");
    const record = { ...item, ...values, category, id: item.id || crypto.randomUUID(), addedAt: item.addedAt || Date.now() };
    form.querySelector(".primary").disabled = true;
    if (file.size) {
      record.coverBlob = file;
      record.coverUrl = "";
    } else if (picked) {
      record.coverBlob = remoteCover ? await downloadCover(remoteCover) : null;
      record.coverUrl = record.coverBlob ? "" : remoteCover || "";
    }
    try {
      await database.put(record);
      coverUrls.delete(record.id);
      dialog.close();
      refresh();
    } catch {
      status.textContent = t("saveError");
      form.querySelector(".primary").disabled = false;
    }
  };
}

// Empties the window on close, which also stops audio and video.
dialog.onclose = () => {
  if (!dialog.open) dialog.innerHTML = "";
};
