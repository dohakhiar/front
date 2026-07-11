import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { ApiService, DashboardData } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class RealtimeDataService {

  private dashboardSubject = new Subject<DashboardData>();
  private connectionStatusSubject = new Subject<boolean>();
  private ws: WebSocket | null = null;

  public dashboard$ = this.dashboardSubject.asObservable();
  public connectionStatus$ = this.connectionStatusSubject.asObservable();

  constructor(private apiService: ApiService) {}

  connect(): void {
    try {
      this.ws = new WebSocket(this.apiService.getWebSocketUrl());

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.connectionStatusSubject.next(true);

        // Send subscription message
        this.ws?.send(JSON.stringify({ type: 'subscribe' }));
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.dashboardSubject.next(data);
        } catch (e) {
          console.error('Error parsing message:', e);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.connectionStatusSubject.next(false);
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.connectionStatusSubject.next(false);
        // Reconnect after 5 seconds
        setTimeout(() => this.connect(), 5000);
      };

    } catch (error) {
      console.error('WebSocket connection failed:', error);
      this.connectionStatusSubject.next(false);
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  manualRefresh(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'refresh' }));
    } else {
      // Fallback to REST API
      this.apiService.manualRefresh().subscribe();
    }
  }

  getInitialData(): void {
    this.apiService.getRealTimeDashboard().subscribe(response => {
      this.dashboardSubject.next(response.data);
    });
  }
}
