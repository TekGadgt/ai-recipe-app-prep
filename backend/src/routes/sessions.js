const express = require("express");
const Joi = require("joi");
const SessionService = require("../services/sessionService");
const { sessionRateLimiter } = require("../middleware/rateLimiter");

const router = express.Router();
const sessionService = new SessionService();

// Validation schemas
const createSessionSchema = Joi.object({
  hostName: Joi.string().trim().min(1).max(50).required(),
});

const joinSessionSchema = Joi.object({
  sessionId: Joi.string().uuid().required(),
  participantName: Joi.string().trim().min(1).max(50).required(),
});

// Create session
router.post("/create", sessionRateLimiter, (req, res) => {
  try {
    const { error, value } = createSessionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: "Invalid input",
        details: error.details,
      });
    }

    const { hostName } = value;
    const session = sessionService.createSession(hostName);

    res.json({
      success: true,
      data: {
        session: {
          id: session.id,
          hostName: session.hostName,
          participantCount: session.participants.length,
          ingredientCount: session.ingredients.length,
          recipeCount: session.recipes.length,
          createdAt: session.createdAt,
        },
      },
    });
  } catch (error) {
    console.error("Session creation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create session",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Internal server error",
    });
  }
});

// Join session
router.post("/join", (req, res) => {
  try {
    const { error, value } = joinSessionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: "Invalid input",
        details: error.details,
      });
    }

    const { sessionId, participantName } = value;
    const { session, participant } = sessionService.joinSession(
      sessionId,
      participantName
    );

    res.json({
      success: true,
      data: {
        session: {
          id: session.id,
          hostName: session.hostName,
          participantCount: session.participants.length,
          ingredientCount: session.ingredients.length,
          recipeCount: session.recipes.length,
          createdAt: session.createdAt,
        },
        participant,
      },
    });
  } catch (error) {
    console.error("Session join error:", error);

    if (error.message === "Session not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to join session",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Internal server error",
    });
  }
});

// Get session details
router.get("/:sessionId", (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: "Session ID is required",
      });
    }

    const session = sessionService.getSession(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    res.json({
      success: true,
      data: {
        session: {
          id: session.id,
          hostName: session.hostName,
          participants: session.participants,
          ingredients: session.ingredients,
          recipes: session.recipes,
          participantCount: session.participants.length,
          ingredientCount: session.ingredients.length,
          recipeCount: session.recipes.length,
          createdAt: session.createdAt,
          lastActivity: session.lastActivity,
        },
      },
    });
  } catch (error) {
    console.error("Get session error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve session",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Internal server error",
    });
  }
});

// Get active sessions (for debugging/admin)
router.get("/", (req, res) => {
  try {
    const sessions = sessionService.getActiveSessions();

    res.json({
      success: true,
      data: {
        sessions: sessions.map((session) => ({
          id: session.id,
          hostName: session.hostName,
          participantCount: session.participants.length,
          ingredientCount: session.ingredients.length,
          recipeCount: session.recipes.length,
          createdAt: session.createdAt,
          lastActivity: session.lastActivity,
        })),
        totalSessions: sessions.length,
      },
    });
  } catch (error) {
    console.error("Get sessions error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve sessions",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : "Internal server error",
    });
  }
});

module.exports = router;
