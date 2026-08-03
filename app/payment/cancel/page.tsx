'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Button from '@/components/ui/Button';
import { bookingApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const orderId = searchParams.get('order_id') || '';
  const [releasing, setReleasing] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      router.replace(`/login?redirect=/payment/cancel?order_id=${encodeURIComponent(orderId)}`);
      return;
    }

    let active = true;

    const release = async () => {
      if (!orderId) {
        if (active) setReleasing(false);
        return;
      }

      try {
        await bookingApi.cancelPending(orderId);
        toast.message('Checkout cancelled. Seats were released.');
      } catch {
        // Already paid / already released — still show cancel UI
      } finally {
        sessionStorage.removeItem('payhere_pending_order');
        if (active) setReleasing(false);
      }
    };

    void release();

    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated, orderId, router]);

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-border shadow-xl p-8 text-center">
        {releasing ? (
          <div className="flex flex-col items-center gap-3 text-muted">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            Releasing reserved seats…
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <XCircle className="h-8 w-8 text-amber-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Payment cancelled</h2>
            <p className="text-sm text-muted mb-6">
              No charge was completed. You can choose seats again whenever you are ready.
            </p>
            {orderId && (
              <p className="text-xs text-muted mb-4 font-mono">Order: {orderId}</p>
            )}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => router.push('/trips')}>
                Search trips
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

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex-1 flex items-center justify-center gap-2 text-muted">
            <Loader2 className="h-6 w-6 animate-spin" /> Loading…
          </div>
        }
      >
        <PaymentCancelContent />
      </Suspense>
      <Footer />
    </div>
  );
}
