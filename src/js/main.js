import * as mealApi from "./api/mealdb.js";
import * as productApi from "./api/products.js";
import * as ui from "./ui/components.js";
import * as state from "./state/appState.js";
import { DEFAULT_SERVINGS } from "./config.js";

const el = {
  loadingOverlay: document.getElementById("app-loading-overlay"),
  navLinks: document.querySelectorAll(".nav-link"),
  headerTitle: document.querySelector("#header h1"),
  headerSubtitle: document.querySelector("#header p"),

  // Meals page
  searchFiltersSection: document.getElementById("search-filters-section"),
  categoriesSection: document.getElementById("meal-categories-section"),
  recipesSection: document.getElementById("all-recipes-section"),
  categoriesGrid: document.getElementById("categories-grid"),
  recipesGrid: document.getElementById("recipes-grid"),
  recipesCount: document.getElementById("recipes-count"),
  searchInput: document.getElementById("search-input"),

  // Meal details
  mealDetails: document.getElementById("meal-details"),
  backToMealsBtn: document.getElementById("back-to-meals-btn"),
  heroImg: document.querySelector("#meal-details img"),
  heroTitle: document.querySelector("#meal-details h1"),
  heroServings: document.getElementById("hero-servings"),
  heroCalories: document.getElementById("hero-calories"),
  logMealBtn: document.getElementById("log-meal-btn"),
  ingredientsContainer: document.querySelector(
    "#meal-details .grid.grid-cols-1.md\\:grid-cols-2",
  ),
  instructionsContainer: document.querySelector("#meal-details .space-y-4"),
  nutritionContainer: document.getElementById("nutrition-facts-container"),
  videoIframe: document.querySelector("#meal-details iframe"),
  videoSection: document
    .querySelector("#meal-details .fa-video")
    ?.closest(".bg-white"),

  // Product scanner
  productsSection: document.getElementById("products-section"),
  productSearchInput: document.getElementById("product-search-input"),
  barcodeInput: document.getElementById("barcode-input"),
  searchProductBtn: document.getElementById("search-product-btn"),
  lookupBarcodeBtn: document.getElementById("lookup-barcode-btn"),
  productsGrid: document.getElementById("products-grid"),
  productsCount: document.getElementById("products-count"),
  nutriScoreFilters: document.querySelectorAll(".nutri-score-filter"),
  productCategoryBtns: document.querySelectorAll(".product-category-btn"),

  // Food log
  foodlogSection: document.getElementById("foodlog-section"),
  foodlogDate: document.getElementById("foodlog-date"),
  foodlogTodaySection: document.getElementById("foodlog-today-section"),
  loggedItemsList: document.getElementById("logged-items-list"),
  clearFoodlogBtn: document.getElementById("clear-foodlog"),
  weeklyChart: document.getElementById("weekly-chart"),
  quickLogBtns: document.querySelectorAll(".quick-log-btn"),
};

const MEALS_SECTIONS = [
  el.searchFiltersSection,
  el.categoriesSection,
  el.recipesSection,
];
const ALL_SECTIONS = [
  ...MEALS_SECTIONS,
  el.mealDetails,
  el.productsSection,
  el.foodlogSection,
];

/* NAVIGATION */

function showOnly(sectionsToShow) {
  ALL_SECTIONS.forEach((section) => {
    if (!section) return;
    section.style.display = sectionsToShow.includes(section) ? "" : "none";
  });
}

function goToMeals() {
  state.setCurrentPage("meals");
  showOnly(MEALS_SECTIONS);
  setHeader(
    "Meals & Recipes",
    "Discover delicious and nutritious recipes tailored for you",
  );
  setActiveNav(0);
}

function goToProducts() {
  state.setCurrentPage("products");
  showOnly([el.productsSection]);
  setHeader("Product Scanner", "Search packaged products or scan a barcode");
  setActiveNav(1);
}

function goToFoodLog() {
  state.setCurrentPage("foodlog");
  showOnly([el.foodlogSection]);
  setHeader("Food Log", "Track and monitor your daily nutrition intake");
  setActiveNav(2);
  renderFoodLogPage();
}

function goToMealDetails(mealId) {
  showOnly([el.mealDetails]);
  loadMealDetails(mealId);
}

function setHeader(title, subtitle) {
  if (el.headerTitle) el.headerTitle.textContent = title;
  if (el.headerSubtitle) el.headerSubtitle.textContent = subtitle;
}

