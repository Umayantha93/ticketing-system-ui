'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ticketApi } from '@/lib/api';
import { Card, CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Printer, Mail, ArrowLeft, Loader2 } from 'lucide-react';

interface TicketData {
  booking_reference: string;
  passenger_name: string;
  passenger_email: string;
  passenger_phone: string;
  bus_number: string;
  transport_contact_number: string;
  bus_model: string;
  layout_type: string;
  origin: string;
  destination: string;
  departure_date: string;
  departure_time: string;
  arrival_time: string;
  onboarding_location: string;
  seat_numbers: string[];
  ticket_count: number;
  total_price: number;
  price_per_seat: number;
  booking_date: string;
  status: string;
}

export default function TicketPage() {
  return (
    <Suspense
      fallback={(
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      )}
    >
      <TicketPageContent />
    </Suspense>
  );
}

function TicketPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('id');

  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [loading, setLoading] = useState(Boolean(bookingId));
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bookingId) {
      return;
    }

    let active = true;

    const loadTicket = async () => {
      try {
        const response = await ticketApi.getTicket(Number(bookingId));
        if (!active) return;
        setTicket(response.data as TicketData);
        setError('');
      } catch (err: unknown) {
        if (!active) return;
        const apiError = err as { response?: { data?: { message?: string } } };
        setError(apiError.response?.data?.message || 'Failed to load ticket');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadTicket();

    return () => {
      active = false;
    };
  }, [bookingId]);

  const handlePrint = () => {
    window.print();
  };

  const handleResend = async () => {
    try {
      setResending(true);
      await ticketApi.resendTicket(Number(bookingId));
      alert('Ticket has been sent to your email!');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { message?: string } } };
      alert(apiError.response?.data?.message || 'Failed to resend ticket');
    } finally {
      setResending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardBody className="pt-6">
            <p className="text-red-600 text-center mb-4">{error || 'Ticket not found'}</p>
            <Button onClick={() => router.back()} className="w-full">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (timeString: string) => {
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const safeAmount = (value: unknown) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed.toFixed(2) : '0.00';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 print:bg-white print:py-0">
      {/* Action Buttons - Hidden in print */}
      <div className="max-w-2xl mx-auto mb-6 print:hidden">
        <div className="flex gap-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <Button onClick={handlePrint} className="flex-1">
            <Printer className="h-4 w-4 mr-2" />
            Print Ticket
          </Button>
          <Button onClick={handleResend} disabled={resending} variant="outline">
            {resending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Mail className="h-4 w-4 mr-2" />
            )}
            Resend Email
          </Button>
        </div>
      </div>

      {/* Ticket */}
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden print:shadow-none">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-900 to-blue-600 text-white p-8 text-center">
            <img
              src="/bookkara-logo.png"
              alt="BookKara"
              width={220}
              height={50}
              className="h-12 w-auto mx-auto mb-3"
            />
            <p className="text-sm opacity-90">Your Booking is Confirmed!</p>
          </div>

          {/* Body */}
          <div className="p-8">
            {/* Ticket Reference */}
            <div className="bg-gray-50 border-2 border-dashed border-blue-900 rounded-lg p-6 text-center mb-8">
              <div className="text-xs text-gray-500 uppercase tracking-widest mb-2">
                Booking Reference
              </div>
              <div className="text-2xl font-bold text-blue-900 font-mono tracking-wider">
                {ticket.booking_reference}
              </div>
            </div>

            {/* Journey Info */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1 text-center">
                  <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">From</div>
                  <div className="text-xl font-bold text-gray-900">{ticket.origin}</div>
                </div>
                <div className="flex-[0_0_60px] text-center text-blue-600 text-2xl">→</div>
                <div className="flex-1 text-center">
                  <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">To</div>
                  <div className="text-xl font-bold text-gray-900">{ticket.destination}</div>
                </div>
              </div>
              <div className="flex justify-around pt-4 border-t border-gray-300">
                <div className="text-center">
                  <div className="text-xs text-gray-500 uppercase tracking-widest">Date</div>
                  <div className="text-sm font-bold text-gray-900 mt-1">
                    {formatDate(ticket.departure_date)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-500 uppercase tracking-widest">Departure</div>
                  <div className="text-sm font-bold text-gray-900 mt-1">
                    {formatTime(ticket.departure_time)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-500 uppercase tracking-widest">Arrival</div>
                  <div className="text-sm font-bold text-gray-900 mt-1">
                    {formatTime(ticket.arrival_time)}
                  </div>
                </div>
              </div>
            </div>

            {/* Bus Details */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 font-semibold">Bus Number</span>
                  <span className="font-bold text-gray-900">{ticket.bus_number}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-3">
                  <span className="text-gray-600 font-semibold">Bus Model</span>
                  <span className="font-bold text-gray-900">{ticket.bus_model}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-semibold">Transport Contact</span>
                  <span className="font-bold text-gray-900">{ticket.transport_contact_number || 'Not available'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-semibold">Passenger Name</span>
                  <span className="font-bold text-gray-900">{ticket.passenger_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 font-semibold">Contact</span>
                  <span className="font-bold text-gray-900">{ticket.passenger_phone}</span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-3">
                  <span className="text-gray-600 font-semibold">Onboarding Location</span>
                  <span className="font-bold text-gray-900">{ticket.onboarding_location}</span>
                </div>
              </div>
            </div>

            {/* Seat Info */}
            <div className="bg-blue-50 border-l-4 border-blue-600 rounded p-4 mb-6">
              <div className="text-xs text-blue-900 font-semibold uppercase tracking-widest mb-2">
                Your Seat Numbers
              </div>
              <div className="text-xl font-bold text-blue-900">
                {ticket.seat_numbers.join(', ')}
              </div>
            </div>

            {/* Price Summary */}
            <div className="bg-green-50 border-2 border-green-600 rounded-lg p-6 mb-6">
              <div className="space-y-3">
                <div className="flex justify-between text-sm text-green-800">
                  <span>Number of Seats</span>
                  <span className="font-semibold">{ticket.ticket_count}</span>
                </div>
                <div className="flex justify-between text-sm text-green-800">
                  <span>Price per Seat</span>
                  <span className="font-semibold">LKR {safeAmount(ticket.price_per_seat)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t-2 border-green-600">
                  <span className="text-lg font-bold text-green-900">Total Amount</span>
                  <span className="text-xl font-bold text-green-900">
                    LKR {safeAmount(ticket.total_price)}
                  </span>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-yellow-50 border-l-4 border-yellow-500 rounded p-4 mb-6">
              <h3 className="text-sm font-bold text-yellow-900 uppercase tracking-widest mb-3">
                ⚠️ Important Instructions
              </h3>
              <ul className="space-y-2 text-sm text-yellow-900">
                <li>• Please arrive at the departure point 15 minutes before scheduled departure.</li>
                <li>• Show this ticket (digital or printed) to the bus conductor.</li>
                <li>• Your booking reference is: <strong>{ticket.booking_reference}</strong></li>
                <li>• Please carry a valid ID proof for verification.</li>
                <li>• Seats are non-transferable and non-refundable.</li>
              </ul>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 border-t border-gray-200 p-6 text-center text-xs text-gray-600">
            <img
              src="/bookkara-logo.png"
              alt="BookKara"
              width={180}
              height={42}
              className="h-9 w-auto mx-auto mb-2"
            />
            <p className="font-bold text-gray-900 mb-1">Your Trusted Travel Partner</p>
            <p className="mb-1">For support, contact us at support@bookkara.lk</p>
            <p>Booking Date: {formatDate(ticket.booking_date)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
