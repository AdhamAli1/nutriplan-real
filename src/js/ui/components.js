/*
  ==============================================================
  ui/components.js
  ==============================================================
  Every function here is "pure": data goes in, an HTML string
  comes out. Nothing in this file touches document/querySelector
  or adds event listeners -- that's main.js's job. This split
  means you can change how something LOOKS without ever touching
  how it BEHAVES, and vice versa.

  The Tailwind classes below are copied from the example cards
  that were already in index.html, so new cards look identical
  to the design instead of introducing a mismatched style.
*/

export function loadingSpinner() {
  return `
    <div class="col-span-full flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>`;
}

export function emptyState(message, sub = "", icon = "fa-search") {
  return `
    <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
      <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <i class="fa-solid ${icon} text-gray-400 text-2xl"></i>
      </div>
      <p class="text-gray-500 text-lg">${message}</p>
      ${sub ? `<p class="text-gray-400 text-sm mt-2">${sub}</p>` : ""}
    </div>`;
}

export function errorState(message) {
  return `
    <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
      <div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
        <i class="fa-solid fa-triangle-exclamation text-red-400 text-2xl"></i>
      </div>
      <p class="text-red-500 text-lg font-medium">Something went wrong</p>
      <p class="text-gray-400 text-sm mt-2">${message}</p>
    </div>`;
}

/* ---------------- Categories ---------------- */

const CATEGORY_ICONS = {
  beef: "fa-drumstick-bite", chicken: "fa-drumstick-bite", seafood: "fa-fish",
  vegetarian: "fa-carrot", vegan: "fa-leaf", dessert: "fa-ice-cream",
  pasta: "fa-bowl-food", breakfast: "fa-egg", side: "fa-utensils",
  starter: "fa-bowl-rice", lamb: "fa-drumstick-bite", pork: "fa-bacon",
};

export function categoryCard(category) {
  const icon = CATEGORY_ICONS[category.name?.toLowerCase()] || "fa-utensils";
  return `
    <div
      class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
      data-category="${category.name}"
    >
      <div class="flex items-center gap-2.5">
        <div class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
          <i class="fa-solid ${icon}"></i>
        </div>
        <div><h3 class="text-sm font-bold text-gray-900">${category.name}</h3></div>
      </div>
    </div>`;
}

/* ---------------- Recipe cards ---------------- */

