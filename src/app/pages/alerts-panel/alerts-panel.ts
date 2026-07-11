import { Component, OnInit, OnDestroy } from '@angular/core';
import { ApiService, Branch } from '../../services/api.service';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-alerts-panel',
  templateUrl: './alerts-panel.html',
  styleUrls: ['./alerts-panel.css']
})
export class AlertsPanel implements OnInit, OnDestroy {

  alerts: any[] = [];
  branches: Branch[] = [];
  alertStats: any = { totalActiveAlerts: 0, criticalAlerts: 0, warningAlerts: 0, unreadAlerts: 0 };
  loading = true;
  currentTime = new Date();

  selectedBranch = 'all';
  selectedType = 'all';

  // Alert counts for stats cards
  totalAlerts = 0;
  unreadAlerts = 0;
  readAlerts = 0;
  errorAlerts = 0;
  warningAlerts = 0;
  infoAlerts = 0;

  private subscriptions: Subscription[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadFilters();
    this.loadAlerts();
    this.startAutoRefresh();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  startAutoRefresh() {
    this.subscriptions.push(
      interval(30000).subscribe(() => {
        this.loadAlerts();
        this.currentTime = new Date();
      })
    );
  }

  loadFilters() {
    this.apiService.getBranches().subscribe(data => this.branches = data);
  }

  loadAlerts() {
    this.loading = true;

    this.apiService.getAlertStats().subscribe({
      next: (stats) => {
        this.alertStats = stats;
        this.alerts = stats.alerts || [];
        this.calculateStats();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading alerts:', err);
        this.loading = false;
      }
    });
  }

  calculateStats() {
    this.totalAlerts = this.alerts.length;
    this.unreadAlerts = this.alerts.filter(a => !a.isRead).length;
    this.readAlerts = this.alerts.filter(a => a.isRead).length;
    this.errorAlerts = this.alerts.filter(a => a.type === 'error').length;
    this.warningAlerts = this.alerts.filter(a => a.type === 'warning').length;
    this.infoAlerts = this.alerts.filter(a => a.type === 'info').length;
  }

  getFilteredAlerts(): any[] {
    let filtered = this.alerts;

    if (this.selectedBranch !== 'all') {
      filtered = filtered.filter(a => a.branchName === this.selectedBranch || a.branchCode === this.selectedBranch);
    }

    if (this.selectedType !== 'all') {
      filtered = filtered.filter(a => a.type === this.selectedType);
    }

    return filtered;
  }

  markAsRead(alertId: number) {
    this.apiService.markAlertAsRead(alertId).subscribe(() => {
      const alert = this.alerts.find(a => a.id === alertId);
      if (alert) {
        alert.isRead = true;
        this.calculateStats();
      }
    });
  }

  markAllAsRead() {
    this.apiService.markAllAlertsAsRead().subscribe(() => {
      this.alerts.forEach(alert => alert.isRead = true);
      this.calculateStats();
    });
  }

  applyFilters() {}

  getAlertIcon(type: string): string {
    switch (type) {
      case 'error': return '🔴';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      case 'success': return '✅';
      default: return '📢';
    }
  }

  getAlertClass(type: string): string {
    switch (type) {
      case 'error': return 'error';
      case 'warning': return 'warning';
      default: return 'info';
    }
  }

  getTimeAgo(dateString: string): string {
    if (!dateString) return 'À l\'instant';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours} h`;
    return `Il y a ${diffDays} j`;
  }
}
