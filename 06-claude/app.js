// Data Management
const STORAGE_KEY = 'recipes';
let recipes = [];
let editingId = null;

// Default recipes including Pasta Carbonara
const defaultRecipes = [
    {
        id: 0,
        title: "Pasta Carbonara",
        description: "Classic Italian pasta with eggs, bacon, and parmesan cheese",
        ingredients: "400g spaghetti\n200g bacon or pancetta\n4 large eggs\n100g parmesan cheese, grated\nBlack pepper\nSalt",
        steps: "1. Cook pasta in salted boiling water until al dente\n2. Fry bacon until crispy\n3. Whisk eggs with grated parmesan\n4. Drain pasta, reserving some pasta water\n5. Mix hot pasta with bacon off heat\n6. Add egg mixture quickly, stirring to create creamy sauce\n7. Add pasta water if needed\n8. Season with black pepper and serve",
        prepTime: "20 mins",
        difficulty: "medium",
        imageUrl: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=500"
    },
    {
        id: 1,
        title: "Margherita Pizza",
        description: "Traditional Italian pizza with tomato, mozzarella, and basil",
        ingredients: "Pizza dough\nTomato sauce\n250g mozzarella cheese\nFresh basil leaves\nOlive oil\nSalt",
        steps: "1. Preheat oven to 250°C (480°F)\n2. Roll out pizza dough\n3. Spread tomato sauce evenly\n4. Add torn mozzarella pieces\n5. Bake for 10-12 minutes until crust is golden\n6. Top with fresh basil and drizzle with olive oil",
        prepTime: "15 mins",
        difficulty: "easy",
        imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500"
    },
    {
        id: 2,
        title: "Chicken Tikka Masala",
        description: "Creamy Indian curry with marinated chicken in spiced tomato sauce",
        ingredients: "500g chicken breast\n200ml yogurt\n400ml cream\n400g canned tomatoes\n2 onions\n4 cloves garlic\nGinger\nGaram masala\nCumin\nCoriander\nTurmeric",
        steps: "1. Marinate chicken in yogurt and spices for 30 mins\n2. Grill or pan-fry chicken pieces\n3. Sauté onions, garlic, and ginger\n4. Add spices and cook until fragrant\n5. Add tomatoes and simmer\n6. Stir in cream and cooked chicken\n7. Simmer for 15 minutes\n8. Serve with rice or naan",
        prepTime: "60 mins",
        difficulty: "medium",
        imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500"
    },
    {
        id: 3,
        title: "Caesar Salad",
        description: "Crispy romaine lettuce with creamy Caesar dressing and croutons",
        ingredients: "2 romaine lettuce heads\n100g parmesan cheese\n2 cups croutons\n2 cloves garlic\n3 anchovies\n1 egg yolk\nLemon juice\nOlive oil\nWorcestershire sauce",
        steps: "1. Wash and chop romaine lettuce\n2. Make dressing: blend garlic, anchovies, egg yolk, lemon juice\n3. Slowly add olive oil while blending\n4. Add Worcestershire sauce\n5. Toss lettuce with dressing\n6. Top with croutons and shaved parmesan",
        prepTime: "15 mins",
        difficulty: "easy",
        imageUrl: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=500"
    },
    {
        id: 4,
        title: "Beef Wellington",
        description: "Tender beef fillet wrapped in mushroom duxelles and puff pastry",
        ingredients: "800g beef tenderloin\n500g mushrooms\n200g pâté\n2 sheets puff pastry\n2 egg yolks\nDijon mustard\nParma ham slices\nThyme",
        steps: "1. Sear beef on all sides, cool completely\n2. Brush with mustard\n3. Make mushroom duxelles (finely chopped, cooked mushrooms)\n4. Layer ham, spread pâté and mushrooms\n5. Wrap beef tightly, refrigerate\n6. Wrap in puff pastry, brush with egg wash\n7. Bake at 200°C for 25-30 mins until golden\n8. Rest before slicing",
        prepTime: "90 mins",
        difficulty: "hard",
        imageUrl: "https://images.unsplash.com/photo-1625814069302-73e4ba2f3e1d?w=500"
    }
];

