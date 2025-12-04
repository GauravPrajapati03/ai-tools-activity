// Recipe Manager - Vanilla JS SPA
// Data is stored in localStorage under the key "recipes".
// Main sections: state + storage helpers, rendering, form handling, filters, event wiring.

/* -----------------------------
   State and constants
------------------------------ */
const STORAGE_KEY = "recipes";
let recipes = [];
let filteredRecipes = [];
let editingId = null; // null means creating; otherwise holds recipe id

/* -----------------------------
   Elements
------------------------------ */
const recipeGridEl = document.getElementById("recipeGrid");
const recipeDetailEl = document.getElementById("recipeDetail");
const detailSectionEl = document.getElementById("detailSection");
const emptyStateEl = document.getElementById("emptyState");

const searchInputEl = document.getElementById("searchInput");
const difficultyFilterEl = document.getElementById("difficultyFilter");
const addRecipeBtnEl = document.getElementById("addRecipeBtn");

const formSectionEl = document.getElementById("formSection");
const formTitleEl = document.getElementById("formTitle");
const recipeFormEl = document.getElementById("recipeForm");
const formErrorEl = document.getElementById("formError");
const cancelBtnEl = document.getElementById("cancelBtn");
const submitBtnEl = document.getElementById("submitBtn");

const titleEl = document.getElementById("title");
const descriptionEl = document.getElementById("description");
const ingredientsEl = document.getElementById("ingredients");
const stepsEl = document.getElementById("steps");
const prepTimeEl = document.getElementById("prepTime");
const difficultyEl = document.getElementById("difficulty");
const imageUrlEl = document.getElementById("imageUrl");

/* -----------------------------
   Default data (used on first load or reset)
------------------------------ */
const defaultRecipes = [
  { id: 0, title: "Pasta Carbonara", description: "Classic Italian pasta", ingredients: "Pasta, eggs, bacon, parmesan", steps: "Cook pasta. Fry bacon. Mix eggs with cheese. Combine all.", prepTime: "20 mins", difficulty: "Medium", imageUrl: "" },
  { id: 1, title: "Margherita Pizza", description: "Simple tomato and mozzarella pizza", ingredients: "Pizza dough, tomato sauce, mozzarella, basil, olive oil", steps: "Shape dough. Spread sauce. Add mozzarella. Bake. Top with basil.", prepTime: "45 mins", difficulty: "Medium", imageUrl: "" },
  { id: 2, title: "Avocado Toast", description: "Quick and healthy breakfast", ingredients: "Bread, avocado, lemon, salt, pepper, chili flakes", steps: "Toast bread. Mash avocado with lemon, salt, pepper. Spread and top with chili.", prepTime: "10 mins", difficulty: "Easy", imageUrl: "" },
  { id: 3, title: "Chicken Curry", description: "Spicy Indian-style curry", ingredients: "Chicken, onions, tomatoes, ginger-garlic, spices, yogurt", steps: "Sauté onions. Add spices and chicken. Add tomatoes and yogurt. Simmer.", prepTime: "60 mins", difficulty: "Hard", imageUrl: "" },
  { id: 4, title: "Chocolate Brownies", description: "Rich fudgy dessert", ingredients: "Butter, sugar, eggs, cocoa, flour, vanilla, salt", steps: "Melt butter. Mix with sugar and eggs. Add cocoa and flour. Bake.", prepTime: "35 mins", difficulty: "Medium", imageUrl: "" }
];

/* -----------------------------
   Storage helpers
------------------------------ */
/**
 * Load recipes from localStorage; on corruption or missing, reset to default.
 */
function loadRecipes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveRecipes(defaultRecipes);
      return [...defaultRecipes];
    }
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) throw new Error("Data is not an array");
    // Validate minimal schema
    data.forEach(r => {
      if (typeof r.id !== "number" || typeof r.title !== "string") {
        throw new Error("Invalid schema");
      }
    });
    return data;
  } catch (err) {
    console.warn("localStorage data was corrupted. Resetting to default.", err);
    saveRecipes(defaultRecipes);
    return [...defaultRecipes];
  }
}

/**
 * Save recipes array to localStorage.
 * @param {Array} data
 */
function saveRecipes(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error("Failed to save recipes:", err);
  }
}

/* -----------------------------
   Rendering
------------------------------ */
/**
 * Render recipe cards in the grid.
 * @param {Array} list
 */
