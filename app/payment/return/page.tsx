'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Loader2, XCircle, Clock } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Button from '@/components/ui/Button';
import { bookingApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils';

type StatusState = 'polling' | 'paid' | 'pending' | 'failed' | 'error';

function PaymentReturnContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const orderId = searchParams.get('order_id') || '';

  const [state, setState] = useState<StatusState>('polling');
  const [ticketReference, setTicketReference] = useState('');
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [details, setDetails] = useState<{
    total_price?: number;
    seats?: string;
    route?: string;
    date?: string;
    time?: string;
  }>({});

  const pollStatus = useCallback(async (): Promise<'paid' | 'failed' | 'pending' | 'error'> => {
    if (!orderId) {
      setState('error');
      return 'error';
    }

    try {
      // status endpoint also runs PayHere sync (Retrieval API / sandbox return fallback)
      const res = await bookingApi.statusByOrder(orderId);
      setTicketReference(res.data.ticket_reference);
      setBookingId(res.data.booking_id);
      setDetails({
        total_price: res.data.total_price,
        seats: res.data.seats?.map((s) => s.seat_number).join(', '),
        route: res.data.trip?.schedule
          ? `${res.data.trip.schedule.origin} → ${res.data.trip.schedule.destination}`
          : undefined,
        date: res.data.trip?.departure_date
          ? formatDate(res.data.trip.departure_date)
          : undefined,
        time: res.data.trip?.schedule?.departure_time
          ? formatTime(res.data.trip.schedule.departure_time)
          : undefined,
      });

      if (res.data.payment_status === 'paid') {
        setState('paid');
        sessionStorage.removeItem('payhere_pending_order');
        return 'paid';
      }

      if (res.data.payment_status === 'failed' || res.data.status === 'cancelled') {
        setState('failed');
        return 'failed';
      }

      // Extra explicit sync attempt (same backend path) for stubborn pending states
      try {
        const sync = await bookingApi.syncPayHere(orderId);
        if (sync.data.payment_status === 'paid') {
          setTicketReference(sync.data.ticket_reference);
          setBookingId(sync.data.booking_id);
          setState('paid');
          sessionStorage.removeItem('payhere_pending_order');
          return 'paid';
        }
      } catch {
        // keep polling
      }

      setState('pending');
      return 'pending';
    } catch {
      setState('error');
      return 'error';
    }
  }, [orderId]);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(`/payment/return?order_id=${orderId}`)}`);
      return;
    }

    let active = true;
    let attempts = 0;
    let timer: ReturnType<typeof setInterval> | undefined;

    const stopIfDone = async () => {
      const result = await pollStatus();
      if (!active) return true;
      return result !== 'pending';
    };

    void (async () => {
      if (await stopIfDone()) return;

      timer = setInterval(() => {
        void (async () => {
          attempts += 1;
          const done = await stopIfDone();
          if (done || attempts >= 20) {
            if (timer) clearInterval(timer);
          }
        })();
      }, 2500);
    })();

    return () => {
      active = false;
      if (timer) clearInterval(timer);
    };
  }, [authLoading, isAuthenticated, orderId, pollStatus, router]);

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-border shadow-xl p-8 text-center">
        {(state === 'polling' || state === 'pending') && (
          <>
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-5">
              {state === 'polling' ? (
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
              ) : (
                <Clock className="h-8 w-8 text-primary" />
              )}
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {state === 'polling' ? 'Confirming payment…' : 'Payment still processing'}
            </h2>
            <p className="text-sm text-muted mb-6">
              PayHere is notifying our servers. This usually takes a few seconds.
              {state === 'pending' && ' You can refresh or check My Bookings shortly.'}
            </p>
            {state === 'pending' && (
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => void pollStatus()}>
                  Refresh status
                </Button>
                <Link href="/my-bookings" className="flex-1">
                  <Button className="w-full">My Bookings</Button>
                </Link>
              </div>
            )}
          </>
        )}

        {state === 'paid' && (
          <>
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="h-8 w-8 text-accent" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Payment successful</h2>
            <p className="text-sm text-muted mb-6">Your seats are confirmed. Show this reference at boarding.</p>
            <div className="bg-slate-50 rounded-2xl border border-border p-5 mb-6">
              <div className="text-xs text-muted mb-1">Booking Reference</div>
              <div className="font-mono text-xl font-bold text-primary tracking-widest">
                {ticketReference}
              </div>
            </div>
            <div className="space-y-2 text-sm text-left mb-6">
              {details.route && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted">Route</span>
                  <span className="font-medium text-right">{details.route}</span>
                </div>
              )}
              {details.date && (
                <div className="flex justify-between">
                  <span className="text-muted">Date</span>
                  <span className="font-medium">{details.date}</span>
                </div>
              )}
              {details.time && (
                <div className="flex justify-between">
                  <span className="text-muted">Departure</span>
                  <span className="font-medium">{details.time}</span>
                </div>
              )}
              {details.seats && (
                <div className="flex justify-between">
                  <span className="text-muted">Seats</span>
                  <span className="font-medium">{details.seats}</span>
                </div>
              )}
              {details.total_price != null && (
                <div className="flex justify-between">
                  <span className="text-muted">Paid</span>
                  <span className="font-medium">{formatCurrency(details.total_price)}</span>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => router.push('/my-bookings')}>
                My Bookings
              </Button>
              {bookingId && (
                <Button className="flex-1" onClick={() => router.push(`/ticket?id=${bookingId}`)}>
                  View Ticket
                </Button>
              )}
            </div>
          </>
        )}

        {(state === 'failed' || state === 'error') && (
          <>
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {state === 'failed' ? 'Payment not completed' : 'Unable to verify payment'}
            </h2>
            <p className="text-sm text-muted mb-6">
              {state === 'failed'
                ? 'Your seats were released if payment failed or was cancelled.'
                : 'Please check My Bookings or contact support with your order id.'}
            </p>
            {orderId && <p className="text-xs text-muted mb-4 font-mono">Order: {orderId}</p>}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => router.push('/my-bookings')}>
                My Bookings
              </Button>
              <Button className="flex-1" onClick={() => router.push('/')}>
                Home
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentReturnPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex-1 flex items-center justify-center gap-2 text-muted">
            <Loader2 className="h-6 w-6 animate-spin" /> Checking payment…
          </div>
        }
      >
        <PaymentReturnContent />
      </Suspense>
      <Footer />
    </div>
  );
}
