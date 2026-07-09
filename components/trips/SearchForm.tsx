'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { MapPin, Calendar, Search, ArrowRightLeft } from 'lucide-react';
import Button from '@/components/ui/Button';
import { format } from 'date-fns';

const schema = z.object({
  origin: z.enum(['Colombo', 'Kandy'], { message: 'Select origin' }),
  destination: z.enum(['Colombo', 'Kandy'], { message: 'Select destination' }),
  date: z.string().min(1, 'Select a date'),
}).refine((d) => d.origin !== d.destination, {
  message: 'Origin and destination must be different',
  path: ['destination'],
});

type FormValues = z.infer<typeof schema>;

interface SearchFormProps {
  large?: boolean;
  defaultValues?: Partial<FormValues>;
}

export default function SearchForm({ large, defaultValues }: SearchFormProps) {
  const router = useRouter();
  const [today, setToday] = useState('');
  const isLarge = Boolean(large);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues ?? { origin: 'Kandy', destination: 'Colombo', date: '' },
  });

  useEffect(() => {
    const currentDate = format(new Date(), 'yyyy-MM-dd');
    setToday(currentDate);
    if (!defaultValues?.date) {
      setValue('date', currentDate);
    }
  }, [defaultValues?.date, setValue]);

  const origin = watch('origin');
  const destination = watch('destination');

  const swapRoutes = () => {
    const curr = origin;
    setValue('origin', destination as 'Colombo' | 'Kandy');
    setValue('destination', curr as 'Colombo' | 'Kandy');
  };

  const onSubmit = (data: FormValues) => {
    router.push(
      `/trips?origin=${data.origin}&destination=${data.destination}&date=${data.date}`
    );
  };

  const selectCls = `w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-foreground outline-none 
    focus:border-primary focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer
    ${large ? 'py-3 text-base' : ''}`;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`bg-white rounded-2xl shadow-lg border border-border p-5 ${large ? 'p-6' : ''}`}
    >
      <div className={`grid gap-4 ${large ? 'sm:grid-cols-12' : 'sm:grid-cols-3'}`}>
        {/* Origin */}
        <div className={`flex flex-col gap-1.5 ${isLarge ? 'sm:col-span-3' : ''}`}>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" /> From
          </label>
          <div className="relative">
            <select {...register('origin')} className={selectCls}>
              <option value="Kandy">Kandy</option>
              <option value="Colombo">Colombo</option>
            </select>
          </div>
          {errors.origin && (
            <p className="text-xs text-red-500">{errors.origin.message}</p>
          )}
        </div>

        {/* Swap button + Destination */}
        <div className={`flex flex-col gap-1.5 ${isLarge ? 'sm:col-span-4' : ''}`}>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-secondary" /> To
          </label>
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={swapRoutes}
              className="shrink-0 bg-slate-100 hover:bg-primary/10 border border-border rounded-xl p-2 transition-colors"
              title="Swap routes"
            >
              <ArrowRightLeft className="h-4 w-4 text-primary" />
            </button>
            <select {...register('destination')} className={`${selectCls} flex-1`}>
              <option value="Colombo">Colombo</option>
              <option value="Kandy">Kandy</option>
            </select>
          </div>
          {errors.destination && (
            <p className="text-xs text-red-500">{errors.destination.message}</p>
          )}
        </div>

        {/* Date */}
        <div className={`flex flex-col gap-1.5 ${isLarge ? 'sm:col-span-3' : ''}`}>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-primary" /> Date
          </label>
          <input
            type="date"
            min={today}
            {...register('date')}
            className={selectCls}
          />
          {errors.date && (
            <p className="text-xs text-red-500">{errors.date.message}</p>
          )}
        </div>

        {/* Search button */}
        <div className={`flex flex-col justify-end ${isLarge ? 'sm:col-span-2' : 'sm:col-span-3'}`}>
          <Button type="submit" size={isLarge ? 'md' : 'md'} className={isLarge ? 'w-full px-4' : 'w-full'}>
            <Search className="h-4 w-4" />
            Search Trips
          </Button>
        </div>
      </div>
    </form>
  );
}
