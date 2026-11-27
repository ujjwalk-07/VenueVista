import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { BookingConfirmation } from '../../models/booking.model';

@Component({
  selector: 'app-ticket-confirmation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="confirmation-container">
      <!-- Success Banner -->
      <div class="success-banner glass-panel">
        <div class="success-icon-wrap">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div class="success-text">
          <div class="confirmed-pill badge badge-onsale">Order Confirmed • Oracle DB Synced</div>
          <h1 class="success-title font-display">You're Going Live!</h1>
          <p class="success-desc">
            Booking reference <strong class="font-mono">{{ booking?.bookingReference }}</strong> is confirmed. 
            A digital pass and calendar invitation have been sent to <strong>{{ booking?.customerEmail }}</strong>.
          </p>
        </div>
        <div class="action-buttons">
          <button class="btn-primary" (click)="printTickets()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 6 2 18 2 18 9"/>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
              <rect width="12" height="8" x="6" y="14"/>
            </svg>
            <span>Print Passes</span>
          </button>
          <a routerLink="/" class="btn-secondary">Explore More Shows</a>
        </div>
      </div>

      <!-- Tickets Boarding Pass Section -->
      <div class="passes-list" *ngIf="booking">
        <div class="pass-card glass-panel" *ngFor="let t of booking.tickets; let i = index">
          <!-- Left Main Pass Body -->
          <div class="pass-main">
            <div class="pass-header">
              <div class="pass-brand font-display">VENUEVISTA • EVENT PASS #{{ i + 1 }}</div>
              <span class="badge" [ngClass]="t.tier === 'VIP' ? 'badge-vip' : 'badge-genre'">{{ t.tier }} ADMISSION</span>
            </div>

            <div class="pass-event-title font-display">{{ booking.eventTitle }}</div>
            <div class="pass-performer">{{ booking.performer }}</div>

            <div class="pass-meta-grid">
              <div class="meta-item">
                <span class="meta-label">VENUE</span>
                <span class="meta-val">{{ booking.venueName }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">DATE &amp; TIME</span>
                <span class="meta-val">{{ booking.eventDate | date:'mediumDate' }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">ATTENDEE</span>
                <span class="meta-val">{{ booking.customerName }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">SPECIAL ACCESS</span>
                <span class="meta-val">{{ t.specialAccess || 'Standard Entry' }}</span>
              </div>
            </div>

            <div class="seat-coordinates">
              <div class="coord-box">
                <span class="coord-label">SECTION</span>
                <span class="coord-val">{{ t.sectionName }}</span>
              </div>
              <div class="coord-box highlight">
                <span class="coord-label">ROW</span>
                <span class="coord-val font-mono">{{ t.rowLabel }}</span>
              </div>
              <div class="coord-box highlight">
                <span class="coord-label">SEAT</span>
                <span class="coord-val font-mono">{{ t.seatNumber }}</span>
              </div>
              <div class="coord-box">
                <span class="coord-label">PRICE PAID</span>
                <span class="coord-val font-mono">{{ t.price | currency }}</span>
              </div>
            </div>
          </div>

          <!-- Perforated Divider Line -->
          <div class="pass-divider">
            <div class="notch top"></div>
            <div class="perforated-line"></div>
            <div class="notch bottom"></div>
          </div>

          <!-- Right Gate Pass Stub with QR Code & Barcode -->
          <div class="pass-stub">
            <div class="stub-header font-mono">GATE ENTRY</div>
            
            <!-- Simulated QR Code Graphic -->
            <div class="qr-container">
              <svg width="90" height="90" viewBox="0 0 100 100" fill="currentColor" class="qr-svg">
                <!-- Outer Corners -->
                <rect x="5" y="5" width="28" height="28" rx="4" fill="#ffffff"/>
                <rect x="10" y="10" width="18" height="18" rx="2" fill="#0b0d14"/>
                <rect x="14" y="14" width="10" height="10" fill="#ffffff"/>

                <rect x="67" y="5" width="28" height="28" rx="4" fill="#ffffff"/>
                <rect x="72" y="10" width="18" height="18" rx="2" fill="#0b0d14"/>
                <rect x="76" y="14" width="10" height="10" fill="#ffffff"/>

                <rect x="5" y="67" width="28" height="28" rx="4" fill="#ffffff"/>
                <rect x="10" y="72" width="18" height="18" rx="2" fill="#0b0d14"/>
                <rect x="14" y="76" width="10" height="10" fill="#ffffff"/>

                <!-- Data Bits -->
                <rect x="40" y="10" width="8" height="8" fill="#ffffff"/>
                <rect x="52" y="10" width="8" height="8" fill="#ffffff"/>
                <rect x="40" y="24" width="8" height="8" fill="#ffffff"/>
                <rect x="52" y="38" width="8" height="8" fill="#ffffff"/>
                <rect x="12" y="44" width="8" height="8" fill="#ffffff"/>
                <rect x="24" y="44" width="8" height="8" fill="#ffffff"/>
                <rect x="40" y="52" width="8" height="8" fill="#ffffff"/>
                <rect x="68" y="48" width="8" height="8" fill="#ffffff"/>
                <rect x="80" y="48" width="8" height="8" fill="#ffffff"/>
                <rect x="40" y="68" width="8" height="8" fill="#ffffff"/>
                <rect x="56" y="68" width="8" height="8" fill="#ffffff"/>
                <rect x="40" y="80" width="8" height="8" fill="#ffffff"/>
                <rect x="68" y="76" width="8" height="8" fill="#ffffff"/>
                <rect x="80" y="76" width="8" height="8" fill="#ffffff"/>
              </svg>
            </div>

            <!-- Barcode Visual -->
            <div class="barcode-visual">
              <div class="bars">
                <span class="b1"></span><span class="b3"></span><span class="b1"></span><span class="b2"></span>
                <span class="b4"></span><span class="b1"></span><span class="b2"></span><span class="b3"></span>
                <span class="b1"></span><span class="b4"></span><span class="b2"></span><span class="b1"></span>
                <span class="b3"></span><span class="b1"></span><span class="b2"></span><span class="b4"></span>
              </div>
              <span class="barcode-text font-mono">{{ t.barcode }}</span>
            </div>

            <a [routerLink]="['/check-in']" [queryParams]="{barcode: t.barcode}" class="scanner-link">
              Test Gate Scanner →
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .confirmation-container {
      max-width: 1100px;
      margin: 0 auto;
      padding: 2rem 1.5rem 5rem;
    }
    .success-banner {
      display: flex;
      align-items: center;
      gap: 1.75rem;
      padding: 2rem 2.5rem;
      margin-bottom: 2.5rem;
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(23, 28, 51, 0.8) 100%);
      border-color: rgba(16, 185, 129, 0.3);
      flex-wrap: wrap;
    }
    .success-icon-wrap {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: var(--accent-emerald);
      color: #0b0d14;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 20px rgba(16, 185, 129, 0.5);
      flex-shrink: 0;
    }
    .success-text {
      flex: 1;
      min-width: 280px;
    }
    .confirmed-pill {
      margin-bottom: 0.5rem;
    }
    .success-title {
      font-size: 2rem;
      font-weight: 800;
      color: #ffffff;
      margin-bottom: 0.35rem;
    }
    .success-desc {
      color: var(--text-muted);
      font-size: 0.95rem;
      line-height: 1.5;
    }
    .action-buttons {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    .passes-list {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
    .pass-card {
      display: grid;
      grid-template-columns: 1fr auto 240px;
      background: #151a30;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      overflow: hidden;
      position: relative;
    }
    .pass-main {
      padding: 2rem;
      display: flex;
      flex-direction: column;
    }
    .pass-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }
    .pass-brand {
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--accent-cyan);
    }
    .pass-event-title {
      font-size: 1.6rem;
      font-weight: 800;
      color: #ffffff;
      line-height: 1.25;
      margin-bottom: 0.25rem;
    }
    .pass-performer {
      font-size: 1.05rem;
      font-weight: 600;
      color: var(--accent-purple);
      margin-bottom: 1.5rem;
    }
    .pass-meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem 1.5rem;
      margin-bottom: 1.75rem;
    }
    .meta-item {
      display: flex;
      flex-direction: column;
    }
    .meta-label {
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: var(--text-dim);
    }
    .meta-val {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-main);
    }
    .seat-coordinates {
      display: flex;
      gap: 1rem;
      background: rgba(10, 12, 22, 0.5);
      border-radius: 12px;
      padding: 0.75rem 1rem;
      border: 1px solid var(--border-subtle);
      margin-top: auto;
    }
    .coord-box {
      display: flex;
      flex-direction: column;
    }
    .coord-box.highlight .coord-val {
      color: var(--accent-cyan);
      font-size: 1.25rem;
    }
    .coord-label {
      font-size: 0.68rem;
      color: var(--text-dim);
      font-weight: 700;
    }
    .coord-val {
      font-size: 0.95rem;
      font-weight: 700;
      color: #ffffff;
    }

    /* Perforation Divider */
    .pass-divider {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      width: 24px;
    }
    .perforated-line {
      width: 2px;
      height: 100%;
      border-right: 2px dashed rgba(255, 255, 255, 0.15);
    }
    .notch {
      width: 24px;
      height: 24px;
      background: var(--bg-main);
      border-radius: 50%;
      position: absolute;
      z-index: 5;
    }
    .notch.top { top: -12px; }
    .notch.bottom { bottom: -12px; }

    /* Pass Stub */
    .pass-stub {
      background: rgba(10, 12, 22, 0.4);
      padding: 2rem 1.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      text-align: center;
    }
    .stub-header {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--text-dim);
    }
    .qr-container {
      background: #0b0d14;
      padding: 0.6rem;
      border-radius: 12px;
      border: 1px solid var(--border-subtle);
    }
    .qr-svg {
      color: #ffffff;
    }
    .barcode-visual {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.3rem;
    }
    .bars {
      display: flex;
      gap: 2px;
      height: 28px;
      align-items: center;
    }
    .b1 { width: 1px; height: 100%; background: #ffffff; }
    .b2 { width: 2px; height: 100%; background: #ffffff; }
    .b3 { width: 3px; height: 100%; background: #ffffff; }
    .b4 { width: 4px; height: 100%; background: #ffffff; }
    .barcode-text {
      font-size: 0.65rem;
      color: var(--text-dim);
    }
    .scanner-link {
      font-size: 0.75rem;
      color: var(--accent-purple);
      text-decoration: none;
      font-weight: 600;
    }
    .scanner-link:hover {
      text-decoration: underline;
    }

    @media print {
      body { background: white !important; color: black !important; }
      .navbar-wrapper, .action-buttons, .scanner-link { display: none !important; }
      .pass-card { border: 2px solid #000 !important; color: #000 !important; background: #fff !important; }
    }
  `]
})
export class TicketConfirmationComponent implements OnInit {
  booking: BookingConfirmation | null = null;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    // Attempt reading from local storage or route param
    const cached = localStorage.getItem('latest_booking');
    if (cached) {
      this.booking = JSON.parse(cached);
    }

    this.route.params.subscribe(params => {
      const ref = params['reference'];
      if (ref && (!this.booking || this.booking.bookingReference !== ref)) {
        this.apiService.getBookingByReference(ref).subscribe(b => {
          if (b) this.booking = b;
        });
      }
    });
  }

  printTickets() {
    window.print();
  }
}
