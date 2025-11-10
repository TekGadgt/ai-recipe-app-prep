import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Session, Participant, Ingredient, Recipe } from '../types';
import { socketService } from '../services/socketService';
import { 
  saveSessionToStorage, 
  getStoredSessionData, 
  getStoredParticipant, 
  clearStoredSession,
  updateStoredSession 
} from '../utils/sessionStorage';
import { useNotification } from './NotificationContext';

interface SessionState {
  currentSession: Session | null;
  currentParticipant: Participant | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  isRecovering: boolean;
}

type SessionAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CONNECTION'; payload: boolean }
  | { type: 'SET_SESSION'; payload: Session | null }
  | { type: 'SET_PARTICIPANT'; payload: Participant | null }
  | { type: 'UPDATE_SESSION'; payload: Partial<Session> }
  | { type: 'ADD_INGREDIENT'; payload: Ingredient }
  | { type: 'REMOVE_INGREDIENT'; payload: string }
  | { type: 'UPDATE_RECIPES'; payload: Recipe[] }
  | { type: 'ADD_PARTICIPANT'; payload: Participant }
  | { type: 'REMOVE_PARTICIPANT'; payload: string }
  | { type: 'SET_RECOVERING'; payload: boolean };

const initialState: SessionState = {
  currentSession: null,
  currentParticipant: null,
  isConnected: false,
  isLoading: false,
  error: null,
  isRecovering: false,
};

function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    
    case 'SET_CONNECTION':
      return { ...state, isConnected: action.payload };
    
    case 'SET_SESSION':
      return { ...state, currentSession: action.payload, error: null };
    
    case 'SET_PARTICIPANT':
      return { ...state, currentParticipant: action.payload };
    
    case 'UPDATE_SESSION':
      const updatedSession = state.currentSession
        ? { ...state.currentSession, ...action.payload }
        : null;
      
      // Update storage when session is updated
      if (updatedSession) {
        updateStoredSession(updatedSession);
      }
      
      return {
        ...state,
        currentSession: updatedSession,
      };
    
    case 'ADD_INGREDIENT':
      return {
        ...state,
        currentSession: state.currentSession
          ? {
              ...state.currentSession,
              ingredients: [...state.currentSession.ingredients, action.payload],
            }
          : null,
      };
    
    case 'REMOVE_INGREDIENT':
      return {
        ...state,
        currentSession: state.currentSession
          ? {
              ...state.currentSession,
              ingredients: state.currentSession.ingredients.filter(
                (ing) => ing.id !== action.payload
              ),
            }
          : null,
      };
    
    case 'UPDATE_RECIPES':
      return {
        ...state,
        currentSession: state.currentSession
          ? { ...state.currentSession, recipes: action.payload }
          : null,
      };
    
    case 'ADD_PARTICIPANT':
      return {
        ...state,
        currentSession: state.currentSession
          ? {
              ...state.currentSession,
              participants: [...state.currentSession.participants, action.payload],
            }
          : null,
      };
    
    case 'REMOVE_PARTICIPANT':
      return {
        ...state,
        currentSession: state.currentSession
          ? {
              ...state.currentSession,
              participants: state.currentSession.participants.filter(
                (p) => p.id !== action.payload
              ),
            }
          : null,
      };
    
    case 'SET_RECOVERING':
      return { ...state, isRecovering: action.payload };
    
    default:
      return state;
  }
}

