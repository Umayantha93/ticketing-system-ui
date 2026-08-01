import axios from 'axios';
import type {
  Trip,
  Booking,
  Bus,
  Schedule,
  OwnerStats,
  AdminStats,
  DestinationLocation,
  AdminLedgerResponse,
  User,
  PayHereCheckoutFields,
} from '@/types';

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

// Handle 401 errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      // Clear auth data
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      
      // Redirect to login if not already there
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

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
    api.post<{ message: string; token: string; user?: User }>('/login', data),

  googleSignIn: (id_token: string) =>
    api.post<{ message: string; token: string; user: User }>('/auth/google', { id_token }),

  logout: () => api.post('/logout'),
};

// ─── Trips ───────────────────────────────────────────────────────────────────

export const tripApi = {
  getLocations: () =>
    api.get<{ locations: DestinationLocation[] }>('/trips/locations'),

  search: (origin: string, destination: string, date: string) =>
    api.get<Trip[]>('/trips', { params: { origin, destination, date } }),

  getById: (id: number | string) =>
    api.get<Trip>(`/trips/${id}`),
};

// ─── Bookings ────────────────────────────────────────────────────────────────

export const bookingApi = {
  /** Reserve seats and return PayHere checkout fields (does not confirm payment). */
  create: (data: { trip_id: number; seat_ids: number[]; onboarding_location?: string }) =>
    api.post<{
      message: string;
      booking: {
        id: number;
        ticket_reference: string;
        ticket_count: number;
        total_price: number;
        payment_status: string;
        status: string;
        reservation_expires_at?: string | null;
      };
      payment: {
        payment_reference: string;
        status: string;
        gross_amount: number;
      };
      payhere: PayHereCheckoutFields;
    }>('/bookings', data),

  myBookings: () =>
    api.get<Booking[]>('/my-bookings'),

  statusByOrder: (orderId: string) =>
    api.get<{
      order_id: string;
      booking_id: number;
      ticket_reference: string;
      status: string;
      payment_status: string;
      total_price: number;
      trip?: Trip;
      seats?: Booking['seats'];
      onboarding_location?: string;
    }>(`/bookings/by-order/${encodeURIComponent(orderId)}`),

  syncPayHere: (orderId: string) =>
    api.post<{
      message: string;
      order_id: string;
      booking_id: number;
      ticket_reference: string;
      status: string;
      payment_status: string;
    }>('/bookings/sync-payhere', { order_id: orderId }),

  cancelPending: (orderId: string) =>
    api.post('/bookings/cancel-pending', { order_id: orderId }),
};

// ─── Bus Owner ───────────────────────────────────────────────────────────────

export const ownerApi = {
  createBus: (data: {
    bus_number_plate: string;
    phone_number: string;
    model: string;
    total_seats: number;
    layout_type: '1x2' | '2x2' | '1x3' | '2x3';
    last_row_seats: number;
  }) => api.post<{ bus: Bus }>('/buses', data),

  updateBus: (id: number, data: {
    bus_number_plate?: string;
    phone_number?: string;
    model?: string;
    total_seats?: number;
    layout_type?: '1x2' | '2x2' | '1x3' | '2x3';
    last_row_seats?: number;
    status?: 'active' | 'inactive';
  }) => api.put<{ bus: Bus }>(`/buses/${id}`, data),

  createSchedule: (data: {
    bus_id: number;
    origin_destination_id: number;
    destination_destination_id: number;
    day_of_week: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
    departure_time: string;
    estimated_arrival_time: string;
    price: number;
  }) => api.post<{ schedule: Schedule }>('/schedules', data),

  getSchedules: (busId?: number) =>
    api.get<Schedule[]>('/owner/schedules', busId ? { params: { bus_id: busId } } : {}),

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

  getLedger: (params?: { period?: 'weekly' | 'monthly'; month?: string; start_date?: string; end_date?: string }) =>
    api.get<AdminLedgerResponse>('/admin/ledger', { params }),

  getAllBookings: () =>
    api.get<Booking[]>('/admin/bookings'),

  getAllUsers: () =>
    api.get('/admin/users'),

  getAllBuses: () =>
    api.get<Bus[]>('/admin/buses'),

  getPendingBuses: () =>
    api.get<Bus[]>('/admin/buses/pending'),

  getAllBusOwners: () =>
    api.get('/admin/bus-owners'),

  registerBusOwner: (data: {
    name: string;
    service_name: string;
    email: string;
    phone_number: string;
    bank_name: string;
    bank_branch: string;
    bank_account_name: string;
    bank_account_number: string;
    password: string;
  }) => api.post('/admin/register-bus-owner', data),

  registerBus: (data: {
    user_id: number;
    bus_number_plate: string;
    phone_number: string;
    model: string;
    total_seats: number;
    layout_type: '1x2' | '2x2' | '1x3' | '2x3';
    last_row_seats: number;
  }) => api.post('/admin/register-bus', data),

  approveBus: (id: number) =>
    api.post(`/admin/buses/${id}/approve`),

  rejectBus: (id: number) =>
    api.post(`/admin/buses/${id}/reject`),
};

// ─── Tickets ─────────────────────────────────────────────────────────────────

export const ticketApi = {
  getTicket: (bookingId: number) =>
    api.get(`/tickets/${bookingId}`),

  resendTicket: (bookingId: number) =>
    api.post(`/tickets/${bookingId}/resend`),
};

export default api;
