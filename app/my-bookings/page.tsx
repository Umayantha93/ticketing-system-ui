'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import BookingsTable from '@/components/dashboard/BookingsTable';
import { bookingApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import type { Booking } from '@/types';
import { Loader2, Ticket } from 'lucide-react';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';

export default function MyBookingsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push('/login?redirect=/my-bookings');
      return;
    }
    bookingApi
      .myBookings()
      .then((res) => setBookings(res.data))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, [isAuthenticated, authLoading, router]);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Ticket className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Bookings</h1>
            <p className="text-sm text-muted">View all your past and upcoming trips</p>
          </div>
        </div>

        {loading || authLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-foreground">All Bookings</h2>
                <span className="text-sm text-muted">{bookings.length} booking(s)</span>
              </div>
            </CardHeader>
            <CardBody>
              <BookingsTable bookings={bookings} />
            </CardBody>
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
}
