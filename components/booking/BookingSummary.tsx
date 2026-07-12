import {
  formatCurrency,
  formatTime,
  calculateOnlinePrice,
  calculateVAT,
  calculatePriceWithVAT,
  SERVICE_CHARGE,
  parsePrice,
} from '@/lib/utils';
import type { Trip, TripSeat } from '@/types';
import Button from '@/components/ui/Button';
import { CreditCard, Info } from 'lucide-react';

interface BookingSummaryProps {
  trip: Trip;
  selectedSeats: TripSeat[];
  onCheckout: () => void;
  loading?: boolean;
}

export default function BookingSummary({
  trip,
  selectedSeats,
  onCheckout,
  loading,
}: BookingSummaryProps) {
  const basePrice = parsePrice(trip.schedule?.price);
  const subTotalPerSeat = calculateOnlinePrice(basePrice);
  const vatPerSeat = calculateVAT(basePrice);
  const onlinePrice = calculatePriceWithVAT(basePrice);
  const total = Math.round(onlinePrice * selectedSeats.length * 100) / 100;

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-primary px-5 py-4">
        <h3 className="text-white font-semibold">Booking Summary</h3>
        <p className="text-white/70 text-xs mt-0.5">
          {trip.schedule?.origin} → {trip.schedule?.destination}
        </p>
      </div>

      <div className="p-5 space-y-4">
        {/* Trip info */}
        <div className="flex justify-between text-sm">
          <span className="text-muted">Departure</span>
          <span className="font-medium">
            {formatTime(trip.schedule?.departure_time ?? '')}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted">Date</span>
          <span className="font-medium">{trip.departure_date}</span>
        </div>

        <hr className="border-border" />

        {/* Pricing */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Base fare</span>
            <span>{formatCurrency(basePrice)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Service fee</span>
            <span>{formatCurrency(SERVICE_CHARGE)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">VAT (18%)</span>
            <span>{formatCurrency(vatPerSeat)}</span>
          </div>
          <div className="flex justify-between text-sm font-semibold border-t border-border pt-2">
            <span>Price per seat</span>
            <span className="text-primary">{formatCurrency(onlinePrice)}</span>
          </div>
        </div>

        {/* Selected seats */}
        {selectedSeats.length > 0 ? (
          <div className="bg-slate-50 rounded-xl p-3">
            <div className="text-xs text-muted mb-1.5">Selected seats</div>
            <div className="flex flex-wrap gap-1.5">
              {selectedSeats.map((s) => (
                <span
                  key={s.id}
                  className="bg-primary text-white text-xs font-bold px-2.5 py-1 rounded-lg"
                >
                  {s.seat_number}
                </span>
              ))}
            </div>
            <div className="mt-3 flex justify-between text-sm font-bold">
              <span>{selectedSeats.length} seat(s) × {formatCurrency(onlinePrice)}</span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted text-center py-2">
            Select seats from the map
          </p>
        )}

        <hr className="border-border" />

        {/* Total */}
        <div className="flex justify-between items-center">
          <span className="font-semibold text-foreground">Total</span>
          <span className="text-2xl font-bold text-primary">
            {formatCurrency(total)}
          </span>
        </div>

        {/* Checkout button */}
        <Button
          onClick={onCheckout}
          disabled={selectedSeats.length === 0}
          loading={loading}
          size="lg"
          className="w-full"
        >
          <CreditCard className="h-4 w-4" />
          {selectedSeats.length === 0 ? 'Select Seats' : 'Proceed to Pay'}
        </Button>

        <p className="text-xs text-center text-muted">
          Secure card payment · No cash accepted
        </p>
      </div>
    </div>
  );
}
