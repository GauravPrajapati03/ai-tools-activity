/* app.js */

/*
  Recipe Manager - Single Page App (Vanilla JS)
  - Stores data in localStorage under key "recipes"
  - Provides CRUD, search, filter, responsive UI
  - No inline event handlers; all JS via addEventListener
*/

/* ---------- Constants & DOM ---------- */
const STORAGE_KEY = 'recipes';

const dom = {
  searchInput: document.getElementById('searchInput'),
  difficultyFilter: document.getElementById('difficultyFilter'),
  addRecipeBtn: document.getElementById('addRecipeBtn'),
  cardsGrid: document.getElementById('cardsGrid'),
  detailSection: document.getElementById('detailSection'),
  formModal: document.getElementById('formModal'),
  recipeForm: document.getElementById('recipeForm'),
  formTitle: document.getElementById('formTitle'),
  formError: document.getElementById('formError'),
  saveBtn: document.getElementById('saveBtn'),
  cancelBtn: document.getElementById('cancelBtn'),
  // form fields
  recipeId: document.getElementById('recipeId'),
  title: document.getElementById('title'),
  description: document.getElementById('description'),
  ingredients: document.getElementById('ingredients'),
  steps: document.getElementById('steps'),
  prepTime: document.getElementById('prepTime'),
  difficulty: document.getElementById('difficulty'),
  imageUrl: document.getElementById('imageUrl'),
};

/* ---------- In-memory state ---------- */
let recipes = [];        // array of recipe objects
let currentDetailId = null; // id of currently selected recipe
let editingId = null;    // id when editing (null when adding new)
let filters = {
  search: '',
  difficulty: 'All'
};

/* ---------- Utility: Default data & helpers ---------- */
function getDefaultRecipes() {
  return [
    {
      id: 0,
      title: "Pasta Carbonara",
      description: "Classic Italian pasta",
      ingredients: "Pasta\nEggs\nBacon\nParmesan",
      steps: "Cook pasta.\nFry bacon.\nMix eggs with cheese.\nCombine all.",
      prepTime: "20 mins",
      difficulty: "Medium",
      imageUrl: ""
    },
    {
      id: 1,
      title: "Tomato Basil Soup",
      description: "Comforting blended tomato soup",
      ingredients: "Tomatoes\nOnion\nGarlic\nBasil\nVegetable stock",
      steps: "Sauté onions and garlic.\nAdd tomatoes and stock.\nSimmer and blend.\nSeason and serve with basil.",
      prepTime: "35 mins",
      difficulty: "Easy",
      imageUrl: ""
    },
    {
      id: 2,
      title: "Grilled Chicken Salad",
      description: "Healthy salad with grilled chicken",
      ingredients: "Chicken breast\nMixed greens\nCherry tomatoes\nCucumber\nDressing",
      steps: "Season and grill chicken.\nChop vegetables.\nSlice chicken and toss with greens and dressing.",
      prepTime: "25 mins",
      difficulty: "Easy",
      imageUrl: ""
    },
    {
      id: 3,
      title: "Beef Stroganoff",
      description: "Rich and creamy beef dish",
      ingredients: "Beef strips\nMushrooms\nOnion\nSour cream\nStock",
      steps: "Sear beef.\nCook mushrooms and onion.\nAdd stock and simmer.\nStir in sour cream.",
      prepTime: "45 mins",
      difficulty: "Hard",
      imageUrl: ""
    },
    {
      id: 4,
      title: "Avocado Toast",
      description: "Quick and tasty breakfast",
      ingredients: "Bread\nAvocado\nSalt\nPepper\nLemon",
      steps: "Toast bread.\nMash avocado with seasoning.\nSpread and serve.",
      prepTime: "10 mins",
      difficulty: "Easy",
      imageUrl: ""
    }
  ];
}

function generateId() {
  // simple unique id using timestamp + random
  return Date.now() + Math.floor(Math.random() * 1000);
}

/* ---------- Storage functions ---------- */
function loadRecipes() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    // first load: set default recipes
    recipes = getDefaultRecipes();
    saveRecipes();
    return recipes;
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('Storage does not contain an array');
    recipes = parsed;
  } catch (err) {
    console.error('Error parsing recipes from localStorage:', err);
    // reset to defaults and continue
    recipes = getDefaultRecipes();
    saveRecipes();
  }
  return recipes;
}

function saveRecipes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

