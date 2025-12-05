/**
 * Recipe Manager App
 * A single-page application for managing recipes with localStorage persistence
 */

// ============================================
// Constants and Default Data
// ============================================

const STORAGE_KEY = 'recipes';

const DEFAULT_RECIPES = [
    {
        id: 0,
        title: "Pasta Carbonara",
        description: "Classic Italian pasta",
        ingredients: "Pasta, eggs, bacon, parmesan",
        steps: "Cook pasta. Fry bacon. Mix eggs with cheese. Combine all.",
        prepTime: "20 mins",
        difficulty: "Medium",
        imageUrl: ""
    },
    {
        id: 1,
        title: "Chicken Stir Fry",
        description: "Quick and healthy Asian-inspired dish",
        ingredients: "Chicken breast\nBell peppers\nBroccoli\nSoy sauce\nGarlic\nGinger\nRice",
        steps: "1. Cut chicken into strips\n2. Chop vegetables\n3. Heat oil in wok\n4. Cook chicken until golden\n5. Add vegetables and stir fry\n6. Add soy sauce and seasonings\n7. Serve over rice",
        prepTime: "25 mins",
        difficulty: "Easy",
        imageUrl: ""
    },
    {
        id: 2,
        title: "Beef Tacos",
        description: "Flavorful Mexican street tacos",
        ingredients: "Ground beef\nTaco shells\nLettuce\nTomatoes\nCheese\nSour cream\nTaco seasoning",
        steps: "1. Brown the ground beef\n2. Add taco seasoning and water\n3. Simmer until thickened\n4. Warm taco shells\n5. Assemble with toppings\n6. Serve with lime wedges",
        prepTime: "15 mins",
        difficulty: "Easy",
        imageUrl: ""
    },
    {
        id: 3,
        title: "Homemade Pizza",
        description: "Crispy crust with your favorite toppings",
        ingredients: "Pizza dough\nTomato sauce\nMozzarella cheese\nPepperoni\nBell peppers\nMushrooms\nOlives",
        steps: "1. Preheat oven to 450°F\n2. Roll out the dough\n3. Spread tomato sauce\n4. Add cheese and toppings\n5. Bake for 12-15 minutes\n6. Let cool slightly before slicing",
        prepTime: "30 mins",
        difficulty: "Medium",
        imageUrl: ""
    },
    {
        id: 4,
        title: "Beef Bourguignon",
        description: "French slow-cooked beef stew with red wine",
        ingredients: "Beef chuck\nRed wine\nBeef broth\nPearl onions\nMushrooms\nCarrots\nBacon\nThyme\nBay leaves",
        steps: "1. Cut beef into chunks and season\n2. Brown bacon and set aside\n3. Sear beef in batches\n4. Sauté vegetables\n5. Deglaze with wine\n6. Add broth and herbs\n7. Slow cook for 2-3 hours\n8. Adjust seasoning and serve",
        prepTime: "3 hours",
        difficulty: "Hard",
        imageUrl: ""
    }
];

// ============================================
// State Variables
// ============================================

let recipes = [];
let editingRecipeId = null;
let selectedRecipeId = null;

// ============================================
// DOM Element References
// ============================================

const searchInput = document.getElementById('search-input');
const difficultyFilter = document.getElementById('difficulty-filter');
const addRecipeBtn = document.getElementById('add-recipe-btn');
const recipeGrid = document.getElementById('recipe-grid');
const recipeDetail = document.getElementById('recipe-detail');
const detailContent = document.getElementById('detail-content');
const closeDetailBtn = document.getElementById('close-detail-btn');
const recipeFormSection = document.getElementById('recipe-form-section');
const recipeForm = document.getElementById('recipe-form');
const formTitle = document.getElementById('form-title');
const formError = document.getElementById('form-error');
const cancelBtn = document.getElementById('cancel-btn');

// ============================================
// LocalStorage Functions
// ============================================

/**
 * Load recipes from localStorage
 * Returns default recipes if storage is empty or corrupted
 */
function loadRecipes() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            recipes = [...DEFAULT_RECIPES];
            saveRecipes();
            return;
        }
        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed)) {
            throw new Error('Invalid data format');
        }
        recipes = parsed;
    } catch (error) {
        console.error('Error loading recipes, resetting to defaults:', error);
        recipes = [...DEFAULT_RECIPES];
        saveRecipes();
    }
}

