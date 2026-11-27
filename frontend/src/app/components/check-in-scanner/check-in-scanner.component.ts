import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-check-in-scanner',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="scanner-container">
      <div class="scanner-header glass-panel">
        <div class="badge badge-vip">Gate Operations &amp; Turnstiles</div>
        <h1 class="page-title font-display">Gate Scanner &amp; Access Validation</h1>
        <p class="page-sub">Scan physical or digital mobile barcodes to verify admission rights and VIP access.</p>
      </div>

      <div class="scanner-layout">
        <!-- Left: Scan Form & Mock Reader -->
        <div class="glass-panel scan-card">
          <div class="scan-camera-mock">
            <div class="scan-laser"></div>
            <div class="scan-crosshairs">
              <div class="crosshair-tl"></div>
              <div class="crosshair-tr"></div>
              <div class="crosshair-bl"></div>
              <div class="crosshair-br"></div>
            </div>
            <div class="scan-instructions font-mono">
              [ OPTICAL SCANNER ACTIVE ]
            </div>
          </div>

          <div class="scan-form">
            <label class="scan-label">Barcode / QR Identifier</label>
            <div class="scan-input-group">
              <input 
                type="text" 
                [(ngModel)]="barcodeInput" 
                placeholder="e.g. BAR-1727689201-1" 
                class="scan-input font-mono" 
                (keyup.enter)="verifyBarcode()" />
              <button class="btn-primary" (click)="verifyBarcode()" [disabled]="isVerifying">
                <span *ngIf="!isVerifying">Validate</span>
                <span *ngIf="isVerifying">Checking...</span>
              </button>
            </div>
            <div class="quick-samples">
              <span class="sample-label">Test Barcode samples:</span>
              <button class="sample-chip font-mono" (click)="setBarcode('BAR-1727689201-1')">Sample VIP Seat A1</button>
              <button class="sample-chip font-mono" (click)="setBarcode('BAR-1727689201-2')">Sample VIP Seat A2</button>
            </div>
          </div>
        </div>

        <!-- Right: Verification Result -->
        <div class="glass-panel result-card" *ngIf="verificationResult">
          <div class="result-banner" [ngClass]="verificationResult.success ? 'approved' : 'rejected'">
            <div class="result-icon">
              <svg *ngIf="verificationResult.success" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <svg *ngIf="!verificationResult.success" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                <circle cx="12" cy="12" r="10"/>
                <line x1="15" x2="9" y1="9" y2="15"/>
                <line x1="9" x2="15" y1="9" y2="15"/>
              </svg>
            </div>
            <div>
              <div class="status-badge badge font-mono" [ngClass]="verificationResult.success ? 'badge-onsale' : 'badge-vip'">
                {{ verificationResult.success ? 'ENTRY GRANTED' : 'ACCESS DENIED' }}
              </div>
              <h2 class="result-title font-display">{{ verificationResult.message }}</h2>
            </div>
          </div>

          <div class="verified-details" *ngIf="verificationResult.success">
            <div class="detail-row">
              <span class="d-label">VERIFIED BARCODE:</span>
              <span class="d-val font-mono">{{ barcodeInput }}</span>
            </div>
            <div class="detail-row">
              <span class="d-label">TIMESTAMP:</span>
              <span class="d-val font-mono">{{ checkInTime | date:'mediumTime' }}</span>
            </div>
            <div class="detail-row">
              <span class="d-label">GATE STATION:</span>
              <span class="d-val">Main Turnstile Gate #3 - FastTrack</span>
            </div>
            <div class="detail-row">
              <span class="d-label">STATUS:</span>
              <span class="d-val verified-tag">CHECKED IN • ORACLE RECORD UPDATED</span>
            </div>
          </div>

          <button class="btn-secondary next-scan-btn" (click)="resetScanner()">
            Scan Next Patron
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .scanner-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 1.5rem 1.5rem 5rem;
    }
    .scanner-header {
      padding: 2rem 2.5rem;
      margin-bottom: 2rem;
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
    .scanner-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      align-items: start;
    }
    .scan-card {
      padding: 2rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .scan-camera-mock {
      height: 220px;
      background: #080a12;
      border: 1px solid var(--border-subtle);
      border-radius: 14px;
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .scan-laser {
      position: absolute;
      left: 0;
      right: 0;
      height: 3px;
      background: #ef4444;
      box-shadow: 0 0 15px #ef4444;
      animation: laserSweep 2s infinite ease-in-out alternate;
    }
    @keyframes laserSweep {
      0% { top: 20%; }
      100% { top: 80%; }
    }
    .scan-crosshairs {
      position: absolute;
      width: 140px;
      height: 140px;
    }
    .crosshair-tl, .crosshair-tr, .crosshair-bl, .crosshair-br {
      position: absolute;
      width: 20px;
      height: 20px;
      border-color: var(--accent-cyan);
    }
    .crosshair-tl { top: 0; left: 0; border-top: 2px solid; border-left: 2px solid; }
    .crosshair-tr { top: 0; right: 0; border-top: 2px solid; border-right: 2px solid; }
    .crosshair-bl { bottom: 0; left: 0; border-bottom: 2px solid; border-left: 2px solid; }
    .crosshair-br { bottom: 0; right: 0; border-bottom: 2px solid; border-right: 2px solid; }

    .scan-instructions {
      position: absolute;
      bottom: 1rem;
      font-size: 0.75rem;
      color: var(--accent-cyan);
      letter-spacing: 0.1em;
    }
    .scan-label {
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.5rem;
      display: block;
    }
    .scan-input-group {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }
    .scan-input {
      flex: 1;
      background: #181d33;
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      padding: 0.75rem 1rem;
      color: #ffffff;
      font-size: 0.95rem;
      outline: none;
    }
    .quick-samples {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .sample-label {
      font-size: 0.75rem;
      color: var(--text-dim);
    }
    .sample-chip {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
      padding: 0.25rem 0.6rem;
      border-radius: 6px;
      font-size: 0.72rem;
      cursor: pointer;
    }
    .sample-chip:hover {
      background: rgba(139, 92, 246, 0.2);
      color: #ffffff;
    }

    .result-card {
      padding: 2rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .result-banner {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      padding: 1.5rem;
      border-radius: 12px;
    }
    .result-banner.approved {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid var(--accent-emerald);
    }
    .result-banner.rejected {
      background: rgba(244, 63, 94, 0.15);
      border: 1px solid var(--accent-rose);
    }
    .result-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .approved .result-icon { background: var(--accent-emerald); color: #0b0d14; }
    .rejected .result-icon { background: var(--accent-rose); color: #0b0d14; }

    .result-title {
      font-size: 1.3rem;
      font-weight: 700;
      color: #ffffff;
      margin-top: 0.25rem;
    }
    .verified-details {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      background: rgba(10, 12, 22, 0.5);
      border-radius: 10px;
      padding: 1.25rem;
      border: 1px solid var(--border-subtle);
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
    }
    .d-label {
      color: var(--text-dim);
      font-weight: 700;
    }
    .d-val {
      color: var(--text-main);
      font-weight: 600;
    }
    .verified-tag {
      color: var(--accent-emerald);
      font-weight: 700;
    }
    .next-scan-btn {
      width: 100%;
      justify-content: center;
      padding: 0.85rem;
    }
  `]
})
export class CheckInScannerComponent implements OnInit {
  barcodeInput = '';
  isVerifying = false;
  verificationResult: { success: boolean; message: string } | null = null;
  checkInTime: Date = new Date();

  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['barcode']) {
        this.barcodeInput = params['barcode'];
        this.verifyBarcode();
      }
    });
  }

  setBarcode(code: string) {
    this.barcodeInput = code;
  }

  verifyBarcode() {
    if (!this.barcodeInput.trim()) return;
    this.isVerifying = true;
    this.checkInTime = new Date();

    this.apiService.checkInTicket(this.barcodeInput.trim()).subscribe(res => {
      this.verificationResult = res;
      this.isVerifying = false;
    });
  }

  resetScanner() {
    this.barcodeInput = '';
    this.verificationResult = null;
  }
}
