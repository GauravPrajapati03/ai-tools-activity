// Recipe App

// Function to add a recipe
function addRecipe(recipeName, ingredients, instructions) {
  // Add your code here to store the recipe in a data structure (e.g., array, object)
  // Example:
  const recipes = [];
  const newRecipe = { name: recipeName, ingredients: ingredients, instructions: instructions };
  recipes.push(newRecipe);
  // Return the updated recipes array
  return recipes;
}

// Function to search for a recipe by name
function searchRecipeByName(recipeName) {
  // Add your code here to search for a recipe by name in the data structure
  // Example:
  const recipes = [
    { name: 'Recipe 1', ingredients: ['Ingredient 1', 'Ingredient 2'], instructions: 'Instructions 1' },
    { name: 'Recipe 2', ingredients: ['Ingredient 3', 'Ingredient 4'], instructions: 'Instructions 2' },
    // Add more recipe objects as needed
  ];
  const foundRecipe = recipes.find(recipe => recipe.name === recipeName);
  // Return the found recipe or null if not found
  return foundRecipe;
}

// Function to update a recipe
function updateRecipe(recipeName, updatedIngredients, updatedInstructions) {
  // Add your code here to update a recipe by name in the data structure
  // Example:
  const recipes = [
    { name: 'Recipe 1', ingredients: ['Ingredient 1', 'Ingredient 2'], instructions: 'Instructions 1' },
    { name: 'Recipe 2', ingredients: ['Ingredient 3', 'Ingredient 4'], instructions: 'Instructions 2' },
    // Add more recipe objects as needed
  ];
  const foundRecipeIndex = recipes.findIndex(recipe => recipe.name === recipeName);
  if (foundRecipeIndex !== -1) {
    const updatedRecipe = { ...recipes[foundRecipeIndex], ingredients: updatedIngredients, instructions: updatedInstructions };
    recipes[foundRecipeIndex] = updatedRecipe;
    // Return the updated recipes array
    return recipes;
  }
  // Return the original recipes array if the recipe was not found
  return recipes;
}

// Function to delete a recipe
function deleteRecipe(recipeName) {
  // Add your code here to delete a recipe by name from the data structure
  // Example:
  const recipes = [
    { name: 'Recipe 1', ingredients: ['Ingredient 1', 'Ingredient 2'], instructions: 'Instructions 1' },
    { name: 'Recipe 2', ingredients: ['Ingredient 3', 'Ingredient 4'], instructions: 'Instructions 2' },
    // Add more recipe objects as needed
  ];
  const foundRecipeIndex = recipes.findIndex(recipe => recipe.name === recipeName);
  if (foundRecipeIndex !== -1) {
    recipes.splice(foundRecipeIndex, 1);
    // Return the updated recipes array
    return recipes;
  }
  // Return the original recipes array if the recipe was not found
  return recipes;
}

// Example usage:
const newRecipe = addRecipe('New Recipe', ['Ingredient 1', 'Ingredient 2'], 'Instructions 3');
console.log(newRecipe);

const foundRecipe = searchRecipeByName('Recipe 1');
console.log(foundRecipe);

const updatedRecipe = updateRecipe('Recipe 1', ['Ingredient 5', 'Ingredient 6'], 'Instructions 4');
console.log(updatedRecipe);

const deletedRecipe = deleteRecipe('Recipe 2');
console.log(deletedRecipe);