function setActiveNav(index) {
  el.navLinks.forEach((link, i) => {
    link.classList.toggle("bg-emerald-50", i === index);
    link.classList.toggle("text-emerald-700", i === index);
    link.classList.toggle("text-gray-600", i !== index);
  });
}

el.navLinks.forEach((link, i) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    if (i === 0) goToMeals();
    else if (i === 1) goToProducts();
    else if (i === 2) goToFoodLog();
    document.getElementById("sidebar")?.classList.remove("open");
  });
});

el.backToMealsBtn?.addEventListener("click", goToMeals);

document.getElementById("header-menu-btn")?.addEventListener("click", () => {
  document.getElementById("sidebar")?.classList.add("open");
});
document.getElementById("sidebar-close-btn")?.addEventListener("click", () => {
  document.getElementById("sidebar")?.classList.remove("open");
});
document.getElementById("sidebar-overlay")?.addEventListener("click", () => {
  document.getElementById("sidebar")?.classList.remove("open");
});

/* MEALS PAGE */

async function loadCategories() {
  try {
    const categories = await mealApi.fetchCategories();
    el.categoriesGrid.innerHTML = categories.map(ui.categoryCard).join("");
  } catch (err) {
    el.categoriesGrid.innerHTML = ui.errorState(err.message);
  }
}

async function loadInitialRecipes() {
  el.recipesGrid.innerHTML = ui.loadingSpinner();
  try {
    const meals = await mealApi.getRandomMeals(25);
    renderRecipes(meals);
  } catch (err) {
    el.recipesGrid.innerHTML = ui.errorState(err.message);
  }
}

function renderRecipes(meals) {
  state.setLastMeals(meals);
  el.recipesCount.textContent = `Showing ${meals.length} recipe${meals.length === 1 ? "" : "s"}`;
  el.recipesGrid.innerHTML = meals.length
    ? meals.map(ui.recipeCard).join("")
    : ui.emptyState("No recipes found", "Try searching for something else");
}

el.categoriesGrid?.addEventListener("click", async (e) => {
  const card = e.target.closest(".category-card");
  if (!card) return;
  el.recipesGrid.innerHTML = ui.loadingSpinner();
  try {
    const meals = await mealApi.filterMeals({
      category: card.dataset.category,
    });
    renderRecipes(meals);
    el.recipesSection.scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    el.recipesGrid.innerHTML = ui.errorState(err.message);
  }
});

el.recipesGrid?.addEventListener("click", (e) => {
  const card = e.target.closest(".recipe-card");
  if (!card) return;
  goToMealDetails(card.dataset.mealId);
});

let searchTimer = null;
el.searchInput?.addEventListener("input", () => {
  clearTimeout(searchTimer);
  const query = el.searchInput.value.trim();
  searchTimer = setTimeout(async () => {
    el.recipesGrid.innerHTML = ui.loadingSpinner();
    try {
      const meals = query
        ? await mealApi.searchMeals({ q: query })
        : await mealApi.getRandomMeals(25);
      renderRecipes(meals);
    } catch (err) {
      el.recipesGrid.innerHTML = ui.errorState(err.message);
    }
  }, 400);
});

/* MEAL DETAILS PAGE */

async function loadMealDetails(mealId) {
  el.heroTitle.textContent = "Loading…";
  el.ingredientsContainer.innerHTML = ui.loadingSpinner();
  el.instructionsContainer.innerHTML = "";
  el.nutritionContainer.innerHTML = ui.loadingSpinner();

  try {
    const meal = await mealApi.getMealById(mealId);

    el.heroImg.src = meal.thumbnail;
    el.heroImg.alt = meal.name;
    el.heroTitle.textContent = meal.name;
    el.heroServings.textContent = `${DEFAULT_SERVINGS} servings`;
    el.logMealBtn.dataset.mealId = meal.id;

    el.ingredientsContainer.innerHTML = meal.ingredients
      .map(ui.ingredientRow)
      .join("");

    const steps = meal.instructions || [];
    el.instructionsContainer.innerHTML = steps.length
      ? steps.map((step, i) => ui.instructionStep(i + 1, step)).join("")
      : `<p class="text-gray-500">No instructions provided.</p>`;

    if (meal.youtube && el.videoIframe) {
      el.videoIframe.src = toEmbedUrl(meal.youtube);
      el.videoSection.style.display = "";
    } else if (el.videoSection) {
      el.videoSection.style.display = "none";
    }

    mealApi
      .analyzeNutrition(meal)
      .then((nutrition) => {
        el.nutritionContainer.innerHTML = ui.nutritionFactsPanel(
          nutrition,
          DEFAULT_SERVINGS,
        );
        if (nutrition)
          el.heroCalories.textContent = `${Math.round(nutrition.calories / DEFAULT_SERVINGS)} cal/serving`;
      })
      .catch(() => {
        el.nutritionContainer.innerHTML = ui.nutritionFactsPanel(
          null,
          DEFAULT_SERVINGS,
        );
      });

    el.logMealBtn.dataset.mealName = meal.name;
  } catch (err) {
    el.heroTitle.textContent = "Couldn't load this meal";
    el.ingredientsContainer.innerHTML = ui.errorState(err.message);
  }
}

