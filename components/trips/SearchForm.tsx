'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useMemo, useRef } from 'react';
import { MapPin, Calendar, Search, ArrowRightLeft, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import { format } from 'date-fns';

type LocationOption = {
  value: string;
  cityEn: string;
  citySi: string;
  cityTa: string;
  districtEn: string;
  districtSi: string;
  districtTa: string;
  provinceEn: string;
};

const LOCATION_OPTIONS: LocationOption[] = [
  {
    value: 'Kandy',
    cityEn: 'Kandy',
    citySi: 'මහනුවර',
    cityTa: 'கண்டி',
    districtEn: 'Kandy',
    districtSi: 'මහනුවර',
    districtTa: 'கண்டி',
    provinceEn: 'Central Province',
  },
  {
    value: 'Pettah Bus Stand',
    cityEn: 'Pettah Bus Stand',
    citySi: 'පිටකොටුව බස් නැවතුම',
    cityTa: 'பெட்டா பேருந்து நிலையம்',
    districtEn: 'Colombo',
    districtSi: 'කොළඹ',
    districtTa: 'கொழும்பு',
    provinceEn: 'Western Province',
  },
  {
    value: 'Kurunagala',
    cityEn: 'Kurunagala',
    citySi: 'කුරුණාගල',
    cityTa: 'குருணாகல',
    districtEn: 'Kurunagala',
    districtSi: 'කුරුණාගල',
    districtTa: 'குருணாகல',
    provinceEn: 'North Western Province',
  },
  {
    value: 'Matale',
    cityEn: 'Matale',
    citySi: 'මාතලේ',
    cityTa: 'மாத்தளை',
    districtEn: 'Matale',
    districtSi: 'මාතලේ',
    districtTa: 'மாத்தளை',
    provinceEn: 'Central Province',
  },
  {
    value: 'Nuwaraeliya',
    cityEn: 'Nuwaraeliya',
    citySi: 'නුවරඑළිය',
    cityTa: 'நுவரெலியா',
    districtEn: 'Nuwaraeliya',
    districtSi: 'නුවරඑළිය',
    districtTa: 'நுவரெலியா',
    provinceEn: 'Central Province',
  },
];

const normalizeLocationValue = (value: string) =>
  ({
    Colombo: 'Pettah Bus Stand',
    'Kurunegala': 'Kurunagala',
    'Nuwara Eliya': 'Nuwaraeliya',
  }[value] ?? value);

const normalizeSearchQuery = (value: string) =>
  value.replace(/\s*\([^)]*\)\s*/g, ' ').trim().toLowerCase();

const findLocationByValue = (value: string) =>
  LOCATION_OPTIONS.find((option) => option.value === normalizeLocationValue(value));

const getLocationDisplayText = (option: LocationOption) =>
  `${option.cityEn} (${option.districtEn})`;