/* ---------- Rendering ---------- */
function renderList() {
  // clear
  dom.cardsGrid.innerHTML = '';

  const filtered = getFilteredRecipes();

  if (filtered.length === 0) {
    const el = document.createElement('div');
    el.className = 'muted note';
    el.textContent = 'No recipes match your search/filter.';
    dom.cardsGrid.appendChild(el);
    return;
  }

  filtered.forEach(r => {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.id = r.id;

    const header = document.createElement('div');
    header.className = 'card-header';

    const titleWrap = document.createElement('div');
    const h3 = document.createElement('h3');
    h3.textContent = r.title;
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = `${r.prepTime} • ${r.difficulty}`;
    titleWrap.appendChild(h3);
    titleWrap.appendChild(meta);

    header.appendChild(titleWrap);

    const actions = document.createElement('div');
    actions.className = 'card-actions';
    const viewBtn = document.createElement('button');
    viewBtn.className = 'btn-small';
    viewBtn.textContent = 'View';
    viewBtn.addEventListener('click', () => {
      showDetail(r.id);
      // scroll to detail on narrow screens
      if (window.innerWidth < 720) {
        document.querySelector('.detail-section').scrollIntoView({behavior: 'smooth'});
      }
    });

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-small';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openForm('edit', r.id));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-small';
    delBtn.style.borderColor = '#f3d1d9';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => {
      if (confirm(`Delete "${r.title}"? This cannot be undone.`)) {
        deleteRecipe(r.id);
      }
    });

    actions.appendChild(viewBtn);
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    card.appendChild(header);

    const body = document.createElement('div');
    body.className = 'card-body';
    const desc = document.createElement('p');
    desc.textContent = r.description;
    desc.className = 'small';
    body.appendChild(desc);

    card.appendChild(body);
    card.appendChild(actions);

    dom.cardsGrid.appendChild(card);
  });
}

function renderDetail(recipe) {
  // Replace content of detailSection with full details
  dom.detailSection.innerHTML = '';
  if (!recipe) {
    dom.detailSection.innerHTML = '<p class="muted">Select a recipe to see full details.</p>';
    return;
  }

  if (recipe.imageUrl) {
    const img = document.createElement('img');
    img.src = recipe.imageUrl;
    img.alt = recipe.title;
    dom.detailSection.appendChild(img);
  }

  const h2 = document.createElement('h2');
  h2.textContent = recipe.title;
  dom.detailSection.appendChild(h2);

  const desc = document.createElement('p');
  desc.className = 'muted';
  desc.textContent = recipe.description;
  dom.detailSection.appendChild(desc);

  const meta = document.createElement('p');
  meta.className = 'small';
  meta.textContent = `Prep Time: ${recipe.prepTime} • Difficulty: ${recipe.difficulty}`;
  dom.detailSection.appendChild(meta);

  const ingTitle = document.createElement('h3');
  ingTitle.textContent = 'Ingredients';
  ingTitle.style.marginTop = '10px';
  dom.detailSection.appendChild(ingTitle);

  const ingList = document.createElement('ul');
  ingList.className = 'list';
  // ingredients expected as newline separated string
  recipe.ingredients.split('\n').filter(Boolean).forEach(i => {
    const li = document.createElement('li');
    li.textContent = i.trim();
    ingList.appendChild(li);
  });
  dom.detailSection.appendChild(ingList);

  const stepsTitle = document.createElement('h3');
  stepsTitle.textContent = 'Steps';
  stepsTitle.style.marginTop = '10px';
  dom.detailSection.appendChild(stepsTitle);

  const stepsList = document.createElement('ol');
  stepsList.className = 'list';
  recipe.steps.split('\n').filter(Boolean).forEach(s => {
    const li = document.createElement('li');
    li.textContent = s.trim();
    stepsList.appendChild(li);
  });
  dom.detailSection.appendChild(stepsList);

  // Add Edit/Delete buttons in detail view as convenience
  const detailActions = document.createElement('div');
  detailActions.style.marginTop = '12px';
  detailActions.style.display = 'flex';
  detailActions.style.gap = '10px';

  const editBtn = document.createElement('button');
  editBtn.className = 'primary';
  editBtn.style.padding = '8px 10px';
  editBtn.textContent = 'Edit';
  editBtn.addEventListener('click', () => openForm('edit', recipe.id));

  const delBtn = document.createElement('button');
  delBtn.textContent = 'Delete';
  delBtn.style.padding = '8px 10px';
  delBtn.addEventListener('click', () => {
    if (confirm(`Delete "${recipe.title}"? This cannot be undone.`)) {
      deleteRecipe(recipe.id);
    }
  });

  detailActions.appendChild(editBtn);
  detailActions.appendChild(delBtn);
  dom.detailSection.appendChild(detailActions);
}

/* ---------- Filtering ---------- */
function getFilteredRecipes() {
  const s = filters.search.trim().toLowerCase();
  const diff = filters.difficulty;

  return recipes.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(s);
    const matchesDiff = (diff === 'All') ? true : (r.difficulty === diff);
    return matchesSearch && matchesDiff;
  });
}

/* ---------- CRUD ---------- */
function addRecipe(obj) {
  // Ensure id
  if (typeof obj.id === 'undefined' || obj.id === null) {
    obj.id = generateId();
  }
  recipes.unshift(obj); // newest first
  saveRecipes();
  renderList();
  showDetail(obj.id);
}

