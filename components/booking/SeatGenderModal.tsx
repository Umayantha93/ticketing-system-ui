'use client';

import { UserRound, X } from 'lucide-react';
import type { PassengerGender, TripSeat } from '@/types';
import Button from '@/components/ui/Button';

interface SeatGenderModalProps {
  seat: TripSeat;
  onSelect: (gender: PassengerGender) => void;
  onClose: () => void;
}

export default function SeatGenderModal({ seat, onSelect, onClose }: SeatGenderModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="seat-gender-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-border bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-slate-50">
          <div>
            <p id="seat-gender-title" className="font-bold text-foreground">
              Seat {seat.seat_number}
            </p>
            <p className="text-xs text-muted mt-0.5">Who will sit here?</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-muted hover:bg-slate-200 transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <button
            type="button"
            onClick={() => onSelect('male')}
            className="w-full flex items-center gap-3 rounded-2xl border-2 border-sky-200 bg-sky-50 px-4 py-3.5 text-left hover:border-sky-400 hover:bg-sky-100 transition-colors"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-200 text-sky-800">
              <UserRound className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-bold text-sky-900">Male</span>
              <span className="block text-xs text-sky-700/80">Seat shows light blue</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelect('female')}
            className="w-full flex items-center gap-3 rounded-2xl border-2 border-pink-200 bg-pink-50 px-4 py-3.5 text-left hover:border-pink-400 hover:bg-pink-100 transition-colors"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-200 text-pink-800">
              <UserRound className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-bold text-pink-900">Female</span>
              <span className="block text-xs text-pink-700/80">Seat shows light pink</span>
            </span>
          </button>

          <Button type="button" variant="outline" className="w-full" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