const schema = z.object({
  origin: z.string().refine((value) => LOCATION_OPTIONS.some((option) => option.value === normalizeLocationValue(value)), {
    message: 'Select origin from the list',
  }),
  destination: z.string().refine((value) => LOCATION_OPTIONS.some((option) => option.value === normalizeLocationValue(value)), {
    message: 'Select destination from the list',
  }),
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
  const [originQuery, setOriginQuery] = useState('');
  const [destinationQuery, setDestinationQuery] = useState('');
  const [activeField, setActiveField] = useState<'origin' | 'destination' | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const isLarge = Boolean(large);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      origin: normalizeLocationValue(defaultValues?.origin ?? 'Kandy'),
      destination: normalizeLocationValue(defaultValues?.destination ?? 'Pettah Bus Stand'),
      date: defaultValues?.date ?? '',
    },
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

  useEffect(() => {
    const initialOrigin = findLocationByValue(normalizeLocationValue(origin));
    const initialDestination = findLocationByValue(normalizeLocationValue(destination));

    if (initialOrigin) {
      setOriginQuery(getLocationDisplayText(initialOrigin));
    }

    if (initialDestination) {
      setDestinationQuery(getLocationDisplayText(initialDestination));
    }
  }, [destination, origin]);

  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setActiveField(null);
      }
    };

    document.addEventListener('mousedown', onDocumentClick);
    return () => {
      document.removeEventListener('mousedown', onDocumentClick);
    };
  }, []);

  const originResults = useMemo(() => {
    const query = normalizeSearchQuery(originQuery);
    if (!query) {
      return LOCATION_OPTIONS;
    }

    return LOCATION_OPTIONS.filter((option) => {
      const searchTargets = [
        option.cityEn,
        option.citySi,
        option.cityTa,
        option.districtEn,
        option.districtSi,
        option.districtTa,
        option.provinceEn,
      ];

      return searchTargets.some((target) => target.toLowerCase().includes(query));
    });
  }, [originQuery]);

  const destinationResults = useMemo(() => {
    const query = normalizeSearchQuery(destinationQuery);
    if (!query) {
      return LOCATION_OPTIONS;
    }

    return LOCATION_OPTIONS.filter((option) => {
      const searchTargets = [
        option.cityEn,
        option.citySi,
        option.cityTa,
        option.districtEn,
        option.districtSi,
        option.districtTa,
        option.provinceEn,
      ];

      return searchTargets.some((target) => target.toLowerCase().includes(query));
    });
  }, [destinationQuery]);

  const swapRoutes = () => {
    const currentOrigin = origin;
    const currentDestination = destination;

    const nextOrigin = findLocationByValue(normalizeLocationValue(currentDestination));
    const nextDestination = findLocationByValue(normalizeLocationValue(currentOrigin));

    setValue('origin', normalizeLocationValue(currentDestination), { shouldValidate: true, shouldDirty: true });
    setValue('destination', normalizeLocationValue(currentOrigin), { shouldValidate: true, shouldDirty: true });
    setOriginQuery(
      nextOrigin ? getLocationDisplayText(nextOrigin) : normalizeLocationValue(currentDestination)
    );
    setDestinationQuery(
      nextDestination ? getLocationDisplayText(nextDestination) : normalizeLocationValue(currentOrigin)
    );
  };

  const selectLocation = (field: 'origin' | 'destination', option: LocationOption) => {
    setValue(field, option.value, { shouldValidate: true, shouldDirty: true });

    if (field === 'origin') {
      setOriginQuery(getLocationDisplayText(option));
    } else {
      setDestinationQuery(getLocationDisplayText(option));
    }

    setActiveField(null);
  };

  const onSubmit = (data: FormValues) => {
    router.push(
      `/trips?origin=${data.origin}&destination=${data.destination}&date=${data.date}`
    );
  };

  const inputCls = `w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-foreground outline-none
    focus:border-primary focus:ring-2 focus:ring-primary/20 ${large ? 'py-3 text-base' : ''}`;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`relative z-40 overflow-visible bg-white rounded-2xl shadow-lg border border-border p-5 ${large ? 'p-6' : ''}`}
      ref={rootRef}
    >
      <div className={`grid gap-4 ${large ? 'sm:grid-cols-12' : 'sm:grid-cols-3'}`}>
        {/* Origin */}
        <div className={`flex flex-col gap-1.5 ${isLarge ? 'sm:col-span-3' : ''}`}>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" /> From
          </label>
          <div className="relative">
            <input
              value={originQuery}
              onChange={(event) => {
                setOriginQuery(event.target.value);
                setActiveField('origin');
              }}
              onFocus={() => setActiveField('origin')}
              placeholder="Type city or direction"
              className={`${inputCls} pr-11`}
            />
            {originQuery ? (
              <button
                type="button"
                onClick={() => {
                  setOriginQuery('');
                  setValue('origin', '', { shouldValidate: true, shouldDirty: true });
                  setActiveField('origin');
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition-colors hover:bg-slate-100 hover:text-foreground"
                aria-label="Clear origin"
                title="Clear origin"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
            {activeField === 'origin' ? (
              <div className="absolute top-[calc(100%+8px)] left-0 right-0 z-[80] overflow-hidden rounded-xl border border-white/20 bg-[#090d16] shadow-2xl">
                <div className="max-h-72 overflow-y-auto">
                  {originResults.map((option) => (
                    <button
                      key={`origin-${option.value}`}
                      type="button"
                      className={`w-full border-b border-white/10 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-700/70 ${
                        origin === option.value ? 'bg-slate-600/70' : ''
                      }`}
                      onClick={() => selectLocation('origin', option)}
                    >
                      <div className="text-lg font-semibold leading-tight text-white">
                        {option.cityEn} <span className="text-sm font-medium text-white/70">({option.districtEn})</span>
                      </div>
                      <div className="text-sm text-slate-300">
                        {option.provinceEn}, Sri Lanka
                      </div>
                      <div className="text-sm text-slate-400">
                        {option.citySi}, {option.cityTa}
                      </div>
                    </button>
                  ))}
                  {originResults.length === 0 ? (
                    <div className="px-3.5 py-3 text-sm text-slate-300">No matches found</div>
                  ) : null}
                </div>
              </div>
            ) : null}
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
            <div className="relative flex-1">
              <input
                value={destinationQuery}
                onChange={(event) => {
                  setDestinationQuery(event.target.value);
                  setActiveField('destination');
                }}
                onFocus={() => setActiveField('destination')}
                placeholder="Type destination"
                className={`${inputCls} pr-11`}
              />
              {destinationQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setDestinationQuery('');
                    setValue('destination', '', { shouldValidate: true, shouldDirty: true });
                    setActiveField('destination');
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition-colors hover:bg-slate-100 hover:text-foreground"
                  aria-label="Clear destination"
                  title="Clear destination"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
              {activeField === 'destination' ? (
                <div className="absolute top-[calc(100%+8px)] left-0 right-0 z-[80] overflow-hidden rounded-xl border border-white/20 bg-[#090d16] shadow-2xl">
                  <div className="max-h-72 overflow-y-auto">
                    {destinationResults.map((option) => (
                      <button
                        key={`destination-${option.value}`}
                        type="button"
                        className={`w-full border-b border-white/10 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-700/70 ${
                          destination === option.value ? 'bg-slate-600/70' : ''
                        }`}
                        onClick={() => selectLocation('destination', option)}
                      >
                        <div className="text-lg font-semibold leading-tight text-white">
                          {option.cityEn} <span className="text-sm font-medium text-white/70">({option.districtEn})</span>
                        </div>
                        <div className="text-sm text-slate-300">
                          {option.provinceEn}, Sri Lanka
                        </div>
                        <div className="text-sm text-slate-400">
                          {option.citySi}, {option.cityTa}
                        </div>
                      </button>
                    ))}
                    {destinationResults.length === 0 ? (
                      <div className="px-3.5 py-3 text-sm text-slate-300">No matches found</div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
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
            className={inputCls}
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
