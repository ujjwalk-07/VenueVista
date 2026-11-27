import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { Event } from '../../models/event.model';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="events-page-container">
      <!-- Hero Section -->
      <section class="hero-banner glass-panel">
        <div class="hero-badge badge badge-vip">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          Industry Standard Media &amp; Venue Management
        </div>
        <h1 class="hero-title font-display">Experience Live Entertainment at Premier Venues</h1>
        <p class="hero-desc">
          High-performance event ticketing and venue operations engine. Explore interactive seating charts, real-time seat reservation, dynamic tier pricing, and instant box-office analytics.
        </p>

        <!-- Quick Metrics Highlights -->
        <div class="hero-stats">
          <div class="stat-pill">
            <span class="stat-number">4K+</span>
            <span class="stat-label">VIP &amp; Stalls Seats</span>
          </div>
          <div class="stat-pill">
            <span class="stat-number">100%</span>
            <span class="stat-label">Real-Time Oracle Sync</span>
          </div>
          <div class="stat-pill">
            <span class="stat-number">Sub-Sec</span>
            <span class="stat-label">Seat Locking Latency</span>
          </div>
        </div>
      </section>

      <!-- Controls Bar: Genre Filters & Search -->
      <div class="controls-bar">
        <div class="genre-chips">
          <button 
            *ngFor="let g of genres" 
            (click)="selectGenre(g.id)" 
            [class.active]="selectedGenre === g.id"
            class="chip-btn">
            {{ g.label }}
          </button>
        </div>

        <div class="search-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" x2="21" y1="16.65" y2="16.65"/>
          </svg>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            placeholder="Search events, artists, venues..." 
            class="search-input" />
        </div>
      </div>

      <!-- Events Grid -->
      <div class="events-grid" *ngIf="filteredEvents.length > 0; else noEventsTpl">
        <div class="event-card glass-panel" *ngFor="let event of filteredEvents">
          <div class="card-media">
            <img [src]="event.posterUrl" [alt]="event.title" class="event-poster" loading="lazy" />
            <div class="media-overlay"></div>
            <div class="badge-top-left">
              <span class="badge badge-genre">{{ event.genre }}</span>
            </div>
            <div class="badge-top-right">
              <span class="badge badge-onsale">{{ event.status }}</span>
            </div>
          </div>

          <div class="card-content">
            <div class="date-row">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/>
                <line x1="16" x2="16" y1="2" y2="6"/>
                <line x1="8" x2="8" y1="2" y2="6"/>
                <line x1="3" x2="21" y1="10" y2="10"/>
              </svg>
              <span>{{ event.eventDate | date:'mediumDate' }} • Doors: {{ event.doorsOpenTime }}</span>
            </div>

            <h3 class="event-title font-display">{{ event.title }}</h3>
            <p class="performer-name">{{ event.performer }}</p>

            <div class="venue-location">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>{{ event.venue.name }}, {{ event.venue.city }}</span>
            </div>

            <p class="event-desc">{{ event.description }}</p>

            <div class="vip-perks-box" *ngIf="event.vipPerks">
              <span class="vip-tag">VIP Inclusions:</span>
              <span class="vip-text">{{ event.vipPerks }}</span>
            </div>

            <div class="card-footer">
              <div class="price-block">
                <span class="from-text">TICKETS FROM</span>
                <span class="price-val font-mono">{{ event.baseTicketPrice | currency }}</span>
              </div>
              <button class="btn-primary" (click)="onSelectSeats(event)">
                <span>Select Seats</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M5 12h14"/>
                  <path d="m12 5 7 7-7 7"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <ng-template #noEventsTpl>
        <div class="empty-state glass-panel">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" x2="12" y1="8" y2="12"/>
            <line x1="12" x2="12.01" y1="16" y2="16"/>
          </svg>
          <h3>No events match your criteria</h3>
          <p>Try searching with another keyword or switch genre filters.</p>
          <button class="btn-secondary" (click)="resetFilters()">Clear Filters</button>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .events-page-container {
      max-width: 1380px;
      margin: 0 auto;
      padding: 2rem 1.5rem 4rem;
    }
    .hero-banner {
      padding: 3rem 2.5rem;
      margin-bottom: 2.5rem;
      background: linear-gradient(135deg, rgba(23, 28, 51, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%);
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(139, 92, 246, 0.25);
    }
    .hero-badge {
      margin-bottom: 1rem;
    }
    .hero-title {
      font-size: 2.6rem;
      font-weight: 800;
      line-height: 1.15;
      margin-bottom: 1rem;
      background: linear-gradient(135deg, #ffffff 30%, #94a3b8 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      max-width: 800px;
    }
    .hero-desc {
      color: var(--text-muted);
      font-size: 1.1rem;
      max-width: 720px;
      margin-bottom: 2rem;
      line-height: 1.6;
    }
    .hero-stats {
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
    }
    .stat-pill {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 0.6rem 1.2rem;
      display: flex;
      flex-direction: column;
    }
    .stat-number {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--accent-cyan);
      font-family: var(--font-mono);
    }
    .stat-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .controls-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1.5rem;
      margin-bottom: 2rem;
      flex-wrap: wrap;
    }
    .genre-chips {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .chip-btn {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
      padding: 0.5rem 1rem;
      border-radius: 9999px;
      font-size: 0.825rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .chip-btn:hover {
      background: rgba(255, 255, 255, 0.1);
      color: var(--text-main);
    }
    .chip-btn.active {
      background: var(--accent-purple);
      border-color: var(--accent-purple);
      color: #ffffff;
      box-shadow: 0 2px 10px rgba(139, 92, 246, 0.4);
    }
    .search-box {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      background: rgba(18, 22, 41, 0.85);
      border: 1px solid var(--border-subtle);
      padding: 0.5rem 1rem;
      border-radius: 12px;
      min-width: 300px;
      color: var(--text-muted);
    }
    .search-input {
      background: transparent;
      border: none;
      outline: none;
      color: var(--text-main);
      font-size: 0.9rem;
      width: 100%;
    }
    .events-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
      gap: 2rem;
    }
    .event-card {
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .card-media {
      position: relative;
      height: 220px;
      overflow: hidden;
    }
    .event-poster {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.4s ease;
    }
    .event-card:hover .event-poster {
      transform: scale(1.05);
    }
    .media-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(18, 22, 41, 0.95) 0%, transparent 60%);
    }
    .badge-top-left {
      position: absolute;
      top: 1rem;
      left: 1rem;
    }
    .badge-top-right {
      position: absolute;
      top: 1rem;
      right: 1rem;
    }
    .card-content {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }
    .date-row {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      color: var(--accent-cyan);
      font-size: 0.8rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
    }
    .event-title {
      font-size: 1.35rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
      line-height: 1.25;
    }
    .performer-name {
      color: var(--accent-purple);
      font-weight: 600;
      font-size: 0.95rem;
      margin-bottom: 0.75rem;
    }
    .venue-location {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      color: var(--text-dim);
      font-size: 0.85rem;
      margin-bottom: 0.85rem;
    }
    .event-desc {
      color: var(--text-muted);
      font-size: 0.875rem;
      line-height: 1.5;
      margin-bottom: 1rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .vip-perks-box {
      background: rgba(245, 158, 11, 0.08);
      border: 1px solid rgba(245, 158, 11, 0.2);
      border-radius: 8px;
      padding: 0.5rem 0.75rem;
      margin-bottom: 1.25rem;
      font-size: 0.78rem;
      display: flex;
      gap: 0.4rem;
    }
    .vip-tag {
      color: #fbbf24;
      font-weight: 700;
      white-space: nowrap;
    }
    .vip-text {
      color: #fde68a;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: auto;
      padding-top: 1rem;
      border-top: 1px solid var(--border-subtle);
    }
    .price-block {
      display: flex;
      flex-direction: column;
    }
    .from-text {
      font-size: 0.68rem;
      color: var(--text-dim);
      font-weight: 700;
      letter-spacing: 0.04em;
    }
    .price-val {
      font-size: 1.35rem;
      font-weight: 700;
      color: #ffffff;
    }
    .empty-state {
      padding: 4rem 2rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
      color: var(--text-muted);
    }
  `]
})
export class EventListComponent implements OnInit {
  events: Event[] = [];
  selectedGenre = 'ALL';
  searchQuery = '';

  genres = [
    { id: 'ALL', label: 'All Events' },
    { id: 'ROCK_POP', label: 'Rock & Pop' },
    { id: 'FILM_SCORE', label: 'Film Scores' },
    { id: 'BROADWAY', label: 'Broadway Theaters' },
    { id: 'FILM_FESTIVAL', label: 'Film Galas' }
  ];

  constructor(
    private apiService: ApiService,
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadEvents();
  }

  loadEvents() {
    this.apiService.getEvents().subscribe(data => {
      this.events = data;
    });
  }

  selectGenre(genreId: string) {
    this.selectedGenre = genreId;
  }

  get filteredEvents(): Event[] {
    return this.events.filter(e => {
      const matchGenre = this.selectedGenre === 'ALL' || e.genre.toLowerCase() === this.selectedGenre.toLowerCase();
      const q = this.searchQuery.toLowerCase().trim();
      const matchQuery = !q || 
        e.title.toLowerCase().includes(q) || 
        e.performer.toLowerCase().includes(q) || 
        (e.venue && e.venue.name.toLowerCase().includes(q));
      return matchGenre && matchQuery;
    });
  }

  resetFilters() {
    this.selectedGenre = 'ALL';
    this.searchQuery = '';
  }

  onSelectSeats(event: Event) {
    this.cartService.setCurrentEvent(event);
    this.router.navigate(['/seating'], { queryParams: { eventId: event.id } });
  }
}
