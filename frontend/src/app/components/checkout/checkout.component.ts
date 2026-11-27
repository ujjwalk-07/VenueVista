import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService, CartItem } from '../../services/cart.service';
import { ApiService } from '../../services/api.service';
import { Event } from '../../models/event.model';
import { BookingConfirmation, BookingRequestPayload } from '../../models/booking.model';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="checkout-container">
      <div class="checkout-header glass-panel">
        <div class="breadcrumb">
          <a routerLink="/seating" class="breadcrumb-link">← Back to Seating Chart</a>
        </div>
        <h1 class="page-title font-display">Secure Ticket Checkout</h1>
        <p class="page-sub">Complete your booking for instant digital pass generation and gate entry barcodes.</p>
      </div>

      <div class="checkout-grid" *ngIf="selectedSeats.length > 0; else noSeatsTpl">
        <!-- Left Column: Customer Form & Payment -->
        <div class="form-column">
          <!-- Step 1: Customer Details -->
          <div class="glass-panel form-card">
            <div class="card-step-badge">1</div>
            <h2 class="section-title font-display">Attendee &amp; Contact Details</h2>
            <p class="section-sub">E-tickets and access barcodes will be dispatched to this email address.</p>

            <div class="form-fields">
              <div class="form-group">
                <label>Full Name *</label>
                <input type="text" [(ngModel)]="customerName" placeholder="e.g. Victoria Sterling" class="form-input" required />
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Email Address *</label>
                  <input type="email" [(ngModel)]="customerEmail" placeholder="e.g. victoria@mediaentertainment.com" class="form-input" required />
                </div>
                <div class="form-group">
                  <label>Mobile Phone (SMS updates) *</label>
                  <input type="tel" [(ngModel)]="customerPhone" placeholder="+1 (310) 555-0199" class="form-input" required />
                </div>
              </div>
            </div>
          </div>

          <!-- Step 2: Payment Method Selection -->
          <div class="glass-panel form-card">
            <div class="card-step-badge">2</div>
            <h2 class="section-title font-display">Payment Information</h2>
            <p class="section-sub">All transactions are encrypted with 256-bit bank-level security.</p>

            <div class="payment-tabs">
              <button 
                type="button"
                class="pay-tab" 
                [class.active]="paymentMethod === 'CREDIT_CARD'"
                (click)="paymentMethod = 'CREDIT_CARD'">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect width="20" height="14" x="2" y="5" rx="2"/>
                  <line x1="2" x2="22" y1="10" y2="10"/>
                </svg>
                <span>Credit / Debit Card</span>
              </button>

              <button 
                type="button"
                class="pay-tab" 
                [class.active]="paymentMethod === 'APPLE_PAY'"
                (click)="paymentMethod = 'APPLE_PAY'">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.42c.62-.75 1.04-1.8 0.92-2.85-.9.04-2 0.6-2.65 1.35-.57.65-1.06 1.71-0.93 2.73 1.01.08 2.04-.48 2.66-1.23z"/>
                </svg>
                <span>Apple Pay</span>
              </button>

              <button 
                type="button"
                class="pay-tab" 
                [class.active]="paymentMethod === 'VIP_CONCIERGE'"
                (click)="paymentMethod = 'VIP_CONCIERGE'">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
                <span>VIP Concierge</span>
              </button>
            </div>

            <!-- Card Inputs (simulated sandbox) -->
            <div class="card-details-box" *ngIf="paymentMethod === 'CREDIT_CARD'">
              <div class="form-group">
                <label>Card Number</label>
                <div class="input-with-icon">
                  <input type="text" [(ngModel)]="cardNumber" placeholder="4242 •••• •••• 4242" class="form-input font-mono" maxlength="19" />
                  <span class="card-brand">VISA</span>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Expiry Date</label>
                  <input type="text" [(ngModel)]="cardExpiry" placeholder="MM/YY" class="form-input font-mono" maxlength="5" />
                </div>
                <div class="form-group">
                  <label>Security Code (CVV)</label>
                  <input type="password" [(ngModel)]="cardCvv" placeholder="•••" class="form-input font-mono" maxlength="4" />
                </div>
              </div>
            </div>

            <div class="concierge-notice" *ngIf="paymentMethod === 'VIP_CONCIERGE'">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" x2="12" y1="16" y2="12"/>
                <line x1="12" x2="12.01" y1="8" y2="8"/>
              </svg>
              <span>VIP Executive Billing: Booking will be charged directly to your media agency account with priority escort service.</span>
            </div>
          </div>
        </div>

        <!-- Right Column: Order Summary & Place Order -->
        <div class="summary-column">
          <div class="glass-panel summary-card">
            <h2 class="summary-title font-display">Order Summary</h2>

            <div class="event-mini-card" *ngIf="currentEvent">
              <img [src]="currentEvent.posterUrl" [alt]="currentEvent.title" class="event-thumb" />
              <div class="event-mini-info">
                <h4 class="mini-title">{{ currentEvent.title }}</h4>
                <p class="mini-performer">{{ currentEvent.performer }}</p>
                <p class="mini-venue">{{ currentEvent.venue.name }}</p>
                <p class="mini-date">{{ currentEvent.eventDate | date:'mediumDate' }} • {{ currentEvent.doorsOpenTime }}</p>
              </div>
            </div>

            <!-- Seat List -->
            <div class="order-seats-box">
              <div class="box-title">Reserved Seats ({{ selectedSeats.length }})</div>
              <div class="order-seat-row" *ngFor="let s of selectedSeats">
                <div class="seat-tag font-mono">Row {{ s.seat.rowLabel }} - Seat {{ s.seat.seatNumber }}</div>
                <div class="seat-sec">{{ s.sectionName }}</div>
                <div class="seat-cost font-mono">{{ s.price | currency }}</div>
              </div>
            </div>

            <!-- Cost Breakdown -->
            <div class="cost-breakdown">
              <div class="cost-row">
                <span>Tickets Subtotal</span>
                <span class="font-mono">{{ cartService.getSubtotal() | currency }}</span>
              </div>
              <div class="cost-row" *ngIf="vipAddon">
                <span>VIP Backstage &amp; Lounge (x{{ selectedSeats.length }})</span>
                <span class="font-mono">+ {{ cartService.getVipAddonTotal() | currency }}</span>
              </div>
              <div class="cost-row">
                <span>Venue Maintenance &amp; Booking Fee</span>
                <span class="font-mono">{{ cartService.getBookingFee() | currency }}</span>
              </div>
              <div class="cost-divider"></div>
              <div class="cost-row total-cost-row">
                <span>Total Amount Due</span>
                <span class="total-price font-mono">{{ cartService.getTotal() | currency }}</span>
              </div>
            </div>

            <!-- Error Message if any -->
            <div class="error-msg" *ngIf="errorMessage">
              {{ errorMessage }}
            </div>

            <!-- Action Button -->
            <button class="btn-primary confirm-btn" [disabled]="isProcessing" (click)="submitBooking()">
              <span *ngIf="!isProcessing">Confirm &amp; Issue Tickets ({{ cartService.getTotal() | currency }})</span>
              <span *ngIf="isProcessing">Processing with Oracle Backend...</span>
              <svg *ngIf="!isProcessing" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </button>

            <div class="security-guarantee">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <span>Instant barcode generation • 100% Guaranteed Admission</span>
            </div>
          </div>
        </div>
      </div>

      <!-- No Seats Selected Fallback -->
      <ng-template #noSeatsTpl>
        <div class="glass-panel empty-checkout">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="8" cy="21" r="1"/>
            <circle cx="19" cy="21" r="1"/>
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
          </svg>
          <h2>Your cart is currently empty</h2>
          <p>Please select your preferred seats on the interactive venue map first.</p>
          <a routerLink="/seating" class="btn-primary">Browse Seating Charts</a>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .checkout-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 1.5rem 1.5rem 4rem;
    }
    .checkout-header {
      padding: 1.5rem 2rem;
      margin-bottom: 2rem;
    }
    .breadcrumb-link {
      color: var(--accent-cyan);
      text-decoration: none;
      font-size: 0.85rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      display: inline-block;
    }
    .page-title {
      font-size: 2rem;
      font-weight: 800;
      color: #ffffff;
      margin-bottom: 0.25rem;
    }
    .page-sub {
      color: var(--text-muted);
      font-size: 0.95rem;
    }

    .checkout-grid {
      display: grid;
      grid-template-columns: 1fr 440px;
      gap: 2rem;
      align-items: start;
    }
    .form-column {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .form-card {
      padding: 2rem;
      position: relative;
    }
    .card-step-badge {
      position: absolute;
      top: 1.75rem;
      right: 1.75rem;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: rgba(139, 92, 246, 0.2);
      border: 1px solid var(--accent-purple);
      color: var(--accent-purple);
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .section-title {
      font-size: 1.35rem;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 0.25rem;
    }
    .section-sub {
      color: var(--text-dim);
      font-size: 0.85rem;
      margin-bottom: 1.5rem;
    }
    .form-fields {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }
    .form-group label {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .form-input {
      background: #181d33;
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      padding: 0.75rem 1rem;
      color: #ffffff;
      font-size: 0.95rem;
      outline: none;
      transition: all 0.2s ease;
    }
    .form-input:focus {
      border-color: var(--accent-purple);
      box-shadow: 0 0 10px rgba(139, 92, 246, 0.3);
    }
    .payment-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }
    .pay-tab {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      padding: 0.75rem 0.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 600;
      transition: all 0.2s ease;
    }
    .pay-tab:hover {
      background: rgba(255, 255, 255, 0.06);
    }
    .pay-tab.active {
      background: rgba(139, 92, 246, 0.15);
      border-color: var(--accent-purple);
      color: #ffffff;
    }
    .card-details-box {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      background: rgba(10, 12, 22, 0.4);
      padding: 1.25rem;
      border-radius: 12px;
      border: 1px solid var(--border-subtle);
    }
    .input-with-icon {
      position: relative;
    }
    .card-brand {
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      font-size: 0.75rem;
      font-weight: 800;
      color: var(--accent-cyan);
      letter-spacing: 0.05em;
    }
    .concierge-notice {
      background: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: 10px;
      padding: 1rem;
      color: #fde68a;
      font-size: 0.85rem;
      display: flex;
      gap: 0.75rem;
      line-height: 1.45;
    }

    /* Summary Card */
    .summary-card {
      padding: 2rem;
      position: sticky;
      top: 5rem;
    }
    .summary-title {
      font-size: 1.35rem;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 1.25rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid var(--border-subtle);
    }
    .event-mini-card {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.25rem;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      padding: 0.75rem;
    }
    .event-thumb {
      width: 70px;
      height: 70px;
      border-radius: 8px;
      object-fit: cover;
    }
    .mini-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.3;
    }
    .mini-performer {
      font-size: 0.8rem;
      color: var(--accent-purple);
      font-weight: 600;
    }
    .mini-venue, .mini-date {
      font-size: 0.75rem;
      color: var(--text-dim);
    }
    .order-seats-box {
      margin-bottom: 1.25rem;
    }
    .box-title {
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-dim);
      font-weight: 700;
      margin-bottom: 0.6rem;
    }
    .order-seat-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.4rem 0;
      font-size: 0.85rem;
    }
    .seat-tag {
      color: var(--accent-cyan);
      font-weight: 700;
    }
    .seat-sec {
      color: var(--text-muted);
      font-size: 0.8rem;
    }
    .seat-cost {
      font-weight: 600;
      color: #ffffff;
    }
    .cost-breakdown {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      font-size: 0.875rem;
      margin-bottom: 1.5rem;
    }
    .cost-row {
      display: flex;
      justify-content: space-between;
      color: var(--text-muted);
    }
    .cost-divider {
      height: 1px;
      background: var(--border-subtle);
      margin: 0.4rem 0;
    }
    .total-cost-row {
      font-size: 1.15rem;
      font-weight: 700;
      color: #ffffff;
    }
    .total-price {
      font-size: 1.5rem;
      color: var(--accent-cyan);
    }
    .confirm-btn {
      width: 100%;
      justify-content: center;
      padding: 1rem;
      font-size: 1.05rem;
      margin-bottom: 1rem;
    }
    .security-guarantee {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      color: var(--text-dim);
    }
    .error-msg {
      background: rgba(244, 63, 94, 0.15);
      border: 1px solid var(--accent-rose);
      color: #fecdd3;
      padding: 0.6rem 0.8rem;
      border-radius: 8px;
      font-size: 0.825rem;
      margin-bottom: 1rem;
    }
    .empty-checkout {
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
export class CheckoutComponent implements OnInit {
  selectedSeats: CartItem[] = [];
  currentEvent: Event | null = null;
  vipAddon = false;

  customerName = 'Victoria Sterling';
  customerEmail = 'victoria.sterling@hollywoodmedia.com';
  customerPhone = '+1 (310) 555-0199';
  paymentMethod = 'CREDIT_CARD';

  cardNumber = '4242 •••• •••• 4242';
  cardExpiry = '08/28';
  cardCvv = '888';

  isProcessing = false;
  errorMessage = '';

  constructor(
    public cartService: CartService,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    this.cartService.selectedSeats$.subscribe(seats => this.selectedSeats = seats);
    this.cartService.vipAddon$.subscribe(v => this.vipAddon = v);
    this.currentEvent = this.cartService.getCurrentEvent();
  }

  submitBooking() {
    if (!this.customerName.trim() || !this.customerEmail.trim()) {
      this.errorMessage = 'Please enter your Full Name and Email Address.';
      return;
    }
    if (this.selectedSeats.length === 0) {
      this.errorMessage = 'No seats selected.';
      return;
    }

    this.isProcessing = true;
    this.errorMessage = '';

    const payload: BookingRequestPayload = {
      eventId: this.currentEvent ? this.currentEvent.id : 1,
      customerName: this.customerName,
      customerEmail: this.customerEmail,
      customerPhone: this.customerPhone,
      paymentMethod: this.paymentMethod,
      seatIds: this.selectedSeats.map(s => s.seat.id),
      vipAddon: this.vipAddon
    };

    this.apiService.createBooking(payload).subscribe({
      next: (confirmation: BookingConfirmation) => {
        // Store in local storage for confirmation view
        localStorage.setItem('latest_booking', JSON.stringify(confirmation));
        this.cartService.clearCart();
        this.isProcessing = false;
        this.router.navigate(['/confirmation', confirmation.bookingReference]);
      },
      error: (err) => {
        console.error('Booking failed:', err);
        this.errorMessage = 'Booking submission failed. Please try again.';
        this.isProcessing = false;
      }
    });
  }
}
