import { Component, OnInit, OnDestroy } from '@angular/core';
import { ApiService, Branch, Service, DashboardData } from '../../services/api.service';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-executive-overview',
  templateUrl: './executive-overview.html',
  styleUrls: ['./executive-overview.css']
})
export class ExecutiveOverview implements OnInit, OnDestroy {

  data: DashboardData | null = null;
  loading = true;
  branches: Branch[] = [];
  services: Service[] = [];

  selectedBranch = 'all';
  selectedService = 'all';
  selectedPeriod = 'week';
  startDate = '2022-01-01';
  endDate = '2026-12-31';
  currentTime = new Date();

  ticketsByService: any[] = [];
  waitingDistribution: any[] = [];
  waitingTimeByBranch: any[] = [];
  serviceTimeByBranch: any[] = [];

  slaValue = 0;
  slaTarget = 85;

  private refreshSubscription: Subscription | null = null;
  private readonly colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec489a', '#06b6d4'];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadFilters();
    this.loadData();
    this.startAutoRefresh();
  }

  ngOnDestroy() {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }

  startAutoRefresh() {
    this.refreshSubscription = interval(30000).subscribe(() => {
      this.loadData();
      this.currentTime = new Date();
    });
  }

  setPeriod(period: string) {
    this.selectedPeriod = period;
    const today = new Date();
    if (period === 'week') {
      const weekAgo = new Date(today);
      weekAgo.setDate(today.getDate() - 7);
      this.startDate = weekAgo.toISOString().split('T')[0];
      this.endDate = today.toISOString().split('T')[0];
    } else if (period === 'month') {
      const monthAgo = new Date(today);
      monthAgo.setMonth(today.getMonth() - 1);
      this.startDate = monthAgo.toISOString().split('T')[0];
      this.endDate = today.toISOString().split('T')[0];
    } else if (period === 'day') {
      this.startDate = today.toISOString().split('T')[0];
      this.endDate = today.toISOString().split('T')[0];
    } else {
      this.startDate = '2022-01-01';
      this.endDate = '2026-12-31';
    }
    this.applyFilters();
  }

  loadFilters() {
    this.apiService.getBranches().subscribe(data => this.branches = data);
    this.apiService.getServices().subscribe(data => this.services = data);
  }

  loadData() {
    this.loading = true;
    this.apiService.getRealTimeDashboard().subscribe({
      next: (response) => {
        this.data = response.data;
        this.updateChartsWithRealData();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading data:', err);
        this.loading = false;
      }
    });
  }

  updateChartsWithRealData() {
    if (!this.data) return;

    const ticketsByService = this.data.ticketsByService || {};
    const serviceEntries = Object.entries(ticketsByService);
    const totalTickets = this.data.totalTransactions || 1;

    this.ticketsByService = serviceEntries.map(([name, count], index) => ({
      name: name,
      percentage: Math.round((count / totalTickets) * 100),
      value: count,
      color: this.colors[index % this.colors.length]
    })).sort((a, b) => b.value - a.value).slice(0, 12);

    const waitingDist = this.data.waitingTimeDistribution || {
      '0-5 min': 0, '5-10 min': 0, '10-15 min': 0, '15-20 min': 0, '20+ min': 0
    };

    this.waitingDistribution = [
      { range: '0-5 min', value: waitingDist['0-5 min'] || 0 },
      { range: '5-10 min', value: waitingDist['5-10 min'] || 0 },
      { range: '10-15 min', value: waitingDist['10-15 min'] || 0 },
      { range: '15-20 min', value: waitingDist['15-20 min'] || 0 },
      { range: '20+ min', value: waitingDist['20+ min'] || 0 }
    ];

    const ticketsByBranch = this.data.ticketsByBranch || {};
    this.waitingTimeByBranch = this.branches.map(branch => ({
      name: branch.nameL1,
      value: this.data?.avgWaitingMinutes || 0
    }));

    this.serviceTimeByBranch = this.branches.map(branch => ({
      name: branch.nameL1,
      value: this.data?.avgServiceMinutes || 0
    }));

    this.slaValue = this.data.serviceLevel ||
                    Math.max(0, Math.min(100, (5 / (this.data.avgWaitingMinutes || 1)) * 100));
  }

  getDevicePercent(range: string): number {
    const item = this.waitingDistribution.find(d => d.range === range);
    const total = this.data?.totalTransactions || 1;
    return Math.round((item?.value || 0) / total * 100);
  }

  applyFilters() {
    this.loadData();
  }

  manualRefresh() {
    this.apiService.manualRefresh().subscribe({
      next: () => {
        this.loadData();
        this.currentTime = new Date();
      },
      error: (err) => console.error('Refresh error:', err)
    });
  }
}
