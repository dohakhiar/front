import { Component, OnInit, OnDestroy, Renderer2 } from '@angular/core';
import { Router, NavigationEnd, Event as RouterEvent } from '@angular/router';
import { ApiService, DashboardData } from './services/api.service';
import { Subscription, interval } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: []
})
export class AppComponent implements OnInit, OnDestroy {

  currentDate = new Date();
  isConnected = false;
  isRefreshing = false;
  unreadAlerts = 0;
  dashboardData: DashboardData | null = null;
  currentPage = 'Executive Overview';
  isDarkMode = true;
  private subscriptions: Subscription[] = [];
  private themeLink: HTMLLinkElement | null = null;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private renderer: Renderer2
  ) {}

  ngOnInit() {
    this.loadStats();
    this.startRealtimeUpdates();
    this.trackRouteChanges();
    this.loadTheme();

    this.subscriptions.push(
      interval(1000).subscribe(() => {
        this.currentDate = new Date();
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      this.isDarkMode = false;
      this.setLightTheme();
    } else {
      this.isDarkMode = true;
      this.setDarkTheme();
    }
  }

  setDarkTheme() {
    this.isDarkMode = true;
    // Supprimer l'ancien thème s'il existe
    if (this.themeLink) {
      this.renderer.removeChild(document.head, this.themeLink);
      this.themeLink = null;
    }
    // Créer un nouveau lien pour le thème dark
    this.themeLink = this.renderer.createElement('link');
    if (this.themeLink) {
      this.themeLink.rel = 'stylesheet';
      this.themeLink.href = 'assets/themes/dark-theme.css';
      this.renderer.appendChild(document.head, this.themeLink);
    }
    localStorage.setItem('theme', 'dark');
  }

  setLightTheme() {
    this.isDarkMode = false;
    // Supprimer l'ancien thème s'il existe
    if (this.themeLink) {
      this.renderer.removeChild(document.head, this.themeLink);
      this.themeLink = null;
    }
    // Créer un nouveau lien pour le thème light
    this.themeLink = this.renderer.createElement('link');
    if (this.themeLink) {
      this.themeLink.rel = 'stylesheet';
      this.themeLink.href = 'assets/themes/light-theme.css';
      this.renderer.appendChild(document.head, this.themeLink);
    }
    localStorage.setItem('theme', 'light');
  }

  toggleTheme() {
    if (this.isDarkMode) {
      this.setLightTheme();
    } else {
      this.setDarkTheme();
    }
  }

  trackRouteChanges() {
    this.router.events.pipe(
      filter((event: RouterEvent): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      const path = event.urlAfterRedirects;
      if (path.includes('executive-overview')) this.currentPage = 'Executive Overview';
      else if (path.includes('employee-performance')) this.currentPage = 'Employee Performance';
      else if (path.includes('branch-performance')) this.currentPage = 'Branch Performance';
      else if (path.includes('waiting-time-analysis')) this.currentPage = 'Waiting Time Analysis';
      else if (path.includes('alerts')) this.currentPage = 'Alerts';
      else this.currentPage = 'Dashboard';
    });
  }

  loadStats() {
    this.apiService.getRealTimeDashboard().subscribe({
      next: (response) => {
        this.isConnected = true;
        this.dashboardData = response.data;
        this.unreadAlerts = response.data.unreadAlerts || 0;
      },
      error: () => {
        this.isConnected = false;
      }
    });
  }

  startRealtimeUpdates() {
    this.subscriptions.push(
      interval(30000).subscribe(() => this.loadStats())
    );
  }

  manualRefresh() {
    this.isRefreshing = true;
    this.apiService.manualRefresh().subscribe({
      complete: () => {
        setTimeout(() => { this.isRefreshing = false; }, 500);
      }
    });
  }

  getPageTitle(): string {
    return this.currentPage;
  }
}
