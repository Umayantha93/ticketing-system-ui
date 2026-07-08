'use client';

import { useEffect, useMemo, useState } from 'react';
import { X, Search, Armchair, CreditCard, CheckCircle2, ArrowRight } from 'lucide-react';
import SeatMap from '@/components/booking/SeatMap';
import SeatLegend from '@/components/booking/SeatLegend';
import type { TripSeat } from '@/types';

const guideSeats: TripSeat[] = [
  { id: 1, trip_id: 0, seat_number: 'A1', status: 'available' },
  { id: 2, trip_id: 0, seat_number: 'A2', status: 'available' },
  { id: 3, trip_id: 0, seat_number: 'A3', status: 'available' },
  { id: 4, trip_id: 0, seat_number: 'A4', status: 'booked' },
  { id: 5, trip_id: 0, seat_number: 'B1', status: 'available' },
  { id: 6, trip_id: 0, seat_number: 'B2', status: 'booked' },
  { id: 7, trip_id: 0, seat_number: 'B3', status: 'available' },
  { id: 8, trip_id: 0, seat_number: 'B4', status: 'available' },
  { id: 9, trip_id: 0, seat_number: 'C1', status: 'available' },
  { id: 10, trip_id: 0, seat_number: 'C2', status: 'reserved' },
  { id: 11, trip_id: 0, seat_number: 'C3', status: 'available' },
  { id: 12, trip_id: 0, seat_number: 'C4', status: 'available' },
];

const demoSteps = [
  {
    key: 'search',
    title: 'Search route and date',
    hint: 'Set From, To, and Date then tap Search Trips.',
    icon: Search,
  },
  {
    key: 'trip',
    title: 'Select a trip card',
    hint: 'Choose preferred departure time and price.',
    icon: Search,
  },
  {
    key: 'seats',
    title: 'Select seats',
    hint: 'Pick available seats and continue to checkout.',
    icon: Armchair,
  },
  {
    key: 'payment',
    title: 'Pay securely',
    hint: 'Enter card details and confirm payment.',
    icon: CreditCard,
  },
  {
    key: 'ticket',
    title: 'View your ticket',
    hint: 'Ticket appears in My Bookings and Ticket page.',
    icon: CheckCircle2,
  },
] as const;

export default function BookingGuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!open) return;

    const id = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % demoSteps.length);
    }, 2500);

    return () => clearInterval(id);
  }, [open]);

  const progress = useMemo(() => ((activeStep + 1) / demoSteps.length) * 100, [activeStep]);
  const demoSelectedSeatIds = activeStep === 2 ? [2, 3, 8] : [];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-border overflow-hidden">
        <div className="flex items-start justify-between p-6 border-b border-border">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-secondary">Live Guide</p>
            <h3 className="text-2xl font-bold text-foreground mt-1">Complete Booking Walkthrough</h3>
            <p className="text-sm text-muted mt-1">Follow the same order used in the app screens from search to ticket.</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid lg:grid-cols-5 gap-0">
          <div className="lg:col-span-3 p-6 bg-gradient-to-br from-[#fff7ed] via-[#fff] to-[#eff6ff]">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xl p-4 space-y-4">
              <div className="grid sm:grid-cols-4 gap-3">
                {['From: Kandy', 'To: Colombo', 'Date: 2026-07-10', 'Search Trips'].map((item, idx) => (
                  <div
                    key={item}
                    className={`rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                      activeStep === 0 && idx < 4
                        ? 'border-secondary bg-orange-50 text-orange-700 shadow-sm scale-[1.02]'
                        : 'border-border bg-slate-50 text-muted'
                    }`}
                  >
                    {item}
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-border bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted">Trip option</p>
                    <p className="text-sm font-semibold text-foreground">Kandy to Colombo - 13:20</p>
                  </div>
                  <div className={`text-xs font-semibold ${activeStep === 1 ? 'text-primary' : 'text-muted'}`}>
                    Rs. 1,260
                  </div>
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${activeStep >= 1 ? 'w-full bg-primary' : 'w-0 bg-primary'}`}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-border p-4 bg-slate-50">
                <div className="flex items-center justify-between text-xs font-semibold text-muted mb-3">
                  <span>Seat Map</span>
                  <span className="text-foreground">Layout: 2x2 - 12 seats</span>
                </div>
                <SeatMap
                  seats={guideSeats}
                  totalSeats={12}
                  layoutType="2x2"
                  selectedIds={demoSelectedSeatIds}
                  onToggle={() => {
                    // Demo-only map in guide modal.
                  }}
                />
                <div className="mt-4">
                  <SeatLegend />
                </div>
              </div>

              <div className="rounded-xl border border-border bg-white p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted">Payment</p>
                  <p className={`text-sm font-semibold ${activeStep === 3 ? 'text-secondary' : 'text-foreground'}`}>
                    **** **** **** 4321
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                  {activeStep >= 3 ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <CreditCard className="h-4 w-4" />}
                  {activeStep >= 3 ? 'Authorized' : 'Waiting'}
                </div>
              </div>

              <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50 p-4">
                <p className="text-xs text-emerald-700 font-semibold uppercase tracking-wide">Ticket status</p>
                <p className="text-sm font-bold text-emerald-900 mt-1">
                  {activeStep >= 4 ? 'Booked: BKR-9A2L8M (visible in My Bookings)' : 'Pending confirmation...'}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 p-6 border-t lg:border-t-0 lg:border-l border-border bg-white">
            <div className="space-y-3">
              {demoSteps.map((step, idx) => {
                const Icon = step.icon;
                const active = activeStep === idx;
                const complete = activeStep > idx;
                return (
                  <div
                    key={step.key}
                    className={`rounded-2xl border p-3 transition-all ${
                      active
                        ? 'border-primary bg-blue-50 shadow-sm'
                        : complete
                          ? 'border-emerald-200 bg-emerald-50'
                          : 'border-border bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          active
                            ? 'bg-primary text-white'
                            : complete
                              ? 'bg-emerald-500 text-white'
                              : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{step.title}</p>
                        <p className="text-xs text-muted">{step.hint}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2 text-xs text-muted flex items-center justify-between">
                <span>Auto-playing walkthrough</span>
                <span>{activeStep + 1}/{demoSteps.length}</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-white px-4 py-2.5 text-sm font-semibold hover:bg-primary-light transition-colors"
            >
              Start Booking Now
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
