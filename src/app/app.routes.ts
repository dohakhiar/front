import { Routes } from '@angular/router';
import { ExecutiveOverview } from './pages/executive-overview/executive-overview';
import { EmployeePerformance } from './pages/employee-performance/employee-performance';
import { BranchPerformance } from './pages/branch-performance/branch-performance';
import { WaitingTimeAnalysis } from './pages/waiting-time-analysis/waiting-time-analysis';
import { AlertsPanel } from './pages/alerts-panel/alerts-panel';

export const routes: Routes = [
  { path: '', redirectTo: '/executive-overview', pathMatch: 'full' },
  { path: 'executive-overview', component: ExecutiveOverview },
  { path: 'employee-performance', component: EmployeePerformance },
  { path: 'branch-performance', component: BranchPerformance },
  { path: 'waiting-time-analysis', component: WaitingTimeAnalysis },
  { path: 'alerts', component: AlertsPanel }
];
