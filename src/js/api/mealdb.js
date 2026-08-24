import { API_BASE, USDA_API_KEY } from "../config.js";

async function getJSON(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`Request failed (${res.status}) for ${url}`);
  return res.json();
}

/* Categories & Areas */

export async function fetchCategories() {
  const data = await getJSON(`${API_BASE}/meals/categories`);
  return data.results;
}

export async function fetchAreas() {
  const data = await getJSON(`${API_BASE}/meals/areas`);
  return data.results.map((a) => a.name);
}

/* Search & Filter */

export async function searchMeals({ q = "", page = 1, limit = 25 } = {}) {
  const params = new URLSearchParams({ q, page, limit });
  const data = await getJSON(`${API_BASE}/meals/search?${params}`);
  return data.results.map(normalizeMeal);
}

export async function filterMeals({ category = "", area = "", ingredient = "", page = 1, limit = 25 } = {}) {
  const params = new URLSearchParams({ page, limit });
  if (category) params.set("category", category);
  if (area) params.set("area", area);
  if (ingredient) params.set("ingredient", ingredient);

  const data = await getJSON(`${API_BASE}/meals/filter?${params}`);
  return data.results.map(normalizeMeal);
}

export async function getRandomMeals(count = 25) {
  const data = await getJSON(`${API_BASE}/meals/random?count=${count}`);
  return data.results.map(normalizeMeal);
}

export async function getMealById(id) {
  const data = await getJSON(`${API_BASE}/meals/${encodeURIComponent(id)}`);
  return normalizeMeal(data.result);
}

function normalizeMeal(raw) {
  return {
    id: raw.id,
    name: raw.name,
    category: raw.category,
    area: raw.area,
    thumbnail: raw.thumbnail,
    instructions: raw.instructions,
    youtube: raw.youtube,
    tags: raw.tags || [],
    source: raw.source,
    ingredients: (raw.ingredients || []).map((i) => ({ name: i.ingredient, measure: i.measure })),
  };
}

export async function analyzeNutrition(meal) {
  const ingredientStrings = meal.ingredients.map((i) => `${i.measure} ${i.name}`.trim());

  const res = await fetch(`${API_BASE}/nutrition/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": USDA_API_KEY,
    },
    body: JSON.stringify({
      recipeName: meal.name,
      ingredients: ingredientStrings,
    }),
  });

  if (!res.ok) throw new Error(`Nutrition request failed (${res.status})`);
  const responseData = await res.json();
  const n = responseData.data?.totals ?? {};

  return {
    calories: Math.round(n.calories ?? 0),
    protein: Math.round(n.protein ?? 0),
    carbs: Math.round(n.carbs ?? 0),
    fat: Math.round(n.fat ?? 0),
    fiber: Math.round(n.fiber ?? 0),
    sugar: Math.round(n.sugar ?? 0),
  };
}