/**
 * Save recipes array to localStorage
 */
function saveRecipes() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
    } catch (error) {
        console.error('Error saving recipes:', error);
    }
}

/**
 * Generate a unique ID for new recipes
 */
function generateId() {
    if (recipes.length === 0) return 0;
    return Math.max(...recipes.map(r => r.id)) + 1;
}

// ============================================
// Rendering Functions
// ============================================

/**
 * Render all recipe cards based on current filters
 */
function renderRecipeList() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const difficultyValue = difficultyFilter.value;

    const filteredRecipes = recipes.filter(recipe => {
        const matchesSearch = recipe.title.toLowerCase().includes(searchTerm);
        const matchesDifficulty = difficultyValue === 'All' || recipe.difficulty === difficultyValue;
        return matchesSearch && matchesDifficulty;
    });

    if (filteredRecipes.length === 0) {
        recipeGrid.innerHTML = '<div class="no-recipes">No recipes found. Try adjusting your search or add a new recipe!</div>';
        return;
    }

    recipeGrid.innerHTML = filteredRecipes.map(recipe => createRecipeCard(recipe)).join('');

    attachCardEventListeners();
}

/**
 * Create HTML for a single recipe card
 */
function createRecipeCard(recipe) {
    const difficultyClass = recipe.difficulty.toLowerCase();
    const imageHtml = recipe.imageUrl 
        ? `<img src="${escapeHtml(recipe.imageUrl)}" alt="${escapeHtml(recipe.title)}" class="recipe-card-image">`
        : `<div class="recipe-card-image placeholder">🍽️</div>`;

    return `
        <div class="recipe-card" data-id="${recipe.id}">
            ${imageHtml}
            <div class="recipe-card-content">
                <h3 class="recipe-card-title">${escapeHtml(recipe.title)}</h3>
                <p class="recipe-card-description">${escapeHtml(recipe.description)}</p>
                <div class="recipe-card-meta">
                    <span class="difficulty-badge ${difficultyClass}">${escapeHtml(recipe.difficulty)}</span>
                    <span class="prep-time">${escapeHtml(recipe.prepTime)}</span>
                </div>
                <div class="recipe-card-actions">
                    <button class="edit-btn" data-id="${recipe.id}">Edit</button>
                    <button class="delete-btn" data-id="${recipe.id}">Delete</button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Render the detail view for a selected recipe
 */
function renderDetailView(recipe) {
    const imageHtml = recipe.imageUrl 
        ? `<img src="${escapeHtml(recipe.imageUrl)}" alt="${escapeHtml(recipe.title)}" class="detail-image">`
        : `<div class="detail-image placeholder">🍽️</div>`;

    const difficultyClass = recipe.difficulty.toLowerCase();

    detailContent.innerHTML = `
        ${imageHtml}
        <h2 class="detail-title">${escapeHtml(recipe.title)}</h2>
        <div class="detail-meta">
            <span class="difficulty-badge ${difficultyClass}">${escapeHtml(recipe.difficulty)}</span>
            <span class="prep-time">⏱️ ${escapeHtml(recipe.prepTime)}</span>
        </div>
        <div class="detail-section">
            <h3>Description</h3>
            <p>${escapeHtml(recipe.description)}</p>
        </div>
        <div class="detail-section">
            <h3>Ingredients</h3>
            <pre>${escapeHtml(recipe.ingredients)}</pre>
        </div>
        <div class="detail-section">
            <h3>Steps</h3>
            <pre>${escapeHtml(recipe.steps)}</pre>
        </div>
    `;

    recipeDetail.classList.remove('hidden');
    selectedRecipeId = recipe.id;
}

/**
 * Hide the detail view
 */
function hideDetailView() {
    recipeDetail.classList.add('hidden');
    selectedRecipeId = null;
}

// ============================================
// Form Functions
// ============================================

/**
 * Show the recipe form for adding or editing
 */
function showForm(recipe = null) {
    formError.classList.add('hidden');
    recipeForm.reset();

    if (recipe) {
        formTitle.textContent = 'Edit Recipe';
        editingRecipeId = recipe.id;
        document.getElementById('title').value = recipe.title;
        document.getElementById('description').value = recipe.description;
        document.getElementById('ingredients').value = recipe.ingredients;
        document.getElementById('steps').value = recipe.steps;
        document.getElementById('prepTime').value = recipe.prepTime;
        document.getElementById('difficulty').value = recipe.difficulty;
        document.getElementById('imageUrl').value = recipe.imageUrl || '';
    } else {
        formTitle.textContent = 'Add New Recipe';
        editingRecipeId = null;
    }

    recipeFormSection.classList.remove('hidden');
}

/**
 * Hide the recipe form
 */
function hideForm() {
    recipeFormSection.classList.add('hidden');
    editingRecipeId = null;
    formError.classList.add('hidden');
}

/**
 * Validate form fields
 * Returns an error message or null if valid
 */
function validateForm() {
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const ingredients = document.getElementById('ingredients').value.trim();
    const steps = document.getElementById('steps').value.trim();
    const prepTime = document.getElementById('prepTime').value.trim();
    const difficulty = document.getElementById('difficulty').value;

    if (!title) return 'Title is required';
    if (!description) return 'Description is required';
    if (!ingredients) return 'Ingredients are required';
    if (!steps) return 'Steps are required';
    if (!prepTime) return 'Prep Time is required';
    if (!difficulty) return 'Difficulty is required';

    return null;
}

/**
 * Handle form submission for creating or updating a recipe
 */
function handleFormSubmit(event) {
    event.preventDefault();

    const error = validateForm();
    if (error) {
        formError.textContent = error;
        formError.classList.remove('hidden');
        return;
    }

    const recipeData = {
        title: document.getElementById('title').value.trim(),
        description: document.getElementById('description').value.trim(),
        ingredients: document.getElementById('ingredients').value.trim(),
        steps: document.getElementById('steps').value.trim(),
        prepTime: document.getElementById('prepTime').value.trim(),
        difficulty: document.getElementById('difficulty').value,
        imageUrl: document.getElementById('imageUrl').value.trim()
    };

    if (editingRecipeId !== null) {
        const index = recipes.findIndex(r => r.id === editingRecipeId);
        if (index !== -1) {
            recipes[index] = { ...recipes[index], ...recipeData };
            if (selectedRecipeId === editingRecipeId) {
                renderDetailView(recipes[index]);
            }
        }
    } else {
        const newRecipe = {
            id: generateId(),
            ...recipeData
        };
        recipes.push(newRecipe);
    }

    saveRecipes();
    renderRecipeList();
    hideForm();
}

// ============================================
// CRUD Operations
// ============================================

/**
 * Delete a recipe by ID
 */
function deleteRecipe(id) {
    if (confirm('Are you sure you want to delete this recipe?')) {
        recipes = recipes.filter(r => r.id !== id);
        saveRecipes();
        renderRecipeList();
        
        if (selectedRecipeId === id) {
            hideDetailView();
        }
    }
}

// ============================================
// Event Listeners
// ============================================

/**
 * Attach event listeners to recipe cards (called after rendering)
 */
function attachCardEventListeners() {
    document.querySelectorAll('.recipe-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.classList.contains('edit-btn') || e.target.classList.contains('delete-btn')) {
                return;
            }
            const id = parseInt(card.dataset.id);
            const recipe = recipes.find(r => r.id === id);
            if (recipe) {
                renderDetailView(recipe);
            }
        });
    });

    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            const recipe = recipes.find(r => r.id === id);
            if (recipe) {
                showForm(recipe);
            }
        });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            deleteRecipe(id);
        });
    });
}

/**
 * Initialize all static event listeners
 */
function initEventListeners() {
    searchInput.addEventListener('input', renderRecipeList);
    difficultyFilter.addEventListener('change', renderRecipeList);

    addRecipeBtn.addEventListener('click', () => showForm());

    closeDetailBtn.addEventListener('click', hideDetailView);

    recipeForm.addEventListener('submit', handleFormSubmit);
    cancelBtn.addEventListener('click', hideForm);

    recipeFormSection.addEventListener('click', (e) => {
        if (e.target === recipeFormSection) {
            hideForm();
        }
    });
}

// ============================================
// Utility Functions
// ============================================

/**
 * Escape HTML to prevent XSS attacks
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// App Initialization
// ============================================

function init() {
    loadRecipes();
    initEventListeners();
    renderRecipeList();
}

document.addEventListener('DOMContentLoaded', init);
