import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Seat } from '../models/seating.model';
import { Event } from '../models/event.model';

export interface CartItem {
  seat: Seat;
  sectionName: string;
  price: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private currentEventSubject = new BehaviorSubject<Event | null>(null);
  public currentEvent$ = this.currentEventSubject.asObservable();

  private selectedSeatsSubject = new BehaviorSubject<CartItem[]>([]);
  public selectedSeats$ = this.selectedSeatsSubject.asObservable();

  private vipAddonSubject = new BehaviorSubject<boolean>(false);
  public vipAddon$ = this.vipAddonSubject.asObservable();

  setCurrentEvent(event: Event) {
    if (this.currentEventSubject.value?.id !== event.id) {
      this.clearCart();
    }
    this.currentEventSubject.next(event);
  }

  getCurrentEvent(): Event | null {
    return this.currentEventSubject.value;
  }

  toggleSeat(seat: Seat, sectionName: string) {
    if (!seat || seat.id == null || seat.status === 'BOOKED') {
      return;
    }

    const current = this.selectedSeatsSubject.value;
    const index = current.findIndex(item => item.seat.id === seat.id);

    if (index >= 0) {
      // Remove
      const updated = current.filter(item => item.seat.id !== seat.id);
      this.selectedSeatsSubject.next(updated);
    } else {
      // Max 8 tickets per transaction in entertainment industry
      if (current.length >= 8) {
        alert('Maximum 8 tickets allowed per booking.');
        return;
      }
      const newItem: CartItem = {
        seat: { ...seat },
        sectionName,
        price: Number(seat.calculatedPrice) || 0
      };
      this.selectedSeatsSubject.next([...current, newItem]);
    }
  }

  isSeatSelected(seatId: number): boolean {
    return this.selectedSeatsSubject.value.some(item => item.seat.id === seatId);
  }

  setVipAddon(enabled: boolean) {
    this.vipAddonSubject.next(enabled);
  }

  getVipAddon(): boolean {
    return this.vipAddonSubject.value;
  }

  getSubtotal(): number {
    return this.selectedSeatsSubject.value.reduce((sum, item) => sum + item.price, 0);
  }

  getVipAddonTotal(): number {
    if (!this.vipAddonSubject.value) return 0;
    return this.selectedSeatsSubject.value.length * 50.0;
  }

  getBookingFee(): number {
    const count = this.selectedSeatsSubject.value.length;
    return count > 0 ? count * 6.50 : 0;
  }

  getTotal(): number {
    return Math.round((this.getSubtotal() + this.getVipAddonTotal() + this.getBookingFee()) * 100) / 100;
  }

  clearCart() {
    this.selectedSeatsSubject.next([]);
    this.vipAddonSubject.next(false);
  }
}
