const express = require("express");
const Joi = require("joi");
const OpenAIService = require("../services/openaiService");
const { aiRateLimiter } = require("../middleware/rateLimiter");

const router = express.Router();
const openaiService = new OpenAIService();

// Validation schemas
const generateRecipesSchema = Joi.object({
  ingredients: Joi.array()
    .items(Joi.string().trim().min(1))
    .min(1)
    .max(20)
    .required(),
  options: Joi.object({
    count: Joi.number().integer().min(1).max(5).default(3),
    dietaryRestrictions: Joi.array().items(Joi.string()).default([]),
    cookingTime: Joi.string()
      .valid("quick", "medium", "long", "any")
      .default("any"),
    difficulty: Joi.string()
      .valid("easy", "medium", "hard", "any")
      .default("any"),
    cuisine: Joi.string().default("any"),
  }).default({}),
});

const suggestionsSchema = Joi.object({
  ingredients: Joi.array()
    .items(Joi.string().trim().min(1))
    .min(1)
    .max(10)
    .required(),
});

// Generate recipes endpoint
router.post("/generate", aiRateLimiter, async (req, res) => {
  try {
    const { error, value } = generateRecipesSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: "Invalid input",
        details: error.details,
      });
    }

    const { ingredients, options } = value;

    const recipes = await openaiService.generateRecipes(ingredients, options);

    res.json({
      success: true,
      data: {
        recipes,
        ingredients,
        options,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Recipe generation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate recipes",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Internal server error",
    });
  }
});

// Get recipe suggestions endpoint
router.post("/suggestions", aiRateLimiter, async (req, res) => {
  try {
    const { error, value } = suggestionsSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: "Invalid input",
        details: error.details,
      });
    }

    const { ingredients } = value;

    const suggestions = await openaiService.generateRecipeSuggestions(
      ingredients
    );

    res.json({
      success: true,
      data: {
        suggestions,
        ingredients,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Recipe suggestions error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate suggestions",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Internal server error",
    });
  }
});

module.exports = router;
