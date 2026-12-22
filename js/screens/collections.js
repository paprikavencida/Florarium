// Category screen with search, filter and sort.

const filters = { query: "", sub: "", sort: "addedAt" };
const optionsHtml = (list, selected) => list.map(([v, l]) => `<option value="${escapeHtml(v)}" ${v === selected ? "selected" : ""}>${escapeHtml(l)}</option>`).join("");

function renderResults(items, category) {
  const sub = CATEGORIES[category].sub;
  const list = items.filter((i) => i.category === category && (!filters.sub || i[sub] === filters.sub) && `${i.title} ${i[sub]}`.toLowerCase().includes(filters.query.toLowerCase())).sort((a, b) => filters.sort === "title" ? a.title.localeCompare(b.title) : b.addedAt - a.addedAt);
  return list.length ? `<div class="${prefs.view === "list" ? "list" : "grid"}">${list.map(cardHtml).join("")}</div>` : `<p>${t("empty")}</p>`;
}

function renderCategory(items, category) {
  const sub = CATEGORIES[category].sub;
  const values = [...new Set(items.filter((i) => i.category === category).map((i) => i[sub]).filter(Boolean))].sort();
  return `<h1>${t(category)}</h1><div class="toolbar"><button class="primary" id="add">${t("add")}</button>
    <input id="filter-query" type="search" placeholder="${t("searchLibrary")}" aria-label="${t("searchLibrary")}" value="${escapeHtml(filters.query)}">
    <select id="filter-sub" aria-label="${t(sub)}">${optionsHtml([["", `${t(sub)}: ${t("all")}`], ...values.map((v) => [v, v])], filters.sub)}</select>
    <select id="filter-sort">${optionsHtml([["addedAt", t("recentSort")], ["title", t("titleSort")]], filters.sort)}</select></div><div id="media">${renderResults(items, category)}</div>`;
}
