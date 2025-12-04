// Recipe Manager App
// Vanilla JS single-page app with localStorage persistence

(function () {
  "use strict";

  const STORAGE_KEY = "recipes";

  // ===== DOM Elements =====
  const recipesGrid = document.getElementById("recipesGrid");
  const recipeDetail = document.getElementById("recipeDetail");
  const searchInput = document.getElementById("searchInput");
  const difficultyFilter = document.getElementById("difficultyFilter");
  const addRecipeBtn = document.getElementById("addRecipeBtn");

  const recipeForm = document.getElementById("recipeForm");
  const formTitle = document.getElementById("formTitle");
  const formError = document.getElementById("formError");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  const fieldId = document.getElementById("recipeId");
  const fieldTitle = document.getElementById("title");
  const fieldDescription = document.getElementById("description");
  const fieldIngredients = document.getElementById("ingredients");
  const fieldSteps = document.getElementById("steps");
  const fieldPrepTime = document.getElementById("prepTime");
  const fieldDifficulty = document.getElementById("difficulty");
  const fieldImageUrl = document.getElementById("imageUrl");

  let recipes = [];
  let filteredRecipes = [];

  // ===== Sample Data =====
  function getDefaultRecipes() {
    return [
      {
        id: 0,
        title: "Pasta Carbonara",
        description: "Classic Italian pasta",
        ingredients: "Pasta, eggs, bacon, parmesan",
        steps: "Cook pasta. Fry bacon. Mix eggs with cheese. Combine all.",
        prepTime: "20 mins",
        difficulty: "Medium",
        imageUrl: "",
      },
      {
        id: 1,
        title: "Avocado Toast",
        description: "Simple and healthy breakfast",
        ingredients: "Bread, avocado, salt, pepper, lemon juice",
        steps: "Toast bread. Mash avocado with seasoning. Spread on toast.",
        prepTime: "10 mins",
        difficulty: "Easy",
        imageUrl: "",
      },
      {
        id: 2,
        title: "Chicken Stir Fry",
        description: "Quick weeknight dinner",
        ingredients: "Chicken breast, mixed vegetables, soy sauce, garlic, oil",
        steps:
          "Slice chicken and veggies. Stir-fry chicken. Add veggies and sauce. Cook until tender.",
        prepTime: "25 mins",
        difficulty: "Medium",
        imageUrl: "",
      },
      {
        id: 3,
        title: "Chocolate Brownies",
        description: "Rich and fudgy dessert",
        ingredients:
          "Butter, sugar, eggs, cocoa powder, flour, vanilla extract",
        steps:
          "Melt butter. Mix with sugar and eggs. Add dry ingredients. Bake until set.",
        prepTime: "35 mins",
        difficulty: "Hard",
        imageUrl: "",
      },
      {
        id: 4,
        title: "Greek Salad",
        description: "Fresh and crunchy salad",
        ingredients:
          "Tomatoes, cucumber, red onion, olives, feta, olive oil, oregano",
        steps:
          "Chop vegetables. Toss with olives and feta. Dress with oil and oregano.",
        prepTime: "15 mins",
        difficulty: "Easy",
        imageUrl: "",
      },
    ];
  }

  // ===== Storage Helpers =====
  function loadRecipes() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        const defaults = getDefaultRecipes();
        saveRecipes(defaults);
        return defaults;
      }
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        throw new Error("Invalid data");
      }
      return parsed;
    } catch (e) {
      console.warn("Failed to load recipes from localStorage, resetting.", e);
      const defaults = getDefaultRecipes();
      saveRecipes(defaults);
      return defaults;
    }
  }

  function saveRecipes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.warn("Failed to save recipes to localStorage.", e);
    }
  }

  // ===== Rendering =====
  function applyFilters() {
    const term = (searchInput.value || "").trim().toLowerCase();
    const diff = difficultyFilter.value || "All";

    filteredRecipes = recipes.filter((recipe) => {
      const matchesTitle = recipe.title.toLowerCase().includes(term);
      const matchesDifficulty = diff === "All" || recipe.difficulty === diff;
      return matchesTitle && matchesDifficulty;
    });
  }

  function renderRecipesList() {
    applyFilters();
    recipesGrid.innerHTML = "";

    if (!filteredRecipes.length) {
      const empty = document.createElement("p");
      empty.textContent =
        "No recipes found. Try adjusting your search or filters.";
      empty.style.color = "#9ca3af";
      empty.style.fontSize = "0.9rem";
      recipesGrid.appendChild(empty);
      return;
    }

    filteredRecipes.forEach((recipe) => {
      const card = document.createElement("article");
      card.className = "recipe-card";

      const header = document.createElement("div");
      header.className = "recipe-card-header";

      const titleEl = document.createElement("h3");
      titleEl.className = "recipe-card-title";
      titleEl.textContent = recipe.title;

      const diffPill = document.createElement("span");
      diffPill.className =
        "difficulty-pill " + getDifficultyClass(recipe.difficulty);
      diffPill.textContent = recipe.difficulty;

      header.appendChild(titleEl);
      header.appendChild(diffPill);

      const desc = document.createElement("p");
      desc.className = "recipe-card-description";
      desc.textContent = recipe.description;

      const meta = document.createElement("p");
      meta.className = "recipe-card-meta";
      meta.textContent = "Prep: " + recipe.prepTime;

      const footer = document.createElement("div");
      footer.className = "recipe-card-footer";

      const viewLink = document.createElement("button");
      viewLink.type = "button";
      viewLink.className = "secondary-btn view-link";
      viewLink.textContent = "View";
      viewLink.addEventListener("click", () => {
        renderRecipeDetail(recipe.id);
      });

      const actions = document.createElement("div");
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "card-btn edit";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        populateFormForEdit(recipe);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "card-btn delete";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => {
        handleDeleteRecipe(recipe.id);
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      footer.appendChild(viewLink);
      footer.appendChild(actions);

      card.appendChild(header);
      card.appendChild(desc);
      card.appendChild(meta);
      card.appendChild(footer);

      recipesGrid.appendChild(card);
    });
  }

  function getDifficultyClass(level) {
    if (level === "Easy") return "difficulty-easy";
    if (level === "Medium") return "difficulty-medium";
    if (level === "Hard") return "difficulty-hard";
    return "";
  }

  function renderRecipeDetail(id) {
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe) {
      recipeDetail.innerHTML =
        '<p class="recipe-detail empty-state">Recipe not found.</p>';
      return;
    }

    recipeDetail.classList.remove("empty-state");
    recipeDetail.innerHTML = "";

    const titleEl = document.createElement("h3");
    titleEl.textContent = recipe.title;

    const meta = document.createElement("div");
    meta.className = "recipe-detail-meta";
    const diffSpan = document.createElement("span");
    diffSpan.textContent = recipe.difficulty;
    diffSpan.className =
      "difficulty-pill " + getDifficultyClass(recipe.difficulty);
    const prepSpan = document.createElement("span");
    prepSpan.textContent = "Prep: " + recipe.prepTime;
    meta.appendChild(diffSpan);
    meta.appendChild(prepSpan);

    recipeDetail.appendChild(titleEl);
    recipeDetail.appendChild(meta);

    if (recipe.imageUrl) {
      const img = document.createElement("img");
      img.src = recipe.imageUrl;
      img.alt = recipe.title;
      img.className = "recipe-detail-image";
      recipeDetail.appendChild(img);
    }

    const ingTitle = document.createElement("h4");
    ingTitle.className = "detail-section-title";
    ingTitle.textContent = "Ingredients";

    const ingList = document.createElement("ul");
    ingList.className = "detail-list";
    recipe.ingredients
      .split(",")
      .map((i) => i.trim())
      .filter(Boolean)
      .forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        ingList.appendChild(li);
      });

    const stepsTitle = document.createElement("h4");
    stepsTitle.className = "detail-section-title";
    stepsTitle.textContent = "Steps";

    const stepsList = document.createElement("ol");
    stepsList.className = "detail-steps";
    recipe.steps
      .split(/\n+|\./)
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((step) => {
        const li = document.createElement("li");
        li.textContent = step;
        stepsList.appendChild(li);
      });

    recipeDetail.appendChild(ingTitle);
    recipeDetail.appendChild(ingList);
    recipeDetail.appendChild(stepsTitle);
    recipeDetail.appendChild(stepsList);
  }

  // ===== Form Handling =====
  function resetForm() {
    recipeForm.reset();
    fieldId.value = "";
    formTitle.textContent = "Add Recipe";
    hideError();
  }

  function populateFormForEdit(recipe) {
    fieldId.value = String(recipe.id);
    fieldTitle.value = recipe.title;
    fieldDescription.value = recipe.description;
    fieldIngredients.value = recipe.ingredients;
    fieldSteps.value = recipe.steps;
    fieldPrepTime.value = recipe.prepTime;
    fieldDifficulty.value = recipe.difficulty;
    fieldImageUrl.value = recipe.imageUrl || "";
    formTitle.textContent = "Edit Recipe";
    hideError();
  }

  function showError(message) {
    formError.textContent = message;
    formError.classList.remove("hidden");
  }

  function hideError() {
    formError.textContent = "";
    formError.classList.add("hidden");
  }

  function validateForm() {
    if (!fieldTitle.value.trim()) return "Title is required.";
    if (!fieldDescription.value.trim()) return "Description is required.";
    if (!fieldIngredients.value.trim()) return "Ingredients are required.";
    if (!fieldSteps.value.trim()) return "Steps are required.";
    if (!fieldPrepTime.value.trim()) return "Prep time is required.";
    if (!fieldDifficulty.value) return "Difficulty is required.";
    return "";
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    hideError();

    const error = validateForm();
    if (error) {
      showError(error);
      return;
    }

    const idRaw = fieldId.value;
    const recipeData = {
      id: idRaw ? Number(idRaw) : generateNewId(),
      title: fieldTitle.value.trim(),
      description: fieldDescription.value.trim(),
      ingredients: fieldIngredients.value.trim(),
      steps: fieldSteps.value.trim(),
      prepTime: fieldPrepTime.value.trim(),
      difficulty: fieldDifficulty.value,
      imageUrl: fieldImageUrl.value.trim(),
    };

    if (idRaw) {
      // Update existing
      recipes = recipes.map((r) => (r.id === recipeData.id ? recipeData : r));
    } else {
      recipes.push(recipeData);
    }

    saveRecipes(recipes);
    renderRecipesList();
    renderRecipeDetail(recipeData.id);
    resetForm();
  }

  function generateNewId() {
    if (!recipes.length) return 0;
    return (
      Math.max.apply(
        null,
        recipes.map((r) => r.id)
      ) + 1
    );
  }

  function handleDeleteRecipe(id) {
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe) {
      return;
    }
    const confirmed = window.confirm('Delete recipe "' + recipe.title + '"?');
    if (!confirmed) return;

    recipes = recipes.filter((r) => r.id !== id);
    saveRecipes(recipes);
    renderRecipesList();

    // If the deleted recipe was showing in detail, clear or show first recipe
    const currentDetailRecipe = recipes.find((r) => r.id === id);
    if (!currentDetailRecipe) {
      if (recipes.length) {
        renderRecipeDetail(recipes[0].id);
      } else {
        recipeDetail.classList.add("empty-state");
        recipeDetail.innerHTML = "<p>Select a recipe to see details.</p>";
      }
    }
  }

  // ===== Event Wiring =====
  function initEventListeners() {
    searchInput.addEventListener("input", () => {
      renderRecipesList();
    });

    difficultyFilter.addEventListener("change", () => {
      renderRecipesList();
    });

    addRecipeBtn.addEventListener("click", () => {
      resetForm();
      fieldTitle.focus();
    });

    recipeForm.addEventListener("submit", handleFormSubmit);

    cancelEditBtn.addEventListener("click", () => {
      resetForm();
    });
  }

  // ===== Init =====
  function init() {
    // Initialize error area as hidden
    formError.classList.add("hidden");

    recipes = loadRecipes();
    renderRecipesList();
    if (recipes.length) {
      renderRecipeDetail(recipes[0].id);
    }
    initEventListeners();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
