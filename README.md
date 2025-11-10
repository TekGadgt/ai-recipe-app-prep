# AI Recipe Suggestion Web App

A full-stack progressive web application that uses AI to generate recipe suggestions based on available ingredients, with real-time collaborative features.

## Features

- 🤖 **AI-Powered Recipe Generation**: Uses OpenAI GPT to create personalized recipes
- 👥 **Real-time Collaboration**: Multiple users can join sessions and add ingredients together
- 🗳️ **Recipe Voting**: Vote on your favorite recipes to decide what to cook
- 📱 **Progressive Web App**: Installable with offline capabilities
- 🔄 **Real-time Updates**: WebSocket-powered live updates across all participants
- 🎨 **Modern UI**: Responsive design with Tailwind CSS

## Tech Stack

### Backend
- Node.js + Express
- Socket.io for real-time communication
- OpenAI API integration
- Joi for input validation
- Rate limiting and security middleware

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- Socket.io-client for real-time features
- PWA with service worker
- Context API for state management

## Quick Start

### Prerequisites
- Node.js 18+ 
- OpenAI API key

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Add your OpenAI API key to `.env`:
```env
OPENAI_API_KEY=your_openai_api_key_here
```

5. Start the server:
```bash
npm run dev
```

The server will run on http://localhost:5000

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The app will run on http://localhost:3000

## Usage

1. **Create a Session**: Enter your name and create a new collaborative session
2. **Share Session ID**: Share the session ID with friends so they can join
3. **Add Ingredients**: Everyone can add ingredients they have available
4. **Generate Recipes**: The host can generate AI-powered recipes based on all ingredients
5. **Vote on Recipes**: All participants can vote on their favorite recipes
6. **Install as PWA**: Use the install prompt to add the app to your device

## API Endpoints

### Recipes
- `POST /api/recipes/generate` - Generate recipes from ingredients
- `POST /api/recipes/suggestions` - Get recipe type suggestions

### Sessions  
- `POST /api/sessions/create` - Create a new session
- `POST /api/sessions/join` - Join an existing session
- `GET /api/sessions/:id` - Get session details

### WebSocket Events
- `create-session` - Create new session
- `join-session` - Join existing session  
- `add-ingredient` - Add ingredient to session
- `remove-ingredient` - Remove ingredient from session
- `vote-recipe` - Vote on a recipe
- `recipes-generated` - New recipes available

## Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
OPENAI_API_KEY=your_openai_api_key_here
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000
```

## Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
- `npm run lint` - Run ESLint

### Frontend  
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run lint` - Run ESLint

## PWA Features

- **Installable**: Can be installed on mobile and desktop devices
- **Offline Support**: Service worker caches essential resources
- **Responsive**: Works on all device sizes
- **Fast Loading**: Optimized bundle and caching strategies

## Rate Limiting

- General API: 100 requests per 15 minutes per IP
- AI Endpoints: 10 requests per minute per IP  
- Session Creation: 5 sessions per 5 minutes per IP

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue in the GitHub repository or contact the development team.