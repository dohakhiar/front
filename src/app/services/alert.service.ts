import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, interval, startWith, switchMap, map } from 'rxjs';

export interface Branch {
  id: number;
  branchCode: string;
  branchName: string;
  city: string;
  region: string;
  status: string;
}

export interface Alert {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  isRead: boolean;
  createdAt: string;
  timeAgo?: string;
  branchCode: string;
  branchName?: string;
}

export interface KPI {
  avgWaiting: number;
  avgService: number;
  withinTarget: number;
  exceededTarget: number;
  totalVisitors: number;
  peakHour: string;
  satisfactionRate: number;
}

export interface Service {
  id: number;
  name: string;
  code: string;
}

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  branchId: number;
  branchName?: string;
  position: string;
  performance?: number;
}

export interface DashboardStats {
  totalAlerts: number;
  unreadAlerts: number;
  activeBranches: number;
  totalBranches: number;
  avgWaitingTime: number;
  totalVisitorsToday: number;
  alertsByType: { [key: string]: number };
  alertsByBranch: { [key: string]: number };
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:8083/api';

  constructor(private http: HttpClient) {}

  // ================ MÉTHODES STANDARD ================
  getAlerts(): Observable<Alert[]> {
    return this.http.get<Alert[]>(`${this.baseUrl}/alerts`).pipe(
      map(alerts => alerts.map(alert => ({
        ...alert,
        timeAgo: this.calculateTimeAgo(alert.createdAt)
      })))
    );
  }

  getBranches(): Observable<Branch[]> {
    return this.http.get<Branch[]>(`${this.baseUrl}/branches`);
  }

  getActiveBranches(): Observable<Branch[]> {
    return this.http.get<Branch[]>(`${this.baseUrl}/branches/active`);
  }

  acknowledgeAlert(id: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/alerts/${id}/read`, {});
  }

  acknowledgeAllAlerts(): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/alerts/read-all`, {});
  }

  getAlertStatistics(): Observable<any> {
    return this.http.get(`${this.baseUrl}/alerts/statistics`);
  }

  getWaitingTimeKPIs(): Observable<KPI> {
    return this.http.get<KPI>(`${this.baseUrl}/waiting-time/kpis`);
  }

  getServices(): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.baseUrl}/services`);
  }

  getWaitingTimeChartData(branchId?: number, period?: string): Observable<any> {
    let params = new HttpParams();
    if (branchId) params = params.set('branchId', branchId.toString());
    if (period) params = params.set('period', period);
    return this.http.get(`${this.baseUrl}/waiting-time/chart`, { params });
  }

  getBranchPerformance(id: number, period: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/branches/${id}/performance`, {
      params: { period }
    });
  }

  getEmployees(branchId?: number): Observable<Employee[]> {
    let params = new HttpParams();
    if (branchId) params = params.set('branchId', branchId.toString());
    return this.http.get<Employee[]>(`${this.baseUrl}/employees`, { params });
  }

  getEmployeePerformance(id: number, period?: string): Observable<any> {
    let params = new HttpParams();
    if (period) params = params.set('period', period);
    return this.http.get(`${this.baseUrl}/employees/${id}/performance`, { params });
  }

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`);
  }

  // ================ MÉTHODES TEMPS RÉEL ================
  getActiveBranchesRealtime(): Observable<Branch[]> {
    return interval(30000).pipe(
      startWith(0),
      switchMap(() => this.getActiveBranches())
    );
  }

  getAlertsRealtime(): Observable<Alert[]> {
    return interval(10000).pipe(
      startWith(0),
      switchMap(() => this.getAlerts())
    );
  }

  getAlertStatisticsRealtime(): Observable<any> {
    return interval(10000).pipe(
      startWith(0),
      switchMap(() => this.getAlertStatistics())
    );
  }

  getWaitingTimeKPIsRealtime(filters?: any): Observable<KPI> {
    return interval(10000).pipe(
      startWith(0),
      switchMap(() => this.getWaitingTimeKPIs())
    );
  }

  getDashboardStatsRealtime(): Observable<DashboardStats> {
    return interval(15000).pipe(
      startWith(0),
      switchMap(() => this.getDashboardStats())
    );
  }

  // ================ UTILS ================
  private calculateTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'à l\'instant';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `il y a ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `il y a ${hours} h`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `il y a ${days} j`;
    return date.toLocaleDateString('fr-FR');
  }
}