function toEmbedUrl(watchUrl) {
  try {
    const url = new URL(watchUrl);
    const id = url.searchParams.get("v") || url.pathname.split("/").pop();
    return `https://www.youtube.com/embed/${id}`;
  } catch {
    return "";
  }
}

el.logMealBtn?.addEventListener("click", async () => {
  const name = el.logMealBtn.dataset.mealName || "Logged meal";

  let nutrition = null;
  try {
    const meal = await mealApi.getMealById(el.logMealBtn.dataset.mealId);
    nutrition = await mealApi.analyzeNutrition(meal);
  } catch (err){
    console.log(e);
  }

  const perServing = nutrition
    ? {
        calories: nutrition.calories / DEFAULT_SERVINGS,
        protein: nutrition.protein / DEFAULT_SERVINGS,
        carbs: nutrition.carbs / DEFAULT_SERVINGS,
        fat: nutrition.fat / DEFAULT_SERVINGS,
      }
    : { calories: 0, protein: 0, carbs: 0, fat: 0 };

  state.addLogEntry({ name, ...perServing });
  notify("Logged!", `${name} was added to today's food log.`, "success");
});

function renderProducts(products) {
  state.setLastProducts(products);
  el.productsCount.textContent = `${products.length} product${products.length === 1 ? "" : "s"} found`;
  applyNutriScoreFilter(); // renders using the currently active grade filter
}

function applyNutriScoreFilter() {
  const grade = state.getState().activeNutriGrade;
  const products = state.getState().lastProducts;
  const filtered = grade
    ? products.filter((p) => p.nutriscore === grade)
    : products;

  el.productsGrid.innerHTML = filtered.length
    ? filtered.map(ui.productCard).join("")
    : ui.emptyState("No products match this filter");
}

async function runProductSearch() {
  const query = el.productSearchInput.value.trim();
  if (!query) return;
  el.productsGrid.innerHTML = ui.loadingSpinner();
  try {
    const products = await productApi.searchProducts({ q: query });
    renderProducts(products);
  } catch (err) {
    el.productsGrid.innerHTML = ui.errorState(err.message);
  }
}

async function runBarcodeLookup() {
  const barcode = el.barcodeInput.value.trim();
  if (!barcode) return;
  el.productsGrid.innerHTML = ui.loadingSpinner();
  try {
    const product = await productApi.getProductByBarcode(barcode);
    renderProducts([product]);
  } catch (err) {
    el.productsGrid.innerHTML = ui.errorState(
      "No product found for that barcode.",
    );
  }
}

el.searchProductBtn?.addEventListener("click", runProductSearch);
el.productSearchInput?.addEventListener(
  "keydown",
  (e) => e.key === "Enter" && runProductSearch(),
);
el.lookupBarcodeBtn?.addEventListener("click", runBarcodeLookup);
el.barcodeInput?.addEventListener(
  "keydown",
  (e) => e.key === "Enter" && runBarcodeLookup(),
);

el.nutriScoreFilters.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.setActiveNutriGrade(btn.dataset.grade);
    el.nutriScoreFilters.forEach((b) =>
      b.classList.remove("ring-2", "ring-offset-1", "ring-emerald-500"),
    );
    btn.classList.add("ring-2", "ring-offset-1", "ring-emerald-500");
    applyNutriScoreFilter();
  });
});

let categoryLookupPromise = null;
function getCategoryLookup() {
  if (!categoryLookupPromise)
    categoryLookupPromise = productApi.getProductCategories();
  return categoryLookupPromise;
}

function findCategoryId(categories, label) {
  const target = label.trim().toLowerCase();
  const exact = categories.find((c) => c.name.toLowerCase() === target);
  if (exact) return exact.id;
  const partial = categories.find(
    (c) =>
      c.name.toLowerCase().includes(target) ||
      target.includes(c.name.toLowerCase()),
  );
  return partial ? partial.id : target;
}

