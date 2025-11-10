const { v4: uuidv4 } = require("uuid");

class SessionService {
  constructor() {
    this.sessions = new Map();
  }

  createSession(hostName) {
    const sessionId = uuidv4();
    const hostParticipant = {
      id: uuidv4(),
      name: hostName,
      isHost: true,
      isActive: true,
      joinedAt: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
    };

    const session = {
      id: sessionId,
      hostName,
      participants: [hostParticipant],
      ingredients: [],
      recipes: [],
      votes: new Map(),
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  joinSession(sessionId, participantName) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    // Check if participant with this name already exists
    let existingParticipant = session.participants.find(
      (p) => p.name.toLowerCase() === participantName.toLowerCase()
    );

    if (existingParticipant) {
      // Reactivate existing participant
      existingParticipant.isActive = true;
      existingParticipant.lastSeen = new Date().toISOString();
      session.lastActivity = new Date().toISOString();
      return { session, participant: existingParticipant };
    }

    // Create new participant
    const participantId = uuidv4();
    const participant = {
      id: participantId,
      name: participantName,
      isHost: false,
      isActive: true,
      joinedAt: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
    };

    session.participants.push(participant);
    session.lastActivity = new Date().toISOString();

    return { session, participant };
  }

  leaveSession(sessionId, participantId) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return null;
    }

    const participant = session.participants.find(
      (p) => p.id === participantId
    );
    if (!participant) {
      return null;
    }

    // Mark participant as inactive instead of removing
    participant.isActive = false;
    participant.lastSeen = new Date().toISOString();
    session.lastActivity = new Date().toISOString();

    // Check if any active participants remain
    const activeParticipants = session.participants.filter((p) => p.isActive);

    // If no active participants left or no active host, mark session for cleanup
    if (
      activeParticipants.length === 0 ||
      !activeParticipants.some((p) => p.isHost)
    ) {
      // Don't delete immediately - let cleanup handle it after grace period
      session.markedForCleanup = new Date().toISOString();
    }

    return session;
  }

  getSession(sessionId) {
    return this.sessions.get(sessionId) || null;
  }

  addIngredient(sessionId, ingredient, participantId) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    const participant = session.participants.find(
      (p) => p.id === participantId
    );
    if (!participant) {
      throw new Error("Participant not found");
    }

    const ingredientObj = {
      id: uuidv4(),
      name: ingredient.trim().toLowerCase(),
      addedBy: participant.name,
      addedAt: new Date().toISOString(),
    };

    // Check for duplicates
    const exists = session.ingredients.some(
      (ing) => ing.name.toLowerCase() === ingredientObj.name.toLowerCase()
    );

    if (!exists) {
      session.ingredients.push(ingredientObj);
      session.lastActivity = new Date().toISOString();
    }

    return session;
  }

  removeIngredient(sessionId, ingredientId, participantId) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    const participant = session.participants.find(
      (p) => p.id === participantId
    );
    if (!participant) {
      throw new Error("Participant not found");
    }

    session.ingredients = session.ingredients.filter(
      (ing) => ing.id !== ingredientId
    );
    session.lastActivity = new Date().toISOString();

    return session;
  }

  addRecipes(sessionId, recipes) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    session.recipes = recipes.map((recipe) => ({
      ...recipe,
      sessionId,
      votes: 0,
      voters: [],
    }));

    session.lastActivity = new Date().toISOString();
    return session;
  }

  voteForRecipe(sessionId, recipeId, participantId, voteType) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error("Session not found");
    }

    const participant = session.participants.find(
      (p) => p.id === participantId
    );
    if (!participant || !participant.isActive) {
      throw new Error("Participant not found or inactive");
    }

    const recipe = session.recipes.find((r) => r.id === recipeId);
    if (!recipe) {
      throw new Error("Recipe not found");
    }

    // Remove previous vote if exists (check by participant name to prevent duplicate votes)
    const existingVoteIndex = recipe.voters.findIndex(
      (v) => v.participantName.toLowerCase() === participant.name.toLowerCase()
    );
    if (existingVoteIndex !== -1) {
      const oldVote = recipe.voters[existingVoteIndex];
      recipe.votes -= oldVote.type === "up" ? 1 : -1;
      recipe.voters.splice(existingVoteIndex, 1);
    }

    // Add new vote
    if (voteType === "up" || voteType === "down") {
      recipe.voters.push({
        participantId,
        participantName: participant.name,
        type: voteType,
        timestamp: new Date().toISOString(),
      });
      recipe.votes += voteType === "up" ? 1 : -1;
    }

    // Update participant's last activity
    participant.lastSeen = new Date().toISOString();
    session.lastActivity = new Date().toISOString();
    return session;
  }

  getActiveSessions() {
    const now = new Date();
    const activeThreshold = 4 * 60 * 60 * 1000; // 4 hours

    return Array.from(this.sessions.values()).filter((session) => {
      const lastActivity = new Date(session.lastActivity);
      return now - lastActivity < activeThreshold;
    });
  }

  cleanupExpiredSessions() {
    const now = new Date();
    const sessionExpiry = 4 * 60 * 60 * 1000; // 4 hours
    const cleanupGracePeriod = 30 * 60 * 1000; // 30 minutes grace period for marked sessions

    let cleanedCount = 0;

    for (const [sessionId, session] of this.sessions) {
      const lastActivity = new Date(session.lastActivity);
      const timeSinceActivity = now - lastActivity;

      // Clean up sessions that are truly expired
      if (timeSinceActivity > sessionExpiry) {
        this.sessions.delete(sessionId);
        cleanedCount++;
        continue;
      }

      // Clean up sessions marked for cleanup after grace period
      if (session.markedForCleanup) {
        const markedTime = new Date(session.markedForCleanup);
        if (now - markedTime > cleanupGracePeriod) {
          this.sessions.delete(sessionId);
          cleanedCount++;
          continue;
        }
      }

      // Clean up inactive participants within active sessions
      session.participants.forEach((participant) => {
        if (participant.lastSeen) {
          const lastSeen = new Date(participant.lastSeen);
          if (now - lastSeen > sessionExpiry) {
            participant.isActive = false;
          }
        }
      });
    }

    console.log(`Cleaned up ${cleanedCount} expired sessions`);
    return cleanedCount;
  }

  // Method to start periodic cleanup
  startPeriodicCleanup() {
    // Run cleanup every 30 minutes
    setInterval(() => {
      this.cleanupExpiredSessions();
    }, 30 * 60 * 1000);

    console.log("Started periodic session cleanup (every 30 minutes)");
  }

  cleanupInactiveSessions() {
    const now = new Date();
    const inactiveThreshold = 60 * 60 * 1000; // 1 hour

    for (const [sessionId, session] of this.sessions.entries()) {
      const lastActivity = new Date(session.lastActivity);
      if (now - lastActivity > inactiveThreshold) {
        this.sessions.delete(sessionId);
        console.log(`Cleaned up inactive session: ${sessionId}`);
      }
    }
  }
}

module.exports = SessionService;
