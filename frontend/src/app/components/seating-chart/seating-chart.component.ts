import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { CartService, CartItem } from '../../services/cart.service';
import { SeatingChart, SectionWithSeats, Seat } from '../../models/seating.model';
import { Event } from '../../models/event.model';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-seating-chart',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="seating-container">
      <!-- Top Bar: Event Context & Switcher -->
      <div class="chart-header glass-panel">
        <div class="header-left">
          <div class="back-link" (click)="goBack()">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m15 18-6-6 6-6"/>
            </svg>
            <span>Events</span>
          </div>

          <div class="event-info-block" *ngIf="currentEvent">
            <h1 class="header-title font-display">{{ currentEvent.title }}</h1>
            <div class="header-sub">
              <span>{{ currentEvent.performer }}</span>
              <span class="dot">•</span>
              <span>{{ currentEvent.venue.name }}</span>
              <span class="dot">•</span>
              <span>{{ currentEvent.eventDate | date:'mediumDate' }} ({{ currentEvent.doorsOpenTime }})</span>
            </div>
          </div>
        </div>

        <div class="header-right">
          <div class="event-selector">
            <label class="select-label">Switch Event:</label>
            <select [ngModel]="selectedEventId" (ngModelChange)="onEventChange($event)" class="event-dropdown">
              <option *ngFor="let ev of allEvents" [value]="ev.id">{{ ev.title }}</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Main Layout: Visual Seating Map (Left/Center) + Cart Drawer (Right) -->
      <div class="seating-layout">
        <!-- Interactive Chart Panel -->
        <div class="chart-panel glass-panel">
          <!-- Legend Bar -->
          <div class="chart-legend">
            <div class="legend-item">
              <span class="legend-dot seat-vip"></span>
              <span>VIP Pit</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot seat-orchestra"></span>
              <span>Orchestra</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot seat-mezzanine"></span>
              <span>Mezzanine</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot seat-balcony"></span>
              <span>Balcony</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot seat-selected"></span>
              <span>Selected</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot seat-booked"></span>
              <span>Sold Out</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">♿</span>
              <span>Accessible</span>
            </div>
          </div>

          <!-- Stage Visualization -->
          <div class="stage-container">
            <div class="stage-glow"></div>
            <div class="stage-podium">
              <span class="stage-label font-display">MAIN STAGE &amp; ACOUSTIC SHELL</span>
              <span class="stage-sub">Performers &amp; Screen Orientation</span>
            </div>
          </div>

          <!-- Loading Spinner -->
          <div *ngIf="isLoading" class="loading-state">
            <div class="spinner"></div>
            <p>Loading real-time venue seating chart...</p>
          </div>

          <!-- Seating Map Grid -->
          <div class="seating-map" *ngIf="!isLoading && seatingChart">
            <div class="section-group" *ngFor="let section of seatingChart.sections">
              <div class="section-header">
                <div class="section-title-wrap">
                  <span class="tier-pill" [style.background]="section.colorCode + '33'" [style.color]="section.colorCode">
                    Tier {{ section.tierLevel }}
                  </span>
                  <h3 class="section-name font-display">{{ section.name }}</h3>
                </div>
                <span class="section-price font-mono">{{ section.basePrice | currency }} / seat</span>
              </div>

              <!-- Rows in this Section -->
              <div class="seats-rows-wrapper">
                <div class="seat-row" *ngFor="let row of getRows(section)">
                  <span class="row-label font-mono">{{ row.label }}</span>
                  <div class="seats-in-row">
                    <button 
                      *ngFor="let seat of row.seats"
                      type="button"
                      [class]="getSeatClasses(seat, section)"
                      [attr.aria-pressed]="cartService.isSeatSelected(seat.id)"
                      [attr.aria-disabled]="isSeatUnavailable(seat)"
                      (click)="onSeatClick(seat, section)"
                      (mouseenter)="hoveredSeat = { seat: seat, section: section }"
                      (mouseleave)="hoveredSeat = null"
                      [title]="'Seat ' + seat.rowLabel + seat.seatNumber + ' (' + (seat.calculatedPrice | currency) + ')'">
                      <span *ngIf="seat.seatType === 'ACCESSIBLE'" class="acc-symbol">♿</span>
                      <span *ngIf="seat.seatType !== 'ACCESSIBLE'">{{ seat.seatNumber }}</span>
                    </button>
                  </div>
                  <span class="row-label font-mono">{{ row.label }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Seat Hover Inspector Pill -->
          <div class="seat-inspector" *ngIf="hoveredSeat">
            <div class="inspector-badge badge badge-vip">Seat {{ hoveredSeat.seat.rowLabel }}{{ hoveredSeat.seat.seatNumber }}</div>
            <div class="inspector-details">
              <strong>{{ hoveredSeat.section.name }}</strong> • Tier {{ hoveredSeat.section.tierLevel }} ({{ hoveredSeat.seat.seatType }})
            </div>
            <div class="inspector-price font-mono">{{ hoveredSeat.seat.calculatedPrice | currency }}</div>
          </div>
        </div>

        <!-- Right Side: Real-Time Ticket Summary Drawer -->
        <div class="cart-drawer glass-panel">
          <div class="drawer-header">
            <div class="drawer-title-wrap">
              <h2 class="drawer-title font-display">Selected Seats</h2>
              <span class="badge badge-onsale" *ngIf="selectedSeats.length > 0">{{ selectedSeats.length }} Selected</span>
            </div>
            <button class="clear-btn" *ngIf="selectedSeats.length > 0" (click)="clearAllSeats()">Clear All</button>
          </div>

          <!-- Timer when seats are held -->
          <div class="lock-timer" *ngIf="selectedSeats.length > 0">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span>Temporary hold active: <strong class="font-mono">{{ timerDisplay }}</strong></span>
          </div>

          <!-- Empty State -->
          <div class="drawer-empty" *ngIf="selectedSeats.length === 0">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M19 9l-7 7-7-7"/>
            </svg>
            <p>No seats selected yet.</p>
            <span>Click an available seat to add it to your cart. Click it again to remove it.</span>
          </div>

          <!-- Selected Seats List -->
          <div class="selected-seats-list" *ngIf="selectedSeats.length > 0">
            <div class="selected-item" *ngFor="let item of selectedSeats">
              <div class="item-left">
                <div class="item-seat-badge font-mono">{{ item.seat.rowLabel }}{{ item.seat.seatNumber }}</div>
                <div class="item-meta">
                  <div class="item-section">{{ item.sectionName }}</div>
                  <div class="item-tier">{{ item.seat.seatType }} Pass</div>
                </div>
              </div>
              <div class="item-right">
                <span class="item-price font-mono">{{ item.price | currency }}</span>
                <button class="remove-btn" (click)="removeSeat(item.seat, item.sectionName)">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" x2="6" y1="6" y2="18"/>
                    <line x1="6" x2="18" y1="6" y2="18"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- VIP Perks Add-on Toggle -->
          <div class="vip-addon-card" *ngIf="selectedSeats.length > 0">
            <label class="toggle-container">
              <input type="checkbox" [(ngModel)]="vipAddon" (ngModelChange)="onVipAddonChange($event)">
              <span class="toggle-slider"></span>
              <div class="toggle-text">
                <div class="addon-title">VIP Backstage &amp; Lounge Access</div>
                <div class="addon-desc">Includes champagne bar, laminate pass &amp; priority fast-track (+$50/ticket)</div>
              </div>
            </label>
          </div>

          <!-- Price Calculation Breakdown -->
          <div class="price-breakdown" *ngIf="selectedSeats.length > 0">
            <div class="breakdown-row">
              <span>Tickets Subtotal ({{ selectedSeats.length }})</span>
              <span class="font-mono">{{ cartService.getSubtotal() | currency }}</span>
            </div>
            <div class="breakdown-row" *ngIf="vipAddon">
              <span>VIP Lounge Experience</span>
              <span class="font-mono">+ {{ cartService.getVipAddonTotal() | currency }}</span>
            </div>
            <div class="breakdown-row">
              <span>Service &amp; Venue Facility Fee</span>
              <span class="font-mono">{{ cartService.getBookingFee() | currency }}</span>
            </div>
            <div class="breakdown-divider"></div>
            <div class="breakdown-row total-row">
              <span>Total Estimated</span>
              <span class="total-val font-mono">{{ cartService.getTotal() | currency }}</span>
            </div>

            <button class="btn-primary checkout-btn" (click)="proceedToCheckout()">
              <span>Proceed to Checkout</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M5 12h14"/>
                <path d="m12 5 7 7-7 7"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .seating-container {
      max-width: 1440px;
      margin: 0 auto;
      padding: 1.5rem 1.5rem 4rem;
    }
    .chart-header {
      padding: 1.25rem 1.75rem;
      margin-bottom: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .header-left {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      color: var(--accent-cyan);
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
      padding: 0.4rem 0.75rem;
      border-radius: 8px;
      background: rgba(6, 182, 212, 0.1);
      transition: all 0.2s ease;
    }
    .back-link:hover {
      background: rgba(6, 182, 212, 0.2);
    }
    .header-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 0.2rem;
    }
    .header-sub {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    .dot {
      color: var(--text-dim);
    }
    .select-label {
      font-size: 0.8rem;
      color: var(--text-dim);
      margin-right: 0.5rem;
      font-weight: 600;
    }
    .event-dropdown {
      background: #181d33;
      color: var(--text-main);
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      padding: 0.45rem 0.85rem;
      font-size: 0.85rem;
      outline: none;
    }
    .seating-layout {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: 1.5rem;
      align-items: start;
    }
    .chart-panel {
      padding: 1.5rem 2rem 2.5rem;
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .chart-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 1.25rem;
      padding: 0.75rem 1.5rem;
      background: rgba(10, 12, 22, 0.6);
      border-radius: 9999px;
      border: 1px solid var(--border-subtle);
      margin-bottom: 2rem;
      font-size: 0.8rem;
      color: var(--text-muted);
    }
    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.45rem;
    }
    .legend-dot {
      width: 14px;
      height: 14px;
      border-radius: 4px;
    }
    .seat-vip { background: #f59e0b; }
    .seat-orchestra { background: #8b5cf6; }
    .seat-mezzanine { background: #3b82f6; }
    .seat-balcony { background: #10b981; }
    .seat-selected { background: #06b6d4; box-shadow: 0 0 8px #06b6d4; }
    .seat-booked { background: #334155; opacity: 0.6; }

    .stage-container {
      width: 80%;
      max-width: 600px;
      position: relative;
      margin-bottom: 2.5rem;
      text-align: center;
    }
    .stage-glow {
      position: absolute;
      top: -10px;
      left: 10%;
      right: 10%;
      height: 25px;
      background: linear-gradient(180deg, rgba(139, 92, 246, 0.4) 0%, transparent 100%);
      filter: blur(12px);
    }
    .stage-podium {
      background: linear-gradient(180deg, rgba(139, 92, 246, 0.25) 0%, rgba(30, 37, 68, 0.8) 100%);
      border: 1px solid rgba(139, 92, 246, 0.5);
      border-radius: 50px 50px 12px 12px;
      padding: 0.9rem 1.5rem;
      box-shadow: 0 8px 30px rgba(139, 92, 246, 0.15);
    }
    .stage-label {
      display: block;
      font-weight: 700;
      letter-spacing: 0.12em;
      color: #ffffff;
      font-size: 0.95rem;
    }
    .stage-sub {
      font-size: 0.72rem;
      color: var(--accent-cyan);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .seating-map {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 2rem;
      align-items: center;
    }
    .section-group {
      width: 100%;
      max-width: 720px;
      background: rgba(10, 12, 22, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 14px;
      padding: 1.25rem 1.5rem;
    }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      padding-bottom: 0.6rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .section-title-wrap {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
    .tier-pill {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 0.15rem 0.5rem;
      border-radius: 6px;
      text-transform: uppercase;
    }
    .section-name {
      font-size: 1.05rem;
      font-weight: 700;
      color: #ffffff;
    }
    .section-price {
      font-size: 0.85rem;
      color: var(--accent-cyan);
      font-weight: 600;
    }
    .seats-rows-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      align-items: center;
    }
    .seat-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .row-label {
      width: 20px;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--text-dim);
      text-align: center;
    }
    .seats-in-row {
      display: flex;
      gap: 0.4rem;
      position: relative;
      z-index: 30;
      pointer-events: auto;
    }

    /* Seat Buttons */
    .seat-btn {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid transparent;
      transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      z-index: 31;
      pointer-events: auto !important;
      touch-action: manipulation;
      user-select: none;
      -webkit-user-select: none;
    }
    .seat-btn:hover:not(:disabled) {
      transform: scale(1.15) translateY(-2px);
      z-index: 10;
    }
    .seat-btn.vip {
      background: rgba(245, 158, 11, 0.2);
      border-color: rgba(245, 158, 11, 0.6);
      color: #fef3c7;
    }
    .seat-btn.vip:hover:not(:disabled) {
      background: rgba(245, 158, 11, 0.4);
      box-shadow: 0 0 12px rgba(245, 158, 11, 0.6);
    }
    .seat-btn.orchestra {
      background: rgba(139, 92, 246, 0.2);
      border-color: rgba(139, 92, 246, 0.6);
      color: #ede9fe;
    }
    .seat-btn.orchestra:hover:not(:disabled) {
      background: rgba(139, 92, 246, 0.4);
      box-shadow: 0 0 12px rgba(139, 92, 246, 0.6);
    }
    .seat-btn.mezzanine {
      background: rgba(59, 130, 246, 0.2);
      border-color: rgba(59, 130, 246, 0.6);
      color: #dbeafe;
    }
    .seat-btn.balcony {
      background: rgba(16, 185, 129, 0.2);
      border-color: rgba(16, 185, 129, 0.6);
      color: #d1fae5;
    }
    .seat-btn.selected {
      background: #06b6d4 !important;
      border-color: #ffffff !important;
      color: #0b0d14 !important;
      font-weight: 800;
      box-shadow: 0 0 15px #06b6d4;
      transform: scale(1.1);
    }
    .seat-btn.booked {
      background: #1e243a !important;
      border-color: #273052 !important;
      color: #475569 !important;
      cursor: not-allowed;
      opacity: 0.5;
    }
    .seat-btn.reserved {
      background: rgba(249, 115, 22, 0.3) !important;
      border-color: #f97316 !important;
      color: #ffedd5 !important;
    }

    .seat-inspector {
      pointer-events: none;
      position: absolute;
      bottom: 1rem;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.95);
      border: 1px solid var(--accent-purple);
      border-radius: 9999px;
      padding: 0.5rem 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.6);
      z-index: 20;
    }
    .inspector-badge {
      padding: 0.15rem 0.5rem;
      font-size: 0.72rem;
    }
    .inspector-details {
      font-size: 0.85rem;
      color: var(--text-main);
    }
    .inspector-price {
      font-weight: 700;
      color: var(--accent-cyan);
    }

    /* Cart Drawer */
    .cart-drawer {
      padding: 1.5rem;
      position: sticky;
      top: 5rem;
    }
    .drawer-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .drawer-title {
      font-size: 1.2rem;
      font-weight: 700;
      color: #ffffff;
    }
    .clear-btn {
      background: transparent;
      border: none;
      color: var(--accent-rose);
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
    }
    .lock-timer {
      background: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: 8px;
      padding: 0.4rem 0.75rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #fbbf24;
      font-size: 0.8rem;
      margin-bottom: 1rem;
    }
    .drawer-empty {
      padding: 2.5rem 1rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.6rem;
      color: var(--text-dim);
    }
    .drawer-empty p {
      font-weight: 600;
      color: var(--text-muted);
    }
    .drawer-empty span {
      font-size: 0.8rem;
    }
    .selected-seats-list {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      max-height: 240px;
      overflow-y: auto;
      margin-bottom: 1.25rem;
      padding-right: 0.25rem;
    }
    .selected-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      padding: 0.6rem 0.75rem;
    }
    .item-left {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
    .item-seat-badge {
      background: var(--accent-purple);
      color: white;
      font-size: 0.8rem;
      font-weight: 700;
      padding: 0.2rem 0.45rem;
      border-radius: 6px;
    }
    .item-section {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-main);
    }
    .item-tier {
      font-size: 0.72rem;
      color: var(--text-dim);
    }
    .item-right {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
    .item-price {
      font-size: 0.9rem;
      font-weight: 700;
      color: #ffffff;
    }
    .remove-btn {
      background: transparent;
      border: none;
      color: var(--text-dim);
      cursor: pointer;
      display: flex;
      align-items: center;
      transition: color 0.15s ease;
    }
    .remove-btn:hover {
      color: var(--accent-rose);
    }

    .vip-addon-card {
      background: rgba(245, 158, 11, 0.06);
      border: 1px solid rgba(245, 158, 11, 0.25);
      border-radius: 10px;
      padding: 0.75rem;
      margin-bottom: 1.25rem;
    }
    .toggle-container {
      display: flex;
      align-items: flex-start;
      gap: 0.6rem;
      cursor: pointer;
    }
    .addon-title {
      font-size: 0.825rem;
      font-weight: 700;
      color: #fbbf24;
    }
    .addon-desc {
      font-size: 0.72rem;
      color: #fde68a;
      line-height: 1.35;
      margin-top: 0.15rem;
    }

    .price-breakdown {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.85rem;
    }
    .breakdown-row {
      display: flex;
      justify-content: space-between;
      color: var(--text-muted);
    }
    .breakdown-divider {
      height: 1px;
      background: var(--border-subtle);
      margin: 0.4rem 0;
    }
    .total-row {
      font-size: 1.05rem;
      font-weight: 700;
      color: #ffffff;
    }
    .total-val {
      font-size: 1.35rem;
      color: var(--accent-cyan);
    }
    .checkout-btn {
      width: 100%;
      justify-content: center;
      margin-top: 1rem;
      padding: 0.85rem;
      font-size: 1rem;
    }

    .loading-state {
      padding: 3rem;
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
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class SeatingChartComponent implements OnInit, OnDestroy {
  allEvents: Event[] = [];
  currentEvent: Event | null = null;
  selectedEventId: number = 1;
  seatingChart: SeatingChart | null = null;
  isLoading = false;
  hoveredSeat: { seat: Seat; section: SectionWithSeats } | null = null;

  selectedSeats: CartItem[] = [];
  vipAddon = false;

  timerSeconds = 300;
  timerDisplay = '05:00';
  private timerSub?: Subscription;

  constructor(
    private apiService: ApiService,
    public cartService: CartService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.cartService.selectedSeats$.subscribe(seats => {
      this.selectedSeats = seats;
      if (seats.length > 0 && !this.timerSub) {
        this.startTimer();
      } else if (seats.length === 0 && this.timerSub) {
        this.stopTimer();
      }
    });

    this.cartService.vipAddon$.subscribe(val => this.vipAddon = val);

    this.apiService.getEvents().subscribe(events => {
      this.allEvents = events;
      this.route.queryParams.subscribe(params => {
        const eventId = params['eventId'] ? Number(params['eventId']) : (events[0]?.id || 1);
        this.selectedEventId = eventId;
        this.loadEventAndChart(eventId);
      });
    });
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  loadEventAndChart(eventId: number) {
    this.isLoading = true;
    const foundEvent = this.allEvents.find(e => e.id === eventId);
    if (foundEvent) {
      this.currentEvent = foundEvent;
      this.cartService.setCurrentEvent(foundEvent);
    }

    this.apiService.getSeatingChart(eventId).subscribe(chart => {
      this.seatingChart = chart;
      this.isLoading = false;
    });
  }

  onEventChange(eventId: number | string) {
    const normalizedEventId = Number(eventId);
    this.selectedEventId = normalizedEventId;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { eventId: normalizedEventId },
      queryParamsHandling: 'merge'
    });
    this.loadEventAndChart(normalizedEventId);
  }

  getRows(section: SectionWithSeats): { label: string; seats: Seat[] }[] {
    const rowMap = new Map<string, Seat[]>();
    for (const seat of section.seats) {
      if (!rowMap.has(seat.rowLabel)) {
        rowMap.set(seat.rowLabel, []);
      }
      rowMap.get(seat.rowLabel)!.push(seat);
    }
    return Array.from(rowMap.entries()).map(([label, seats]) => ({
      label,
      seats: seats.sort((a, b) => a.seatNumber - b.seatNumber)
    }));
  }

  getSeatClasses(seat: Seat, section: SectionWithSeats): string {
    const isSelected = this.cartService.isSeatSelected(seat.id);
    const cat = section.category ? section.category.toLowerCase() : 'standard';

    let base = `seat-btn ${cat}`;
    if (seat.status === 'BOOKED') {
      base += ' booked';
    } else if (seat.status === 'RESERVED') {
      base += ' reserved';
    }
    if (isSelected) {
      base += ' selected';
    }
    return base;
  }

  isSeatUnavailable(seat: Seat): boolean {
    const status = String(seat?.status ?? '').toUpperCase();
    return status === 'BOOKED' || status === 'BLOCKED';
  }

  onSeatClick(seat: Seat, section: SectionWithSeats) {
    // Do not rely on the native disabled attribute. Some browsers/styles can
    // swallow the click before Angular receives it. We keep the button live
    // and enforce availability here instead.
    if (this.isSeatUnavailable(seat)) {
      return;
    }

    this.cartService.toggleSeat(seat, section.name);
  }

  removeSeat(seat: Seat, sectionName: string) {
    this.cartService.toggleSeat(seat, sectionName);
  }

  clearAllSeats() {
    this.cartService.clearCart();
    this.stopTimer();
  }

  onVipAddonChange(checked: boolean) {
    this.cartService.setVipAddon(checked);
  }

  proceedToCheckout() {
    if (this.selectedSeats.length === 0) return;
    // Lock seats on backend
    const seatIds = this.selectedSeats.map(item => item.seat.id);
    this.apiService.lockSeats(seatIds, 300).subscribe(() => {
      this.router.navigate(['/checkout']);
    });
  }

  goBack() {
    this.router.navigate(['/']);
  }

  private startTimer() {
    this.timerSeconds = 300;
    this.updateTimerDisplay();
    this.timerSub = interval(1000).subscribe(() => {
      this.timerSeconds--;
      this.updateTimerDisplay();
      if (this.timerSeconds <= 0) {
        this.stopTimer();
        alert('Seat hold expired. Please reselect your seats.');
        this.clearAllSeats();
      }
    });
  }

  private stopTimer() {
    if (this.timerSub) {
      this.timerSub.unsubscribe();
      this.timerSub = undefined;
    }
  }

  private updateTimerDisplay() {
    const m = Math.floor(this.timerSeconds / 60);
    const s = this.timerSeconds % 60;
    this.timerDisplay = `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  }
}
