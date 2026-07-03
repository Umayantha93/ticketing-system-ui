'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';
import type { MonthlyIncome } from '@/types';

interface RevenueChartProps {
  data: MonthlyIncome[];
  title?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const customTooltipFormatter = (value: any, name: any): [string, string] => {
  const numVal = typeof value === 'number' ? value : 0;
  if (name === 'total') return [formatCurrency(numVal), 'Revenue'];
  if (name === 'bookings') return [String(numVal), 'Bookings'];
  return [String(value), String(name)];
};

export default function RevenueChart({ data, title = 'Monthly Revenue' }: RevenueChartProps) {
  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
      <h3 className="font-semibold text-foreground mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1e3a5f" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#1e3a5f" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f97316" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="revenue"
            tick={{ fontSize: 11, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `Rs.${(v / 1000).toFixed(0)}k`}
          />
          <YAxis
            yAxisId="bookings"
            orientation="right"
            tick={{ fontSize: 11, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={customTooltipFormatter}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              fontSize: 12,
            }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(val) => (val === 'total' ? 'Revenue' : 'Bookings')}
            wrapperStyle={{ fontSize: 12 }}
          />
          <Area
            yAxisId="revenue"
            type="monotone"
            dataKey="total"
            stroke="#1e3a5f"
            strokeWidth={2}
            fill="url(#colorRevenue)"
          />
          <Area
            yAxisId="bookings"
            type="monotone"
            dataKey="bookings"
            stroke="#f97316"
            strokeWidth={2}
            fill="url(#colorBookings)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