interface SessionContextType extends SessionState {
  createSession: (hostName: string) => Promise<void>;
  joinSession: (sessionId: string, participantName: string) => Promise<void>;
  leaveSession: () => void;
  reconnect: () => Promise<void>;
  addIngredient: (ingredient: string) => void;
  removeIngredient: (ingredientId: string) => void;
  voteForRecipe: (recipeId: string, voteType: 'up' | 'down') => void;
  generateRecipes: (ingredients: string[], options?: any) => Promise<void>;
  recoverSession: () => Promise<void>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const useSession = () => {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(sessionReducer, initialState);
  const { showSuccess } = useNotification();

  const recoverSession = useCallback(async () => {
    const storedData = getStoredSessionData();
    const storedParticipant = getStoredParticipant();
    
    if (!storedData || !storedParticipant) {
      console.log('No stored session data found');
      return;
    }

    console.log('Attempting to recover session:', storedData.sessionId);
    dispatch({ type: 'SET_RECOVERING', payload: true });
    
    try {
      // Try to fetch the current session state from the server
      const apiUrl = (process.env as any).REACT_APP_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/sessions/${storedData.sessionId}`);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Session still exists, set state immediately
          console.log('Session recovered successfully, rejoining WebSocket room');
          dispatch({ type: 'SET_SESSION', payload: data.data.session });
          dispatch({ type: 'SET_PARTICIPANT', payload: storedParticipant });
          
          // Wait for socket connection, then rejoin
          const attemptRejoin = () => {
            socketService.emit('rejoin-session', {
              sessionId: storedData.sessionId,
              participantId: storedData.participantId,
              participantName: storedData.participantName,
            });
            updateStoredSession(data.data.session);
            
            // Show success notification
            showSuccess(
              'Session Recovered',
              `Welcome back, ${storedParticipant.name}! You've been reconnected to your session.`,
              4000
            );
          };
          
          if (socketService.isConnected()) {
            attemptRejoin();
          } else {
            // Wait for connection
            const handleConnect = () => {
              attemptRejoin();
              socketService.off('connect', handleConnect);
            };
            socketService.on('connect', handleConnect);
            
            // Timeout fallback
            setTimeout(() => {
              if (socketService.isConnected()) {
                attemptRejoin();
              }
              socketService.off('connect', handleConnect);
            }, 5000);
          }
        } else {
          // Session no longer exists
          console.log('Stored session no longer exists on server');
          clearStoredSession();
        }
      } else {
        // Session not found
        clearStoredSession();
      }
    } catch (error) {
      console.error('Failed to recover session:', error);
      clearStoredSession();
    } finally {
      dispatch({ type: 'SET_RECOVERING', payload: false });
    }
  }, [showSuccess]);

  useEffect(() => {
    console.log('SessionProvider useEffect running');
    
    // Test server connectivity and then connect
    const initializeConnection = async () => {
      const serverReachable = await socketService.testConnection();
      
      if (!serverReachable) {
        console.error('Server is not reachable. Please make sure the backend is running.');
        dispatch({ 
          type: 'SET_ERROR', 
          payload: 'Cannot connect to server. Please make sure the backend is running on port 5000.' 
        });
        return;
      }
      
      // Initialize socket connection
      socketService.connect();

      // Try to recover session after connection starts
      recoverSession();
    };
    
    initializeConnection();

    // Set up event listeners
    socketService.on('connect', () => {
      console.log('Socket connected in SessionContext');
      dispatch({ type: 'SET_CONNECTION', payload: true });
    });

    socketService.on('disconnect', () => {
      console.log('Socket disconnected in SessionContext');
      dispatch({ type: 'SET_CONNECTION', payload: false });
    });

    socketService.on('session-created', (data: { session: Session; participant: Participant }) => {
      console.log('Session created event received:', data);
      try {
        dispatch({ type: 'SET_SESSION', payload: data.session });
        dispatch({ type: 'SET_PARTICIPANT', payload: data.participant });
        dispatch({ type: 'SET_LOADING', payload: false });
        saveSessionToStorage(data.session, data.participant);
        console.log('Session saved to storage:', data.session.id);
        
        // Show success notification
        showSuccess(
          'Session Created!',
          `Welcome ${data.participant.name}! Your session is ready.`,
          3000
        );
      } catch (error) {
        console.error('Error handling session-created event:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to initialize session' });
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    });

    socketService.on('session-joined', (data: { session: Session; participant: Participant }) => {
      console.log('Session joined event received:', data);
      try {
        dispatch({ type: 'SET_SESSION', payload: data.session });
        dispatch({ type: 'SET_PARTICIPANT', payload: data.participant });
        dispatch({ type: 'SET_LOADING', payload: false });
        dispatch({ type: 'SET_RECOVERING', payload: false });
        saveSessionToStorage(data.session, data.participant);
        console.log('Joined session saved to storage:', data.session.id);
      } catch (error) {
        console.error('Error handling session-joined event:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to join session' });
        dispatch({ type: 'SET_LOADING', payload: false });
        dispatch({ type: 'SET_RECOVERING', payload: false });
      }
    });

    socketService.on('session-rejoined', (data: { session: Session; participant: Participant }) => {
      dispatch({ type: 'SET_SESSION', payload: data.session });
      dispatch({ type: 'SET_PARTICIPANT', payload: data.participant });
      dispatch({ type: 'SET_RECOVERING', payload: false });
      updateStoredSession(data.session);
      
      // Show success notification would go here if we had access to notification context
      console.log('Session successfully recovered!');
    });

    socketService.on('participant-joined', (data: { participant: Participant; session: Partial<Session> }) => {
      dispatch({ type: 'ADD_PARTICIPANT', payload: data.participant });
      dispatch({ type: 'UPDATE_SESSION', payload: data.session });
    });

    socketService.on('participant-left', (data: { participantId: string; session: Partial<Session> }) => {
      dispatch({ type: 'REMOVE_PARTICIPANT', payload: data.participantId });
      dispatch({ type: 'UPDATE_SESSION', payload: data.session });
    });

    socketService.on('ingredient-added', (data: { ingredient: Ingredient; session: Partial<Session> }) => {
      dispatch({ type: 'ADD_INGREDIENT', payload: data.ingredient });
      dispatch({ type: 'UPDATE_SESSION', payload: data.session });
    });

    socketService.on('ingredient-removed', (data: { ingredientId: string; session: Partial<Session> }) => {
      dispatch({ type: 'REMOVE_INGREDIENT', payload: data.ingredientId });
      dispatch({ type: 'UPDATE_SESSION', payload: data.session });
    });

    socketService.on('recipes-updated', (data: { recipes: Recipe[]; session: Partial<Session> }) => {
      dispatch({ type: 'UPDATE_RECIPES', payload: data.recipes });
      dispatch({ type: 'UPDATE_SESSION', payload: data.session });
    });

    socketService.on('recipe-voted', (data: { session: Partial<Session> }) => {
      dispatch({ type: 'UPDATE_SESSION', payload: data.session });
    });

    socketService.on('error', (data: { message: string }) => {
      console.error('Socket error received:', data);
      dispatch({ type: 'SET_ERROR', payload: data.message });
      dispatch({ type: 'SET_LOADING', payload: false });
      dispatch({ type: 'SET_RECOVERING', payload: false });
    });    return () => {
      socketService.disconnect();
    };
  }, [recoverSession, showSuccess]);

  const createSession = async (hostName: string) => {
    console.log('Creating session for:', hostName);
    
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    
    try {
      // Wait for connection if not already connected
      if (!socketService.isConnected()) {
        console.log('Socket not connected, waiting for connection...');
        
        // Wait up to 5 seconds for connection
        const waitForConnection = new Promise<boolean>((resolve) => {
          let attempts = 0;
          const maxAttempts = 50; // 5 seconds (100ms intervals)
          
          const checkConnection = () => {
            if (socketService.isConnected()) {
              resolve(true);
            } else if (attempts >= maxAttempts) {
              resolve(false);
            } else {
              attempts++;
              setTimeout(checkConnection, 100);
            }
          };
          
          checkConnection();
        });
        
        const connected = await waitForConnection;
        
        if (!connected) {
          console.error('Failed to establish connection within timeout');
          dispatch({ type: 'SET_ERROR', payload: 'Could not connect to server. Please check your connection and try again.' });
          dispatch({ type: 'SET_LOADING', payload: false });
          return;
        }
      }
      
      console.log('Connection established, emitting create-session event');
      socketService.emit('create-session', { hostName });
      
      // Set a timeout to handle cases where the response never comes
      setTimeout(() => {
        if (state.isLoading) {
          console.error('Session creation timeout');
          dispatch({ type: 'SET_ERROR', payload: 'Session creation timed out. Please try again.' });
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      }, 10000);
    } catch (error) {
      console.error('Error creating session:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create session' });
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const joinSession = async (sessionId: string, participantName: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    
    try {
      socketService.emit('join-session', { sessionId, participantName });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to join session' });
    }
  };

  const leaveSession = () => {
    socketService.disconnect();
    dispatch({ type: 'SET_SESSION', payload: null });
    dispatch({ type: 'SET_PARTICIPANT', payload: null });
    dispatch({ type: 'SET_CONNECTION', payload: false });
    clearStoredSession();
  };

  const reconnect = async () => {
    console.log('Manual reconnection triggered');
    dispatch({ type: 'SET_ERROR', payload: null });
    
    // Disconnect existing connection
    socketService.disconnect();
    
    // Test server connectivity
    const serverReachable = await socketService.testConnection();
    
    if (!serverReachable) {
      dispatch({ 
        type: 'SET_ERROR', 
        payload: 'Server is still not reachable. Please check if the backend is running.' 
      });
      return;
    }
    
    // Reconnect
    socketService.connect();
    
    // Try to recover session if one exists
    recoverSession();
  };

  const addIngredient = (ingredient: string) => {
    if (ingredient.trim()) {
      socketService.emit('add-ingredient', { ingredient: ingredient.trim() });
    }
  };

  const removeIngredient = (ingredientId: string) => {
    socketService.emit('remove-ingredient', { ingredientId });
  };

  const voteForRecipe = (recipeId: string, voteType: 'up' | 'down') => {
    socketService.emit('vote-recipe', { recipeId, voteType });
  };

  const generateRecipes = async (ingredients: string[], options: any = {}) => {
    try {
      const apiUrl = (process.env as any).REACT_APP_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/recipes/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ingredients, options }),
      });

      const data = await response.json();
      
      if (data.success) {
        // Emit recipes to session participants
        socketService.emit('recipes-generated', { recipes: data.data.recipes });
      } else {
        throw new Error(data.message || 'Failed to generate recipes');
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to generate recipes' });
    }
  };

  const contextValue: SessionContextType = {
    ...state,
    createSession,
    joinSession,
    leaveSession,
    reconnect,
    addIngredient,
    removeIngredient,
    voteForRecipe,
    generateRecipes,
    recoverSession,
  };

  return (
    <SessionContext.Provider value={contextValue}>
      {children}
    </SessionContext.Provider>
  );
};