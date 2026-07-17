'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import type { AdminStats } from '@/types';
import StatCard from '@/components/dashboard/StatCard';
import RevenueChart from '@/components/dashboard/RevenueChart';
import BookingsTable from '@/components/dashboard/BookingsTable';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils';
import {
  Users, Bus, Ticket, TrendingUp, DollarSign, Loader2, Shield
} from 'lucide-react';

// Mock data for demo when backend admin endpoints are not yet implemented
const mockStats: AdminStats = {
  total_users: 147,
  total_buses: 8,
  total_trips: 240,
  total_bookings: 1863,
  platform_revenue: 300000,
  bus_owner_revenue: 2400000,
  admin_service_revenue: 180000,
  admin_other_revenue: 120000,
  gross_revenue: 2700000,
  balance_sheet: {
    gross_income: 2700000,
    bus_owner_payout: 2400000,
    admin_service_income: 180000,
    admin_other_income: 120000,
    admin_profit: 300000,
  },
  weekly_ledger: [
    {
      week: 'Week 1',
      bookings: 386,
      gross_income: 640000,
      bus_owner_payout: 568000,
      admin_service_income: 43000,
      admin_other_income: 29000,
      admin_profit: 72000,
    },
    {
      week: 'Week 2',
      bookings: 442,
      gross_income: 700000,
      bus_owner_payout: 621000,
      admin_service_income: 47000,
      admin_other_income: 32000,
      admin_profit: 79000,
    },
    {
      week: 'Week 3',
      bookings: 518,
      gross_income: 715000,
      bus_owner_payout: 634000,
      admin_service_income: 48000,
      admin_other_income: 33000,
      admin_profit: 81000,
    },
    {
      week: 'Week 4',
      bookings: 517,
      gross_income: 645000,
      bus_owner_payout: 577000,
      admin_service_income: 42000,
      admin_other_income: 26000,
      admin_profit: 68000,
    },
  ],
  weekly_income: [
    { week: 'Week 1', total: 640000, bookings: 386 },
    { week: 'Week 2', total: 700000, bookings: 442 },
    { week: 'Week 3', total: 715000, bookings: 518 },
    { week: 'Week 4', total: 645000, bookings: 517 },
  ],
  monthly_income: [
    { month: 'Jan', total: 124000, bookings: 1240 },
    { month: 'Feb', total: 143600, bookings: 1436 },
    { month: 'Mar', total: 167400, bookings: 1674 },
    { month: 'Apr', total: 186300, bookings: 1863 },
    { month: 'May', total: 201900, bookings: 2019 },
    { month: 'Jun', total: 193800, bookings: 1938 },
  ],
  bus_owners: [
    {
      id: 2, name: 'Anura Silva', service_name: 'Anura Bus Owners', email: 'owner@bookkara.com',
      total_buses: 3, total_trips: 84, total_bookings: 648,
      total_revenue: 914000,
      gross_income: 1038000,
      owner_income: 914000,
      admin_service_income: 72000,
      admin_other_income: 52000,
      admin_profit: 124000,
      platform_fee: 124000,
      net_earnings: 914000,
      weekly_income: [
        { week: 'Week 1', total: 168000, bookings: 112 },
        { week: 'Week 2', total: 201000, bookings: 134 },
        { week: 'Week 3', total: 252000, bookings: 168 },
        { week: 'Week 4', total: 220500, bookings: 147 },
      ],
      monthly_income: [
        { month: 'Jan', total: 468000, bookings: 312 },
        { month: 'Feb', total: 537000, bookings: 358 },
        { month: 'Mar', total: 648000, bookings: 432 },
        { month: 'Apr', total: 720000, bookings: 480 },
      ],
    },
    {
      id: 3, name: 'K.M. Perera', service_name: 'Perera Transport', email: 'perera@transport.lk',
      total_buses: 2, total_trips: 60, total_bookings: 432,
      total_revenue: 612000,
      gross_income: 694000,
      owner_income: 612000,
      admin_service_income: 47000,
      admin_other_income: 35000,
      admin_profit: 82000,
      platform_fee: 82000,
      net_earnings: 612000,
      weekly_income: [
        { week: 'Week 1', total: 112000, bookings: 74 },
        { week: 'Week 2', total: 129000, bookings: 86 },
        { week: 'Week 3', total: 168000, bookings: 112 },
        { week: 'Week 4', total: 147000, bookings: 98 },
      ],
      monthly_income: [
        { month: 'Jan', total: 312000, bookings: 208 },
        { month: 'Feb', total: 357000, bookings: 238 },
        { month: 'Mar', total: 432000, bookings: 288 },
        { month: 'Apr', total: 480000, bookings: 320 },
      ],
    },
  ],
  recent_bookings: [
    {
      id: 1, user_id: 3, trip_id: 5, ticket_reference: 'TKT-A1B2C3D4',
      ticket_count: 2, total_price: 2800, status: 'confirmed',
      payment_method: 'card', payment_status: 'paid',
      passenger: { id: 3, name: 'Nimal Silva', email: 'nimal@example.com', phone_number: '', role: 'passenger' },
      trip: {
        id: 5, schedule_id: 1, departure_date: '2026-06-29', status: 'scheduled',
        schedule: { id: 1, bus_id: 1, day_of_week: 'Monday', origin: 'Kandy', destination: 'Colombo', departure_time: '06:30', estimated_arrival_time: '09:30', price: 1200 },
      },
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
      trip: {
        id: 6, schedule_id: 2, departure_date: '2026-06-29', status: 'scheduled',
        schedule: { id: 2, bus_id: 1, day_of_week: 'Friday', origin: 'Colombo', destination: 'Kandy', departure_time: '14:00', estimated_arrival_time: '17:00', price: 1200 },
      },
      seats: [{ id: 3, trip_id: 6, seat_number: 'B3', status: 'booked' }],
    },
  ],
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeOwner, setActiveOwner] = useState<number | null>(null);

  useEffect(() => {
    adminApi
      .getStats()
      .then((res) => {
        console.log('Admin Stats Response:', res.data);
        console.log('Bus Owners Count:', res.data.bus_owners?.length || 0);
        setStats(res.data);
      })
      .catch((err) => {
        console.error('Failed to fetch admin stats:', err);
        setStats(mockStats);
      })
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
  const totalSplitBase = (s.platform_revenue || 0) + (s.bus_owner_revenue || 0);
  const adminSharePct = totalSplitBase > 0 ? ((s.platform_revenue || 0) / totalSplitBase) * 100 : 0;
  const ownerSharePct = totalSplitBase > 0 ? ((s.bus_owner_revenue || 0) / totalSplitBase) * 100 : 0;

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-[#0f172a] to-primary rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="h-6 w-6 text-red-400" />
          <h2 className="text-xl font-bold">System Overview</h2>
        </div>
        <p className="text-white/60 text-sm">
          Complete financial and operational data for BookKara platform.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={s.total_users} subtitle="Registered passengers & owners" icon={Users} color="blue" />
        <StatCard title="Total Buses" value={s.total_buses} subtitle="Active fleet" icon={Bus} color="orange" />
        <StatCard title="Total Bookings" value={s.total_bookings.toLocaleString()} subtitle="All time" icon={Ticket} color="green" />
        <StatCard title="Total Trips" value={s.total_trips} subtitle="Scheduled & completed" icon={TrendingUp} color="purple" />
      </div>

      {/* Revenue split */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted font-medium">Platform Revenue (Admin)</p>
              <p className="text-3xl font-bold text-foreground mt-1">
                {formatCurrency(s.platform_revenue)}
              </p>
              <p className="text-xs text-muted mt-1">
                10% service share + 6% other charges
              </p>
            </div>
            <div className="p-3 rounded-xl bg-primary text-white shadow-sm">
              <Shield className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full"
              style={{ width: `${adminSharePct}%` }}
            />
          </div>
          <p className="text-xs text-muted mt-1">
            {adminSharePct.toFixed(1)}% of total split revenue
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted font-medium">Bus Owners Revenue</p>
              <p className="text-3xl font-bold text-foreground mt-1">
                {formatCurrency(s.bus_owner_revenue)}
              </p>
              <p className="text-xs text-muted mt-1">
                Base fare + 10% service share
              </p>
            </div>
            <div className="p-3 rounded-xl bg-secondary text-white shadow-sm">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-secondary rounded-full"
              style={{ width: `${ownerSharePct}%` }}
            />
          </div>
          <p className="text-xs text-muted mt-1">
            {ownerSharePct.toFixed(1)}% of total split revenue
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">Admin Balance Sheet</h3>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-slate-50 rounded-xl border border-border p-4">
              <p className="text-xs uppercase text-muted font-semibold mb-1">Gross Income</p>
              <p className="text-lg font-bold text-foreground">
                {formatCurrency(s.balance_sheet?.gross_income ?? s.gross_revenue ?? 0)}
              </p>
            </div>
            <div className="bg-red-50 rounded-xl border border-red-100 p-4">
              <p className="text-xs uppercase text-red-700 font-semibold mb-1">Bus Owner Payout</p>
              <p className="text-lg font-bold text-red-700">
                - {formatCurrency(s.balance_sheet?.bus_owner_payout ?? s.bus_owner_revenue ?? 0)}
              </p>
            </div>
            <div className="bg-blue-50 rounded-xl border border-blue-100 p-4">
              <p className="text-xs uppercase text-blue-700 font-semibold mb-1">Admin Service (10%)</p>
              <p className="text-lg font-bold text-blue-700">
                {formatCurrency(s.balance_sheet?.admin_service_income ?? s.admin_service_revenue ?? 0)}
              </p>
            </div>
            <div className="bg-teal-50 rounded-xl border border-teal-100 p-4">
              <p className="text-xs uppercase text-teal-700 font-semibold mb-1">Admin Other (6%)</p>
              <p className="text-lg font-bold text-teal-700">
                {formatCurrency(s.balance_sheet?.admin_other_income ?? s.admin_other_revenue ?? 0)}
              </p>
            </div>
            <div className="bg-primary/10 rounded-xl border border-primary/20 p-4">
              <p className="text-xs uppercase text-primary font-semibold mb-1">Admin Profit</p>
              <p className="text-lg font-bold text-primary">
                {formatCurrency(s.balance_sheet?.admin_profit ?? s.platform_revenue ?? 0)}
              </p>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Revenue chart */}
      <RevenueChart data={s.monthly_income} title="Platform Monthly Revenue & Bookings" />

      {/* Weekly breakdown */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">Weekly Ledger</h3>
        </CardHeader>
        <CardBody>
          {(s.weekly_ledger?.length ?? 0) > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">Week</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Gross</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Owner Payout</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Admin 10%</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Admin 6%</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Admin Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {s.weekly_ledger?.map((w) => (
                    <tr key={w.week}>
                      <td className="py-3">
                        <div className="font-medium text-foreground">{w.week}</div>
                        <div className="text-xs text-muted">{w.bookings} bookings</div>
                      </td>
                      <td className="py-3 text-right font-medium text-foreground">{formatCurrency(w.gross_income)}</td>
                      <td className="py-3 text-right font-medium text-red-600">- {formatCurrency(w.bus_owner_payout)}</td>
                      <td className="py-3 text-right font-medium text-blue-700">{formatCurrency(w.admin_service_income)}</td>
                      <td className="py-3 text-right font-medium text-teal-700">{formatCurrency(w.admin_other_income)}</td>
                      <td className="py-3 text-right font-bold text-primary">{formatCurrency(w.admin_profit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {s.weekly_income.map((w) => (
                <div key={w.week} className="bg-slate-50 rounded-xl p-4 border border-border">
                  <div className="text-xs text-muted font-semibold uppercase mb-2">{w.week}</div>
                  <div className="text-xl font-bold text-foreground">{formatCurrency(w.total)}</div>
                  <div className="text-xs text-muted mt-0.5">{w.bookings} bookings</div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Bus Owner Balance Sheets */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">Bus Owner Balance Sheets</h3>
        </CardHeader>
        <CardBody className="space-y-6">
          {!s.bus_owners || s.bus_owners.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted mx-auto mb-3" />
              <p className="text-muted text-sm">No bus owners registered yet</p>
              <p className="text-xs text-muted mt-1">
                Register a bus owner from the <a href="/admin/buses" className="text-primary hover:underline">All Buses</a> page
              </p>
            </div>
          ) : (
            s.bus_owners.map((owner) => (
              <div key={owner.id} className="border border-border rounded-xl overflow-hidden">
                {/* Owner header */}
                <button
                  onClick={() => setActiveOwner(activeOwner === owner.id ? null : owner.id)}
                  className="w-full flex items-center justify-between px-5 py-4 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center font-bold">
                      {(owner.service_name || owner.name).charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-foreground">{owner.service_name || owner.name}</div>
                      <div className="text-xs text-muted">{owner.email}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-primary">{formatCurrency(owner.net_earnings)}</div>
                    <div className="text-xs text-muted">owner income</div>
                  </div>
                </button>

                {/* Expanded details */}
                {activeOwner === owner.id && (
                  <div className="p-5 space-y-5">
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-3 bg-slate-50 rounded-xl">
                        <div className="text-xl font-bold text-foreground">{owner.total_buses}</div>
                        <div className="text-xs text-muted">Buses</div>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-xl">
                        <div className="text-xl font-bold text-foreground">{owner.total_trips}</div>
                        <div className="text-xs text-muted">Trips</div>
                      </div>
                      <div className="text-center p-3 bg-slate-50 rounded-xl">
                        <div className="text-xl font-bold text-foreground">{owner.total_bookings}</div>
                        <div className="text-xs text-muted">Bookings</div>
                      </div>
                    </div>

                    {/* Earnings breakdown */}
                    <div className="border border-border rounded-xl overflow-hidden text-sm">
                      <div className="flex justify-between px-4 py-3 bg-slate-50 font-semibold text-foreground">
                        <span>Gross Collected (Customer)</span>
                        <span>{formatCurrency(owner.gross_income ?? owner.total_revenue)}</span>
                      </div>
                      <div className="flex justify-between px-4 py-3 text-red-600 border-t border-border">
                        <span>Admin Profit Share (10% + 6%)</span>
                        <span>− {formatCurrency(owner.platform_fee)}</span>
                      </div>
                      <div className="flex justify-between px-4 py-3 font-bold text-primary border-t border-border bg-primary/5">
                        <span>Owner Income (Base + 10%)</span>
                        <span>{formatCurrency(owner.net_earnings)}</span>
                      </div>
                    </div>

                    {/* Mini chart */}
                    <div>
                      <h4 className="text-xs font-semibold text-muted uppercase mb-3">
                        Monthly Revenue
                      </h4>
                      <div className="grid grid-cols-4 gap-2">
                        {owner.monthly_income.slice(-4).map((m) => (
                          <div key={m.month} className="text-center">
                            <div className="h-16 flex items-end justify-center mb-1">
                              <div
                                className="w-8 bg-primary/20 rounded-t-lg"
                                style={{
                                  height: `${Math.round(
                                    (m.total / Math.max(...owner.monthly_income.map((x) => x.total))) * 60
                                  )}px`,
                                }}
                              />
                            </div>
                            <div className="text-[10px] font-semibold text-foreground">
                              {m.month}
                            </div>
                            <div className="text-[9px] text-muted">
                              {m.bookings} bkgs
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </CardBody>
      </Card>

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">Recent Bookings</h3>
        </CardHeader>
        <CardBody>
          <BookingsTable bookings={s.recent_bookings} showPassenger />
        </CardBody>
      </Card>
    </div>
  );
}
