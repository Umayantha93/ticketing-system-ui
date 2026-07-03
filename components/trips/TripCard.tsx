import Link from 'next/link';
import { Clock, MapPin, Bus, Users, ArrowRight, Wifi, Snowflake } from 'lucide-react';
import type { Trip } from '@/types';
import {
  formatTime,
  formatCurrency,
  calculateOnlinePrice,
  calculateMaxBookableSeats,
  getBookedSeatsCount,
  getDurationString,
} from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface TripCardProps {
  trip: Trip;
}

export default function TripCard({ trip }: TripCardProps) {
  const schedule = trip.schedule;
  const bus = schedule?.bus;
  if (!schedule || !bus) return null;

  const seats = trip.seats ?? [];
  const maxBookable = calculateMaxBookableSeats(bus.total_seats);
  const booked = getBookedSeatsCount(seats);
  const available = Math.max(0, maxBookable - booked);
  const onlinePrice = calculateOnlinePrice(schedule.price);
  const occupancyPct = Math.round((booked / maxBookable) * 100);

  const statusVariant =
    available === 0
      ? 'danger'
      : available <= 3
      ? 'warning'
      : 'success';

  const statusLabel =
    available === 0
      ? 'Full'
      : available <= 3
      ? `${available} left!`
      : `${available} available`;

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
      {/* Top colored bar */}
      <div className="h-1 bg-gradient-to-r from-primary to-secondary" />

      <div className="p-5">
        {/* Route row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div>
              <div className="text-2xl font-bold text-foreground">
                {formatTime(schedule.departure_time)}
              </div>
              <div className="flex items-center gap-1 text-xs text-muted mt-0.5">
                <MapPin className="h-3 w-3" />
                {schedule.origin}
              </div>
            </div>

            <div className="flex flex-col items-center gap-1 px-2">
              <div className="text-xs text-muted font-medium">
                {getDurationString(schedule.departure_time, schedule.estimated_arrival_time)}
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full border-2 border-primary" />
                <div className="w-12 h-px bg-gradient-to-r from-primary to-secondary" />
                <ArrowRight className="h-3 w-3 text-secondary" />
              </div>
              <div className="text-[10px] text-muted">Direct</div>
            </div>

            <div>
              <div className="text-2xl font-bold text-foreground">
                {formatTime(schedule.estimated_arrival_time)}
              </div>
              <div className="flex items-center gap-1 text-xs text-muted mt-0.5">
                <MapPin className="h-3 w-3" />
                {schedule.destination}
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="text-right">
            <div className="text-xl font-bold text-primary">
              {formatCurrency(onlinePrice)}
            </div>
            <div className="text-xs text-muted line-through">
              {formatCurrency(schedule.price)}
            </div>
            <div className="text-[10px] text-secondary font-medium">per seat</div>
          </div>
        </div>

        {/* Bus info row */}
        <div className="flex items-center gap-3 py-3 border-y border-border/60">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Bus className="h-3.5 w-3.5 text-primary/60" />
            <span className="font-medium text-foreground">{bus.model}</span>
          </div>
          <div className="text-border">·</div>
          <div className="text-xs text-muted">{bus.bus_number_plate}</div>
          <div className="text-border">·</div>
          <div className="flex items-center gap-1 text-xs text-muted">
            <Snowflake className="h-3 w-3 text-blue-400" />
            A/C
          </div>
          <div className="flex items-center gap-1 text-xs text-muted">
            <Wifi className="h-3 w-3 text-green-500" />
            WiFi
          </div>
        </div>

        {/* Availability row */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted" />
            <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  occupancyPct >= 90
                    ? 'bg-red-500'
                    : occupancyPct >= 60
                    ? 'bg-amber-400'
                    : 'bg-accent'
                }`}
                style={{ width: `${occupancyPct}%` }}
              />
            </div>
            <Badge
              variant={statusVariant}
              className="text-[10px]"
            >
              {statusLabel}
            </Badge>
          </div>

          <Link
            href={`/trips/${trip.id}`}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              available === 0
                ? 'bg-slate-100 text-muted cursor-not-allowed pointer-events-none'
                : 'bg-primary text-white hover:bg-primary-light shadow-sm hover:shadow-md'
            }`}
          >
            {available === 0 ? 'Sold Out' : 'Select Seats'}
            {available > 0 && <ArrowRight className="h-3.5 w-3.5" />}
          </Link>
        </div>
      </div>
    </div>
  );
}
