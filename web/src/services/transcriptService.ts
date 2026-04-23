import { api } from './api';
import { store } from '../store';

export const transcriptService = {
  getTranscript: (meetingId: number, page = 0, size = 100) =>
    api.get(`/meetings/${meetingId}/transcript`, { params: { page, size } }),

  getFullTranscript: (meetingId: number) =>
    api.get(`/meetings/${meetingId}/transcript/full`),
};

export class TranscriptWebSocket {
  private ws: WebSocket | null = null;
  private meetingId: number;
  private onMessage: (entry: any) => void;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private shouldReconnect = true;

  constructor(meetingId: number, onMessage: (entry: any) => void) {
    this.meetingId = meetingId;
    this.onMessage = onMessage;
  }

  connect() {
    const token = store.getState().auth.accessToken;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${protocol}//${window.location.host}/ws/transcript/${this.meetingId}?token=${token}`;
    this.ws = new WebSocket(url);

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.onMessage(data);
      } catch (e) {
        console.warn('Failed to parse WS message', e);
      }
    };

    this.ws.onerror = (error) => {
      console.warn('Transcript WebSocket error', error);
    };

    this.ws.onclose = () => {
      if (this.shouldReconnect) {
        this.reconnectTimer = setTimeout(() => this.connect(), 3000);
      }
    };
  }

  disconnect() {
    this.shouldReconnect = false;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
  }
}
