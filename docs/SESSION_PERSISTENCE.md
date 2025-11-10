# Session Persistence Feature

## Overview

The Recipe AI app now includes session persistence functionality that allows users to maintain their session state even after browser refreshes or temporary disconnections.

## How It Works

### Client-Side Storage
- Session data is stored in `localStorage` including:
  - Session ID
  - Participant ID and name
  - Timestamp for expiration tracking

### Automatic Recovery
- On app load, the system checks for stored session data
- If valid session data exists (less than 24 hours old), it attempts to recover the session
- The app fetches the current session state from the server
- If successful, the user is reconnected to their existing session

### Session Expiration
- Stored sessions automatically expire after 24 hours
- Expired sessions are automatically cleared from storage

## User Experience

### Visual Feedback
- Loading spinner shows "Reconnecting to your session..." during recovery
- Users seamlessly return to their active sessions after refresh
- No data loss during temporary disconnections

### Fallback Behavior
- If session recovery fails (session no longer exists), users return to the home screen
- Clean error handling ensures no broken states

## Technical Implementation

### Storage Structure
```typescript
interface StoredSessionData {
  sessionId: string;
  participantId: string;
  participantName: string;
  timestamp: number;
}
```

### WebSocket Events
- `rejoin-session`: Reconnects to existing session
- `session-rejoined`: Confirms successful reconnection

### Server-Side Support
- Backend validates existing sessions during recovery
- Handles participant rejoin logic
- Updates session activity timestamps

## Benefits

1. **Better User Experience**: No frustration from losing session on refresh
2. **Collaboration Continuity**: Team members stay connected during temporary issues
3. **Mobile Friendly**: Handles app backgrounding and foregrounding
4. **Reliability**: Graceful handling of network interruptions

## Security Considerations

- Session data expires automatically (24 hours)
- Only essential session identifiers are stored
- No sensitive data (recipes, votes) stored locally
- Server validates all session recovery requests

## Future Enhancements

- Push notifications for session updates when app is closed
- Offline recipe caching for PWA functionality
- Session sharing via QR codes or links