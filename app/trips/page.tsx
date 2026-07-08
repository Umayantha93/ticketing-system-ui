'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SearchForm from '@/components/trips/SearchForm';
import TripCard from '@/components/trips/TripCard';
import { tripApi } from '@/lib/api';
import type { Trip } from '@/types';
import { formatDate } from '@/lib/utils';
import { SearchX, Loader2, MapPin, Calendar } from 'lucide-react';

function TripsContent() {
  const params = useSearchParams();
  const origin = params.get('origin') ?? '';
  const destination = params.get('destination') ?? '';
  const date = params.get('date') ?? '';

  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!origin || !destination || !date) return;
    setLoading(true);
    setError('');

    tripApi
      .search(origin, destination, date)
      .then((res) => setTrips(res.data))
      .catch(() => setError('Failed to load trips. Please try again.'))
      .finally(() => setLoading(false));
  }, [origin, destination, date]);

  const hasSearch = origin && destination && date;

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Search bar */}
      <div className="bg-primary/5 border-b border-border py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <SearchForm
            defaultValues={{ origin: origin as 'Colombo' | 'Kandy', destination: destination as 'Colombo' | 'Kandy', date }}
          />
        </div>
      </div>

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full">
        {/* Results header */}
        {hasSearch && !loading && (
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted mb-1">
                <MapPin className="h-4 w-4" />
                <span>
                  {origin} → {destination}
                </span>
                <span className="text-border">·</span>
                <Calendar className="h-4 w-4" />
                <span>{date ? formatDate(date) : ''}</span>
              </div>
              <h1 className="text-xl font-bold text-foreground">
                {trips.length > 0
                  ? `${trips.length} trip${trips.length !== 1 ? 's' : ''} available`
                  : 'No trips found'}
              </h1>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-sm">Searching for trips...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && hasSearch && trips.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center">
              <SearchX className="h-10 w-10 text-muted" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-1">No trips available</h3>
              <p className="text-sm text-muted">
                There are no trips from {origin} to {destination} on {date}.<br />
                Try a different date or route.
              </p>
            </div>
          </div>
        )}

        {/* No search yet */}
        {!loading && !hasSearch && (
          <div className="text-center py-16 text-muted">
            <p className="text-sm">Use the search form above to find available trips.</p>
          </div>
        )}

        {/* Trip list */}
        {!loading && trips.length > 0 && (
          <div className="flex flex-col gap-4">
            {trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function TripsPage() {
  return (
    <Suspense>
      <TripsContent />
    </Suspense>
  );
}
