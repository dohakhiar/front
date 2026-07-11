import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AppComponent } from './app';
import { routes } from './app.routes';

// Pages
import { ExecutiveOverview } from './pages/executive-overview/executive-overview';
import { EmployeePerformance } from './pages/employee-performance/employee-performance';
import { BranchPerformance } from './pages/branch-performance/branch-performance';
import { WaitingTimeAnalysis } from './pages/waiting-time-analysis/waiting-time-analysis';
import { AlertsPanel } from './pages/alerts-panel/alerts-panel';

@NgModule({
  declarations: [
    AppComponent,
    ExecutiveOverview,
    EmployeePerformance,
    BranchPerformance,
    WaitingTimeAnalysis,
    AlertsPanel
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    CommonModule,
    RouterModule.forRoot(routes)
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
