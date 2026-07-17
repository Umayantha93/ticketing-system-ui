'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SeatMap from '@/components/booking/SeatMap';
import SeatLegend from '@/components/booking/SeatLegend';
import BookingSummary from '@/components/booking/BookingSummary';
import PaymentForm from '@/components/booking/PaymentForm';
import { tripApi, bookingApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import type { Trip, TripSeat } from '@/types';
import {
  formatDate,
  formatTime,
  getDurationString,
  calculateOnlinePrice,
  getRemainingBookableSeats,
  parsePrice,
} from '@/lib/utils';
import {
  ArrowLeft,
  Bus,
  Clock,
  MapPin,
  Calendar,
  Users,
  Loader2,
  CheckCircle,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

type PageState = 'loading' | 'error' | 'select' | 'payment' | 'confirmed';

const cityBoardingAreas: Record<string, string[]> = {
  Kandy: [
    'Kandy Clock Tower',
    'Kandy Goods Shed Bus Stand',
    'Peradeniya Junction',
    'Katugastota Town',
    'Akurana Junction',
    'Pilimathalawa Town',
    'Gampola Road Stop',
    'Digana Town',
    'Tennekumbura Junction',
  ],
  Colombo: [
    'Colombo Fort Bus Stand',
    'Pettah Central Bus Stand',
    'Maradana Station Front',
    'Borella Junction',
    'Narahenpita Junction',
    'Kiribathgoda Town',
    'Kadawatha Interchange',
    'Kottawa Highway Stop',
    'Maharagama Town',
  ],
};

export default function TripDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [pageState, setPageState] = useState<PageState>('loading');
  const [selectedSeats, setSelectedSeats] = useState<TripSeat[]>([]);
  const [onboardingLocation, setOnboardingLocation] = useState('');
  const [bookingRef, setBookingRef] = useState('');

  useEffect(() => {
    let active = true;

    const loadTrip = async () => {
      try {
        const res = await tripApi.getById(id);
        if (!active) return;
        setTrip(res.data);
        setPageState('select');
      } catch {
        if (active) {
          setPageState('error');
        }
      }
    };

    void loadTrip();

    return () => {
      active = false;
    };
  }, [id]);

  const schedule = trip?.schedule;
  const boardingOrigin = schedule?.origin ?? '';
  const boardingSuggestions = useMemo(() => cityBoardingAreas[boardingOrigin] ?? [], [boardingOrigin]);
  const filteredBoardingSuggestions = useMemo(() => {
    const query = onboardingLocation.trim().toLowerCase();

    if (!query) {
      return boardingSuggestions.slice(0, 6);
    }

    return boardingSuggestions.filter((area) => area.toLowerCase().includes(query)).slice(0, 6);
  }, [boardingSuggestions, onboardingLocation]);

  const toggleSeat = (seat: TripSeat) => {
    setSelectedSeats((prev) =>
      prev.find((s) => s.id === seat.id)
        ? prev.filter((s) => s.id !== seat.id)
        : [...prev, seat]
    );
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to book seats.');
      router.push(`/login?redirect=/trips/${id}`);
      return;
    }
    if (user?.role !== 'passenger') {
      toast.error('Only passengers can book tickets.');
      return;
    }
    if (!onboardingLocation.trim()) {
      toast.error('Please enter your onboarding location.');
      return;
    }
    setPageState('payment');
  };

  const handlePay = async () => {
    if (!trip) return;
    await bookingApi.create({
      trip_id: trip.id,
      seat_ids: selectedSeats.map((s) => s.id),
      onboarding_location: onboardingLocation.trim(),
    });
    // Generate a local reference for display (real ref comes from backend)
    setBookingRef(`TKT-${Date.now().toString(36).toUpperCase()}`);
    setPageState('confirmed');
    toast.success('Booking confirmed! 🎉');
  };

  if (pageState === 'loading') {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center gap-3 text-muted">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span>Loading trip details...</span>
        </div>
      </div>
    );
  }

  if (pageState === 'error' || !trip) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-center px-4">
          <div>
            <h2 className="text-xl font-bold mb-2">Trip not found</h2>
            <p className="text-muted text-sm mb-4">
              This trip may no longer be available.
            </p>
            <Button onClick={() => router.back()} variant="outline">
              <ArrowLeft className="h-4 w-4" /> Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Confirmed state
  if (pageState === 'confirmed') {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-3xl border border-border shadow-xl p-8 text-center">
            <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="h-10 w-10 text-accent" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Booking Confirmed!
            </h2>
            <p className="text-muted text-sm mb-6">
              Your seats have been reserved. Show this reference at the bus.
            </p>
            <div className="bg-slate-50 rounded-2xl border border-border p-5 mb-6">
              <div className="text-xs text-muted mb-1">Booking Reference</div>
              <div className="font-mono text-xl font-bold text-primary tracking-widest">
                {bookingRef}
              </div>
            </div>
            <div className="space-y-2 text-sm text-left mb-6">
              <div className="flex justify-between">
                <span className="text-muted">Route</span>
                <span className="font-medium">
                  {trip.schedule?.origin} → {trip.schedule?.destination}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Date</span>
                <span className="font-medium">{formatDate(trip.departure_date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Seats</span>
                <span className="font-medium">
                  {selectedSeats.map((s) => s.seat_number).join(', ')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Departure</span>
                <span className="font-medium">
                  {formatTime(trip.schedule?.departure_time ?? '')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Onboarding at</span>
                <span className="font-medium">{onboardingLocation}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => router.push('/my-bookings')}
              >
                My Bookings
              </Button>
              <Button className="flex-1" onClick={() => router.push('/')}>
                Home
              </Button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const resolvedSchedule = trip.schedule!;
  const resolvedBus = resolvedSchedule.bus!;
  const seats = trip.seats ?? [];
  const remaining = getRemainingBookableSeats(resolvedBus.total_seats, seats);
  const basePrice = parsePrice(resolvedSchedule.price);
  const onlinePrice = calculateOnlinePrice(basePrice);
  const totalAmount = Math.round(onlinePrice * selectedSeats.length * 100) / 100;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Breadcrumb */}
      <div className="border-b border-border bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-sm text-muted">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <span>/</span>
          <span>
            {resolvedSchedule.origin} → {resolvedSchedule.destination}
          </span>
          <span>/</span>
          <span className="text-foreground font-medium">Select Seats</span>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        {/* Trip info header */}
        <Card className="mb-8">
          <CardBody>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                {/* Origin */}
                <div>
                  <div className="text-3xl font-bold text-foreground">
                    {formatTime(resolvedSchedule.departure_time)}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted mt-0.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {resolvedSchedule.origin}
                  </div>
                </div>

                {/* Duration */}
                <div className="flex flex-col items-center">
                  <div className="text-xs text-muted mb-1">
                    {getDurationString(resolvedSchedule.departure_time, resolvedSchedule.estimated_arrival_time)}
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full border-2 border-primary" />
                    <div className="w-16 sm:w-24 h-px bg-gradient-to-r from-primary to-secondary" />
                    <div className="w-2 h-2 rounded-full bg-secondary" />
                  </div>
                  <div className="text-[10px] text-muted mt-1">Direct</div>
                </div>

                {/* Destination */}
                <div>
                  <div className="text-3xl font-bold text-foreground">
                    {formatTime(resolvedSchedule.estimated_arrival_time)}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted mt-0.5">
                    <MapPin className="h-3.5 w-3.5" />
                    {resolvedSchedule.destination}
                  </div>
                </div>
              </div>

              {/* Meta */}
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-1.5 text-sm text-muted bg-slate-50 rounded-xl px-3 py-2">
                  <Calendar className="h-4 w-4 text-primary/60" />
                  {formatDate(trip.departure_date)}
                </div>
                <div className="flex items-center gap-1.5 text-sm text-muted bg-slate-50 rounded-xl px-3 py-2">
                  <Bus className="h-4 w-4 text-primary/60" />
                  {resolvedBus.model}
                </div>
                <div className="flex items-center gap-1.5 text-sm text-muted bg-slate-50 rounded-xl px-3 py-2">
                  <Clock className="h-4 w-4 text-primary/60" />
                  {getDurationString(resolvedSchedule.departure_time, resolvedSchedule.estimated_arrival_time)}
                </div>
                <div className="flex items-center gap-1.5 text-sm bg-slate-50 rounded-xl px-3 py-2">
                  <Users className="h-4 w-4 text-primary/60" />
                  <Badge variant={remaining === 0 ? 'danger' : remaining <= 3 ? 'warning' : 'success'}>
                    {remaining === 0 ? 'Fully Booked' : `${remaining} seats available`}
                  </Badge>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {pageState === 'payment' ? (
          /* Payment form */
          <div className="flex justify-center">
            <PaymentForm
              selectedSeats={selectedSeats}
              totalAmount={totalAmount}
              onPay={handlePay}
              onCancel={() => setPageState('select')}
            />
          </div>
        ) : (
          /* Seat selection */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Seat map */}
            <div className="lg:col-span-2">
              <Card>
                <CardBody className="flex flex-col items-center gap-6">
                  <div className="w-full flex items-center justify-between">
                    <h2 className="font-bold text-foreground text-lg">
                      Select Your Seat(s)
                    </h2>
                    <span className="text-xs text-muted">
                      Layout: {resolvedBus.layout_type} · {resolvedBus.total_seats} total seats · {resolvedBus.last_row_seats ?? 'N/A'} in last row
                    </span>
                  </div>

                  <SeatMap
                    seats={seats}
                    totalSeats={resolvedBus.total_seats}
                    layoutType={resolvedBus.layout_type}
                    lastRowSeats={resolvedBus.last_row_seats}
                    selectedIds={selectedSeats.map((s) => s.id)}
                    onToggle={toggleSeat}
                  />

                  <SeatLegend />

                  {/* Onboarding location input */}
                  <div className="w-full max-w-sm mt-4">
                    <label className="block text-sm font-medium text-foreground mb-2">
                      <MapPin className="h-4 w-4 inline mr-1" />
                      Onboarding Location *
                    </label>
                    <input
                      type="text"
                      value={onboardingLocation}
                      onChange={(e) => setOnboardingLocation(e.target.value)}
                      list="onboarding-area-suggestions"
                      placeholder="Enter where you'll board the bus"
                      className="w-full px-4 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      required
                    />
                    <datalist id="onboarding-area-suggestions">
                      {boardingSuggestions.map((area) => (
                        <option key={area} value={area} />
                      ))}
                    </datalist>
                    <p className="text-xs text-muted mt-1">
                      This will be shown on your ticket and sent to the bus operator
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {filteredBoardingSuggestions.map((area) => (
                        <button
                          key={area}
                          type="button"
                          onClick={() => setOnboardingLocation(area)}
                          className="rounded-full border border-border bg-slate-50 px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
                        >
                          {area}
                        </button>
                      ))}
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>

            {/* Booking summary sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-20">
                <BookingSummary
                  trip={trip}
                  selectedSeats={selectedSeats}
                  onCheckout={handleCheckout}
                />

                {!isAuthenticated && (
                  <div className="mt-3 text-xs text-center text-muted">
                    You need to{' '}
                    <Link href={`/login?redirect=/trips/${id}`} className="text-primary font-semibold hover:underline">
                      sign in
                    </Link>{' '}
                    to complete booking
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
