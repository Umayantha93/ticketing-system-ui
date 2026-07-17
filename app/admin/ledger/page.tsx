'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi } from '@/lib/api';
import type { AdminLedgerResponse } from '@/types';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils';
import { CalendarDays, Loader2, RefreshCw } from 'lucide-react';
import Button from '@/components/ui/Button';

type LedgerPeriod = 'weekly' | 'monthly';

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toMonthInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function getCurrentWeekRange(): { startDate: string; endDate: string } {
  const today = new Date();
  const day = today.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;

  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return {
    startDate: toDateInputValue(monday),
    endDate: toDateInputValue(sunday),
  };
}

function getCurrentMonthRange(): { monthValue: string; startDate: string; endDate: string } {
  const today = new Date();
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const last = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  return {
    monthValue: toMonthInputValue(today),
    startDate: toDateInputValue(first),
    endDate: toDateInputValue(last),
  };
}

export default function AdminLedgerPage() {
  const weekRange = useMemo(() => getCurrentWeekRange(), []);
  const monthRange = useMemo(() => getCurrentMonthRange(), []);

  const [period, setPeriod] = useState<LedgerPeriod>('weekly');
  const [weekStartDate, setWeekStartDate] = useState(weekRange.startDate);
  const [weekEndDate, setWeekEndDate] = useState(weekRange.endDate);
  const [monthValue, setMonthValue] = useState(monthRange.monthValue);

  const [ledger, setLedger] = useState<AdminLedgerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestLedger = useCallback(async () => {
    const params =
      period === 'weekly'
        ? { period, start_date: weekStartDate, end_date: weekEndDate }
        : { period, month: monthValue };

    const response = await adminApi.getLedger(params);
    return response.data;
  }, [period, weekStartDate, weekEndDate, monthValue]);

  const loadLedger = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await requestLedger();
      setLedger(data);
    } catch {
      setError('Failed to load ledger data. Please try again.');
      setLedger(null);
    } finally {
      setLoading(false);
    }
  }, [requestLedger]);

  useEffect(() => {
    let mounted = true;

    const loadLedgerForFilters = async () => {
      try {
        const data = await requestLedger();
        if (mounted) {
          setLedger(data);
          setError(null);
        }
      } catch {
        if (mounted) {
          setError('Failed to load ledger data. Please try again.');
          setLedger(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadLedgerForFilters();

    return () => {
      mounted = false;
    };
  }, [requestLedger]);

  const tableHeading = period === 'weekly' ? 'Day' : 'Month';

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#0f172a] to-primary rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <CalendarDays className="h-6 w-6 text-red-400" />
          <h2 className="text-xl font-bold">Payment Ledger</h2>
        </div>
        <p className="text-white/70 text-sm">
          Every booking payment is tracked here with gross, owner payout, admin 10%, admin 6%, and profit.
        </p>
      </div>

      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">Filters</h3>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-xs text-muted font-semibold uppercase mb-2">View</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as LedgerPeriod)}
                className="w-full rounded-lg border border-border px-3 py-2 text-sm bg-white"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            {period === 'weekly' ? (
              <>
                <div>
                  <label className="block text-xs text-muted font-semibold uppercase mb-2">Start Date</label>
                  <input
                    type="date"
                    value={weekStartDate}
                    onChange={(e) => setWeekStartDate(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted font-semibold uppercase mb-2">End Date</label>
                  <input
                    type="date"
                    value={weekEndDate}
                    onChange={(e) => setWeekEndDate(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2 text-sm bg-white"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-xs text-muted font-semibold uppercase mb-2">Month</label>
                <input
                  type="month"
                  value={monthValue}
                  onChange={(e) => setMonthValue(e.target.value)}
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm bg-white"
                />
              </div>
            )}

            <div>
              <Button onClick={loadLedger} className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                Refresh
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {error && (
        <Card>
          <CardBody>
            <p className="text-sm text-red-600">{error}</p>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">Ledger Table</h3>
          {ledger && (
            <p className="text-xs text-muted mt-1">
              Showing {ledger.period} data from {ledger.start_date} to {ledger.end_date}
            </p>
          )}
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">{tableHeading}</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Number of Bookings</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Gross</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Owner Payout</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Admin (10%)</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Expenses (6%)</th>
                    <th className="pb-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {ledger?.rows.length ? (
                    ledger.rows.map((row) => (
                      <tr key={row.label}>
                        <td className="py-3 font-medium text-foreground capitalize">{row.label}</td>
                        <td className="py-3 text-right">{row.bookings}</td>
                        <td className="py-3 text-right">{formatCurrency(row.gross_amount)}</td>
                        <td className="py-3 text-right text-red-600">- {formatCurrency(row.owner_payout_amount)}</td>
                        <td className="py-3 text-right text-blue-700">{formatCurrency(row.admin_service_amount)}</td>
                        <td className="py-3 text-right text-teal-700">{formatCurrency(row.admin_other_amount)}</td>
                        <td className="py-3 text-right font-semibold text-primary">{formatCurrency(row.admin_profit_amount)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-muted">No payments found for the selected range.</td>
                    </tr>
                  )}
                </tbody>
                {!!ledger && (
                  <tfoot>
                    <tr className="border-t border-border bg-slate-50">
                      <td className="py-3 font-bold text-foreground">Total</td>
                      <td className="py-3 text-right font-bold">{ledger.summary.total_bookings}</td>
                      <td className="py-3 text-right font-bold">{formatCurrency(ledger.summary.gross_amount)}</td>
                      <td className="py-3 text-right font-bold text-red-600">- {formatCurrency(ledger.summary.owner_payout_amount)}</td>
                      <td className="py-3 text-right font-bold text-blue-700">{formatCurrency(ledger.summary.admin_service_amount)}</td>
                      <td className="py-3 text-right font-bold text-teal-700">{formatCurrency(ledger.summary.admin_other_amount)}</td>
                      <td className="py-3 text-right font-bold text-primary">{formatCurrency(ledger.summary.admin_profit_amount)}</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
