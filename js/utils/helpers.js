// Preferences, translation and DOM helpers.

const readPrefs = () => {
  try {
    return JSON.parse(localStorage.getItem("florarium.prefs")) || {};
  } catch {
    return {};
  }
};
const prefs = readPrefs();
const savePrefs = () => localStorage.setItem("florarium.prefs", JSON.stringify(prefs));
const locale = () => prefs.language || (navigator.language.startsWith("pt") ? "pt-BR" : "en-US");
const t = (key) => STRINGS[locale()][key] || key;
const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
