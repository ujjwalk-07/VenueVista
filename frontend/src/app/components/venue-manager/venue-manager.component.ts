import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Venue } from '../../models/venue.model';

@Component({
  selector: 'app-venue-manager',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="venue-container">
      <div class="venue-header glass-panel">
        <div>
          <div class="badge badge-vip">Infrastructure &amp; Layouts</div>
          <h1 class="page-title font-display">Entertainment Venue Facilities</h1>
          <p class="page-sub">Manage architectural stage layouts, seating capacity sections, and premium facilities.</p>
        </div>
      </div>

      <div class="venues-grid">
        <div class="venue-card glass-panel" *ngFor="let venue of venues">
          <div class="venue-media">
            <img [src]="venue.imageUrl" [alt]="venue.name" class="venue-img" />
            <div class="media-overlay"></div>
            <div class="badge-type">
              <span class="badge badge-genre">{{ venue.venueType }}</span>
            </div>
            <div class="capacity-pill font-mono">
              {{ venue.totalCapacity }} Total Capacity
            </div>
          </div>

          <div class="venue-details">
            <h2 class="venue-name font-display">{{ venue.name }}</h2>
            <div class="venue-loc">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>{{ venue.address }}, {{ venue.city }}, {{ venue.state }}</span>
            </div>

            <p class="venue-desc">{{ venue.description }}</p>

            <div class="spec-row">
              <div class="spec-item">
                <span class="spec-label">STAGE ARCHITECTURE</span>
                <span class="spec-val">{{ venue.stageType }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">ORACLE SCHEMA SYNC</span>
                <span class="spec-val font-mono">ID: VEN-{{ venue.id }}</span>
              </div>
            </div>

            <div class="facilities-box" *ngIf="venue.facilities">
              <span class="facilities-title">PREMIUM VENUE AMENITIES:</span>
              <div class="amenities-tags">
                <span class="amenity-tag" *ngFor="let f of venue.facilities.split(',')">
                  {{ f.trim() }}
                </span>
              </div>
            </div>

            <div class="venue-actions">
              <a [routerLink]="['/seating']" class="btn-primary">
                <span>View Seating Layout</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M5 12h14"/>
                  <path d="m12 5 7 7-7 7"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .venue-container {
      max-width: 1380px;
      margin: 0 auto;
      padding: 1.5rem 1.5rem 5rem;
    }
    .venue-header {
      padding: 2rem 2.5rem;
      margin-bottom: 2.5rem;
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
    }

    .venues-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
      gap: 2rem;
    }
    .venue-card {
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .venue-media {
      position: relative;
      height: 240px;
    }
    .venue-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .media-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(18, 22, 41, 0.95) 0%, transparent 60%);
    }
    .badge-type {
      position: absolute;
      top: 1rem;
      left: 1rem;
    }
    .capacity-pill {
      position: absolute;
      bottom: 1rem;
      right: 1rem;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid var(--accent-cyan);
      color: var(--accent-cyan);
      padding: 0.35rem 0.75rem;
      border-radius: 8px;
      font-size: 0.8rem;
      font-weight: 700;
    }
    .venue-details {
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }
    .venue-name {
      font-size: 1.4rem;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 0.35rem;
    }
    .venue-loc {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      color: var(--accent-purple);
      font-size: 0.85rem;
      margin-bottom: 0.85rem;
      font-weight: 500;
    }
    .venue-desc {
      color: var(--text-muted);
      font-size: 0.875rem;
      line-height: 1.55;
      margin-bottom: 1.25rem;
    }
    .spec-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      background: rgba(255, 255, 255, 0.03);
      padding: 0.75rem 1rem;
      border-radius: 10px;
      border: 1px solid var(--border-subtle);
      margin-bottom: 1.25rem;
    }
    .spec-item {
      display: flex;
      flex-direction: column;
    }
    .spec-label {
      font-size: 0.68rem;
      color: var(--text-dim);
      font-weight: 700;
      letter-spacing: 0.04em;
    }
    .spec-val {
      font-size: 0.85rem;
      font-weight: 700;
      color: #ffffff;
    }
    .facilities-box {
      margin-bottom: 1.5rem;
    }
    .facilities-title {
      display: block;
      font-size: 0.72rem;
      color: var(--text-dim);
      font-weight: 700;
      letter-spacing: 0.05em;
      margin-bottom: 0.5rem;
    }
    .amenities-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }
    .amenity-tag {
      background: rgba(139, 92, 246, 0.1);
      border: 1px solid rgba(139, 92, 246, 0.25);
      color: #ddd6fe;
      font-size: 0.75rem;
      padding: 0.25rem 0.6rem;
      border-radius: 6px;
    }
    .venue-actions {
      margin-top: auto;
      padding-top: 1rem;
      border-top: 1px solid var(--border-subtle);
    }
  `]
})
export class VenueManagerComponent implements OnInit {
  venues: Venue[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.apiService.getVenues().subscribe(v => this.venues = v);
  }
}
