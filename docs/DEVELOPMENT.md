# Recipe AI Development Guide

## Project Overview

Recipe AI is a collaborative recipe generation platform that combines AI-powered recipe suggestions with real-time collaboration features. Users can create sessions, add ingredients together, and vote on AI-generated recipes.

## Architecture

### Backend Architecture
```
backend/
├── src/
│   ├── server.js           # Express server setup
│   ├── routes/             # API endpoints
│   │   ├── recipes.js      # Recipe generation endpoints
│   │   └── sessions.js     # Session management endpoints
│   ├── services/           # Business logic
│   │   ├── openaiService.js    # OpenAI integration
│   │   ├── sessionService.js   # Session management
│   │   └── websocketService.js # Real-time communication
│   ├── middleware/         # Express middleware
│   │   ├── errorHandler.js # Error handling
│   │   └── rateLimiter.js  # Rate limiting
│   └── utils/              # Utility functions
└── package.json
```

### Frontend Architecture
```
frontend/
├── src/
│   ├── components/         # React components
│   │   ├── Home.tsx        # Landing page
│   │   ├── SessionView.tsx # Main session interface
│   │   ├── IngredientInput.tsx # Ingredient management
│   │   ├── RecipeList.tsx  # Recipe display and voting
│   │   └── ParticipantList.tsx # Session participants
│   ├── context/            # React context providers
│   │   ├── SessionContext.tsx # Session state management
│   │   └── NotificationContext.tsx # Toast notifications
│   ├── services/           # External services
│   │   └── socketService.ts # WebSocket client
│   ├── types/              # TypeScript definitions
│   └── utils/              # Utility functions
└── package.json
```

## Key Components

### OpenAI Integration
- Uses GPT-3.5-turbo for recipe generation
- Structured prompts for consistent recipe format
- Error handling and fallback recipes
- Rate limiting to prevent API abuse

### WebSocket Communication
- Real-time session updates
- Participant management
- Ingredient synchronization
- Recipe voting updates

### PWA Features
- Service worker for offline caching
- Web app manifest for installation
- Responsive design for all devices
- Install prompts for better UX

## Development Workflow

### Backend Development
1. Start with `npm run dev` for auto-reload
2. Test API endpoints with tools like Postman
3. Monitor WebSocket events in browser dev tools
4. Check rate limiting and error handling

### Frontend Development
1. Start with `npm start` for hot reload
2. Use React DevTools for component debugging
3. Test WebSocket connections in Network tab
4. Verify PWA features in Application tab

### Testing
- Backend: Jest for unit tests, Supertest for API tests
- Frontend: React Testing Library for component tests
- Integration: Test WebSocket communication end-to-end

## Deployment Considerations

### Environment Variables
- Secure OpenAI API keys
- Configure CORS origins properly
- Set production rate limits
- Use HTTPS in production

### Performance
- Implement Redis for session storage in production
- Use CDN for static assets
- Optimize bundle sizes
- Cache OpenAI responses when appropriate

### Security
- Input validation on all endpoints
- Rate limiting on AI endpoints
- CORS configuration
- Helmet for security headers

## Common Issues & Solutions

### WebSocket Connection Issues
- Check CORS configuration
- Verify network connectivity
- Handle reconnection logic
- Test with different browsers

### OpenAI API Issues
- Monitor rate limits
- Handle API errors gracefully
- Implement retry logic
- Cache responses when possible

### PWA Installation Issues
- Verify manifest.json syntax
- Check service worker registration
- Test on different devices
- Ensure HTTPS in production

## API Documentation

### Recipe Generation
```javascript
POST /api/recipes/generate
{
  "ingredients": ["chicken", "rice", "vegetables"],
  "options": {
    "count": 3,
    "difficulty": "easy",
    "cookingTime": "quick"
  }
}
```

### Session Management
```javascript
// Create session
POST /api/sessions/create
{ "hostName": "John Doe" }

// Join session  
POST /api/sessions/join
{ "sessionId": "uuid", "participantName": "Jane Doe" }
```

### WebSocket Events
```javascript
// Client to Server
socket.emit('add-ingredient', { ingredient: 'tomatoes' });
socket.emit('vote-recipe', { recipeId: 'uuid', voteType: 'up' });

// Server to Client
socket.on('ingredient-added', ({ ingredient, session }) => {});
socket.on('recipe-voted', ({ session }) => {});
```

## Best Practices

### Code Organization
- Use TypeScript for type safety
- Follow consistent naming conventions
- Implement proper error boundaries
- Keep components focused and reusable

### State Management
- Use React Context for global state
- Implement proper loading states
- Handle errors gracefully
- Optimize re-renders

### Performance
- Lazy load components when possible
- Debounce user inputs
- Implement proper caching
- Optimize images and assets

### Accessibility
- Use semantic HTML elements
- Implement proper ARIA labels
- Ensure keyboard navigation
- Test with screen readers