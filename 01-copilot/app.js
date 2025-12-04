/*
    app.js responsibilities:
    - Manage recipes persisted in localStorage under the `STORAGE_KEY`.
    - Seed default data ("My Special Recipe" first) if storage missing or corrupted.
    - Expose CRUD: create, read, update, delete recipes and keep UI in sync.
    - Render recipe grid, detail view, and an add/edit form panel.
    - Provide search and difficulty filtering and form validation.
*/

const STORAGE_KEY = 'recipes';
let recipes = [];
let selectedId = null;

const defaultSeed = () => ([
    {
        id: 0,
        title: 'My Special Recipe',
        description: 'A personal favorite. Tweak to your taste.',
        ingredients: 'Your favorite ingredients',
        steps: 'Combine ingredients and cook to taste.',
        prepTime: '30 min',
        difficulty: 'Medium',
        imageUrl: ''
    },
    {
        id: 1,
        title: 'Spaghetti Bolognese',
        description: 'Classic Italian meat sauce with pasta.',
        ingredients: 'Spaghetti, ground beef, tomato sauce, onions, garlic',
        steps: 'Cook spaghetti. Brown beef with onions and garlic. Add tomato sauce. Combine.',
        prepTime: '45 min',
        difficulty: 'Medium',
        imageUrl: ''
    },
    {
        id: 2,
        title: 'Chicken Salad',
        description: 'Light and healthy.',
        ingredients: 'Chicken breast, lettuce, tomatoes, cucumbers, dressing',
        steps: 'Grill chicken. Chop vegetables. Mix together with dressing.',
        prepTime: '20 min',
        difficulty: 'Easy',
        imageUrl: ''
    },
    {
        id: 3,
        title: 'Beef Stew',
        description: 'Comforting slow-cooked stew.',
        ingredients: 'Beef, potatoes, carrots, onions, beef broth',
        steps: 'Brown beef. Add vegetables and broth. Simmer until tender.',
        prepTime: '3 hours',
        difficulty: 'Hard',
        imageUrl: ''
    }
]);

function loadRecipes() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        recipes = defaultSeed();
        saveRecipes();
        return;
    }
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) throw new Error('Invalid data');
        recipes = parsed;
    } catch (err) {
        console.error('Failed to parse recipes from localStorage, reseeding.', err);
        recipes = defaultSeed();
        saveRecipes();
    }
}

function saveRecipes() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
    } catch (err) {
        console.error('Failed to save recipes:', err);
        alert('Unable to save recipes to localStorage. See console for details.');
    }
}

function getNextId() {
    if (!recipes.length) return 0;
    return recipes.reduce((max, r) => Math.max(max, r.id), -1) + 1;
}

/* Rendering */
function renderRecipes() {
    const grid = document.getElementById('recipe-grid');
    grid.innerHTML = '';

    const q = (document.getElementById('search-input').value || '').trim().toLowerCase();
    const difficulty = document.getElementById('difficulty-filter').value;

    const visible = recipes.filter(r => {
        const matchesQ = !q || r.title.toLowerCase().includes(q);
        const matchesDiff = difficulty === 'all' || difficulty === '' || r.difficulty === difficulty;
        return matchesQ && matchesDiff;
    });

    visible.forEach(r => grid.appendChild(createCard(r)));
}

function createCard(recipe) {
    const el = document.createElement('article');
    el.className = 'recipe-card';
    el.dataset.id = recipe.id;

    const img = recipe.imageUrl ? `<img src="${escapeHtml(recipe.imageUrl)}" alt="${escapeHtml(recipe.title)}"/>` : '';
    el.innerHTML = `
        ${img}
        <h3>${escapeHtml(recipe.title)}</h3>
        <div class="meta">${escapeHtml(recipe.description || '')}</div>
        <div class="card-actions">
            <button data-action="view">View</button>
            <button data-action="edit">Edit</button>
            <button data-action="delete">Delete</button>
        </div>
    `;

    el.querySelector('[data-action="view"]').addEventListener('click', () => selectRecipe(recipe.id));
    el.querySelector('[data-action="edit"]').addEventListener('click', () => openForm('edit', recipe.id));
    el.querySelector('[data-action="delete"]').addEventListener('click', () => confirmDelete(recipe.id));

    return el;
}

function renderDetail(recipe) {
    const container = document.getElementById('recipe-detail');
    if (!recipe) {
        container.innerHTML = '<p class="placeholder">Select a recipe to view details.</p>';
        return;
    }

    const img = recipe.imageUrl ? `<img src="${escapeHtml(recipe.imageUrl)}" alt="${escapeHtml(recipe.title)}"/>` : '';
    container.innerHTML = `
        ${img}
        <h3>${escapeHtml(recipe.title)}</h3>
        <p class="meta">Prep time: ${escapeHtml(recipe.prepTime || '')} • Difficulty: ${escapeHtml(recipe.difficulty || '')}</p>
        <p><strong>Description:</strong> ${escapeHtml(recipe.description || '')}</p>
        <p><strong>Ingredients:</strong><br/>${nl2br(escapeHtml(recipe.ingredients || ''))}</p>
        <p><strong>Steps:</strong><br/>${nl2br(escapeHtml(recipe.steps || ''))}</p>
        <div style="margin-top:10px;display:flex;gap:8px">
            <button id="detail-edit" class="primary">Edit</button>
            <button id="detail-delete">Delete</button>
        </div>
    `;

    document.getElementById('detail-edit').addEventListener('click', () => openForm('edit', recipe.id));
    document.getElementById('detail-delete').addEventListener('click', () => confirmDelete(recipe.id));
}

