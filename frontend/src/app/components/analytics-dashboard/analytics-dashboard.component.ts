import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AnalyticsSummary } from '../../models/analytics.model';

@Component({
  selector: 'app-analytics-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="analytics-container">
      <!-- Header -->
      <div class="analytics-header glass-panel">
        <div>
          <div class="badge badge-vip">Executive Reporting &amp; BI</div>
          <h1 class="page-title font-display">Box Office Sales &amp; Venue Analytics</h1>
          <p class="page-sub">Real-time box office performance, seating tier velocity, and occupancy metrics across all entertainment venues.</p>
        </div>
        <div class="header-actions">
          <button class="btn-secondary" (click)="refreshData()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            <span>Refresh Oracle DB</span>
          </button>
          <button class="btn-primary" (click)="exportReport()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" x2="12" y1="15" y2="3"/>
            </svg>
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="isLoading" class="loading-wrap">
        <div class="spinner"></div>
        <p>Calculating live database aggregations...</p>
      </div>

      <div *ngIf="!isLoading && summary">
        <!-- 4 KPI Cards -->
        <div class="kpi-grid">
          <div class="kpi-card glass-panel">
            <div class="kpi-top">
              <span class="kpi-label">TOTAL BOX OFFICE GROSS</span>
              <div class="kpi-icon-wrap purple">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" x2="12" y1="2" y2="22"/>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                </svg>
              </div>
            </div>
            <div class="kpi-val font-mono">{{ summary.totalGrossRevenue | currency }}</div>
            <div class="kpi-trend positive">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                <polyline points="17 6 23 6 23 12"/>
              </svg>
              <span>+18.4% vs last cycle</span>
            </div>
          </div>

          <div class="kpi-card glass-panel">
            <div class="kpi-top">
              <span class="kpi-label">TOTAL TICKETS SOLD</span>
              <div class="kpi-icon-wrap cyan">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>
                </svg>
              </div>
            </div>
            <div class="kpi-val font-mono">{{ summary.totalTicketsSold | number }}</div>
            <div class="kpi-sub">Out of {{ summary.totalAvailableCapacity }} venue capacity</div>
          </div>

          <div class="kpi-card glass-panel">
            <div class="kpi-top">
              <span class="kpi-label">OVERALL OCCUPANCY RATE</span>
              <div class="kpi-icon-wrap emerald">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
              </div>
            </div>
            <div class="kpi-val font-mono">{{ summary.overallOccupancyPercentage }}%</div>
            <div class="progress-bar-bg">
              <div class="progress-fill" [style.width.%]="summary.overallOccupancyPercentage"></div>
            </div>
          </div>

          <div class="kpi-card glass-panel">
            <div class="kpi-top">
              <span class="kpi-label">ACTIVE VENUE SHOWS</span>
              <div class="kpi-icon-wrap gold">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
            </div>
            <div class="kpi-val font-mono">{{ summary.activeEventsCount }} Shows</div>
            <div class="kpi-sub">Across {{ summary.totalVenuesCount }} Premier Venues</div>
          </div>
        </div>

        <!-- 2 Column Charts: Genre Breakdown & Seating Tier Velocity -->
        <div class="analytics-charts-grid">
          <!-- Genre Revenue Chart -->
          <div class="chart-card glass-panel">
            <h3 class="chart-title font-display">Revenue by Media Genre</h3>
            <p class="chart-sub">Gross revenue categorized by production entertainment sector.</p>

            <div class="genre-bars-list">
              <div class="bar-item" *ngFor="let item of getGenreList()">
                <div class="bar-labels">
                  <span class="label-name font-display">{{ formatGenre(item.genre) }}</span>
                  <span class="label-val font-mono">{{ item.revenue | currency }}</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill genre-fill" [style.width.%]="getGenrePercentage(item.revenue)"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Seating Tier Breakdown -->
          <div class="chart-card glass-panel">
            <h3 class="chart-title font-display">Sales Volume by Seating Tier</h3>
            <p class="chart-sub">Ticket distribution across VIP Lounges, Orchestra, Mezzanine &amp; Balconies.</p>

            <div class="tier-meters-list">
              <div class="tier-meter" *ngFor="let tier of getTierList()">
                <div class="meter-info">
                  <span class="meter-name">{{ tier.name }}</span>
                  <span class="meter-count font-mono">{{ tier.count }} tickets</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" [ngClass]="tier.cssClass" [style.width.%]="getTierPercentage(tier.count)"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Top Performing Productions Table -->
        <div class="glass-panel table-card">
          <div class="table-header">
            <div>
              <h3 class="chart-title font-display">Box Office Leaderboard</h3>
              <p class="chart-sub">Comprehensive revenue tracking and occupancy metrics per event.</p>
            </div>
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Production / Event</th>
                  <th>Artist / Performer</th>
                  <th>Venue</th>
                  <th>Gross Revenue</th>
                  <th>Tickets Sold</th>
                  <th>Occupancy</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let ev of summary.topGrossingEvents">
                  <td>
                    <div class="prod-title font-display">{{ ev.eventTitle }}</div>
                  </td>
                  <td>
                    <span class="prod-performer">{{ ev.performer }}</span>
                  </td>
                  <td>
                    <span class="prod-venue">{{ ev.venueName }}</span>
                  </td>
                  <td>
                    <span class="prod-rev font-mono">{{ ev.grossRevenue | currency }}</span>
                  </td>
                  <td>
                    <span class="font-mono">{{ ev.ticketsSold }}</span>
                  </td>
                  <td>
                    <div class="occupancy-cell">
                      <div class="mini-progress">
                        <div class="mini-fill" [style.width.%]="ev.occupancyPercentage"></div>
                      </div>
                      <span class="font-mono occ-text">{{ ev.occupancyPercentage }}%</span>
                    </div>
                  </td>
                  <td>
                    <a [routerLink]="['/seating']" [queryParams]="{eventId: ev.eventId}" class="table-btn">
                      View Chart →
                    </a>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .analytics-container {
      max-width: 1380px;
      margin: 0 auto;
      padding: 1.5rem 1.5rem 5rem;
    }
    .analytics-header {
      padding: 2rem 2.5rem;
      margin-bottom: 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1.5rem;
    }
    .page-title {
      font-size: 2.2rem;
      font-weight: 800;
      color: #ffffff;
      margin: 0.4rem 0 0.25rem;
    }
    .page-sub {
      color: var(--text-muted);
      font-size: 0.95rem;
      max-width: 650px;
    }
    .header-actions {
      display: flex;
      gap: 0.75rem;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    .kpi-card {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
    }
    .kpi-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }
    .kpi-label {
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: var(--text-dim);
    }
    .kpi-icon-wrap {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .kpi-icon-wrap.purple { background: rgba(139, 92, 246, 0.15); color: var(--accent-purple); }
    .kpi-icon-wrap.cyan { background: rgba(6, 182, 212, 0.15); color: var(--accent-cyan); }
    .kpi-icon-wrap.emerald { background: rgba(16, 185, 129, 0.15); color: var(--accent-emerald); }
    .kpi-icon-wrap.gold { background: rgba(245, 158, 11, 0.15); color: var(--accent-gold); }

    .kpi-val {
      font-size: 2rem;
      font-weight: 800;
      color: #ffffff;
      margin-bottom: 0.5rem;
    }
    .kpi-trend {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.78rem;
      font-weight: 600;
    }
    .kpi-trend.positive { color: var(--accent-emerald); }
    .kpi-sub {
      font-size: 0.78rem;
      color: var(--text-dim);
    }
    .progress-bar-bg {
      height: 6px;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 9999px;
      overflow: hidden;
      margin-top: 0.35rem;
    }
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #10b981, #06b6d4);
      border-radius: 9999px;
    }

    .analytics-charts-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    .chart-card {
      padding: 1.75rem;
    }
    .chart-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 0.2rem;
    }
    .chart-sub {
      font-size: 0.825rem;
      color: var(--text-dim);
      margin-bottom: 1.5rem;
    }
    .genre-bars-list, .tier-meters-list {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .bar-labels, .meter-info {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.35rem;
      font-size: 0.85rem;
    }
    .label-name, .meter-name {
      font-weight: 600;
      color: var(--text-main);
    }
    .label-val, .meter-count {
      color: var(--accent-cyan);
      font-weight: 700;
    }
    .bar-track {
      height: 10px;
      background: rgba(255, 255, 255, 0.06);
      border-radius: 9999px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      border-radius: 9999px;
      transition: width 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .genre-fill {
      background: linear-gradient(90deg, #8b5cf6, #ec4899);
    }
    .fill-vip { background: #f59e0b; }
    .fill-orchestra { background: #8b5cf6; }
    .fill-mezzanine { background: #3b82f6; }
    .fill-balcony { background: #10b981; }

    .table-card {
      padding: 1.75rem;
    }
    .table-responsive {
      overflow-x: auto;
    }
    .data-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    .data-table th {
      padding: 0.85rem 1rem;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-dim);
      border-bottom: 1px solid var(--border-subtle);
    }
    .data-table td {
      padding: 1rem;
      font-size: 0.875rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }
    .prod-title {
      font-weight: 700;
      color: #ffffff;
    }
    .prod-performer {
      color: var(--accent-purple);
      font-weight: 600;
    }
    .prod-venue {
      color: var(--text-muted);
    }
    .prod-rev {
      font-weight: 700;
      color: var(--accent-cyan);
    }
    .occupancy-cell {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
    .mini-progress {
      width: 70px;
      height: 6px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 9999px;
      overflow: hidden;
    }
    .mini-fill {
      height: 100%;
      background: var(--accent-emerald);
    }
    .occ-text {
      font-size: 0.8rem;
      color: var(--text-main);
    }
    .table-btn {
      color: var(--accent-cyan);
      text-decoration: none;
      font-weight: 600;
      font-size: 0.825rem;
    }
    .table-btn:hover {
      text-decoration: underline;
    }

    .loading-wrap {
      padding: 4rem;
      text-align: center;
      color: var(--text-muted);
    }
    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid rgba(139, 92, 246, 0.2);
      border-top-color: var(--accent-purple);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 1rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class AnalyticsDashboardComponent implements OnInit {
  summary: AnalyticsSummary | null = null;
  isLoading = true;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadAnalytics();
  }

  loadAnalytics() {
    this.isLoading = true;
    this.apiService.getAnalyticsSummary().subscribe(data => {
      this.summary = data;
      this.isLoading = false;
    });
  }

  refreshData() {
    this.loadAnalytics();
  }

  getGenreList(): { genre: string; revenue: number }[] {
    if (!this.summary?.revenueByGenre) return [];
    return Object.entries(this.summary.revenueByGenre).map(([genre, revenue]) => ({
      genre,
      revenue
    }));
  }

  formatGenre(genre: string): string {
    return genre.replace(/_/g, ' ');
  }

  getGenrePercentage(rev: number): number {
    const total = this.summary?.totalGrossRevenue || 1;
    return Math.min(100, Math.round((rev / total) * 100));
  }

  getTierList(): { name: string; count: number; cssClass: string }[] {
    if (!this.summary?.salesByTier) return [];
    const colors: { [k: string]: string } = {
      VIP: 'fill-vip',
      ORCHESTRA: 'fill-orchestra',
      MEZZANINE: 'fill-mezzanine',
      BALCONY: 'fill-balcony'
    };
    return Object.entries(this.summary.salesByTier).map(([name, count]) => ({
      name,
      count,
      cssClass: colors[name] || 'fill-orchestra'
    }));
  }

  getTierPercentage(count: number): number {
    const total = this.summary?.totalTicketsSold || 1;
    return Math.min(100, Math.round((count / total) * 100));
  }

  exportReport() {
    if (!this.summary) return;
    let csv = 'Event,Performer,Venue,Gross Revenue,Tickets Sold,Occupancy Percentage\n';
    this.summary.topGrossingEvents.forEach(e => {
      csv += `"${e.eventTitle}","${e.performer}","${e.venueName}",${e.grossRevenue},${e.ticketsSold},${e.occupancyPercentage}%\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `VenueVista_BoxOffice_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
}
