import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SearchForm from '@/components/trips/SearchForm';
import { Bus, CreditCard, CheckCircle, Clock, Shield, Ticket } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary via-primary-light to-[#0f2540] overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-white" />
          <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-white" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 text-white/90 text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 mb-6">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              Online Ticket Booking · Kandy ↔ Colombo
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight tracking-tight mb-4">
              Travel Sri Lanka{' '}
              <span className="text-secondary">Comfortably</span>
            </h1>
            <p className="text-lg text-white/75 mb-10 leading-relaxed">
              Book your Kandy–Colombo bus seats online in minutes. Secure card
              payments, instant confirmation, and the best A/C coaches.
            </p>

            <div className="flex flex-wrap gap-8 mb-10">
              {[
                { label: 'Daily Trips', value: '12+' },
                { label: 'Happy Passengers', value: '50K+' },
                { label: 'On-time Rate', value: '97%' },
              ].map(({ label, value }) => (
                <div key={label} className="text-white">
                  <div className="text-2xl font-bold">{value}</div>
                  <div className="text-xs text-white/60">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-3xl">
            <SearchForm large />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              Why Book With Lanka Express?
            </h2>
            <p className="mt-2 text-muted text-sm">
              The fastest and safest way to book your bus ticket online
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Ticket, title: 'Choose Your Seat', desc: 'Interactive seat map — pick the exact seat you want, just like booking a flight.', color: 'bg-blue-50 text-primary' },
              { icon: CreditCard, title: 'Secure Card Payment', desc: 'SSL-encrypted card payments. Visa, Mastercard and Amex accepted. No cash needed.', color: 'bg-orange-50 text-secondary' },
              { icon: CheckCircle, title: 'Instant Confirmation', desc: 'Get your booking reference immediately. No waiting, no uncertainty.', color: 'bg-emerald-50 text-accent' },
              { icon: Clock, title: 'Real-time Availability', desc: 'See live seat availability. We enforce the 70% capacity rule for passenger safety.', color: 'bg-purple-50 text-purple-600' },
              { icon: Shield, title: 'Government Compliant', desc: 'All bookings comply with Sri Lanka transport authority regulations.', color: 'bg-rose-50 text-rose-600' },
              { icon: Bus, title: 'Premium A/C Coaches', desc: 'Air-conditioned luxury coaches with WiFi on the scenic Kandy–Colombo highway.', color: 'bg-teal-50 text-teal-600' },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="bg-card rounded-2xl border border-border p-6 hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-foreground mb-1.5">{title}</h3>
                <p className="text-sm text-muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-gradient-to-b from-white to-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-10">
            Book in 3 Simple Steps
          </h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Search Your Trip', desc: 'Enter your route (Kandy ↔ Colombo) and travel date.' },
              { step: '02', title: 'Pick Your Seat', desc: 'See the interactive seat map. Choose your preferred seat visually.' },
              { step: '03', title: 'Pay & Confirm', desc: 'Pay securely by card and receive instant booking confirmation.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mb-4 shadow-lg shadow-primary/30">
                  <span className="text-2xl font-black text-white">{step}</span>
                </div>
                <h3 className="font-bold text-foreground mb-1">{title}</h3>
                <p className="text-sm text-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 bg-secondary">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Ready to Travel?</h2>
          <p className="text-white/80 mb-6">Limited seats fill up fast. Book your ticket now.</p>
          <a href="/trips" className="inline-flex items-center gap-2 bg-white text-secondary font-bold px-8 py-3.5 rounded-xl hover:bg-slate-50 transition-colors shadow-lg">
            <Bus className="h-5 w-5" />
            Search Available Trips
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
