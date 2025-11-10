const OpenAI = require("openai");

class OpenAIService {
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY environment variable is required");
    }

    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async generateRecipes(ingredients, options = {}) {
    const {
      count = 3,
      dietaryRestrictions = [],
      cookingTime = "any",
      difficulty = "any",
      cuisine = "any",
    } = options;

    try {
      const prompt = this.buildPrompt(ingredients, {
        count,
        dietaryRestrictions,
        cookingTime,
        difficulty,
        cuisine,
      });

      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "You are a professional chef and recipe creator. Create detailed, practical recipes that are easy to follow.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      const content = response.choices[0].message.content;
      return this.parseRecipes(content);
    } catch (error) {
      console.error("OpenAI API error:", error);
      throw new Error("Failed to generate recipes. Please try again.");
    }
  }

  buildPrompt(ingredients, options) {
    let prompt = `Create ${
      options.count
    } unique recipes using these ingredients: ${ingredients.join(", ")}.

Each recipe should include:
1. Recipe name
2. Cooking time
3. Difficulty level (Easy/Medium/Hard)
4. Ingredients list with measurements
5. Step-by-step instructions
6. Serving size

Requirements:`;

    if (options.dietaryRestrictions.length > 0) {
      prompt += `\n- Dietary restrictions: ${options.dietaryRestrictions.join(
        ", "
      )}`;
    }

    if (options.cookingTime !== "any") {
      prompt += `\n- Cooking time: ${options.cookingTime}`;
    }

    if (options.difficulty !== "any") {
      prompt += `\n- Difficulty: ${options.difficulty}`;
    }

    if (options.cuisine !== "any") {
      prompt += `\n- Cuisine type: ${options.cuisine}`;
    }

    prompt += `\n\nFormat each recipe as JSON with the following structure:
{
  "name": "Recipe Name",
  "cookingTime": "30 minutes",
  "difficulty": "Easy",
  "servings": 4,
  "ingredients": [
    {"item": "ingredient name", "amount": "1 cup", "notes": "optional notes"}
  ],
  "instructions": [
    "Step 1 description",
    "Step 2 description"
  ],
  "tags": ["tag1", "tag2"]
}

Return only valid JSON array containing the recipes.`;

    return prompt;
  }

  parseRecipes(content) {
    try {
      // Clean the content to extract JSON
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error("No valid JSON found in response");
      }

      const recipes = JSON.parse(jsonMatch[0]);

      // Validate and format recipes
      return recipes.map((recipe, index) => ({
        id: `recipe_${Date.now()}_${index}`,
        name: recipe.name || "Untitled Recipe",
        cookingTime: recipe.cookingTime || "Unknown",
        difficulty: recipe.difficulty || "Medium",
        servings: recipe.servings || 4,
        ingredients: recipe.ingredients || [],
        instructions: recipe.instructions || [],
        tags: recipe.tags || [],
        votes: 0,
        createdAt: new Date().toISOString(),
      }));
    } catch (error) {
      console.error("Error parsing recipes:", error);
      // Fallback: return a basic recipe structure
      return [
        {
          id: `recipe_${Date.now()}`,
          name: "Custom Recipe",
          cookingTime: "30 minutes",
          difficulty: "Medium",
          servings: 4,
          ingredients: ingredients.map((ing) => ({
            item: ing,
            amount: "to taste",
            notes: "",
          })),
          instructions: ["Combine ingredients and cook as desired."],
          tags: ["custom"],
          votes: 0,
          createdAt: new Date().toISOString(),
        },
      ];
    }
  }

  async generateRecipeSuggestions(ingredients) {
    try {
      const prompt = `Given these ingredients: ${ingredients.join(
        ", "
      )}, suggest 5 different types of dishes that could be made. Return only the dish names as a JSON array of strings.`;

      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.5,
        max_tokens: 200,
      });

      const content = response.choices[0].message.content;
      const suggestions = JSON.parse(content);
      return suggestions;
    } catch (error) {
      console.error("Error generating suggestions:", error);
      return ["Stir-fry", "Soup", "Salad", "Pasta dish", "Casserole"];
    }
  }
}

module.exports = OpenAIService;
