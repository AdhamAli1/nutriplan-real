import { DAILY_TARGETS } from "../config.js";

const state = {
  currentPage: "meals",
  lastMeals: [],
  lastProducts: [],
  activeNutriGrade: "",
};

export function getState() {
  return state;
}

export function setLastMeals(meals) {
  state.lastMeals = meals;
}

export function setLastProducts(products) {
  state.lastProducts = products;
}

export function setActiveNutriGrade(grade) {
  state.activeNutriGrade = grade;
}

export function setCurrentPage(page) {
  state.currentPage = page;
}

// ---------------- Food Log (localStorage) ----------------

const LOG_KEY = "nutriplan_food_log";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function readLog() {
  try {
    return JSON.parse(localStorage.getItem(LOG_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function writeLog(entries) {
  localStorage.setItem(LOG_KEY, JSON.stringify(entries));
}

export function addLogEntry({ name, calories, protein, carbs, fat }) {
  const entries = readLog();
  entries.push({
    id: crypto.randomUUID(),
    date: todayKey(),
    name,
    calories: Math.round(calories) || 0,
    protein: Math.round(protein) || 0,
    carbs: Math.round(carbs) || 0,
    fat: Math.round(fat) || 0,
    loggedAt: new Date().toISOString(),
  });
  writeLog(entries);
}

export function removeLogEntry(id) {
  writeLog(readLog().filter((e) => e.id !== id));
}

export function clearTodayLog() {
  const key = todayKey();
  writeLog(readLog().filter((e) => e.date !== key));
}

export function getTodayEntries() {
  const key = todayKey();
  return readLog()
    .filter((e) => e.date === key)
    .sort((a, b) => b.loggedAt.localeCompare(a.loggedAt));
}

export function getTodayTotals() {
  return getTodayEntries().reduce(
    (t, e) => ({
      calories: t.calories + e.calories,
      protein: t.protein + e.protein,
      carbs: t.carbs + e.carbs,
      fat: t.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function getWeeklyCalories() {
  const entries = readLog();
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const total = entries.filter((e) => e.date === key).reduce((sum, e) => sum + e.calories, 0);
    days.push({ label: d.toLocaleDateString(undefined, { weekday: "short" }), calories: total });
  }

  return days;
}

export { DAILY_TARGETS };
