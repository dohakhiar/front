import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KPI } from '../../classes/kpi.model';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './kpi-card.html',  // Vérifiez que ce fichier existe
  styleUrls: ['./kpi-card.css']     // Vérifiez que ce fichier existe
})
export class KpiCardComponent {
  @Input() kpi!: KPI;
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() showTrend: boolean = true;

  Math = Math;  // ← AJOUTEZ CETTE LIGNE pour utiliser Math dans le template

  getTrendIcon(): string {
    if (!this.kpi.trend) return 'bi-dash';
    return this.kpi.trend > 0 ? 'bi-arrow-up' : 'bi-arrow-down';
  }

  getTrendClass(): string {
    if (!this.kpi.trend) return 'text-muted';
    return this.kpi.trend > 0 ? 'text-success' : 'text-danger';
  }
}
