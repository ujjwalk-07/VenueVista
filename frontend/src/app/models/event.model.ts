import { Venue } from './venue.model';

export interface Event {
  id: number;
  title: string;
  performer: string;
  genre: 'ROCK_POP' | 'FILM_SCORE' | 'BROADWAY' | 'FILM_FESTIVAL' | 'ELECTRONIC' | 'COMEDY' | string;
  description: string;
  venue: Venue;
  eventDate: string;
  doorsOpenTime: string;
  durationMinutes: number;
  ageRestriction: string;
  posterUrl: string;
  bannerUrl: string;
  status: 'UPCOMING' | 'ON_SALE' | 'SOLD_OUT' | 'COMPLETED' | string;
  vipPerks: string;
  baseTicketPrice: number;
}