function renderRecipeList(list) {
  recipeGridEl.innerHTML = "";
  if (!list || list.length === 0) {
    emptyStateEl.hidden = false;
    return;
  }
  emptyStateEl.hidden = true;

  const frag = document.createDocumentFragment();

  list.forEach(recipe => {
    const card = document.createElement("article");
    card.className = "recipe-card";
    card.setAttribute("data-id", recipe.id);

    // Image area
    const imageDiv = document.createElement("div");
    imageDiv.className = "card-image";
    if (recipe.imageUrl && recipe.imageUrl.trim() !== "") {
      const img = document.createElement("img");
      img.src = recipe.imageUrl;
      img.alt = recipe.title;
      imageDiv.innerHTML = "";
      imageDiv.appendChild(img);
    } else {
      imageDiv.textContent = "No image";
    }

    // Body
    const body = document.createElement("div");
    body.className = "card-body";

    const h3 = document.createElement("h3");
    h3.className = "card-title";
    h3.textContent = recipe.title;

    const pDesc = document.createElement("p");
    pDesc.className = "card-desc";
    pDesc.textContent = recipe.description;

    const badge = document.createElement("span");
    const diffClass = recipe.difficulty ? recipe.difficulty.toLowerCase() : "easy";
    badge.className = `badge ${diffClass}`;
    badge.textContent = recipe.difficulty || "Easy";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const viewBtn = document.createElement("button");
    viewBtn.className = "button";
    viewBtn.textContent = "View";
    viewBtn.addEventListener("click", () => renderRecipeDetail(recipe.id));

    const editBtn = document.createElement("button");
    editBtn.className = "button edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEditRecipe(recipe.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "button delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteRecipe(recipe.id));

    actions.append(viewBtn, editBtn, deleteBtn);
    body.append(h3, pDesc, badge, actions);

    card.append(imageDiv, body);
    frag.appendChild(card);

    // Clicking card title or image also selects detail
    imageDiv.addEventListener("click", () => renderRecipeDetail(recipe.id));
    h3.addEventListener("click", () => renderRecipeDetail(recipe.id));
  });

  recipeGridEl.appendChild(frag);
}

/**
 * Render recipe detail panel for a selected recipe id.
 * @param {number} recipeId
 */
function renderRecipeDetail(recipeId) {
  const recipe = recipes.find(r => r.id === recipeId);
  if (!recipe) {
    recipeDetailEl.innerHTML = `<p class="muted">Recipe not found.</p>`;
    return;
  }

  const hasImage = recipe.imageUrl && recipe.imageUrl.trim() !== "";
  recipeDetailEl.innerHTML = `
    ${hasImage ? `<img src="${escapeHtml(recipe.imageUrl)}" alt="${escapeHtml(recipe.title)}">` : ""}
    <h3>${escapeHtml(recipe.title)}</h3>
    <div class="meta">
      <span class="badge ${recipe.difficulty.toLowerCase()}">${escapeHtml(recipe.difficulty)}</span>
      <span class="badge">${escapeHtml(recipe.prepTime)}</span>
    </div>
    <p>${escapeHtml(recipe.description)}</p>
    <h4>Ingredients</h4>
    <ul>
      ${formatList(recipe.ingredients).map(item => `<li>${escapeHtml(item)}</li>`).join("")}
    </ul>
    <h4>Steps</h4>
    <ol>
      ${formatList(recipe.steps).map(step => `<li>${escapeHtml(step)}</li>`).join("")}
    </ol>
  `;
}

/* -----------------------------
   Utilities
------------------------------ */
/**
 * Basic HTML escaping to prevent injection in innerHTML usage.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Convert a comma or newline separated string to trimmed array.
 * @param {string} text
 */
function formatList(text) {
  if (!text) return [];
  return text
    .split(/\r?\n|,/)
    .map(s => s.trim())
    .filter(Boolean);
}

/**
 * Generate a new unique id (max existing id + 1).
 */
function nextId() {
  if (recipes.length === 0) return 0;
  return Math.max(...recipes.map(r => r.id)) + 1;
}

/* -----------------------------
   Form handling
------------------------------ */
/**
 * Start creating a new recipe (reset form).
 */
function startCreateRecipe() {
  editingId = null;
  formTitleEl.textContent = "Add Recipe";
  recipeFormEl.reset();
  formErrorEl.hidden = true;
  imageUrlEl.value = "";
  difficultyEl.value = "";
  titleEl.focus();
}

/**
 * Start editing an existing recipe by id.
 * @param {number} id
 */
function startEditRecipe(id) {
  const recipe = recipes.find(r => r.id === id);
  if (!recipe) return;
  editingId = id;
  formTitleEl.textContent = "Edit Recipe";
  formErrorEl.hidden = true;

  titleEl.value = recipe.title;
  descriptionEl.value = recipe.description;
  ingredientsEl.value = recipe.ingredients;
  stepsEl.value = recipe.steps;
  prepTimeEl.value = recipe.prepTime;
  difficultyEl.value = recipe.difficulty;
  imageUrlEl.value = recipe.imageUrl || "";
  titleEl.focus();
}