// Initialize app
function init() {
    loadRecipes();
    renderRecipes();
    attachEventListeners();
}

// Load recipes from localStorage
function loadRecipes() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            recipes = JSON.parse(stored);
        } else {
            recipes = defaultRecipes;
            saveRecipes();
        }
    } catch (error) {
        console.error('Error loading recipes:', error);
        recipes = defaultRecipes;
        saveRecipes();
    }
}

// Save recipes to localStorage
function saveRecipes() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
    } catch (error) {
        console.error('Error saving recipes:', error);
    }
}

// Render recipe cards
function renderRecipes(filter = getFilters()) {
    const grid = document.getElementById('recipeGrid');
    let filteredRecipes = recipes.filter(recipe => {
        const matchesSearch = recipe.title.toLowerCase().includes(filter.search.toLowerCase());
        const matchesDifficulty = filter.difficulty === 'all' || recipe.difficulty === filter.difficulty;
        return matchesSearch && matchesDifficulty;
    });

    if (filteredRecipes.length === 0) {
        grid.innerHTML = '<div class="no-recipes">No recipes found. Try adjusting your filters or add a new recipe!</div>';
        return;
    }

    grid.innerHTML = filteredRecipes.map(recipe => `
                <div class="recipe-card" data-id="${recipe.id}">
                    <img src="${recipe.imageUrl || ''}" alt="${escapeHtml(recipe.title)}" class="recipe-image" 
                         onerror="this.style.display='block'">
                    <div class="recipe-content">
                        <h3 class="recipe-title">${escapeHtml(recipe.title)}</h3>
                        <p class="recipe-description">${escapeHtml(recipe.description)}</p>
                        <div class="recipe-meta">
                            <span class="difficulty ${recipe.difficulty}">${recipe.difficulty.toUpperCase()}</span>
                            <span class="prep-time">⏱️ ${escapeHtml(recipe.prepTime)}</span>
                        </div>
                        <div class="recipe-actions">
                            <button class="btn-view" onclick="viewRecipe(${recipe.id})">View</button>
                            <button class="btn-edit" onclick="editRecipe(${recipe.id})">Edit</button>
                            <button class="btn-delete" onclick="deleteRecipe(${recipe.id})">Delete</button>
                        </div>
                    </div>
                </div>
            `).join('');
}

// Get current filters
function getFilters() {
    return {
        search: document.getElementById('searchInput').value,
        difficulty: document.getElementById('difficultyFilter').value
    };
}

// View recipe details in modal
function viewRecipe(id) {
    const recipe = recipes.find(r => r.id === id);
    if (!recipe) return;

    const detailContent = document.getElementById('detailContent');
    detailContent.innerHTML = `
                <img src="${recipe.imageUrl || ''}" alt="${escapeHtml(recipe.title)}" class="detail-image" 
                     onerror="this.style.display='block'">
                <h2 class="modal-title">${escapeHtml(recipe.title)}</h2>
                <div class="detail-meta">
                    <span class="difficulty ${recipe.difficulty}">${recipe.difficulty.toUpperCase()}</span>
                    <span class="prep-time">⏱️ ${escapeHtml(recipe.prepTime)}</span>
                </div>
                <div class="detail-section">
                    <h3>Description</h3>
                    <p>${escapeHtml(recipe.description)}</p>
                </div>
                <div class="detail-section">
                    <h3>Ingredients</h3>
                    <p>${escapeHtml(recipe.ingredients)}</p>
                </div>
                <div class="detail-section">
                    <h3>Instructions</h3>
                    <p>${escapeHtml(recipe.steps)}</p>
                </div>
                <div class="form-actions">
                    <button class="btn-submit" onclick="closeDetailModal()">Close</button>
                </div>
            `;

    document.getElementById('detailModal').classList.add('active');
}

