'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CreditCard, Lock, Calendar, User } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { formatCurrency } from '@/lib/utils';
import type { TripSeat } from '@/types';

const schema = z.object({
  card_number: z
    .string()
    .min(16, 'Enter a valid 16-digit card number')
    .max(19)
    .regex(/^[\d\s]+$/, 'Card number must contain only digits'),
  card_holder: z.string().min(3, 'Enter the cardholder name'),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Format: MM/YY'),
  cvv: z
    .string()
    .min(3, 'Enter 3-digit CVV')
    .max(4)
    .regex(/^\d+$/, 'CVV must be numeric'),
});

type FormValues = z.infer<typeof schema>;

interface PaymentFormProps {
  selectedSeats: TripSeat[];
  totalAmount: number;
  onPay: () => Promise<void>;
  onCancel: () => void;
}

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, '')
    .replace(/(.{4})/g, '$1 ')
    .trim()
    .slice(0, 19);
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 2) return digits;
  return digits.slice(0, 2) + '/' + digits.slice(2, 4);
}

export default function PaymentForm({
  selectedSeats,
  totalAmount,
  onPay,
  onCancel,
}: PaymentFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const cardNum = watch('card_number') ?? '';

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    try {
      // Form data is validated by zod schema
      await onPay();
    } catch (error) {
      console.error('Payment failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-border shadow-xl max-w-md w-full mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary-light px-6 py-5 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 rounded-xl p-2">
            <Lock className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-white font-bold text-lg">Secure Payment</h2>
            <p className="text-white/70 text-xs">256-bit SSL encrypted</p>
          </div>
        </div>
      </div>

      {/* Credit card preview */}
      <div className="px-6 pt-6">
        <div className="relative h-44 bg-gradient-to-br from-primary to-primary-light rounded-2xl p-5 shadow-lg overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-10 translate-x-10" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-10 -translate-x-10" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex justify-between items-start">
              <div className="text-white/60 text-xs font-semibold uppercase tracking-wider">
                Lanka Express Card
              </div>
              <CreditCard className="h-7 w-7 text-white/70" />
            </div>
            <div className="text-white font-mono text-lg tracking-widest">
              {cardNum || '•••• •••• •••• ••••'}
            </div>
            <div className="flex justify-between items-end">
              <div>
                <div className="text-white/50 text-[10px] uppercase">Card Holder</div>
                <div className="text-white font-semibold text-sm">
                  {watch('card_holder') || 'FULL NAME'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-white/50 text-[10px] uppercase">Expires</div>
                <div className="text-white font-semibold text-sm">
                  {watch('expiry') || 'MM/YY'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="px-6 pb-6 pt-5 space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground/80 block mb-1.5">
            Card Number
          </label>
          <div className="relative">
            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              {...register('card_number')}
              onChange={(e) =>
                setValue('card_number', formatCardNumber(e.target.value))
              }
              placeholder="1234 5678 9012 3456"
              maxLength={19}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          {errors.card_number && (
            <p className="text-xs text-red-500 mt-1">{errors.card_number.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium text-foreground/80 block mb-1.5">
            Cardholder Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              {...register('card_holder')}
              placeholder="As printed on card"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          {errors.card_holder && (
            <p className="text-xs text-red-500 mt-1">{errors.card_holder.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium text-foreground/80 block mb-1.5">
              Expiry
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                {...register('expiry')}
                onChange={(e) =>
                  setValue('expiry', formatExpiry(e.target.value))
                }
                placeholder="MM/YY"
                maxLength={5}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            {errors.expiry && (
              <p className="text-xs text-red-500 mt-1">{errors.expiry.message}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-foreground/80 block mb-1.5">
              CVV
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                {...register('cvv')}
                type="password"
                placeholder="•••"
                maxLength={4}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            {errors.cvv && (
              <p className="text-xs text-red-500 mt-1">{errors.cvv.message}</p>
            )}
          </div>
        </div>

        {/* Order summary */}
        <div className="bg-slate-50 rounded-xl p-3 border border-border">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted">{selectedSeats.length} seat(s)</span>
            <span className="font-semibold">{selectedSeats.map(s => s.seat_number).join(', ')}</span>
          </div>
          <div className="flex justify-between font-bold text-primary text-base">
            <span>Total to pay</span>
            <span>{formatCurrency(totalAmount)}</span>
          </div>
        </div>

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-muted hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <Button type="submit" loading={loading} className="flex-1" size="lg">
            <Lock className="h-4 w-4" />
            Pay {formatCurrency(totalAmount)}
          </Button>
        </div>
      </form>
    </div>
  );
}
