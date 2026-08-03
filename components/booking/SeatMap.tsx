'use client';

import { useMemo } from 'react';
import { cn, groupSeatsByRow, getSeatCol, MAX_ONLINE_BOOKABLE_SEATS, getBookedSeatsCount } from '@/lib/utils';
import type { PassengerGender, TripSeat } from '@/types';

interface SeatMapProps {
  seats: TripSeat[];
  totalSeats: number;
  layoutType: '1x2' | '2x2' | '1x3' | '2x3';
  lastRowSeats?: number;
  selectedIds: number[];
  /** Gender chosen for currently selected seats (this session) */
  selectedGenders: Record<number, PassengerGender>;
  onToggle: (seat: TripSeat) => void;
}

function SeatButton({
  seat,
  isSelected,
  isDisabled,
  selectionGender,
  onClick,
}: {
  seat: TripSeat;
  isSelected: boolean;
  isDisabled: boolean;
  selectionGender?: PassengerGender;
  onClick: () => void;
}) {
  const status = seat.status;
  const gender = isSelected ? selectionGender : seat.passenger_gender;

  const base =
    'seat-btn w-10 h-10 sm:w-11 sm:h-11 rounded-t-2xl border-2 flex flex-col items-center justify-end pb-1 text-[10px] font-bold select-none transition-all';

  let stateClass =
    'bg-slate-100 border-slate-300 text-slate-400 cursor-not-allowed';

  if (isSelected && selectionGender === 'female') {
    stateClass = 'bg-pink-400 border-pink-500 text-white shadow-lg shadow-pink-300/40 scale-105';
  } else if (isSelected && selectionGender === 'male') {
    stateClass = 'bg-sky-400 border-sky-500 text-white shadow-lg shadow-sky-300/40 scale-105';
  } else if (status === 'available' && !isDisabled) {
    stateClass =
      'bg-accent/10 border-accent text-accent hover:bg-accent hover:text-white cursor-pointer';
  } else if (status === 'available' && isDisabled) {
    stateClass = 'bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed opacity-60';
  } else if (gender === 'male') {
    stateClass = 'bg-sky-100 border-sky-300 text-sky-700 cursor-not-allowed';
  } else if (gender === 'female') {
    stateClass = 'bg-pink-100 border-pink-300 text-pink-700 cursor-not-allowed';
  }

  const genderLabel =
    gender === 'male' ? 'Male' : gender === 'female' ? 'Female' : status;

  return (
    <button
      type="button"
      disabled={status !== 'available' || isDisabled}
      onClick={onClick}
      title={
        status !== 'available'
          ? `Seat ${seat.seat_number} – ${genderLabel}`
          : isDisabled
          ? 'Online booking limit reached (10 seats)'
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
  selectedGenders,
  onToggle,
}: SeatMapProps) {
  const grouped = useMemo(() => groupSeatsByRow(seats), [seats]);
  const rowKeys = useMemo(() => Object.keys(grouped).sort(), [grouped]);
  const lastRowKey = rowKeys[rowKeys.length - 1];

  const maxBookable = MAX_ONLINE_BOOKABLE_SEATS;
  const alreadyBooked = getBookedSeatsCount(seats);
  const remaining = Math.max(0, maxBookable - alreadyBooked);
  const fullyBooked = remaining === 0;

  const [leftCols, rightCols] = useMemo(() => {
    const [left, right] = layoutType.split('x').map((value) => Number(value));
    return [Math.max(0, left || 0), Math.max(0, right || 0)];
  }, [layoutType]);

  const renderSeat = (seat: TripSeat) => (
    <SeatButton
      key={seat.id}
      seat={seat}
      isSelected={selectedIds.includes(seat.id)}
      selectionGender={selectedGenders[seat.id]}
      isDisabled={
        fullyBooked ||
        (!selectedIds.includes(seat.id) && selectedIds.length >= remaining)
      }
      onClick={() => onToggle(seat)}
    />
  );

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {fullyBooked && (
        <div className="w-full max-w-sm rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-amber-50 px-5 py-6 text-center shadow-sm">
          <p
            className="text-2xl sm:text-3xl font-bold tracking-tight text-rose-600"
            style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
          >
            Fully Booked
          </p>
          <p className="mt-2 text-sm text-rose-700/80 leading-relaxed">
            All {MAX_ONLINE_BOOKABLE_SEATS} online seats for this trip are taken.
            You can still view the seat map below.
          </p>
        </div>
      )}

      <div className="relative w-full max-w-sm">
        <div className="mx-auto w-48 h-10 bg-gradient-to-b from-primary to-primary-light rounded-t-3xl flex items-center justify-center mb-1">
          <span className="text-white/80 text-xs font-semibold tracking-widest uppercase">
            Driver
          </span>
        </div>

        <div className="border-2 border-primary/30 rounded-2xl bg-white p-4 shadow-inner">
          <div className="flex flex-col gap-2.5">
            {rowKeys.map((row) => {
              const rowSeats = grouped[row];
              const isRearBenchRow =
                row === lastRowKey && rowSeats.length === (lastRowSeats ?? rowSeats.length);
              const left = rowSeats.filter((s) => getSeatCol(s.seat_number) <= leftCols);
              const right = rowSeats.filter(
                (s) =>
                  getSeatCol(s.seat_number) > leftCols &&
                  getSeatCol(s.seat_number) <= leftCols + rightCols
              );

              if (isRearBenchRow) {
                return (
                  <div key={row} className="flex items-center justify-center">
                    <div className="flex gap-1.5 rounded-2xl bg-slate-50 px-3 py-2">
                      {rowSeats.map(renderSeat)}
                    </div>
                  </div>
                );
              }

              return (
                <div key={row} className="flex items-center gap-2 justify-center">
                  <div className="flex gap-1.5">{left.map(renderSeat)}</div>
                  <div className="w-6 flex items-center justify-center">
                    <div className="h-10 w-px bg-slate-200" />
                  </div>
                  <div className="flex gap-1.5">{right.map(renderSeat)}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mx-auto w-48 h-5 bg-gradient-to-b from-primary-light to-primary rounded-b-2xl" />
      </div>

      <div className="w-full max-w-sm">
        <div className="flex justify-between text-xs text-muted mb-1.5">
          <span>Online seats ({totalSeats} on bus)</span>
          <span className="font-semibold">
            {alreadyBooked + selectedIds.length}/{maxBookable} booked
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
              width: `${Math.min(
                100,
                ((alreadyBooked + selectedIds.length) / maxBookable) * 100
              )}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
