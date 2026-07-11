import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface DashboardData {
  totalBranches: number;
  totalServices: number;
  totalUsers: number;
  totalAlerts: number;
  totalRegions: number;
  totalCities: number;
  totalTransactions: number;
  unreadAlerts: number;
  transactionsLast24h: number;
  avgWaitingMinutes: number;
  avgServiceMinutes: number;
  lastRefreshTime?: string;
  waitingTimeDistribution?: Record<string, number>;
  ticketsByBranch?: Record<string, number>;
  ticketsByService?: Record<string, number>;
  serviceLevel?: number;
  branches?: Branch[];
  employees?: Employee[];
  topEmployees?: Employee[];
  totalEmployees?: number;
  activeEmployees?: number;
}

export interface Branch {
  id: number;
  nameL1: string;
  code?: string;
  isActive?: number;
}

export interface Service {
  id: number;
  nameL1: string;
  code?: string;
}

export interface Employee {
  id: number;
  name: string;
  loginName: string;
  email: string;
  mobilePhone: string;
  isActive: boolean;
  departmentId: number;
  departmentName: string;
  ticketsServed: number;
  avgServiceTime: number;
  avgCustomerWait: number;
}

export interface Alert {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  branchCode?: string;
  branchName?: string;
  ticketNumber?: string;
  waitingMinutes?: number;
}

export interface RealTimeDashboardResponse {
  summary: {
    totalActiveTickets: number;
    averageWaitingTime: number;
    waitingTimeDistribution: Record<string, number>;
    serviceLevel: number;
    ticketsByBranch: Record<string, number>;
    ticketsByService: Record<string, number>;
    alertsByType: Record<string, number>;
    totalAlerts: number;
    lastRefreshTime: string;
    lastRefreshTimestamp: number;
    branchesCount: number;
    totalEmployees: number;
    activeEmployees: number;
    topEmployees: Employee[];
  };
  branches: Array<{
    id: number;
    name: string;
    code: string;
    isActive: number;
  }>;
  tickets: Array<any>;
  alerts: Array<any>;
  employees: Employee[];
  lastRefreshTime: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:8083/api';

  constructor(private http: HttpClient) { }

  getRealTimeDashboard(): Observable<{ status: string; data: DashboardData; lastRefreshTime: string }> {
    return this.http.get<RealTimeDashboardResponse>(`${this.baseUrl}/realtime/dashboard`).pipe(
      map(response => {
        const dashboardData: DashboardData = {
          totalBranches: response.branches?.length || 0,
          totalServices: Object.keys(response.summary?.ticketsByService || {}).length,
          totalUsers: response.employees?.length || 0,
          totalAlerts: response.summary?.totalAlerts || 0,
          totalRegions: 0,
          totalCities: 0,
          totalTransactions: response.summary?.totalActiveTickets || 0,
          unreadAlerts: response.summary?.totalAlerts || 0,
          transactionsLast24h: response.summary?.totalActiveTickets || 0,
          avgWaitingMinutes: response.summary?.averageWaitingTime || 0,
          avgServiceMinutes: 0,
          lastRefreshTime: response.summary?.lastRefreshTime,
          waitingTimeDistribution: response.summary?.waitingTimeDistribution,
          ticketsByBranch: response.summary?.ticketsByBranch,
          ticketsByService: response.summary?.ticketsByService,
          serviceLevel: response.summary?.serviceLevel,
          branches: response.branches?.map(b => ({
            id: b.id,
            nameL1: b.name,
            code: b.code,
            isActive: b.isActive
          })),
          employees: response.employees,
          topEmployees: response.summary?.topEmployees,
          totalEmployees: response.summary?.totalEmployees,
          activeEmployees: response.summary?.activeEmployees
        };
        return {
          status: 'SUCCESS',
          data: dashboardData,
          lastRefreshTime: response.summary?.lastRefreshTime || new Date().toISOString()
        };
      })
    );
  }

  manualRefresh(): Observable<{ status: string; message: string }> {
    return this.http.post<{ status: string; message: string }>(
      `${this.baseUrl}/realtime/refresh`, {}
    );
  }

  getBranches(): Observable<Branch[]> {
    return this.http.get<RealTimeDashboardResponse>(`${this.baseUrl}/realtime/dashboard`).pipe(
      map(response => {
        return (response.branches || []).map(branch => ({
          id: branch.id,
          nameL1: branch.name,
          code: branch.code,
          isActive: branch.isActive
        }));
      })
    );
  }

  getServices(): Observable<Service[]> {
    return this.http.get<RealTimeDashboardResponse>(`${this.baseUrl}/realtime/dashboard`).pipe(
      map(response => {
        const services: Service[] = [];
        const ticketsByService = response.summary?.ticketsByService || {};
        Object.keys(ticketsByService).forEach((serviceName, index) => {
          services.push({ id: index + 1, nameL1: serviceName });
        });
        return services;
      })
    );
  }

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.baseUrl}/realtime/employees`);
  }

  getEmployeeStats(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/realtime/employees/stats`);
  }

  getActiveAlerts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/realtime/alerts/active`);
  }

  getAlertStats(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/realtime/alerts/stats`);
  }

  markAlertAsRead(alertId: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/realtime/alerts/${alertId}/read`, {});
  }

  markAllAlertsAsRead(): Observable<any> {
    return this.http.post(`${this.baseUrl}/realtime/alerts/read-all`, {});
  }

  getAlerts(): Observable<Alert[]> {
    return this.getActiveAlerts().pipe(
      map(alerts => {
        return alerts.map((alert: any) => ({
          id: alert.id,
          title: alert.title,
          message: alert.message,
          type: alert.type,
          isRead: alert.isRead || false,
          createdAt: alert.createdAt,
          branchCode: alert.branchCode,
          branchName: alert.branchName,
          ticketNumber: alert.ticketNumber,
          waitingMinutes: alert.waitingMinutes
        }));
      })
    );
  }
}
