'use client';

import { useEffect, useMemo, useState } from 'react';
import { ownerApi, tripApi } from '@/lib/api';
import type { Bus, DestinationLocation, Schedule } from '@/types';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { CalendarDays, Loader2, Route, Clock3 } from 'lucide-react';
import { toast } from 'sonner';

type DayName = Schedule['day_of_week'];

const DAYS: DayName[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

interface DayConfig {
  enabled: boolean;
  departure_time: string;
  estimated_arrival_time: string;
  price: number;
}

const defaultDayConfig = (): DayConfig => ({
  enabled: true,
  departure_time: '06:30',
  estimated_arrival_time: '09:30',
  price: 1200,
});

export default function OwnerSchedulesPage() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [selectedBusId, setSelectedBusId] = useState<number | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [destinations, setDestinations] = useState<DestinationLocation[]>([]);

  const [originDestinationId, setOriginDestinationId] = useState<number | null>(null);
  const [destinationDestinationId, setDestinationDestinationId] = useState<number | null>(null);
  const [weekConfig, setWeekConfig] = useState<Record<DayName, DayConfig>>(() => ({
    Monday: defaultDayConfig(),
    Tuesday: defaultDayConfig(),
    Wednesday: defaultDayConfig(),
    Thursday: defaultDayConfig(),
    Friday: defaultDayConfig(),
    Saturday: defaultDayConfig(),
    Sunday: defaultDayConfig(),
  }));

  useEffect(() => {
    let active = true;

    const loadBuses = async () => {
      try {
        const [busRes, destinationRes] = await Promise.all([
          ownerApi.getBuses(),
          tripApi.getLocations(),
        ]);
        if (!active) return;
        setBuses(busRes.data);
        setDestinations(destinationRes.data.locations);

        if (busRes.data.length) {
          setSelectedBusId(busRes.data[0].id);
        }

        if (destinationRes.data.locations.length >= 2) {
          setOriginDestinationId(destinationRes.data.locations[0].id);
          setDestinationDestinationId(destinationRes.data.locations[1].id);
        }
      } catch {
        if (active) {
          toast.error('Failed to load buses');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadBuses();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedBusId) {
      return;
    }

    let active = true;

    const loadSchedules = async () => {
      try {
        const res = await ownerApi.getSchedules(selectedBusId);
        if (!active) return;
        setSchedules(res.data);
      } catch {
        if (active) {
          toast.error('Failed to load schedules for selected bus');
          setSchedules([]);
        }
      }
    };

    void loadSchedules();

    return () => {
      active = false;
    };
  }, [selectedBusId]);

  const schedulesByDay = useMemo(() => {
    const map = new Map<DayName, Schedule[]>();
    DAYS.forEach((d) => map.set(d, []));

    schedules.forEach((schedule) => {
      const daySchedules = map.get(schedule.day_of_week) ?? [];
      daySchedules.push(schedule);
      map.set(schedule.day_of_week, daySchedules);
    });

    DAYS.forEach((d) => {
      const sorted = (map.get(d) ?? []).sort((a, b) => a.departure_time.localeCompare(b.departure_time));
      map.set(d, sorted);
    });

    return map;
  }, [schedules]);

  const updateDayConfig = (day: DayName, partial: Partial<DayConfig>) => {
    setWeekConfig((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        ...partial,
      },
    }));
  };

  const handleCreateWeekSchedule = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedBusId) {
      toast.error('Select a bus first');
      return;
    }

    if (!originDestinationId || !destinationDestinationId) {
      toast.error('Select origin and destination');
      return;
    }

    if (originDestinationId === destinationDestinationId) {
      toast.error('Origin and destination must be different');
      return;
    }

    const enabledDays = DAYS.filter((day) => weekConfig[day].enabled);
    if (!enabledDays.length) {
      toast.error('Enable at least one day from Monday to Sunday');
      return;
    }

    setSaving(true);
    try {
      for (const day of enabledDays) {
        const cfg = weekConfig[day];
        await ownerApi.createSchedule({
          bus_id: selectedBusId,
          origin_destination_id: originDestinationId,
          destination_destination_id: destinationDestinationId,
          day_of_week: day,
          departure_time: cfg.departure_time,
          estimated_arrival_time: cfg.estimated_arrival_time,
          price: cfg.price,
        });
      }

      toast.success('Schedules saved for selected days');
      const refreshed = await ownerApi.getSchedules(selectedBusId);
      setSchedules(refreshed.data);
    } catch (error: unknown) {
      const apiError = error as { response?: { data?: { message?: string } } };
      toast.error(apiError?.response?.data?.message ?? 'Failed to save schedules');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Schedules</h1>
        <p className="text-sm text-muted mt-1">
          Manage permanent Monday to Sunday schedules for each bus.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Select Bus</h3>
            <div className="text-xs text-muted">Bus-specific schedule view</div>
          </div>
        </CardHeader>
        <CardBody>
          {buses.length === 0 ? (
            <p className="text-sm text-muted">No buses found. Add a bus first.</p>
          ) : (
            <select
              value={selectedBusId ?? ''}
              onChange={(e) => setSelectedBusId(Number(e.target.value))}
              className="w-full max-w-lg px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white"
            >
              {buses.map((bus) => (
                <option key={bus.id} value={bus.id}>
                  {bus.bus_number_plate} · {bus.model}
                </option>
              ))}
            </select>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground">Add Schedule For Whole Week</h3>
          </div>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleCreateWeekSchedule} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Origin</label>
                <select
                  value={originDestinationId ?? ''}
                  onChange={(e) => setOriginDestinationId(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white"
                >
                  <option value="" disabled>Select origin</option>
                  {destinations.map((destination) => (
                    <option key={`origin-${destination.id}`} value={destination.id}>
                      {destination.name_en} ({destination.name_si} / {destination.name_ta})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Destination</label>
                <select
                  value={destinationDestinationId ?? ''}
                  onChange={(e) => setDestinationDestinationId(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white"
                >
                  <option value="" disabled>Select destination</option>
                  {destinations.map((destination) => (
                    <option key={`destination-${destination.id}`} value={destination.id}>
                      {destination.name_en} ({destination.name_si} / {destination.name_ta})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-left text-muted">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Day</th>
                    <th className="px-3 py-2 font-semibold">Enabled</th>
                    <th className="px-3 py-2 font-semibold">Departure</th>
                    <th className="px-3 py-2 font-semibold">Arrival</th>
                    <th className="px-3 py-2 font-semibold">Price (LKR)</th>
                  </tr>
                </thead>
                <tbody>
                  {DAYS.map((day) => {
                    const cfg = weekConfig[day];
                    return (
                      <tr key={day} className="border-t border-border">
                        <td className="px-3 py-2 font-medium text-foreground">{day}</td>
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={cfg.enabled}
                            onChange={(e) => updateDayConfig(day, { enabled: e.target.checked })}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="time"
                            value={cfg.departure_time}
                            disabled={!cfg.enabled}
                            onChange={(e) => updateDayConfig(day, { departure_time: e.target.value })}
                            className="w-full px-2 py-1.5 border border-border rounded-md outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-slate-100"
                            required={cfg.enabled}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="time"
                            value={cfg.estimated_arrival_time}
                            disabled={!cfg.enabled}
                            onChange={(e) => updateDayConfig(day, { estimated_arrival_time: e.target.value })}
                            className="w-full px-2 py-1.5 border border-border rounded-md outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-slate-100"
                            required={cfg.enabled}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min="1"
                            value={cfg.price}
                            disabled={!cfg.enabled}
                            onChange={(e) => updateDayConfig(day, { price: Number(e.target.value) })}
                            className="w-full px-2 py-1.5 border border-border rounded-md outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-slate-100"
                            required={cfg.enabled}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Button type="submit" loading={saving} disabled={!selectedBusId}>
              Save Week Schedule
            </Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">Bus Schedule View (Monday to Sunday)</h3>
        </CardHeader>
        <CardBody>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {DAYS.map((day) => {
              const daySchedules = schedulesByDay.get(day) ?? [];

              return (
                <div key={day} className="rounded-xl border border-border p-4 bg-white">
                  <h4 className="font-semibold text-foreground mb-3">{day}</h4>
                  {daySchedules.length === 0 ? (
                    <p className="text-xs text-muted">No schedule configured.</p>
                  ) : (
                    <div className="space-y-2">
                      {daySchedules.map((schedule) => (
                        <div key={schedule.id} className="rounded-lg border border-border p-2.5 bg-slate-50">
                          <div className="text-xs font-semibold text-secondary">LKR {schedule.price}</div>
                          <div className="text-sm font-medium text-foreground mt-1 flex items-center gap-1.5">
                            <Route className="h-3.5 w-3.5 text-muted" />
                            {schedule.origin} to {schedule.destination}
                          </div>
                          <div className="text-xs text-muted mt-1 flex items-center gap-1.5">
                            <Clock3 className="h-3.5 w-3.5" />
                            {schedule.departure_time} - {schedule.estimated_arrival_time}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
