import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();
  private isConnecting: boolean = false;

  connect() {
    if (this.socket?.connected) {
      console.log('Socket already connected, skipping connection');
      return;
    }

    if (this.isConnecting) {
      console.log('Connection already in progress, skipping');
      return;
    }

    this.isConnecting = true;
    const serverUrl = (process.env as any).REACT_APP_API_URL || 'http://localhost:5000';
    console.log('Connecting to server:', serverUrl);
    
    this.socket = io(serverUrl, {
      transports: ['polling', 'websocket'], // Try polling first
      timeout: 10000,
      reconnection: true,
      reconnectionAttempts: 3,
      reconnectionDelay: 1000,
      autoConnect: true,
    });
    
    console.log('Socket instance created, waiting for connection...');

    this.socket.on('connect', () => {
      console.log('Connected to server');
      this.isConnecting = false;
      this.emitToListeners('connect', {});
    });

    this.socket.on('disconnect', (reason: string) => {
      console.log('Disconnected from server:', reason);
      this.isConnecting = false;
      this.emitToListeners('disconnect', { reason });
    });

    this.socket.on('connect_error', (error: Error) => {
      console.error('Connection error:', error);
      console.error('Error details:', error.message);
      this.isConnecting = false;
      this.emitToListeners('connect_error', { error });
    });

    // Set up generic event forwarding
    const events = [
      'session-created',
      'session-joined',
      'session-rejoined',
      'participant-joined',
      'participant-left',
      'ingredient-added',
      'ingredient-removed',
      'recipes-updated',
      'recipe-voted',
      'error',
    ];

    events.forEach(event => {
      this.socket?.on(event, (data: any) => {
        this.emitToListeners(event, data);
      });
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }

  emit(event: string, data?: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit:', event);
    }
  }

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  off(event: string, callback?: Function) {
    if (!callback) {
      this.listeners.delete(event);
      return;
    }

    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      const index = eventListeners.indexOf(callback);
      if (index > -1) {
        eventListeners.splice(index, 1);
      }
    }
  }

  private emitToListeners(event: string, data: any) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${event} listener:`, error);
        }
      });
    }
  }

  get connected() {
    return this.socket?.connected || false;
  }

  isConnected() {
    return this.socket?.connected || false;
  }

  // Test if server is reachable
  async testConnection(): Promise<boolean> {
    try {
      const serverUrl = (process.env as any).REACT_APP_API_URL || 'http://localhost:5000';
      const response = await fetch(`${serverUrl}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      
      const isHealthy = response.ok;
      console.log('Server health check:', isHealthy ? 'OK' : 'FAILED');
      return isHealthy;
    } catch (error) {
      console.error('Server health check failed:', error);
      return false;
    }
  }

  get id() {
    return this.socket?.id;
  }
}

export const socketService = new SocketService();