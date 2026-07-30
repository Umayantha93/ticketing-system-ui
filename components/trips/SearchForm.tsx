'use client';

import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { MapPin, Calendar, Search, ArrowRightLeft, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import { format } from 'date-fns';
import { tripApi } from '@/lib/api';
import type { DestinationLocation } from '@/types';

const schema = z.object({
  origin: z.string().min(1, 'Select origin from the list'),
  destination: z.string().min(1, 'Select destination from the list'),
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

const normalizeSearchQuery = (value: string) =>
  value.replace(/\s*\([^)]*\)\s*/g, ' ').trim().toLowerCase();

const getLocationDisplayText = (location: DestinationLocation) =>
  `${location.name_en} (${location.name_si} / ${location.name_ta})`;

export default function SearchForm({ large, defaultValues }: SearchFormProps) {
  const router = useRouter();
  const today = format(new Date(), 'yyyy-MM-dd');
  const defaultOrigin = defaultValues?.origin ?? 'Kandy';
  const defaultDestination = defaultValues?.destination ?? 'Colombo';
  const defaultDate = defaultValues?.date ?? today;

  const [locations, setLocations] = useState<DestinationLocation[]>([]);
  const [locationsLoading, setLocationsLoading] = useState(true);
  const [locationsError, setLocationsError] = useState(false);
  const [originQuery, setOriginQuery] = useState(defaultOrigin);
  const [destinationQuery, setDestinationQuery] = useState(defaultDestination);
  const [activeField, setActiveField] = useState<'origin' | 'destination' | null>(null);
  const [originActiveIndex, setOriginActiveIndex] = useState(-1);
  const [destinationActiveIndex, setDestinationActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLFormElement | null>(null);
  const originListRef = useRef<HTMLDivElement | null>(null);
  const destinationListRef = useRef<HTMLDivElement | null>(null);
  const isLarge = Boolean(large);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      origin: defaultOrigin,
      destination: defaultDestination,
      date: defaultDate,
    },
  });

  const origin = useWatch({ control, name: 'origin' });
  const destination = useWatch({ control, name: 'destination' });

  useEffect(() => {
    setLocationsLoading(true);
    setLocationsError(false);
    tripApi
      .getLocations()
      .then((response) => {
        setLocations(response.data.locations);
      })
      .catch(() => {
        setLocationsError(true);
      })
      .finally(() => {
        setLocationsLoading(false);
      });
  }, []);

  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setActiveField(null);
        setOriginActiveIndex(-1);
        setDestinationActiveIndex(-1);
      }
    };

    document.addEventListener('mousedown', onDocumentClick);
    return () => {
      document.removeEventListener('mousedown', onDocumentClick);
    };
  }, []);

  const findLocationByName = (name: string) =>
    locations.find((location) => location.name_en === name);

  const filterLocations = useCallback((query: string) => {
    const normalized = normalizeSearchQuery(query);
    if (!normalized) {
      return locations.sort((a, b) => a.name_en.localeCompare(b.name_en));
    }

    return locations.filter((location) => {
      const targets = [
        location.name_en,
        location.name_si,
        location.name_ta,
        location.district_code,
        ...(location.aliases ?? []),
      ];

      return targets.some((target) => target.toLowerCase().includes(normalized));
    }).sort((a, b) => a.name_en.localeCompare(b.name_en));
  }, [locations]);

  const originResults = useMemo(() => filterLocations(originQuery), [originQuery, filterLocations]);
  const destinationResults = useMemo(() => filterLocations(destinationQuery), [destinationQuery, filterLocations]);

  useEffect(() => {
    if (activeField !== 'origin' || originActiveIndex < 0) {
      return;
    }

    const item = originListRef.current?.querySelector<HTMLElement>(`[data-index="${originActiveIndex}"]`);
    item?.scrollIntoView({ block: 'nearest' });
  }, [activeField, originActiveIndex]);

  useEffect(() => {
    if (activeField !== 'destination' || destinationActiveIndex < 0) {
      return;
    }

    const item = destinationListRef.current?.querySelector<HTMLElement>(`[data-index="${destinationActiveIndex}"]`);
    item?.scrollIntoView({ block: 'nearest' });
  }, [activeField, destinationActiveIndex]);

  const swapRoutes = () => {
    const currentOrigin = origin;
    const currentDestination = destination;

    const nextOrigin = findLocationByName(currentDestination);
    const nextDestination = findLocationByName(currentOrigin);

    setValue('origin', currentDestination, { shouldValidate: true, shouldDirty: true });
    setValue('destination', currentOrigin, { shouldValidate: true, shouldDirty: true });
    setOriginQuery(nextOrigin ? getLocationDisplayText(nextOrigin) : currentDestination);
    setDestinationQuery(nextDestination ? getLocationDisplayText(nextDestination) : currentOrigin);
    setOriginActiveIndex(-1);
    setDestinationActiveIndex(-1);
  };

  const selectLocation = (field: 'origin' | 'destination', location: DestinationLocation) => {
    setValue(field, location.name_en, { shouldValidate: true, shouldDirty: true });
    clearErrors(field);

    if (field === 'origin') {
      setOriginQuery(getLocationDisplayText(location));
    } else {
      setDestinationQuery(getLocationDisplayText(location));
    }

    setActiveField(null);
    setOriginActiveIndex(-1);
    setDestinationActiveIndex(-1);
  };

  const handleListNavigation = (
    event: React.KeyboardEvent<HTMLInputElement>,
    field: 'origin' | 'destination'
  ) => {
    const isOrigin = field === 'origin';
    const results = isOrigin ? originResults : destinationResults;
    const activeIndex = isOrigin ? originActiveIndex : destinationActiveIndex;
    const setActiveIndex = isOrigin ? setOriginActiveIndex : setDestinationActiveIndex;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (activeField !== field) {
        setActiveField(field);
        setActiveIndex(results.length > 0 ? 0 : -1);
        return;
      }

      if (results.length > 0) {
        setActiveIndex((activeIndex + 1 + results.length) % results.length);
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (activeField !== field) {
        setActiveField(field);
        setActiveIndex(results.length > 0 ? results.length - 1 : -1);
        return;
      }

      if (results.length > 0) {
        setActiveIndex((activeIndex - 1 + results.length) % results.length);
      }
      return;
    }

    if (event.key === 'Enter' && activeField === field) {
      if (activeIndex >= 0 && activeIndex < results.length) {
        event.preventDefault();
        selectLocation(field, results[activeIndex]);
      }
      return;
    }

    if (event.key === 'Escape' && activeField === field) {
      event.preventDefault();
      setActiveField(null);
    }
  };

  const onSubmit = (data: FormValues) => {
    const originLocation = findLocationByName(data.origin);
    const destinationLocation = findLocationByName(data.destination);

    if (!originLocation) {
      setError('origin', { message: 'Select origin from the list' });
      return;
    }

    if (!destinationLocation) {
      setError('destination', { message: 'Select destination from the list' });
      return;
    }

    if (originLocation.id === destinationLocation.id) {
      setError('destination', { message: 'Origin and destination must be different' });
      return;
    }

    const search = new URLSearchParams({
      origin: originLocation.name_en,
      destination: destinationLocation.name_en,
      date: data.date,
    });

    router.push(`/trips?${search.toString()}`);
  };

  const inputCls = `w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-foreground outline-none
    focus:border-primary focus:ring-2 focus:ring-primary/20 ${large ? 'py-3 text-base' : ''}`;

  const dateInputCls = `${inputCls} min-w-0 max-w-full appearance-none`;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`relative z-40 overflow-visible bg-white rounded-2xl shadow-lg border border-border p-5 ${large ? 'p-6' : ''}`}
      ref={rootRef}
    >
      <div className={`grid gap-4 ${large ? 'sm:grid-cols-12' : 'sm:grid-cols-3'}`}>
        <div className={`min-w-0 flex flex-col gap-1.5 ${isLarge ? 'sm:col-span-3' : ''}`}>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" /> From
          </label>
          <div className="relative">
            <input
              value={originQuery}
              onChange={(event) => {
                setOriginQuery(event.target.value);
                setActiveField('origin');
                setOriginActiveIndex(0);
              }}
              onFocus={() => {
                setActiveField('origin');
                setOriginActiveIndex(originResults.length > 0 ? 0 : -1);
              }}
              onKeyDown={(event) => handleListNavigation(event, 'origin')}
              placeholder="Type city in English/Sinhala/Tamil"
              className={`${inputCls} pr-11`}
            />
            {originQuery ? (
              <button
                type="button"
                onClick={() => {
                  setOriginQuery('');
                  setValue('origin', '', { shouldValidate: true, shouldDirty: true });
                  setActiveField('origin');
                  setOriginActiveIndex(0);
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
                <div className="max-h-72 overflow-y-auto" ref={originListRef}>
                  {locationsLoading ? (
                    <div className="px-3.5 py-3 text-sm text-slate-300">Loading destinations...</div>
                  ) : locationsError ? (
                    <div className="px-3.5 py-3 text-sm text-red-400">Failed to load destinations. Please check your connection.</div>
                  ) : originResults.length === 0 ? (
                    <div className="px-3.5 py-3 text-sm text-slate-300">No matches found</div>
                  ) : originResults.map((location, index) => (
                    <button
                      key={`origin-${location.id}`}
                      type="button"
                      className={`w-full border-b border-white/10 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-700/70 ${
                        originActiveIndex === index || origin === location.name_en ? 'bg-slate-600/70' : ''
                      }`}
                      data-index={index}
                      onClick={() => selectLocation('origin', location)}
                    >
                      <div className="text-lg font-semibold leading-tight text-white">{location.name_en}</div>
                      <div className="text-sm text-slate-300">{location.name_si} / {location.name_ta}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
          {errors.origin && <p className="text-xs text-red-500">{errors.origin.message}</p>}
        </div>

        <div className={`min-w-0 flex flex-col gap-1.5 ${isLarge ? 'sm:col-span-4' : ''}`}>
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
            <div className="relative min-w-0 flex-1">
              <input
                value={destinationQuery}
                onChange={(event) => {
                  setDestinationQuery(event.target.value);
                  setActiveField('destination');
                  setDestinationActiveIndex(0);
                }}
                onFocus={() => {
                  setActiveField('destination');
                  setDestinationActiveIndex(destinationResults.length > 0 ? 0 : -1);
                }}
                onKeyDown={(event) => handleListNavigation(event, 'destination')}
                placeholder="Type city in English/Sinhala/Tamil"
                className={`${inputCls} pr-11`}
              />
              {destinationQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setDestinationQuery('');
                    setValue('destination', '', { shouldValidate: true, shouldDirty: true });
                    setActiveField('destination');
                    setDestinationActiveIndex(0);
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
                  <div className="max-h-72 overflow-y-auto" ref={destinationListRef}>
                    {locationsLoading ? (
                      <div className="px-3.5 py-3 text-sm text-slate-300">Loading destinations...</div>
                    ) : locationsError ? (
                      <div className="px-3.5 py-3 text-sm text-red-400">Failed to load destinations. Please check your connection.</div>
                    ) : destinationResults.length === 0 ? (
                      <div className="px-3.5 py-3 text-sm text-slate-300">No matches found</div>
                    ) : destinationResults.map((location, index) => (
                      <button
                        key={`destination-${location.id}`}
                        type="button"
                        className={`w-full border-b border-white/10 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-700/70 ${
                          destinationActiveIndex === index || destination === location.name_en ? 'bg-slate-600/70' : ''
                        }`}
                        data-index={index}
                        onClick={() => selectLocation('destination', location)}
                      >
                        <div className="text-lg font-semibold leading-tight text-white">{location.name_en}</div>
                        <div className="text-sm text-slate-300">{location.name_si} / {location.name_ta}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
          {errors.destination && <p className="text-xs text-red-500">{errors.destination.message}</p>}
        </div>

        <div className={`min-w-0 flex flex-col gap-1.5 ${isLarge ? 'sm:col-span-3' : ''}`}>
          <label className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-primary" /> Date
          </label>
          <input
            type="date"
            min={today}
            {...register('date')}
            className={dateInputCls}
            style={{ WebkitAppearance: 'none' }}
          />
          {errors.date && <p className="text-xs text-red-500">{errors.date.message}</p>}
        </div>

        <div className={`min-w-0 flex flex-col gap-1.5 ${isLarge ? 'sm:col-span-2' : 'sm:col-span-3'}`}>
          <label className="text-xs font-semibold uppercase tracking-wider opacity-0 select-none">
            Search
          </label>
          <Button type="submit" size="md" className={isLarge ? 'w-full h-[50px] px-4' : 'w-full h-[44px]'}>
            <Search className="h-4 w-4" />
            Search Trips
          </Button>
        </div>
      </div>
    </form>
  );
}
