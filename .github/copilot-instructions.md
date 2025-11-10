<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# AI Recipe Suggestion Web App

A full-stack React and Node.js application for AI-powered recipe suggestions with collaborative features and PWA capabilities.

## Core Features

1. **AI Recipe Generation**: OpenAI integration to generate recipes based on user-provided ingredients
2. **Collaborative Sessions**: Real-time multi-user sessions for ingredient sharing and recipe voting
3. **PWA Support**: Installable progressive web app with offline capabilities

## Project Structure

```
/
├── frontend/          # React PWA frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── services/     # API and WebSocket services
│   │   ├── context/      # React context providers
│   │   └── utils/        # Utility functions
│   ├── public/           # PWA assets and manifest
│   └── package.json
├── backend/           # Node.js Express server
│   ├── src/
│   │   ├── routes/       # API endpoints
│   │   ├── services/     # Business logic
│   │   ├── models/       # Data models
│   │   ├── middleware/   # Express middleware
│   │   └── utils/        # Server utilities
│   └── package.json
└── docs/             # Documentation
```

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Socket.io-client
- **Backend**: Node.js, Express, Socket.io, OpenAI API
- **PWA**: Service Worker, Web App Manifest, IndexedDB for offline storage
- **Real-time**: WebSockets for collaborative features
- **State Management**: React Context + useReducer

## Key Components

### Frontend Components

- `IngredientInput`: Add/remove ingredients interface
- `RecipeCard`: Display generated recipes with voting
- `SessionManager`: Create/join collaborative sessions
- `RecipeVoting`: Real-time voting interface
- `InstallPrompt`: PWA installation prompt

### Backend Services

- `OpenAIService`: Recipe generation using GPT API
- `SessionService`: Manage collaborative sessions
- `VotingService`: Handle recipe voting logic
- `WebSocketService`: Real-time communication

## Development Guidelines

- Use TypeScript for type safety
- Follow React functional component patterns with hooks
- Implement proper error boundaries and loading states
- Use environment variables for all sensitive data
- Implement responsive design with mobile-first approach
- Follow PWA best practices for offline functionality
- Use Socket.io for real-time collaborative features
- Implement proper input validation and sanitization
- Use ESLint and Prettier for code consistency
- Write unit tests for critical components and services
