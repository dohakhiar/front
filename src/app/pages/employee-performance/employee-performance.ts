import { Component, OnInit, OnDestroy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Subscription, interval } from 'rxjs';

// Interface correspondant exactement à ce que le backend retourne
export interface EmployeeStat {
  id: number;
  name: string;
  loginName: string;
  departmentName: string;
  ticketsServed: number;
  avgServiceTime: number;
  avgCustomerWait: number;
  isActive: boolean;
}

@Component({
  selector: 'app-employee-performance',
  templateUrl: './employee-performance.html',
  styleUrls: ['./employee-performance.css']
})
export class EmployeePerformance implements OnInit, OnDestroy {

  employees: EmployeeStat[]    = [];
  topEmployees: EmployeeStat[] = [];
  employeeStats: any           = {
    totalEmployees:  0,
    activeEmployees: 0,
    topEmployees:    [],
    employees:       [],
    activityDistribution: []
  };
  branches: any[] = [];

  loading     = true;
  currentTime = new Date();
  selectedBranch   = 'all';
  selectedEmployee: EmployeeStat | null = null;

  Math = Math;

  activityDistribution: any[] = [];

  private subscriptions: Subscription[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadFilters();
    this.loadEmployees();
    this.startAutoRefresh();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  startAutoRefresh() {
    this.subscriptions.push(
      interval(30000).subscribe(() => {
        this.loadEmployees();
        this.currentTime = new Date();
      }),
      interval(1000).subscribe(() => {
        this.currentTime = new Date();
      })
    );
  }

  loadFilters() {
    this.apiService.getBranches().subscribe(data => this.branches = data);
  }

  loadEmployees() {
    this.loading = true;
    this.apiService.getEmployeeStats().subscribe({
      next: (stats: any) => {
        this.employeeStats = stats;

        // Données réelles venant du backend — aucune transformation
        this.employees    = stats.employees    || [];
        this.topEmployees = stats.topEmployees || [];

        // Répartition des activités depuis le backend
        this.activityDistribution = stats.activityDistribution || [];

        this.loading = false;
      },
      error: (err: any) => {
        console.error('Erreur chargement employés:', err);
        this.loading = false;
      }
    });
  }

  selectEmployee(emp: EmployeeStat) {
    this.selectedEmployee = emp;
  }

  // ── Helpers d'affichage ───────────────────────────────────────

  getPerformanceLevel(tickets: number): string {
    if (tickets >= 1000) return 'Excellent';
    if (tickets >= 500)  return 'Très bien';
    if (tickets >= 200)  return 'Bon';
    if (tickets >= 100)  return 'Moyen';
    if (tickets >= 50)   return 'Débutant';
    return 'À former';
  }

  getPerformanceColor(tickets: number): string {
    if (tickets >= 1000) return '#10b981';
    if (tickets >= 500)  return '#34d399';
    if (tickets >= 200)  return '#3b82f6';
    if (tickets >= 100)  return '#f59e0b';
    if (tickets >= 50)   return '#f97316';
    return '#ef4444';
  }

  getServiceTimeColor(avg: number): string {
    if (avg === 0)  return '#94a3b8';
    if (avg <= 30)  return '#10b981';
    if (avg <= 60)  return '#f59e0b';
    return '#ef4444';
  }

  formatTime(minutes: number): string {
    if (!minutes || minutes <= 0) return 'N/A';
    if (minutes < 1)  return '< 1 min';
    if (minutes < 60) return `${Math.round(minutes)} min`;
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    return `${h}h ${m}min`;
  }

  getTopTickets(): number {
    return this.topEmployees.length > 0 ? this.topEmployees[0].ticketsServed : 0;
  }

  getTopServiceTime(): string {
    if (this.topEmployees.length === 0) return '0';
    return this.topEmployees[0].avgServiceTime.toFixed(1);
  }

  getActivityPercent(count: number): number {
    const total = this.employeeStats.totalEmployees || 1;
    return (count / total) * 100;
  }

  // Productivité relative au top employé (pas un chiffre fixe)
  getProductivityPercent(tickets: number): number {
    const max = this.getTopTickets() || 1;
    return Math.min(100, Math.round((tickets / max) * 100));
  }

  applyFilters() {
    this.loadEmployees();
  }
}
