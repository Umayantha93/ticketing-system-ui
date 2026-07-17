'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Loader2, Building2, Bus as BusIcon, TrendingUp, DollarSign } from 'lucide-react';
import type { BusOwnerBalance } from '@/types';
import { formatCurrency } from '@/lib/utils';

export default function AdminOwnersPage() {
  const [owners, setOwners] = useState<BusOwnerBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOwner, setSelectedOwner] = useState<BusOwnerBalance | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchOwners = async () => {
      try {
        const response = await adminApi.getStats();
        console.log('Admin Stats Response:', response.data);
        console.log('Bus Owners:', response.data.bus_owners);

        if (mounted) {
          setOwners(response.data.bus_owners || []);
        }
      } catch (error) {
        console.error('Failed to load bus owners:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchOwners();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Bus Owners</h1>
          <p className="text-sm text-muted">
            View all registered bus owners ({owners.length})
          </p>
        </div>
      </div>

      {/* Owners List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {owners.map((owner) => (
          <Card key={owner.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-foreground text-lg">
                    {owner.service_name || owner.name}
                  </h3>
                  <p className="text-sm text-muted">{owner.email}</p>
                  {owner.service_name && (
                    <p className="text-xs text-muted mt-1">Owner: {owner.name}</p>
                  )}
                </div>
                <div className="bg-primary/10 rounded-full p-2">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <BusIcon className="h-4 w-4 text-primary" />
                    <div>
                      <div className="text-xs text-muted">Buses</div>
                      <div className="font-semibold text-foreground">
                        {owner.total_buses}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <div>
                      <div className="text-xs text-muted">Trips</div>
                      <div className="font-semibold text-foreground">
                        {owner.total_trips}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-secondary" />
                    <div>
                      <div className="text-xs text-muted">Bookings</div>
                      <div className="font-semibold text-foreground">
                        {owner.total_bookings}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <div>
                      <div className="text-xs text-muted">Revenue</div>
                      <div className="font-semibold text-foreground">
                        {formatCurrency(owner.total_revenue)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Financial Breakdown */}
                <div className="border-t border-border pt-3 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Gross Collected (Customer)</span>
                    <span className="font-medium text-foreground">
                      {formatCurrency(owner.gross_income ?? owner.total_revenue)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Admin Profit Share (10% + 6%)</span>
                    <span className="font-medium text-red-600">
                      - {formatCurrency(owner.platform_fee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold border-t border-border pt-1">
                    <span className="text-foreground">Owner Income (Base + 10%)</span>
                    <span className="text-green-600">
                      {formatCurrency(owner.net_earnings)}
                    </span>
                  </div>
                </div>

                {/* View Details Button */}
                <button
                  onClick={() => setSelectedOwner(owner)}
                  className="w-full mt-2 px-4 py-2 bg-slate-100 text-foreground rounded-lg hover:bg-slate-200 transition-colors text-sm font-medium"
                >
                  View Detailed Stats
                </button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* No owners message */}
      {owners.length === 0 && (
        <Card>
          <CardBody>
            <div className="text-center py-12">
              <Building2 className="h-12 w-12 text-muted mx-auto mb-3" />
              <p className="text-muted text-sm">No bus owners found</p>
              <p className="text-xs text-muted mt-2">
                Check the browser console for API response details
              </p>
              <p className="text-xs text-muted mt-1">
                Or register a new bus owner from <a href="/admin/buses" className="text-primary hover:underline">All Buses</a> page
              </p>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Detail Modal */}
      {selectedOwner && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedOwner(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  {selectedOwner.service_name || selectedOwner.name}
                </h2>
                <p className="text-sm text-muted">{selectedOwner.email}</p>
                {selectedOwner.service_name && (
                  <p className="text-xs text-muted mt-1">Owner: {selectedOwner.name}</p>
                )}
              </div>
              <button
                onClick={() => setSelectedOwner(null)}
                className="text-muted hover:text-foreground"
              >
                ✕
              </button>
            </div>

            {/* Income Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Weekly Income */}
              <div>
                <h3 className="font-semibold text-foreground mb-3">
                  Weekly Income (Last 4 Weeks)
                </h3>
                <div className="space-y-2">
                  {selectedOwner.weekly_income?.map((w) => (
                    <div
                      key={w.week}
                      className="flex justify-between items-center p-3 bg-slate-50 rounded-lg"
                    >
                      <div>
                        <div className="font-medium text-foreground">{w.week}</div>
                        <div className="text-xs text-muted">{w.bookings} bookings</div>
                      </div>
                      <div className="font-semibold text-primary">
                        {formatCurrency(w.total)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Monthly Income */}
              <div>
                <h3 className="font-semibold text-foreground mb-3">
                  Monthly Income (Last 6 Months)
                </h3>
                <div className="space-y-2">
                  {selectedOwner.monthly_income?.map((m) => (
                    <div
                      key={m.month}
                      className="flex justify-between items-center p-3 bg-slate-50 rounded-lg"
                    >
                      <div>
                        <div className="font-medium text-foreground">{m.month}</div>
                        <div className="text-xs text-muted">{m.bookings} bookings</div>
                      </div>
                      <div className="font-semibold text-primary">
                        {formatCurrency(m.total)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