function updateRecipe(id, updated) {
  const idx = recipes.findIndex(r => r.id === id);
  if (idx === -1) return;
  recipes[idx] = { ...recipes[idx], ...updated, id };
  saveRecipes();
  renderList();
  showDetail(id);
}

function deleteRecipe(id) {
  recipes = recipes.filter(r => r.id !== id);
  saveRecipes();
  // if deleted item was showing in detail, clear detail
  if (currentDetailId === id) {
    currentDetailId = null;
    renderDetail(null);
  } else {
    // keep current detail if exists
    const curr = recipes.find(r => r.id === currentDetailId);
    renderDetail(curr || null);
  }
  renderList();
}

/* ---------- Form handling ---------- */
function openForm(mode = 'add', id = null) {
  dom.formError.textContent = '';
  dom.recipeForm.reset();
  dom.recipeId.value = '';
  editingId = null;

  if (mode === 'add') {
    dom.formTitle.textContent = 'Add Recipe';
    dom.saveBtn.textContent = 'Add';
    dom.formModal.setAttribute('aria-hidden', 'false');
  } else if (mode === 'edit') {
    const recipe = recipes.find(r => r.id === id);
    if (!recipe) return alert('Recipe not found');
    dom.formTitle.textContent = 'Edit Recipe';
    dom.saveBtn.textContent = 'Update';
    // populate fields
    dom.recipeId.value = recipe.id;
    dom.title.value = recipe.title;
    dom.description.value = recipe.description;
    dom.ingredients.value = recipe.ingredients;
    dom.steps.value = recipe.steps;
    dom.prepTime.value = recipe.prepTime;
    dom.difficulty.value = recipe.difficulty;
    dom.imageUrl.value = recipe.imageUrl || '';
    editingId = recipe.id;
    dom.formModal.setAttribute('aria-hidden', 'false');
  }
}

function closeForm() {
  dom.formModal.setAttribute('aria-hidden', 'true');
  dom.formError.textContent = '';
  editingId = null;
}

function validateForm() {
  // All fields except imageUrl must be non-empty
  const title = dom.title.value.trim();
  const description = dom.description.value.trim();
  const ingredients = dom.ingredients.value.trim();
  const steps = dom.steps.value.trim();
  const prepTime = dom.prepTime.value.trim();
  const difficulty = dom.difficulty.value;

  if (!title || !description || !ingredients || !steps || !prepTime || !difficulty) {
    return 'Please fill out all required fields (all except Image URL).';
  }
  return null;
}

dom.recipeForm.addEventListener('submit', (e) => {
  e.preventDefault();
  dom.formError.textContent = '';

  const err = validateForm();
  if (err) {
    dom.formError.textContent = err;
    return;
  }

  // gather data
  const payload = {
    title: dom.title.value.trim(),
    description: dom.description.value.trim(),
    ingredients: dom.ingredients.value.trim(),
    steps: dom.steps.value.trim(),
    prepTime: dom.prepTime.value.trim(),
    difficulty: dom.difficulty.value,
    imageUrl: dom.imageUrl.value.trim()
  };

  if (editingId) {
    updateRecipe(editingId, payload);
  } else {
    // new recipe
    payload.id = generateId();
    addRecipe(payload);
  }

  closeForm();
});

/* ---------- Detail ---------- */
function showDetail(id) {
  const recipe = recipes.find(r => r.id === id);
  currentDetailId = recipe ? id : null;
  renderDetail(recipe);
}

/* ---------- Event wiring ---------- */
function wireEvents() {
  dom.addRecipeBtn.addEventListener('click', () => openForm('add'));

  dom.cancelBtn.addEventListener('click', (e) => {
    e.preventDefault();
    closeForm();
  });

  // close modal when clicking outside panel
  dom.formModal.addEventListener('click', (e) => {
    if (e.target === dom.formModal) closeForm();
  });

  dom.searchInput.addEventListener('input', (e) => {
    filters.search = e.target.value;
    renderList();
  });

  dom.difficultyFilter.addEventListener('change', (e) => {
    filters.difficulty = e.target.value;
    renderList();
  });

  // keyboard: escape closes form
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (dom.formModal.getAttribute('aria-hidden') === 'false') closeForm();
    }
  });
}

/* ---------- Init ---------- */
function init() {
  loadRecipes();
  wireEvents();
  renderList();

  // show first recipe in detail by default (if any)
  if (recipes.length > 0) {
    showDetail(recipes[0].id);
  } else {
    renderDetail(null);
  }
}

/* ---------- Start app ---------- */
init();

/* ---------- Expose some functions for debugging (optional) ---------- */
window.RecipeManager = {
  loadRecipes,
  saveRecipes,
  getRecipes: () => recipes,
  addRecipe,
  updateRecipe,
  deleteRecipe
};