// Edit recipe
function editRecipe(id) {
    const recipe = recipes.find(r => r.id === id);
    if (!recipe) return;

    editingId = id;
    document.getElementById('formTitle').textContent = 'Edit Recipe';
    document.getElementById('title').value = recipe.title;
    document.getElementById('description').value = recipe.description;
    document.getElementById('ingredients').value = recipe.ingredients;
    document.getElementById('steps').value = recipe.steps;
    document.getElementById('prepTime').value = recipe.prepTime;
    document.getElementById('difficulty').value = recipe.difficulty;
    document.getElementById('imageUrl').value = recipe.imageUrl || '';

    document.getElementById('formModal').classList.add('active');
}

// Delete recipe
function deleteRecipe(id) {
    if (confirm('Are you sure you want to delete this recipe?')) {
        recipes = recipes.filter(r => r.id !== id);
        saveRecipes();
        renderRecipes();
    }
}

// Open add recipe form
function openAddForm() {
    editingId = null;
    document.getElementById('formTitle').textContent = 'Add Recipe';
    document.getElementById('recipeForm').reset();
    clearErrors();
    document.getElementById('formModal').classList.add('active');
}

// Close modals
function closeFormModal() {
    document.getElementById('formModal').classList.remove('active');
    clearErrors();
}

function closeDetailModal() {
    document.getElementById('detailModal').classList.remove('active');
}

// Clear error messages
function clearErrors() {
    document.querySelectorAll('.error-message').forEach(el => el.classList.remove('active'));
}

// Validate form
function validateForm() {
    clearErrors();
    let isValid = true;

    const fields = ['title', 'description', 'ingredients', 'steps', 'prepTime', 'difficulty'];
    fields.forEach(field => {
        const value = document.getElementById(field).value.trim();
        if (!value) {
            document.getElementById(`${field}Error`).classList.add('active');
            isValid = false;
        }
    });

    return isValid;
}

// Handle form submission
function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) return;

    const formData = {
        title: document.getElementById('title').value.trim(),
        description: document.getElementById('description').value.trim(),
        ingredients: document.getElementById('ingredients').value.trim(),
        steps: document.getElementById('steps').value.trim(),
        prepTime: document.getElementById('prepTime').value.trim(),
        difficulty: document.getElementById('difficulty').value,
        imageUrl: document.getElementById('imageUrl').value.trim()
    };

    if (editingId !== null) {
        // Update existing recipe
        const index = recipes.findIndex(r => r.id === editingId);
        recipes[index] = { ...recipes[index], ...formData };
    } else {
        // Add new recipe
        const newId = recipes.length > 0 ? Math.max(...recipes.map(r => r.id)) + 1 : 0;
        recipes.push({ id: newId, ...formData });
    }

    saveRecipes();
    renderRecipes();
    closeFormModal();
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Attach event listeners
function attachEventListeners() {
    document.getElementById('addRecipeBtn').addEventListener('click', openAddForm);
    document.getElementById('recipeForm').addEventListener('submit', handleSubmit);
    document.getElementById('cancelForm').addEventListener('click', closeFormModal);
    document.getElementById('closeFormModal').addEventListener('click', closeFormModal);
    document.getElementById('closeDetailModal').addEventListener('click', closeDetailModal);

    document.getElementById('searchInput').addEventListener('input', () => renderRecipes());
    document.getElementById('difficultyFilter').addEventListener('change', () => renderRecipes());

    // Close modals when clicking outside
    document.getElementById('formModal').addEventListener('click', (e) => {
        if (e.target.id === 'formModal') closeFormModal();
    });
    document.getElementById('detailModal').addEventListener('click', (e) => {
        if (e.target.id === 'detailModal') closeDetailModal();
    });
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', init);