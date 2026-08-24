import { API_BASE } from "../config.js";

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed (${res.status}) for ${url}`);
  return res.json();
}

export async function searchProducts({ q, page = 1, limit = 24 }) {
  const params = new URLSearchParams({ q, page, limit });
  const data = await getJSON(`${API_BASE}/products/search?${params}`);
  return data.results.map(normalizeProduct);
}

export async function getProductByBarcode(barcode) {
  const data = await getJSON(`${API_BASE}/products/barcode/${encodeURIComponent(barcode)}`);
  return normalizeProduct(data.result);
}

export async function getProductCategories() {
  const data = await getJSON(`${API_BASE}/products/categories`);
  return data.results;
}

export async function getProductsByCategory(categoryId, { page = 1, limit = 24 } = {}) {
  const params = new URLSearchParams({ page, limit });
  const data = await getJSON(`${API_BASE}/products/category/${encodeURIComponent(categoryId)}?${params}`);
  return data.results.map(normalizeProduct);
}

function normalizeProduct(raw) {
  const n = raw.nutrients || {};
  return {
    barcode: raw.barcode,
    name: raw.name,
    brand: raw.brand || "",
    image: raw.image || "",
    nutriscore: (raw.nutritionGrade || "unknown").toLowerCase(),
    nova: raw.novaGroup,
    calories: Math.round(n.calories ?? 0),
    protein: round1(n.protein ?? 0),
    carbs: round1(n.carbs ?? 0),
    fat: round1(n.fat ?? 0),
    sugar: round1(n.sugar ?? 0),
  };
}

function round1(n) {
  return Math.round(n * 10) / 10;
}
