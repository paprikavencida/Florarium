// Journal and rating helpers. Records saved before the journal existed keep their old dates as the first entry.

const getDiary = (item) => item.diary || (item.startDate || item.endDate || item.watchedDate ? [{ start: item.watchedDate || item.startDate || "", end: item.endDate || "" }] : []);
const lastDate = (item) => getDiary(item).map((e) => e.end || e.start).sort().pop() || "";
const stars = (rating) => rating ? "★".repeat(rating) + "☆".repeat(5 - rating) : "";
const formatDate = (date) => date ? (/* @__PURE__ */ new Date(`${date}T00:00`)).toLocaleDateString(locale()) : "…";
