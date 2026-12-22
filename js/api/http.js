// Shared request helper.

async function getJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(response.status);
  return response.json();
}