/* Selection */
function selectRecipe(id) {
    selectedId = id;
    const recipe = recipes.find(r => r.id === id) || null;
    renderDetail(recipe);
}

/* Form handling */
function openForm(mode = 'add', id = null) {
    const panel = document.getElementById('form-panel');
    const form = document.getElementById('recipe-form');
    const titleEl = document.getElementById('form-title');
    const errors = document.getElementById('form-errors');
    errors.textContent = '';

    if (mode === 'add') {
        titleEl.textContent = 'Add Recipe';
        form.reset();
        form.id.value = '';
    } else {
        titleEl.textContent = 'Edit Recipe';
        const recipe = recipes.find(r => r.id === id);
        if (!recipe) return;
        form.id.value = recipe.id;
        form.title.value = recipe.title || '';
        form.description.value = recipe.description || '';
        form.ingredients.value = recipe.ingredients || '';
        form.steps.value = recipe.steps || '';
        form.prepTime.value = recipe.prepTime || '';
        form.difficulty.value = recipe.difficulty || '';
        form.imageUrl.value = recipe.imageUrl || '';
    }

    panel.classList.remove('hidden');
}

function closeForm() {
    document.getElementById('form-panel').classList.add('hidden');
    document.getElementById('form-errors').textContent = '';
}

function confirmDelete(id) {
    const recipe = recipes.find(r => r.id === id);
    if (!recipe) return;
    if (!confirm(`Delete recipe "${recipe.title}"?`)) return;
    deleteRecipe(id);
}

function deleteRecipe(id) {
    recipes = recipes.filter(r => r.id !== id);
    saveRecipes();
    renderRecipes();
    if (selectedId === id) {
        selectedId = null;
        renderDetail(null);
    }
}

function handleFormSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const errors = [];
    const id = form.id.value ? Number(form.id.value) : null;
    const title = form.title.value.trim();
    const description = form.description.value.trim();
    const ingredients = form.ingredients.value.trim();
    const steps = form.steps.value.trim();
    const prepTime = form.prepTime.value.trim();
    const difficulty = form.difficulty.value;
    const imageUrl = form.imageUrl.value.trim();

    if (!title) errors.push('Title is required.');
    if (!description) errors.push('Description is required.');
    if (!ingredients) errors.push('Ingredients are required.');
    if (!steps) errors.push('Steps/instructions are required.');
    if (!prepTime) errors.push('Prep time is required.');
    if (!difficulty) errors.push('Difficulty is required.');

    const errEl = document.getElementById('form-errors');
    if (errors.length) {
        errEl.innerHTML = errors.map(e => `<div>• ${escapeHtml(e)}</div>`).join('');
        return;
    }

    if (id === null) {
        const newRecipe = {
            id: getNextId(),
            title,
            description,
            ingredients,
            steps,
            prepTime,
            difficulty,
            imageUrl
        };
        recipes.push(newRecipe);
        saveRecipes();
        renderRecipes();
        selectRecipe(newRecipe.id);
    } else {
        const recipe = recipes.find(r => r.id === id);
        if (!recipe) return;
        recipe.title = title;
        recipe.description = description;
        recipe.ingredients = ingredients;
        recipe.steps = steps;
        recipe.prepTime = prepTime;
        recipe.difficulty = difficulty;
        recipe.imageUrl = imageUrl;
        saveRecipes();
        renderRecipes();
        selectRecipe(recipe.id);
    }

    closeForm();
}

/* Utility helpers */
function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
}
function nl2br(s) { return (s || '').replace(/\n/g, '<br/>'); }

/* Wire up events */
document.addEventListener('DOMContentLoaded', () => {
    // load data
    loadRecipes();

    // elements
    const search = document.getElementById('search-input');
    const diff = document.getElementById('difficulty-filter');
    const addBtn = document.getElementById('btn-add');
    const form = document.getElementById('recipe-form');
    const cancel = document.getElementById('btn-cancel');

    // initial render
    renderRecipes();
    // select first recipe by default
    if (recipes.length) selectRecipe(recipes[0].id);

    // events
    search.addEventListener('input', () => renderRecipes());
    diff.addEventListener('change', () => renderRecipes());
    addBtn.addEventListener('click', () => openForm('add'));
    form.addEventListener('submit', handleFormSubmit);
    cancel.addEventListener('click', () => closeForm());
});

