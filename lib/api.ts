import axios from 'axios';
import type { Trip, Booking, Bus, Schedule, OwnerStats, AdminStats } from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token from localStorage on every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ─── Auth ────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: {
    name: string;
    email: string;
    phone_number: string;
    password: string;
    password_confirmation: string;
  }) => api.post('/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<{ message: string; token: string; user?: { role: string } }>('/login', data),

  logout: () => api.post('/logout'),
};

// ─── Trips ───────────────────────────────────────────────────────────────────

export const tripApi = {
  search: (origin: string, destination: string, date: string) =>
    api.get<Trip[]>('/trips', { params: { origin, destination, date } }),

  getById: (id: number | string) =>
    api.get<Trip>(`/trips/${id}`),
};

// ─── Bookings ────────────────────────────────────────────────────────────────

export const bookingApi = {
  create: (data: { trip_id: number; seat_ids: number[] }) =>
    api.post('/bookings', data),

  myBookings: () =>
    api.get<Booking[]>('/my-bookings'),
};

// ─── Bus Owner ───────────────────────────────────────────────────────────────

export const ownerApi = {
  createBus: (data: {
    bus_number_plate: string;
    model: string;
    total_seats: number;
    layout_type: '2x2' | '2x1';
  }) => api.post<{ bus: Bus }>('/buses', data),

  createSchedule: (data: {
    bus_id: number;
    origin: string;
    destination: string;
    departure_time: string;
    arrival_time: string;
  }) => api.post<{ schedule: Schedule }>('/schedules', data),

  getStats: () =>
    api.get<OwnerStats>('/owner/stats'),

  getBookings: (busId?: number) =>
    api.get<Booking[]>('/owner/bookings', busId ? { params: { bus_id: busId } } : {}),

  getBuses: () =>
    api.get<Bus[]>('/owner/buses'),
};

// ─── Admin ────────────────────────────────────────────────────────────────────

export const adminApi = {
  getStats: () =>
    api.get<AdminStats>('/admin/stats'),

  getAllBookings: () =>
    api.get<Booking[]>('/admin/bookings'),

  getAllUsers: () =>
    api.get('/admin/users'),

  getAllBuses: () =>
    api.get<Bus[]>('/admin/buses'),

  getAllBusOwners: () =>
    api.get('/admin/bus-owners'),

  registerBusOwner: (data: {
    name: string;
    email: string;
    phone_number: string;
    password: string;
  }) => api.post('/admin/register-bus-owner', data),

  registerBus: (data: {
    user_id: number;
    bus_number_plate: string;
    model: string;
    total_seats: number;
    layout_type: '2x2' | '2x1';
  }) => api.post('/admin/register-bus', data),
};

export default api;
