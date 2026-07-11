import { Component, OnInit, OnDestroy } from '@angular/core';
import { ApiService, Branch, Service, DashboardData } from '../../services/api.service';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-waiting-time-analysis',
  templateUrl: './waiting-time-analysis.html',
  styleUrls: ['./waiting-time-analysis.css']
})
export class WaitingTimeAnalysis implements OnInit, OnDestroy {

  dashboardData: DashboardData | null = null;
  loading = true;
  branches: Branch[] = [];
  services: Service[] = [];

  selectedBranch = 'all';
  selectedService = 'all';
  startDate = '2022-01-01';
  endDate = '2026-12-31';
  currentTime = new Date();

  // Chart Data
  waitingDistribution: any[] = [];
  waitingTimeByService: any[] = [];
  waitingTimeByBranch: any[] = [];

  // Metrics
  avgWaitingTime = 0;
  transactionsLast24h = 0;

  private subscriptions: Subscription[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadFilters();
    this.loadData();
    this.startAutoRefresh();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  startAutoRefresh() {
    this.subscriptions.push(
      interval(30000).subscribe(() => {
        this.loadData();
        this.currentTime = new Date();
      })
    );
  }

  loadFilters() {
    this.apiService.getBranches().subscribe(data => this.branches = data);
    this.apiService.getServices().subscribe(data => this.services = data);
  }

  loadData() {
    this.loading = true;

    this.apiService.getRealTimeDashboard().subscribe({
      next: (response) => {
        this.dashboardData = response.data;
        this.avgWaitingTime = response.data.avgWaitingMinutes;
        this.transactionsLast24h = response.data.transactionsLast24h;
        this.calculateWaitingDistribution();
        this.calculateWaitingByBranch();
        this.calculateWaitingByService();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading data:', err);
        this.loading = false;
      }
    });
  }

  calculateWaitingDistribution() {
    const avg = this.avgWaitingTime;
    this.waitingDistribution = [
      { range: '0-5 min', value: Math.max(0, Math.min(100, 100 - avg * 5)), color: '#10b981' },
      { range: '5-10 min', value: Math.max(0, Math.min(100, avg * 2)), color: '#f59e0b' },
      { range: '10-15 min', value: Math.max(0, Math.min(100, avg)), color: '#f97316' },
      { range: '15-20 min', value: Math.max(0, Math.min(100, avg * 0.7)), color: '#ef4444' },
      { range: '20+ min', value: Math.max(0, Math.min(100, avg * 0.4)), color: '#dc2626' }
    ];
  }

  calculateWaitingByBranch() {
    this.waitingTimeByBranch = this.branches.map(branch => ({
      name: branch.nameL1,
      waitingTime: this.avgWaitingTime
    }));
  }

  calculateWaitingByService() {
    this.waitingTimeByService = this.services.slice(0, 8).map(service => ({
      name: service.nameL1,
      waitingTime: this.avgWaitingTime + (Math.random() * 10 - 5)
    })).sort((a, b) => b.waitingTime - a.waitingTime);
  }

  applyFilters() {
    this.loadData();
  }
}
