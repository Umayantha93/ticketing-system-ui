import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO } from 'date-fns';

export const SERVICE_CHARGE = 400;
export const VAT_RATE = 0.18;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | string): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  const safeAmount = Number.isFinite(numAmount) ? numAmount : 0;
  return new Intl.NumberFormat('si-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.round(safeAmount * 100) / 100);
}

export function parsePrice(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEEE, MMMM d, yyyy');
  } catch {
    return dateStr;
  }
}

export function formatTime(timeStr: string): string {
  try {
    // Handle HH:mm:ss or HH:mm
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours, 10);
    const m = minutes;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 || 12;
    return `${displayH}:${m} ${ampm}`;
  } catch {
    return timeStr;
  }
}

export function calculateOnlinePrice(basePrice: number): number {
  return Math.round((parsePrice(basePrice) + SERVICE_CHARGE) * 100) / 100;
}

export function calculateVAT(basePrice: number): number {
  const subTotal = calculateOnlinePrice(basePrice);
  return Math.round(subTotal * VAT_RATE * 100) / 100;
}

export function getPriceWithoutVAT(basePrice: number): number {
  return Math.round((parsePrice(basePrice) + SERVICE_CHARGE) * 100) / 100;
}

export function calculatePriceWithVAT(basePrice: number): number {
  const subTotal = calculateOnlinePrice(basePrice);
  const vat = calculateVAT(basePrice);
  return Math.round((subTotal + vat) * 100) / 100;
}

export function calculateMaxBookableSeats(totalSeats: number): number {
  return Math.floor(totalSeats * 0.7);
}

export function getBookedSeatsCount(seats: { status: string }[]): number {
  return seats.filter(s => s.status !== 'available').length;
}

export function getRemainingBookableSeats(
  totalSeats: number,
  seats: { status: string }[]
): number {
  const maxBookable = calculateMaxBookableSeats(totalSeats);
  const alreadyBooked = getBookedSeatsCount(seats);
  return Math.max(0, maxBookable - alreadyBooked);
}

export function getSeatRow(seatNumber: string): string {
  // Extracts "A" from "A1", "B" from "B3", etc.
  return seatNumber.replace(/\d/g, '');
}

export function getSeatCol(seatNumber: string): number {
  // Extracts 1 from "A1", 3 from "B3", etc.
  return parseInt(seatNumber.replace(/\D/g, ''), 10);
}

export function groupSeatsByRow<T extends { seat_number: string; status: string; id: number }>(seats: T[]) {
  const rows: Record<string, typeof seats> = {};
  for (const seat of seats) {
    const row = getSeatRow(seat.seat_number);
    if (!rows[row]) rows[row] = [];
    rows[row].push(seat);
  }
  // Sort each row by column number
  for (const row in rows) {
    rows[row].sort((a, b) => getSeatCol(a.seat_number) - getSeatCol(b.seat_number));
  }
  return rows;
}

export function getDurationString(departure: string, arrival: string): string {
  try {
    const [dH, dM] = departure.split(':').map(Number);
    const [aH, aM] = arrival.split(':').map(Number);
    const totalMins = (aH * 60 + aM) - (dH * 60 + dM);
    if (totalMins <= 0) return '~3 hrs';
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  } catch {
    return '~3 hrs';
  }
}
