'use client';

import { useEffect, useState } from 'react';
import { ownerApi } from '@/lib/api';
import type { OwnerStats } from '@/types';
import StatCard from '@/components/dashboard/StatCard';
import RevenueChart from '@/components/dashboard/RevenueChart';
import BookingsTable from '@/components/dashboard/BookingsTable';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils';
import {
  Bus, Ticket, TrendingUp, DollarSign, Loader2, Plus
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Link from 'next/link';

// Mock data for demo when backend owner endpoints not yet available
const mockStats: OwnerStats = {
  total_trips: 48,
  total_bookings: 312,
  total_revenue: 468000,
  weekly_income: [
    { week: 'Week 1', total: 84000, bookings: 56 },
    { week: 'Week 2', total: 97500, bookings: 65 },
    { week: 'Week 3', total: 112000, bookings: 74 },
    { week: 'Week 4', total: 103500, bookings: 69 },
  ],
  monthly_income: [
    { month: 'Jan', total: 280000, bookings: 186 },
    { month: 'Feb', total: 315000, bookings: 210 },
    { month: 'Mar', total: 397000, bookings: 264 },
    { month: 'Apr', total: 468000, bookings: 312 },
    { month: 'May', total: 512000, bookings: 341 },
    { month: 'Jun', total: 487000, bookings: 324 },
  ],
  recent_bookings: [
    {
      id: 1, user_id: 3, trip_id: 5, ticket_reference: 'TKT-A1B2C3D4',
      ticket_count: 2, total_price: 2800, status: 'confirmed',
      payment_method: 'card', payment_status: 'paid',
      passenger: { id: 3, name: 'Nimal Silva', email: 'nimal@example.com', phone_number: '', role: 'passenger' },
      trip: { id: 5, schedule_id: 1, departure_date: '2026-06-29', status: 'scheduled',
        schedule: { id: 1, bus_id: 1, day_of_week: 'Monday', origin: 'Kandy', destination: 'Colombo', departure_time: '06:30', estimated_arrival_time: '09:30', price: 1200 } },
      seats: [
        { id: 1, trip_id: 5, seat_number: 'A1', status: 'booked' },
        { id: 2, trip_id: 5, seat_number: 'A2', status: 'booked' },
      ],
    },
    {
      id: 2, user_id: 4, trip_id: 6, ticket_reference: 'TKT-E5F6G7H8',
      ticket_count: 1, total_price: 1400, status: 'confirmed',
      payment_method: 'card', payment_status: 'paid',
      passenger: { id: 4, name: 'Kamala Perera', email: 'kamala@example.com', phone_number: '', role: 'passenger' },
      trip: { id: 6, schedule_id: 2, departure_date: '2026-06-29', status: 'scheduled',
        schedule: { id: 2, bus_id: 1, day_of_week: 'Thursday', origin: 'Colombo', destination: 'Kandy', departure_time: '14:00', estimated_arrival_time: '17:00', price: 1200 } },
      seats: [{ id: 3, trip_id: 6, seat_number: 'B3', status: 'booked' }],
    },
  ],
  buses: [
    { id: 1, user_id: 2, bus_number_plate: 'WP ND-4589', model: 'Yutong Luxury A/C', total_seats: 12, layout_type: '2x2', status: 'active' },
  ],
};

export default function OwnerDashboardPage() {
  const [stats, setStats] = useState<OwnerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ownerApi
      .getStats()
      .then((res) => {
        setStats(res.data);
      })
      .catch(() => {
        setStats(mockStats);
      }) // Fallback to mock data
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const s = stats ?? mockStats;

  // Bus owner's net earnings: total_revenue - platform fee (100/seat booked)
  const platformFeeTotal = s.total_bookings * 100; // LKR 100 per seat goes to platform
  const ownerNet = s.total_revenue - platformFeeTotal;

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-primary to-primary-light rounded-2xl p-6 text-white">
        <h2 className="text-xl font-bold mb-1">Welcome to your Dashboard</h2>
        <p className="text-white/70 text-sm">
          Here&apos;s an overview of your bus operations and earnings.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Trips"
          value={s.total_trips}
          subtitle="All time"
          icon={Bus}
          color="blue"
        />
        <StatCard
          title="Total Bookings"
          value={s.total_bookings}
          subtitle="Seats booked"
          icon={Ticket}
          color="orange"
        />
        <StatCard
          title="Gross Revenue"
          value={formatCurrency(s.total_revenue)}
          subtitle="Including platform fee"
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          title="Net Earnings"
          value={formatCurrency(ownerNet)}
          subtitle="After platform fee"
          icon={DollarSign}
          color="purple"
        />
      </div>

      {/* Revenue chart */}
      <RevenueChart data={s.monthly_income} title="Monthly Revenue & Bookings" />

      {/* Permanent schedule summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {s.weekly_income.map((w) => (
          <div
            key={w.week}
            className="bg-white rounded-2xl border border-border p-4 shadow-sm"
          >
            <div className="text-xs text-muted font-semibold uppercase mb-2">
              {w.week}
            </div>
            <div className="text-xl font-bold text-foreground">
              {formatCurrency(w.total)}
            </div>
            <div className="text-xs text-muted mt-0.5">
              {w.bookings} bookings
            </div>
          </div>
        ))}
      </div>

      {/* My Buses */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">My Buses</h3>
            <Link href="/owner/buses">
              <Button size="sm" variant="outline">
                <Plus className="h-4 w-4" /> Add Bus
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardBody>
          {s.buses.length === 0 ? (
            <p className="text-muted text-sm text-center py-6">No buses registered yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {s.buses.map((bus) => (
                <div
                  key={bus.id}
                  className="border border-border rounded-xl p-4 flex items-start gap-3"
                >
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <Bus className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{bus.model}</div>
                    <div className="text-xs text-muted mt-0.5">
                      {bus.bus_number_plate} · {bus.total_seats} seats · {bus.layout_type}
                    </div>
                    <div className="mt-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          bus.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {bus.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Schedules</h3>
            <Link href="/owner/schedules" className="text-xs text-primary hover:underline font-medium">
              Manage schedules →
            </Link>
          </div>
        </CardHeader>
        <CardBody>
          <p className="text-sm text-muted">
            Configure permanent Monday to Sunday schedules from the dedicated Schedules page.
          </p>
        </CardBody>
      </Card>

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Recent Bookings</h3>
            <Link
              href="/owner/bookings"
              className="text-xs text-primary hover:underline font-medium"
            >
              View all →
            </Link>
          </div>
        </CardHeader>
        <CardBody>
          <BookingsTable bookings={s.recent_bookings} showPassenger />
        </CardBody>
      </Card>

      {/* Earnings breakdown */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">Earnings Breakdown</h3>
        </CardHeader>
        <CardBody>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-border">
              <div>
                <div className="font-medium text-foreground">Base Ticket Price</div>
                <div className="text-xs text-muted">
                  LKR 1,200 × {s.total_bookings} bookings
                </div>
              </div>
              <div className="font-bold text-foreground">
                {formatCurrency(1200 * s.total_bookings)}
              </div>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <div>
                <div className="font-medium text-foreground">Online Booking Premium</div>
                <div className="text-xs text-muted">
                  LKR 100 per seat (your share) × {s.total_bookings}
                </div>
              </div>
              <div className="font-bold text-accent">
                + {formatCurrency(100 * s.total_bookings)}
              </div>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border text-muted">
              <div>
                <div className="font-medium">Platform Fee Deducted</div>
                <div className="text-xs">LKR 100 per seat (admin share) × {s.total_bookings}</div>
              </div>
              <div className="font-bold text-red-500">
                - {formatCurrency(100 * s.total_bookings)}
              </div>
            </div>
            <div className="flex items-center justify-between py-3 font-bold text-lg">
              <div className="text-foreground">Net Earnings</div>
              <div className="text-primary">{formatCurrency(ownerNet)}</div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
