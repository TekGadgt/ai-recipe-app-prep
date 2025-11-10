import { Session, Participant } from '../types';

const SESSION_STORAGE_KEY = 'recipe-ai-session';
const PARTICIPANT_STORAGE_KEY = 'recipe-ai-participant';

export interface StoredSessionData {
  sessionId: string;
  participantId: string;
  participantName: string;
  timestamp: number;
}

export const saveSessionToStorage = (session: Session, participant: Participant) => {
  try {
    const sessionData: StoredSessionData = {
      sessionId: session.id,
      participantId: participant.id,
      participantName: participant.name,
      timestamp: Date.now(),
    };
    
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionData));
    localStorage.setItem(PARTICIPANT_STORAGE_KEY, JSON.stringify(participant));
  } catch (error) {
    console.error('Failed to save session to storage:', error);
  }
};

export const getStoredSessionData = (): StoredSessionData | null => {
  try {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!stored) return null;
    
    const sessionData: StoredSessionData = JSON.parse(stored);
    
    // Check if session is not too old (24 hours)
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    if (Date.now() - sessionData.timestamp > maxAge) {
      clearStoredSession();
      return null;
    }
    
    return sessionData;
  } catch (error) {
    console.error('Failed to get stored session:', error);
    return null;
  }
};

export const getStoredParticipant = (): Participant | null => {
  try {
    const stored = localStorage.getItem(PARTICIPANT_STORAGE_KEY);
    if (!stored) return null;
    
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to get stored participant:', error);
    return null;
  }
};

export const clearStoredSession = () => {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(PARTICIPANT_STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear stored session:', error);
  }
};

export const updateStoredSession = (session: Session) => {
  try {
    const storedData = getStoredSessionData();
    if (storedData) {
      const updatedData: StoredSessionData = {
        ...storedData,
        timestamp: Date.now(),
      };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedData));
    }
  } catch (error) {
    console.error('Failed to update stored session:', error);
  }
};