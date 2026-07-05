import type { Booking } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { Ticket } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface BookingsTableProps {
  bookings: Booking[];
  showPassenger?: boolean;
}

export default function BookingsTable({ bookings, showPassenger }: BookingsTableProps) {
  const router = useRouter();

  const handleViewTicket = (bookingId: number) => {
    router.push(`/ticket?id=${bookingId}`);
  };

  if (bookings.length === 0) {
    return (
      <div className="text-center py-12 text-muted">
        <p className="text-sm">No bookings found.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="pb-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
              Reference
            </th>
            {showPassenger && (
              <th className="pb-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                Passenger
              </th>
            )}
            <th className="pb-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
              Route
            </th>
            <th className="pb-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
              Date
            </th>
            <th className="pb-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
              Seats
            </th>
            <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">
              Amount
            </th>
            <th className="pb-3 text-center text-xs font-semibold text-muted uppercase tracking-wider">
              Status
            </th>
            <th className="pb-3 text-center text-xs font-semibold text-muted uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {bookings.map((b) => (
            <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
              <td className="py-3 pr-4">
                <span className="font-mono text-xs bg-slate-100 text-primary px-2 py-1 rounded-lg">
                  {b.ticket_reference?.slice(0, 15) ?? `#${b.id}`}
                </span>
              </td>
              {showPassenger && (
                <td className="py-3 pr-4">
                  <div className="font-medium text-foreground">
                    {b.passenger?.name ?? '—'}
                  </div>
                  <div className="text-xs text-muted">{b.passenger?.email}</div>
                </td>
              )}
              <td className="py-3 pr-4">
                <div className="font-medium text-foreground">
                  {b.trip?.schedule?.origin} → {b.trip?.schedule?.destination}
                </div>
                <div className="text-xs text-muted">
                  {b.trip?.schedule?.bus?.model}
                </div>
              </td>
              <td className="py-3 pr-4 text-muted text-xs">
                {b.trip?.departure_date
                  ? formatDate(b.trip.departure_date)
                  : '—'}
              </td>
              <td className="py-3 pr-4">
                <div className="flex flex-wrap gap-1">
                  {b.seats?.map((s) => (
                    <span
                      key={s.id}
                      className="text-[10px] bg-primary/10 text-primary font-bold px-1.5 py-0.5 rounded"
                    >
                      {s.seat_number}
                    </span>
                  )) ?? (
                    <span className="text-muted text-xs">{b.ticket_count} seat(s)</span>
                  )}
                </div>
              </td>
              <td className="py-3 text-right font-semibold text-foreground">
                {formatCurrency(b.total_price)}
              </td>
              <td className="py-3 text-center">
                <Badge
                  variant={
                    b.payment_status === 'paid'
                      ? 'success'
                      : b.payment_status === 'pending'
                      ? 'warning'
                      : 'danger'
                  }
                >
                  {b.payment_status ?? 'pending'}
                </Badge>
              </td>
              <td className="py-3 text-center">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleViewTicket(b.id)}
                  className="inline-flex items-center"
                >
                  <Ticket className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">View Ticket</span>
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
