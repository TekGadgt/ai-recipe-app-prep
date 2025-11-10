export interface Ingredient {
  id: string;
  name: string;
  addedBy?: string;
  addedAt?: string;
}

export interface Recipe {
  id: string;
  name: string;
  cookingTime: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  servings: number;
  ingredients: RecipeIngredient[];
  instructions: string[];
  tags: string[];
  votes: number;
  voters?: Vote[];
  createdAt: string;
  sessionId?: string;
}

export interface RecipeIngredient {
  item: string;
  amount: string;
  notes?: string;
}

export interface Vote {
  participantId: string;
  participantName: string;
  type: 'up' | 'down';
  timestamp: string;
}

export interface Participant {
  id: string;
  name: string;
  isHost: boolean;
  isActive?: boolean;
  joinedAt?: string;
  lastSeen?: string;
}

export interface Session {
  id: string;
  hostName: string;
  participants: Participant[];
  ingredients: Ingredient[];
  recipes: Recipe[];
  createdAt: string;
  lastActivity: string;
}

export interface RecipeGenerationOptions {
  count?: number;
  dietaryRestrictions?: string[];
  cookingTime?: 'quick' | 'medium' | 'long' | 'any';
  difficulty?: 'easy' | 'medium' | 'hard' | 'any';
  cuisine?: string;
}

export interface NotificationMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  duration?: number;
  timestamp: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}