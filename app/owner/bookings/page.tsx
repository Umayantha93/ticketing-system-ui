'use client';

import { useEffect, useState } from 'react';
import { ownerApi } from '@/lib/api';
import type { Booking, Bus } from '@/types';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import BookingsTable from '@/components/dashboard/BookingsTable';
import { Loader2, Bus as BusIcon, Filter } from 'lucide-react';
type BookingWindow = 'past' | 'today' | 'tomorrow' | 'future';

export default function OwnerBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBusId, setSelectedBusId] = useState<number | null>(null);
  const [selectedWindow, setSelectedWindow] = useState<BookingWindow>('today');

  useEffect(() => {
    let active = true;

    const fetchBuses = async () => {
      try {
        const response = await ownerApi.getBuses();
        if (active) {
          setBuses(response.data);
        }
      } catch (error) {
        console.error('Failed to load buses:', error);
      }
    };

    void fetchBuses();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const fetchBookings = async () => {
      try {
        const response = await ownerApi.getBookings(selectedBusId || undefined);
        if (active) {
          setBookings(response.data);
        }
      } catch (error) {
        console.error('Failed to load bookings:', error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchBookings();

    return () => {
      active = false;
    };
  }, [selectedBusId]);

  const parseDate = (value?: string) => {
    if (!value) return null;
    return new Date(`${value}T00:00:00`);
  };

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

  const startOfDayAfterTomorrow = new Date(startOfTomorrow);
  startOfDayAfterTomorrow.setDate(startOfDayAfterTomorrow.getDate() + 1);

  const getWindowBookings = (windowType: BookingWindow) => {
    return bookings.filter((booking) => {
      const departureDate = parseDate(booking.trip?.departure_date);
      if (!departureDate) return false;

      if (windowType === 'past') {
        return departureDate < startOfToday;
      }

      if (windowType === 'today') {
        return departureDate >= startOfToday && departureDate < startOfTomorrow;
      }

      if (windowType === 'tomorrow') {
        return departureDate >= startOfTomorrow && departureDate < startOfDayAfterTomorrow;
      }

      return departureDate >= startOfDayAfterTomorrow;
    });
  };

  const pastBookings = getWindowBookings('past');
  const todayBookings = getWindowBookings('today');
  const tomorrowBookings = getWindowBookings('tomorrow');
  const futureBookings = getWindowBookings('future');

  const filteredBookings = getWindowBookings(selectedWindow);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Bookings</h1>
          <p className="text-sm text-muted">
            View all past and upcoming bookings for your buses
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted" />
          <span className="text-sm font-medium text-foreground">Filter by Bus:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setLoading(true);
              setSelectedBusId(null);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedBusId === null
                ? 'bg-primary text-white'
                : 'bg-slate-100 text-muted hover:bg-slate-200'
            }`}
          >
            All Buses
          </button>
          {buses.map((bus) => (
            <button
              key={bus.id}
              onClick={() => {
                setLoading(true);
                setSelectedBusId(bus.id);
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                selectedBusId === bus.id
                  ? 'bg-primary text-white'
                  : 'bg-slate-100 text-muted hover:bg-slate-200'
              }`}
            >
              <BusIcon className="h-3 w-3" />
              {bus.bus_number_plate}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-sm font-medium text-foreground mr-1">Booking Type:</span>
        {[
          { key: 'past', label: 'Past bookings', count: pastBookings.length },
          { key: 'today', label: "Today's bookings", count: todayBookings.length },
          { key: 'tomorrow', label: "Tomorrow's bookings", count: tomorrowBookings.length },
          { key: 'future', label: 'Future bookings', count: futureBookings.length },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setSelectedWindow(item.key as BookingWindow)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedWindow === item.key
                ? 'bg-primary text-white'
                : 'bg-slate-100 text-muted hover:bg-slate-200'
            }`}
          >
            {item.label} ({item.count})
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
          <div className="text-sm text-muted font-medium">Filtered Bookings</div>
          <div className="text-3xl font-bold text-foreground mt-1">
            {filteredBookings.length}
          </div>
          <div className="text-xs text-muted mt-1">
            {selectedBusId
              ? `For ${buses.find((b) => b.id === selectedBusId)?.bus_number_plate}`
              : 'All buses'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
          <div className="text-sm text-muted font-medium">Confirmed</div>
          <div className="text-3xl font-bold text-green-600 mt-1">
            {filteredBookings.filter((b) => b.status === 'confirmed').length}
          </div>
          <div className="text-xs text-muted mt-1">Successfully booked</div>
        </div>

        <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
          <div className="text-sm text-muted font-medium">Owner Income</div>
          <div className="text-3xl font-bold text-primary mt-1">
            LKR {filteredBookings
              .filter((b) => b.payment_status === 'paid')
              .reduce((sum, b) => sum + Number(b.total_price), 0)
              .toFixed(2)
              .replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          </div>
          <div className="text-xs text-muted mt-1">Base fare + 10% service share from paid bookings</div>
        </div>
      </div>

      {/* Bookings Table */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">
            {selectedBusId
              ? `Bookings for ${buses.find((b) => b.id === selectedBusId)?.bus_number_plate}`
              : 'All Bookings'}
            {' · '}
            {selectedWindow === 'past' && 'Past'}
            {selectedWindow === 'today' && 'Today'}
            {selectedWindow === 'tomorrow' && 'Tomorrow'}
            {selectedWindow === 'future' && 'Future'}
          </h3>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="text-center py-12">
              <BusIcon className="h-12 w-12 text-muted mx-auto mb-3" />
              <p className="text-muted text-sm">
                No bookings found
                {selectedBusId && ' for this bus'}
              </p>
            </div>
          ) : (
            <BookingsTable bookings={filteredBookings} showPassenger />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
