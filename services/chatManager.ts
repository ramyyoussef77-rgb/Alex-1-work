import { N8N_BASE_URL } from './apiService';

export class RealTimeChatManager {
  private userId: string;
  private ws: WebSocket | null;
  private reconnectAttempts: number;
  private maxReconnectAttempts: number;
  private messageQueue: any[];
  private eventListeners: Map<string, Set<Function>>;

  constructor(userId: string) {
    this.userId = userId;
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.messageQueue = [];
    this.eventListeners = new Map();
    
    this.initializeWebSocket();
    this.setupHeartbeat();
  }

  private initializeWebSocket() {
    let wsUrl: string;

    try {
        if (N8N_BASE_URL && N8N_BASE_URL.startsWith('http')) {
            // If a full URL is provided, parse it to construct the WebSocket URL robustly.
            const url = new URL(N8N_BASE_URL);
            // ALWAYS use wss if the current page is https to prevent mixed content errors.
            // This is common for environments where a reverse proxy handles TLS termination.
            const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            // Construct the URL with the host from the config and a specific '/chat' path.
            wsUrl = `${wsProtocol}//${url.host}/chat`;
        } else {
            // If the base URL is relative (e.g., '' or '/api'), construct from the current page's location.
            const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const host = window.location.host;
            wsUrl = `${wsProtocol}//${host}/chat`;
        }
        
        this.ws = new WebSocket(wsUrl);
        this.setupWebSocketEvents();
        console.log(`[Chat Manager] Connecting to WebSocket at ${wsUrl}...`);

    } catch (error) {
        console.error(`[Chat Manager] WebSocket connection failed to initialize. This could be due to an invalid N8N_BASE_URL or a network issue.`, error);
        this.scheduleReconnect();
    }
  }

  private setupWebSocketEvents() {
    if (!this.ws) return;

    this.ws.onopen = () => {
      console.log('[Chat Manager] WebSocket connected');
      this.reconnectAttempts = 0;
      this.authenticate();
      this.flushMessageQueue();
      this.emit('connected', null);
    };

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.emit('message', message);
      } catch (error) {
        console.error('[Chat Manager] Failed to parse message:', error);
      }
    };

    this.ws.onclose = (event) => {
      console.log('[Chat Manager] WebSocket disconnected:', event.code, event.reason);
      this.emit('disconnected', null);
      if (event.code !== 1000) { // Not a normal closure
        this.scheduleReconnect();
      }
    };

    this.ws.onerror = (error) => {
      console.error('[Chat Manager] WebSocket error occurred. This is often due to a connection failure, CORS issue, or server-side problem. Check the server logs and network tab for clues.');
      this.emit('error', error);
    };
  }
  
  private authenticate() {
    this.send({ type: 'auth', userId: this.userId });
  }

  private flushMessageQueue() {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      this.send(message);
    }
  }
  
  private scheduleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      const delay = Math.pow(2, this.reconnectAttempts) * 1000;
      console.log(`[Chat Manager] Reconnecting in ${delay}ms...`);
      setTimeout(() => {
        this.reconnectAttempts++;
        this.initializeWebSocket();
      }, delay);
    } else {
      console.error('[Chat Manager] Max reconnection attempts reached.');
      this.emit('connection_failed', null);
    }
  }
  
  private setupHeartbeat() {
    setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({ type: 'ping' });
      }
    }, 30000);
  }
  
  public send(data: object) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      this.messageQueue.push(data);
    }
  }

  public joinRoom(roomId: string) {
    this.send({ type: 'join_room', roomId, userId: this.userId });
  }

  public leaveRoom(roomId: string) {
    this.send({ type: 'leave_room', roomId, userId: this.userId });
  }
  
  public sendMessage(roomId: string, content: string) {
    this.send({ type: 'room_message', roomId, userId: this.userId, content, timestamp: Date.now() });
  }

  public on(event: string, callback: Function) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)?.add(callback);
  }

  public off(event: string, callback: Function) {
    this.eventListeners.get(event)?.delete(callback);
  }
  
  private emit(event: string, data: any) {
    this.eventListeners.get(event)?.forEach(callback => callback(data));
  }

  public destroy() {
    if (this.ws) {
      this.ws.close(1000, 'Component unmounted');
    }
    this.eventListeners.clear();
  }
}