/**
 * Validate required fields; returns { valid: boolean, message?: string }
 */
function validateForm() {
  const requiredFields = [
    { el: titleEl, name: "Title" },
    { el: descriptionEl, name: "Description" },
    { el: ingredientsEl, name: "Ingredients" },
    { el: stepsEl, name: "Steps / Instructions" },
    { el: prepTimeEl, name: "Prep Time" },
    { el: difficultyEl, name: "Difficulty" }
  ];

  for (const { el, name } of requiredFields) {
    if (!el.value || el.value.trim() === "" || (el === difficultyEl && el.value === "")) {
      return { valid: false, message: `${name} is required.` };
    }
  }

  // Optional URL: if present, basic format check
  const url = imageUrlEl.value.trim();
  if (url && !/^https?:\/\/.+/i.test(url)) {
    return { valid: false, message: "Image URL must start with http:// or https:// (or leave it empty)." };
  }

  return { valid: true };
}

/**
 * Handle form submission for create or update.
 * @param {SubmitEvent} e
 */
function handleFormSubmit(e) {
  e.preventDefault();
  const { valid, message } = validateForm();
  if (!valid) {
    formErrorEl.textContent = message || "Please fill all required fields.";
    formErrorEl.hidden = false;
    return;
  }
  formErrorEl.hidden = true;

  const payload = {
    id: editingId ?? nextId(),
    title: titleEl.value.trim(),
    description: descriptionEl.value.trim(),
    ingredients: ingredientsEl.value.trim(),
    steps: stepsEl.value.trim(),
    prepTime: prepTimeEl.value.trim(),
    difficulty: difficultyEl.value,
    imageUrl: imageUrlEl.value.trim()
  };

  if (editingId === null) {
    recipes.push(payload);
  } else {
    const idx = recipes.findIndex(r => r.id === editingId);
    if (idx !== -1) {
      recipes[idx] = payload;
    }
  }

  saveRecipes(recipes);
  applyFilters();
  renderRecipeList(filteredRecipes);
  renderRecipeDetail(payload.id);
  startCreateRecipe(); // reset form back to Add
}

/**
 * Cancel form editing/creation.
 */
function cancelForm() {
  startCreateRecipe();
  formErrorEl.hidden = true;
}

/* -----------------------------
   CRUD operations
------------------------------ */
/**
 * Delete a recipe by id.
 * @param {number} id
 */
function deleteRecipe(id) {
  const ok = confirm("Delete this recipe? This cannot be undone.");
  if (!ok) return;

  recipes = recipes.filter(r => r.id !== id);
  saveRecipes(recipes);
  applyFilters();
  renderRecipeList(filteredRecipes);

  // If the deleted recipe was shown in detail, clear the detail
  const current = recipes[0];
  if (current) {
    renderRecipeDetail(current.id);
  } else {
    recipeDetailEl.innerHTML = `<p class="muted">No recipes available. Add a new one.</p>`;
  }

  // If we were editing this recipe, reset the form state
  if (editingId === id) {
    startCreateRecipe();
  }
}

/* -----------------------------
   Search & Filter
------------------------------ */
/**
 * Apply both search and difficulty filters to the recipes array.
 */
function applyFilters() {
  const query = (searchInputEl.value || "").trim().toLowerCase();
  const diff = difficultyFilterEl.value;

  filteredRecipes = recipes.filter(r => {
    const titleMatch = r.title.toLowerCase().includes(query);
    const difficultyMatch = diff === "All" || r.difficulty === diff;
    return titleMatch && difficultyMatch;
  });
}

/* -----------------------------
   Event wiring
------------------------------ */
function bindEvents() {
  addRecipeBtnEl.addEventListener("click", startCreateRecipe);
  recipeFormEl.addEventListener("submit", handleFormSubmit);
  cancelBtnEl.addEventListener("click", cancelForm);

  searchInputEl.addEventListener("input", () => {
    applyFilters();
    renderRecipeList(filteredRecipes);
  });

  difficultyFilterEl.addEventListener("change", () => {
    applyFilters();
    renderRecipeList(filteredRecipes);
  });
}

/* -----------------------------
   Bootstrap
------------------------------ */
function init() {
  recipes = loadRecipes();
  applyFilters();
  renderRecipeList(filteredRecipes);

  // Preselect the first recipe in detail if available
  if (recipes.length > 0) {
    renderRecipeDetail(recipes[0].id);
  }

  bindEvents();
  startCreateRecipe(); // initialize form in "Add" mode
}

document.addEventListener("DOMContentLoaded", init);