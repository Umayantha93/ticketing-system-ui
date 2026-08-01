export type UserRole = 'passenger' | 'bus_owner' | 'admin';

export interface User {
  id: number;
  name: string;
  service_name?: string; // For bus owners
  email: string;
  phone_number: string | null;
  bank_name?: string | null;
  bank_branch?: string | null;
  bank_account_name?: string | null;
  bank_account_number?: string | null;
  google_id?: string;
  role: UserRole;
}

export interface Bus {
  id: number;
  user_id: number;
  bus_number_plate: string;
  phone_number: string | null;
  model: string;
  total_seats: number;
  layout_type: '1x2' | '2x2' | '1x3' | '2x3';
  last_row_seats?: number;
  status: 'active' | 'inactive';
  approval_status?: 'pending' | 'approved' | 'rejected';
  bus_owner?: User;
}

export interface Schedule {
  id: number;
  bus_id: number;
  day_of_week: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  departure_time: string;
  estimated_arrival_time: string;
  origin: string;
  destination: string;
  origin_destination_id?: number | null;
  destination_destination_id?: number | null;
  price: number;
  bus?: Bus;
}

export interface DestinationLocation {
  id: number;
  district_code: string;
  name_en: string;
  name_si: string;
  name_ta: string;
  aliases?: string[];
}

export type SeatStatus = 'available' | 'reserved' | 'booked';
export type PassengerGender = 'male' | 'female';

export interface TripSeat {
  id: number;
  trip_id: number;
  seat_number: string;
  status: SeatStatus;
  /** Set when reserved/booked so others can see male/female coloring */
  passenger_gender?: PassengerGender | null;
}

export type TripStatus = 'scheduled' | 'completed' | 'cancelled';

export interface Trip {
  id: number;
  schedule_id: number;
  departure_date: string;
  status: TripStatus;
  schedule?: Schedule;
  seats?: TripSeat[];
}

export interface Booking {
  id: number;
  user_id: number;
  trip_id: number;
  ticket_reference: string;
  ticket_count: number;
  total_price: number;
  onboarding_location?: string;
  status: string;
  payment_method: string;
  payment_status: string;
  created_at?: string;
  trip?: Trip;
  seats?: TripSeat[];
  passenger?: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Dashboard types
export interface OwnerStats {
  total_trips: number;
  total_bookings: number;
  total_revenue: number;
  gross_revenue?: number;
  weekly_income: WeeklyIncome[];
  monthly_income: MonthlyIncome[];
  recent_bookings: Booking[];
  buses: Bus[];
}

export interface AdminStats {
  total_users: number;
  total_buses: number;
  total_trips: number;
  total_bookings: number;
  platform_revenue: number;
  bus_owner_revenue: number;
  admin_service_revenue?: number;
  admin_other_revenue?: number;
  gross_revenue?: number;
  weekly_ledger?: WeeklyLedger[];
  balance_sheet?: BalanceSheet;
  weekly_income: WeeklyIncome[];
  monthly_income: MonthlyIncome[];
  bus_owners: BusOwnerBalance[];
  recent_bookings: Booking[];
}

export interface LedgerRow {
  label: string;
  bookings: number;
  gross_amount: number;
  owner_payout_amount: number;
  admin_service_amount: number;
  admin_other_amount: number;
  admin_profit_amount: number;
}

export interface LedgerSummary {
  total_bookings: number;
  gross_amount: number;
  owner_payout_amount: number;
  admin_service_amount: number;
  admin_other_amount: number;
  admin_profit_amount: number;
}

export interface AdminLedgerResponse {
  period: 'weekly' | 'monthly';
  start_date: string;
  end_date: string;
  rows: LedgerRow[];
  summary: LedgerSummary;
}

export interface WeeklyLedger {
  week: string;
  bookings: number;
  gross_income: number;
  bus_owner_payout: number;
  admin_service_income: number;
  admin_other_income: number;
  admin_profit: number;
}

export interface BalanceSheet {
  gross_income: number;
  bus_owner_payout: number;
  admin_service_income: number;
  admin_other_income: number;
  admin_profit: number;
}

export interface WeeklyIncome {
  week: string;
  total: number;
  bookings: number;
}

export interface MonthlyIncome {
  month: string;
  total: number;
  bookings: number;
}

export interface BusOwnerBalance {
  id: number;
  name: string;
  service_name?: string; // Transport service name
  email: string;
  total_buses: number;
  total_trips: number;
  total_bookings: number;
  total_revenue: number;
  gross_income?: number;
  owner_income?: number;
  admin_service_income?: number;
  admin_other_income?: number;
  admin_profit?: number;
  platform_fee: number;
  net_earnings: number;
  weekly_income: WeeklyIncome[];
  monthly_income: MonthlyIncome[];
}

export interface SearchParams {
  origin: string;
  destination: string;
  date: string;
}

export interface BookingRequest {
  trip_id: number;
  seats: Array<{ seat_id: number; gender: PassengerGender }>;
  onboarding_location: string;
}

export interface PaymentDetails {
  card_number: string;
  card_holder: string;
  expiry: string;
  cvv: string;
}

/** PayHere Checkout form fields returned by POST /bookings (hash generated server-side). */
export interface PayHereCheckoutFields {
  checkout_url: string;
  sandbox: boolean;
  merchant_id: string;
  return_url: string;
  cancel_url: string;
  notify_url: string;
  order_id: string;
  items: string;
  currency: string;
  amount: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  hash: string;
  custom_1?: string;
  custom_2?: string;
}