export function recipeCard(meal) {
  return `
    <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-meal-id="${meal.id}">
      <div class="relative h-48 overflow-hidden">
        <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
             src="${meal.thumbnail}" alt="${meal.name}" loading="lazy" />
        <div class="absolute bottom-3 left-3 flex gap-2">
          ${meal.category ? `<span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">${meal.category}</span>` : ""}
          ${meal.area ? `<span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">${meal.area}</span>` : ""}
        </div>
      </div>
      <div class="p-4">
        <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${meal.name}</h3>
        <div class="flex items-center justify-between text-xs mt-3">
          <span class="font-semibold text-gray-900"><i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>${meal.category ?? ""}</span>
          <span class="font-semibold text-gray-500"><i class="fa-solid fa-globe text-blue-500 mr-1"></i>${meal.area ?? ""}</span>
        </div>
      </div>
    </div>`;
}

/* ---------------- Meal details ---------------- */

export function ingredientRow(ingredient) {
  return `
    <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
      <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />
      <span class="text-gray-700">
        <span class="font-medium text-gray-900">${ingredient.measure}</span> ${ingredient.name}
      </span>
    </div>`;
}

export function instructionStep(index, text) {
  return `
    <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
      <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">${index}</div>
      <p class="text-gray-700 leading-relaxed pt-2">${text}</p>
    </div>`;
}

export function nutritionFactsPanel(nutrition, servings) {
  if (!nutrition) {
    return `
      <p class="text-sm text-gray-500 mb-4">Per serving</p>
      <div class="text-center py-8 text-gray-400">
        <i class="fa-solid fa-circle-info text-2xl mb-2"></i>
        <p class="text-sm">Nutrition data unavailable.</p>
        <p class="text-xs mt-1">Add a USDA API key in <code>config.js</code> to enable this.</p>
      </div>`;
  }

  const perServing = {
    calories: Math.round(nutrition.calories / servings),
    protein: Math.round(nutrition.protein / servings),
    carbs: Math.round(nutrition.carbs / servings),
    fat: Math.round(nutrition.fat / servings),
  };

  const bar = (color, label, grams, max) => `
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-3 h-3 rounded-full bg-${color}-500"></div>
        <span class="text-gray-700">${label}</span>
      </div>
      <span class="font-bold text-gray-900">${grams}g</span>
    </div>
    <div class="w-full bg-gray-100 rounded-full h-2">
      <div class="bg-${color}-500 h-2 rounded-full" style="width:${Math.min(100, Math.round((grams / max) * 100))}%"></div>
    </div>`;

  return `
    <p class="text-sm text-gray-500 mb-4">Per serving (of ${servings})</p>
    <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">
      <p class="text-sm text-gray-600">Calories per serving</p>
      <p class="text-4xl font-bold text-emerald-600">${perServing.calories}</p>
      <p class="text-xs text-gray-500 mt-1">Total: ${nutrition.calories} cal</p>
    </div>
    <div class="space-y-4">
      ${bar("emerald", "Protein", perServing.protein, 50)}
      ${bar("blue", "Carbs", perServing.carbs, 300)}
      ${bar("purple", "Fat", perServing.fat, 70)}
    </div>`;
}

/* ---------------- Product cards ---------------- */

const NUTRISCORE_COLORS = { a: "bg-green-500", b: "bg-lime-500", c: "bg-yellow-500", d: "bg-orange-500", e: "bg-red-500" };

export function productCard(product) {
  const scoreColor = NUTRISCORE_COLORS[product.nutriscore] || "bg-gray-400";
  return `
    <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-barcode="${product.barcode}">
      <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
        ${product.image ? `<img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${product.image}" alt="${product.name}" loading="lazy" />` : `<i class="fa-solid fa-box-open text-gray-300 text-4xl"></i>`}
        ${product.nutriscore ? `<div class="absolute top-2 left-2 ${scoreColor} text-white text-xs font-bold px-2 py-1 rounded uppercase">Nutri-Score ${product.nutriscore}</div>` : ""}
        ${product.nova ? `<div class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${product.nova}">${product.nova}</div>` : ""}
      </div>
      <div class="p-4">
        <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${product.brand || "&nbsp;"}</p>
        <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${product.name}</h3>
        <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
          ${product.quantity ? `<span><i class="fa-solid fa-weight-scale mr-1"></i>${product.quantity}</span>` : ""}
          <span><i class="fa-solid fa-fire mr-1"></i>${product.calories} kcal/100g</span>
        </div>
        <div class="grid grid-cols-3 gap-1 text-center">
          <div class="bg-emerald-50 rounded p-1.5"><p class="text-xs font-bold text-emerald-700">${product.protein}g</p><p class="text-[10px] text-gray-500">Protein</p></div>
          <div class="bg-blue-50 rounded p-1.5"><p class="text-xs font-bold text-blue-700">${product.carbs}g</p><p class="text-[10px] text-gray-500">Carbs</p></div>
          <div class="bg-purple-50 rounded p-1.5"><p class="text-xs font-bold text-purple-700">${product.fat}g</p><p class="text-[10px] text-gray-500">Fat</p></div>
        </div>
        <button class="log-product-btn mt-3 w-full py-2 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-semibold hover:bg-emerald-100 transition-colors" data-barcode="${product.barcode}">
          <i class="fa-solid fa-plus mr-1"></i>Log this product
        </button>
      </div>
    </div>`;
}

/* ---------------- Food Log ---------------- */

export function foodLogSummary(totals, targets) {
  const bar = (bg, label, value, target) => {
    const pct = Math.min(100, Math.round((value / target) * 100));
    return `
      <div class="bg-${bg}-50 rounded-xl p-4">
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-semibold text-gray-700">${label}</span>
          <span class="text-sm text-gray-500">${value} / ${target}${label === "Calories" ? " kcal" : "g"}</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2.5">
          <div class="bg-${bg}-500 h-2.5 rounded-full" style="width:${pct}%"></div>
        </div>
      </div>`;
  };

  return `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      ${bar("emerald", "Calories", totals.calories, targets.calories)}
      ${bar("blue", "Protein", totals.protein, targets.protein)}
      ${bar("amber", "Carbs", totals.carbs, targets.carbs)}
      ${bar("purple", "Fat", totals.fat, targets.fat)}
    </div>`;
}

export function loggedItemRow(entry) {
  const time = new Date(entry.loggedAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return `
    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-xl" data-entry-id="${entry.id}">
      <div>
        <p class="font-semibold text-gray-900 text-sm">${entry.name}</p>
        <p class="text-xs text-gray-500">${entry.calories} kcal &middot; P ${entry.protein}g &middot; C ${entry.carbs}g &middot; F ${entry.fat}g &middot; ${time}</p>
      </div>
      <button class="remove-entry-btn text-gray-400 hover:text-red-500" data-entry-id="${entry.id}" aria-label="Remove entry">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>`;
}

export function emptyLoggedItems() {
  return `
    <div class="text-center py-8 text-gray-500">
      <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
      <p class="font-medium">No meals logged today</p>
      <p class="text-sm">Add meals from the Meals page or scan products</p>
    </div>`;
}
