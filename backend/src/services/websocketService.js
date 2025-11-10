const SessionService = require("./sessionService");

const sessionService = new SessionService();

// Store socket-to-session mappings
const socketSessions = new Map();

function setupWebSocket(io) {
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join session
    socket.on("join-session", async ({ sessionId, participantName }) => {
      try {
        const { session, participant } = sessionService.joinSession(
          sessionId,
          participantName
        );

        // Join socket room
        socket.join(sessionId);
        socketSessions.set(socket.id, {
          sessionId,
          participantId: participant.id,
        });

        socket.emit("session-joined", { session, participant });

        // Notify other participants
        socket
          .to(sessionId)
          .emit("participant-joined", { participant, session });
      } catch (error) {
        socket.emit("error", { message: error.message });
      }
    });

    // Rejoin existing session (for recovery)
    socket.on(
      "rejoin-session",
      async ({ sessionId, participantId, participantName }) => {
        try {
          const session = sessionService.getSession(sessionId);
          if (!session) {
            socket.emit("error", { message: "Session not found" });
            return;
          }

          // Try to rejoin the session with the participant name
          // This will either reactivate an existing participant or create a new one
          const { session: updatedSession, participant } =
            sessionService.joinSession(sessionId, participantName);

          socket.join(sessionId);
          socketSessions.set(socket.id, {
            sessionId,
            participantId: participant.id,
          });

          // Always emit session-joined for consistent handling
          socket.emit("session-joined", {
            session: updatedSession,
            participant,
          });

          // Notify others about the participant joining/reactivating
          socket.to(sessionId).emit("participant-joined", {
            participant,
            session: updatedSession,
          });
        } catch (error) {
          socket.emit("error", { message: error.message });
        }
      }
    );

    // Create session
    socket.on("create-session", ({ hostName }) => {
      try {
        const session = sessionService.createSession(hostName);
        const participant = session.participants[0];

        socket.join(session.id);
        socketSessions.set(socket.id, {
          sessionId: session.id,
          participantId: participant.id,
        });

        socket.emit("session-created", { session, participant });
        console.log(`${hostName} created session ${session.id}`);
      } catch (error) {
        socket.emit("error", { message: error.message });
      }
    });

    // Add ingredient
    socket.on("add-ingredient", ({ ingredient }) => {
      try {
        const socketSession = socketSessions.get(socket.id);
        if (!socketSession) {
          socket.emit("error", { message: "Not in a session" });
          return;
        }

        const session = sessionService.addIngredient(
          socketSession.sessionId,
          ingredient,
          socketSession.participantId
        );

        // Broadcast to all participants in the session
        io.to(socketSession.sessionId).emit("ingredient-added", {
          ingredient: session.ingredients[session.ingredients.length - 1],
          session,
        });
      } catch (error) {
        socket.emit("error", { message: error.message });
      }
    });

    // Remove ingredient
    socket.on("remove-ingredient", ({ ingredientId }) => {
      try {
        const socketSession = socketSessions.get(socket.id);
        if (!socketSession) {
          socket.emit("error", { message: "Not in a session" });
          return;
        }

        const session = sessionService.removeIngredient(
          socketSession.sessionId,
          ingredientId,
          socketSession.participantId
        );

        // Broadcast to all participants in the session
        io.to(socketSession.sessionId).emit("ingredient-removed", {
          ingredientId,
          session,
        });
      } catch (error) {
        socket.emit("error", { message: error.message });
      }
    });

    // Vote for recipe
    socket.on("vote-recipe", ({ recipeId, voteType }) => {
      try {
        const socketSession = socketSessions.get(socket.id);
        if (!socketSession) {
          socket.emit("error", { message: "Not in a session" });
          return;
        }

        const session = sessionService.voteForRecipe(
          socketSession.sessionId,
          recipeId,
          socketSession.participantId,
          voteType
        );

        // Broadcast vote update to all participants
        io.to(socketSession.sessionId).emit("recipe-voted", {
          recipeId,
          voteType,
          session,
        });
      } catch (error) {
        socket.emit("error", { message: error.message });
      }
    });

    // Recipes generated
    socket.on("recipes-generated", ({ recipes }) => {
      try {
        const socketSession = socketSessions.get(socket.id);
        if (!socketSession) {
          socket.emit("error", { message: "Not in a session" });
          return;
        }

        const session = sessionService.addRecipes(
          socketSession.sessionId,
          recipes
        );

        // Broadcast new recipes to all participants
        io.to(socketSession.sessionId).emit("recipes-updated", {
          recipes: session.recipes,
          session,
        });
      } catch (error) {
        socket.emit("error", { message: error.message });
      }
    });

    // Get session data
    socket.on("get-session", ({ sessionId }) => {
      try {
        const session = sessionService.getSession(sessionId);
        if (!session) {
          socket.emit("error", { message: "Session not found" });
          return;
        }
        socket.emit("session-data", { session });
      } catch (error) {
        socket.emit("error", { message: error.message });
      }
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);

      const socketSession = socketSessions.get(socket.id);
      if (socketSession) {
        try {
          const session = sessionService.leaveSession(
            socketSession.sessionId,
            socketSession.participantId
          );

          if (session) {
            // Notify remaining participants
            socket.to(socketSession.sessionId).emit("participant-left", {
              participantId: socketSession.participantId,
              session,
            });
          }
        } catch (error) {
          console.error("Error handling disconnect:", error);
        }

        // Clean up the socket session mapping
        socketSessions.delete(socket.id);
      }
    });

    // Handle ping for connection health
    socket.on("ping", () => {
      socket.emit("pong");
    });
  });

  // Cleanup inactive sessions every 10 minutes
  setInterval(() => {
    sessionService.cleanupInactiveSessions();
  }, 10 * 60 * 1000);
}

module.exports = { setupWebSocket };
