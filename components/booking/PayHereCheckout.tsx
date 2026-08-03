'use client';

import { useState } from 'react';
import { CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import Button from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils';
import type { TripSeat } from '@/types';
import type { PayHereCheckoutFields } from '@/types';

interface PayHereCheckoutProps {
  selectedSeats: TripSeat[];
  totalAmount: number;
  onStartCheckout: () => Promise<PayHereCheckoutFields>;
  onCancel: () => void;
}

/**
 * Submits a standard PayHere Checkout HTML form (redirect IPG).
 * Hash & merchant secret never leave the Laravel API.
 */
export default function PayHereCheckout({
  selectedSeats,
  totalAmount,
  onStartCheckout,
  onCancel,
}: PayHereCheckoutProps) {
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    setLoading(true);
    try {
      const payhere = await onStartCheckout();

      if (typeof window !== 'undefined') {
        sessionStorage.setItem(
          'payhere_pending_order',
          JSON.stringify({
            order_id: payhere.order_id,
            amount: payhere.amount,
            started_at: Date.now(),
          })
        );
      }

      const form = document.createElement('form');
      form.method = 'POST';
      form.action = payhere.checkout_url;
      form.style.display = 'none';

      const fields: Record<string, string> = {
        merchant_id: payhere.merchant_id,
        return_url: payhere.return_url,
        cancel_url: payhere.cancel_url,
        notify_url: payhere.notify_url,
        order_id: payhere.order_id,
        items: payhere.items,
        currency: payhere.currency,
        amount: payhere.amount,
        first_name: payhere.first_name,
        last_name: payhere.last_name,
        email: payhere.email,
        phone: payhere.phone,
        address: payhere.address,
        city: payhere.city,
        country: payhere.country,
        hash: payhere.hash,
        custom_1: payhere.custom_1 ?? '',
        custom_2: payhere.custom_2 ?? '',
      };

      Object.entries(fields).forEach(([name, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        input.value = value;
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
    } catch (error: unknown) {
      console.error('PayHere checkout failed:', error);
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Unable to start PayHere checkout.';
      toast.error(message);
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-xl max-w-md w-full mx-auto">
      <div className="bg-gradient-to-r from-primary to-primary-light px-6 py-5 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 rounded-xl p-2">
            <Lock className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">Pay with PayHere</h2>
            <p className="text-white/70 text-xs">Secure IPG · Visa / Mastercard / local wallets</p>
          </div>
        </div>
      </div>

      <div className="px-6 pt-6 space-y-4">
        <div className="rounded-2xl border border-border bg-slate-50 p-4 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-accent shrink-0 mt-0.5" />
          <div className="text-sm text-foreground/80">
            You will be redirected to PayHere to complete payment. Seats stay reserved for a short
            time until payment is confirmed.
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-3 border border-border">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted">{selectedSeats.length} seat(s)</span>
            <span className="font-semibold">
              {selectedSeats.map((s) => s.seat_number).join(', ')}
            </span>
          </div>
          <div className="flex justify-between font-bold text-primary text-base">
            <span>Total to pay</span>
            <span>{formatCurrency(totalAmount)}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-muted pb-1">
          <CreditCard className="h-3.5 w-3.5" />
          Powered by PayHere
        </div>
      </div>

      <div className="px-6 pb-6 flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-muted hover:bg-slate-50 transition-colors disabled:opacity-60"
        >
          Cancel
        </button>
        <Button type="button" loading={loading} className="flex-1" size="lg" onClick={handlePay}>
          <Lock className="h-4 w-4" />
          Pay {formatCurrency(totalAmount)}
        </Button>
      </div>
    </div>
  );
}