el.productCategoryBtns.forEach((btn) => {
  btn.addEventListener("click", async () => {
    const label = btn.textContent.trim();
    el.productsGrid.innerHTML = ui.loadingSpinner();
    try {
      const categories = await getCategoryLookup();
      const categoryId = findCategoryId(categories, label);
      const products = await productApi.getProductsByCategory(categoryId);
      renderProducts(products);
    } catch (err) {
      el.productsGrid.innerHTML = ui.errorState(err.message);
    }
  });
});

el.productsGrid?.addEventListener("click", (e) => {
  const btn = e.target.closest(".log-product-btn");
  if (!btn) return;
  const product = state
    .getState()
    .lastProducts.find((p) => String(p.barcode) === btn.dataset.barcode);
  if (!product) return;

  state.addLogEntry({
    name: product.name,
    calories: product.calories,
    protein: product.protein,
    carbs: product.carbs,
    fat: product.fat,
  });
  notify(
    "Logged!",
    `${product.name} was added to today's food log.`,
    "success",
  );
});

function renderFoodLogPage() {
  el.foodlogDate.textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const totals = state.getTodayTotals();
  const entries = state.getTodayEntries();

  const progressGrid = el.foodlogTodaySection.querySelector(".grid");
  progressGrid.outerHTML = ui.foodLogSummary(totals, state.DAILY_TARGETS);

  const countLabel = el.foodlogTodaySection.querySelector("h4");
  if (countLabel) countLabel.textContent = `Logged Items (${entries.length})`;

  el.clearFoodlogBtn.style.display = entries.length ? "" : "none";

  el.loggedItemsList.innerHTML = entries.length
    ? entries.map(ui.loggedItemRow).join("")
    : ui.emptyLoggedItems();

  renderWeeklyChart();
}

el.loggedItemsList?.addEventListener("click", (e) => {
  const btn = e.target.closest(".remove-entry-btn");
  if (!btn) return;
  state.removeLogEntry(btn.dataset.entryId);
  renderFoodLogPage();
});

el.clearFoodlogBtn?.addEventListener("click", async () => {
  const result = await Swal.fire({
    title: "Clear today's log?",
    text: "This removes every item logged today. This can't be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Clear it",
    confirmButtonColor: "#dc2626",
  });
  if (result.isConfirmed) {
    state.clearTodayLog();
    renderFoodLogPage();
  }
});

el.quickLogBtns.forEach((btn, index) => {
  btn.addEventListener("click", () => {
    if (index === 0) goToMeals();
    else if (index === 1) goToProducts();
    else promptCustomEntry();
  });
});

async function promptCustomEntry() {
  const { value: formValues } = await Swal.fire({
    title: "Add a custom entry",
    html: `
      <input id="swal-name" class="swal2-input" placeholder="Food name">
      <input id="swal-calories" type="number" class="swal2-input" placeholder="Calories">
      <input id="swal-protein" type="number" class="swal2-input" placeholder="Protein (g)">
      <input id="swal-carbs" type="number" class="swal2-input" placeholder="Carbs (g)">
      <input id="swal-fat" type="number" class="swal2-input" placeholder="Fat (g)">
    `,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: "Add",
    preConfirm: () => ({
      name: document.getElementById("swal-name").value || "Custom entry",
      calories: Number(document.getElementById("swal-calories").value) || 0,
      protein: Number(document.getElementById("swal-protein").value) || 0,
      carbs: Number(document.getElementById("swal-carbs").value) || 0,
      fat: Number(document.getElementById("swal-fat").value) || 0,
    }),
  });

  if (formValues) {
    state.addLogEntry(formValues);
    renderFoodLogPage();
  }
}

function renderWeeklyChart() {
  const days = state.getWeeklyCalories();
  Plotly.newPlot(
    el.weeklyChart,
    [
      {
        x: days.map((d) => d.label),
        y: days.map((d) => d.calories),
        type: "bar",
        marker: { color: "#10b981" },
      },
    ],
    {
      margin: { t: 10, r: 10, l: 40, b: 30 },
      height: 256,
      yaxis: { title: "kcal" },
    },
    { displayModeBar: false, responsive: true },
  );
}

function notify(title, text, icon) {
  Swal.fire({ title, text, icon, timer: 1800, showConfirmButton: false });
}

async function init() {
  await Promise.all([loadCategories(), loadInitialRecipes()]);
  el.loadingOverlay.style.display = "none";
  goToMeals();
}

init();
