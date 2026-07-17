'use client';

import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { groupSeatsByRow, getSeatCol, calculateMaxBookableSeats, getBookedSeatsCount } from '@/lib/utils';
import type { TripSeat } from '@/types';

interface SeatMapProps {
  seats: TripSeat[];
  totalSeats: number;
  layoutType: '1x2' | '2x2' | '1x3' | '2x3';
  lastRowSeats?: number;
  selectedIds: number[];
  onToggle: (seat: TripSeat) => void;
}

function SeatButton({
  seat,
  isSelected,
  isDisabled,
  onClick,
}: {
  seat: TripSeat;
  isSelected: boolean;
  isDisabled: boolean;
  onClick: () => void;
}) {
  const status = seat.status;

  const base =
    'seat-btn w-10 h-10 sm:w-11 sm:h-11 rounded-t-2xl border-2 flex flex-col items-center justify-end pb-1 text-[10px] font-bold select-none transition-all';

  const stateClass = isSelected
    ? 'bg-primary border-primary text-white shadow-lg shadow-primary/30 scale-105'
    : status === 'available' && !isDisabled
    ? 'bg-accent/10 border-accent text-accent hover:bg-accent hover:text-white cursor-pointer'
    : status === 'available' && isDisabled
    ? 'bg-amber-50 border-amber-300 text-amber-500 cursor-not-allowed opacity-70'
    : 'bg-slate-100 border-slate-300 text-slate-400 cursor-not-allowed';

  return (
    <button
      type="button"
      disabled={status !== 'available' || isDisabled}
      onClick={onClick}
      title={
        status !== 'available'
          ? `Seat ${seat.seat_number} – ${status}`
          : isDisabled
          ? 'Booking capacity (70%) reached'
          : `Seat ${seat.seat_number} – available`
      }
      className={cn(base, stateClass)}
    >
      {seat.seat_number}
    </button>
  );
}

export default function SeatMap({
  seats,
  totalSeats,
  layoutType,
  lastRowSeats,
  selectedIds,
  onToggle,
}: SeatMapProps) {
  const grouped = useMemo(() => groupSeatsByRow(seats), [seats]);
  const rowKeys = useMemo(
    () => Object.keys(grouped).sort(),
    [grouped]
  );
  const lastRowKey = rowKeys[rowKeys.length - 1];

  const maxBookable = calculateMaxBookableSeats(totalSeats);
  const alreadyBooked = getBookedSeatsCount(seats);
  const remaining = Math.max(0, maxBookable - alreadyBooked);
  const capacityReached = remaining === 0 && selectedIds.length === 0;

  // Columns per side derived from layout type (e.g. 1x3 => left:1, right:3)
  const [leftCols, rightCols] = useMemo(() => {
    const [left, right] = layoutType.split('x').map((value) => Number(value));

    return [Math.max(0, left || 0), Math.max(0, right || 0)];
  }, [layoutType]);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Bus shell */}
      <div className="relative w-full max-w-sm">
        {/* Front / Windshield */}
        <div className="mx-auto w-48 h-10 bg-gradient-to-b from-primary to-primary-light rounded-t-3xl flex items-center justify-center mb-1">
          <span className="text-white/80 text-xs font-semibold tracking-widest uppercase">
            Driver
          </span>
        </div>

        {/* Bus body */}
        <div className="border-2 border-primary/30 rounded-2xl bg-white p-4 shadow-inner">
          {/* Seat rows */}
          <div className="flex flex-col gap-2.5">
            {rowKeys.map((row) => {
              const rowSeats = grouped[row];
              const isRearBenchRow = row === lastRowKey && rowSeats.length === (lastRowSeats ?? rowSeats.length);
              const left = rowSeats.filter((s) => getSeatCol(s.seat_number) <= leftCols);
              const right = rowSeats.filter((s) => getSeatCol(s.seat_number) > leftCols && getSeatCol(s.seat_number) <= leftCols + rightCols);

              if (isRearBenchRow) {
                return (
                  <div key={row} className="flex items-center justify-center">
                    <div className="flex gap-1.5 rounded-2xl bg-slate-50 px-3 py-2">
                      {rowSeats.map((seat) => (
                        <SeatButton
                          key={seat.id}
                          seat={seat}
                          isSelected={selectedIds.includes(seat.id)}
                          isDisabled={
                            !selectedIds.includes(seat.id) &&
                            selectedIds.length >= remaining
                          }
                          onClick={() => onToggle(seat)}
                        />
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <div key={row} className="flex items-center gap-2 justify-center">
                  {/* Left seats */}
                  <div className="flex gap-1.5">
                    {left.map((seat) => (
                      <SeatButton
                        key={seat.id}
                        seat={seat}
                        isSelected={selectedIds.includes(seat.id)}
                        isDisabled={
                          !selectedIds.includes(seat.id) &&
                          selectedIds.length >= remaining
                        }
                        onClick={() => onToggle(seat)}
                      />
                    ))}
                  </div>

                  {/* Aisle */}
                  <div className="w-6 flex items-center justify-center">
                    <div className="h-10 w-px bg-slate-200" />
                  </div>

                  {/* Right seats */}
                  <div className="flex gap-1.5">
                    {right.map((seat) => (
                      <SeatButton
                        key={seat.id}
                        seat={seat}
                        isSelected={selectedIds.includes(seat.id)}
                        isDisabled={
                          !selectedIds.includes(seat.id) &&
                          selectedIds.length >= remaining
                        }
                        onClick={() => onToggle(seat)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bus bumper */}
        <div className="mx-auto w-48 h-5 bg-gradient-to-b from-primary-light to-primary rounded-b-2xl" />
      </div>

      {/* Capacity indicator */}
      <div className="w-full max-w-sm">
        <div className="flex justify-between text-xs text-muted mb-1.5">
          <span>Booking capacity</span>
          <span className="font-semibold">
            {alreadyBooked + selectedIds.length}/{maxBookable} seats (70% gov. limit)
          </span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              (alreadyBooked + selectedIds.length) / maxBookable >= 0.9
                ? 'bg-red-500'
                : (alreadyBooked + selectedIds.length) / maxBookable >= 0.6
                ? 'bg-amber-400'
                : 'bg-accent'
            )}
            style={{
              width: `${Math.min(100, ((alreadyBooked + selectedIds.length) / maxBookable) * 100)}%`,
            }}
          />
        </div>
        {capacityReached && (
          <p className="mt-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center">
            ⚠️ This trip has reached the 70% booking limit (government regulation).
          </p>
        )}
      </div>
    </div>
  );
}
