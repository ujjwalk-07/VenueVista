import { Routes } from '@angular/router';
import { EventListComponent } from './components/event-list/event-list.component';
import { SeatingChartComponent } from './components/seating-chart/seating-chart.component';
import { CheckoutComponent } from './components/checkout/checkout.component';
import { TicketConfirmationComponent } from './components/ticket-confirmation/ticket-confirmation.component';
import { AnalyticsDashboardComponent } from './components/analytics-dashboard/analytics-dashboard.component';
import { VenueManagerComponent } from './components/venue-manager/venue-manager.component';
import { CheckInScannerComponent } from './components/check-in-scanner/check-in-scanner.component';

export const routes: Routes = [
  { path: '', component: EventListComponent },
  { path: 'seating', component: SeatingChartComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'confirmation/:reference', component: TicketConfirmationComponent },
  { path: 'confirmation', component: TicketConfirmationComponent },
  { path: 'analytics', component: AnalyticsDashboardComponent },
  { path: 'venues', component: VenueManagerComponent },
  { path: 'check-in', component: CheckInScannerComponent },
  { path: '**', redirectTo: '' }
];
