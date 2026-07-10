"use client";

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SearchForm from '@/components/trips/SearchForm';
import BookingGuideModal from '@/components/ui/BookingGuideModal';
import { Bus, CreditCard, CheckCircle, Clock, Shield, Ticket, Compass, CalendarCheck2, PlayCircle } from 'lucide-react';

export default function HomePage() {
  const [showGuide, setShowGuide] = useState(false);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section
        className="relative overflow-visible pb-24"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(3, 18, 37, 0.94), rgba(5, 36, 58, 0.74) 42%, rgba(11, 56, 86, 0.45)), url('/sri-lanka-highland-road-bus.svg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-6 left-10 w-80 h-80 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-orange-300/20 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 text-white/90 text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 mb-5">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              Powered by Bookකරා · Live bus seat availability
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight mb-4">
              Find buses faster,
              <span className="text-orange-300 block">book smarter.</span>
            </h1>
            <p className="text-lg text-white/75 mb-10 leading-relaxed">
              Bookකරා gives you route insights, real seat maps, schedule choices for every day,
              secure payments, and instant ticket confirmation in one flow.
            </p>

            <div className="flex flex-wrap gap-8 mb-8">
              {[
                { label: 'Routes Active', value: '36+' },
                { label: 'Monthly Tickets', value: '82K+' },
                { label: 'On-time Rating', value: '97.4%' },
                { label: 'Repeat Riders', value: '64%' },
              ].map(({ label, value }) => (
                <div key={label} className="text-white">
                  <div className="text-2xl font-bold">{value}</div>
                  <div className="text-xs text-white/60">{label}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 mb-12">
              <button
                onClick={() => setShowGuide(true)}
                className="inline-flex items-center gap-2 bg-white text-primary font-semibold px-5 py-3 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <PlayCircle className="h-4 w-4" />
                Watch Booking Guide
              </button>
              <Link
                href="/trips"
                className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white font-semibold px-5 py-3 rounded-xl hover:bg-white/20 transition-colors"
              >
                <Compass className="h-4 w-4" />
                Explore Trips
              </Link>
            </div>
            </div>

            <div className="hidden lg:block lg:col-span-5">
              <div className="relative min-h-[30rem] overflow-hidden rounded-[2rem] border border-white/20 bg-white/10 backdrop-blur-xl p-4 shadow-2xl">
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage:
                      "url('/sri-lanka-highland-road-bus.svg')",
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#03111f]/90 via-[#03111f]/18 to-transparent" />
                <div className="relative z-10 flex h-full items-end">
                  <div className="max-w-sm rounded-2xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur-md">
                    <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/70">Sri Lanka</p>
                    <h2 className="mt-2 text-2xl font-bold leading-tight">Highland road journeys</h2>
                    <p className="mt-2 text-sm leading-relaxed text-white/75">
                      A scenic bus-route backdrop for your journey search across Sri Lanka.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-5xl mt-8">
            <SearchForm large />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              Why ride with Bookකරා?
            </h2>
            <p className="mt-2 text-muted text-sm">
              Built for real commuters with practical details before you pay
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Ticket, title: 'Choose Exact Seats', desc: 'Interactive seat layout with real-time availability and selected-seat totals.', color: 'bg-blue-50 text-primary' },
              { icon: CreditCard, title: 'Secure Card Payment', desc: 'SSL-encrypted card payments. Visa, Mastercard and Amex accepted. No cash needed.', color: 'bg-orange-50 text-secondary' },
              { icon: CheckCircle, title: 'Instant Confirmation', desc: 'Get your booking reference immediately. No waiting, no uncertainty.', color: 'bg-emerald-50 text-accent' },
              { icon: CalendarCheck2, title: 'Permanent Bus Schedules', desc: 'View Monday to Sunday departures that are valid for any travel date.', color: 'bg-violet-50 text-violet-600' },
              { icon: Clock, title: 'Reliable Timing', desc: 'Compare departure and ETA at a glance before finalizing your booking.', color: 'bg-rose-50 text-rose-600' },
              { icon: Shield, title: 'Trusted Platform', desc: 'Identity-safe logins and booking history with clear ticket references.', color: 'bg-teal-50 text-teal-600' },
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
            Booking in 3 simple steps
          </h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Search Route', desc: 'Set your from/to and date, then compare available bus timings.' },
              { step: '02', title: 'Select Seats', desc: 'Pick from the live seat map and review total price instantly.' },
              { step: '03', title: 'Confirm Ticket', desc: 'Finish payment and receive a booking reference immediately.' },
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
          <h2 className="text-2xl font-bold text-white mb-2">Ready for your next ride?</h2>
          <p className="text-white/80 mb-6">Search schedules, pick seats, and lock your ticket in minutes.</p>
          <Link href="/trips" className="inline-flex items-center gap-2 bg-white text-secondary font-bold px-8 py-3.5 rounded-xl hover:bg-slate-50 transition-colors shadow-lg">
            <Bus className="h-5 w-5" />
            Search Available Trips
          </Link>
        </div>
      </section>

      <BookingGuideModal open={showGuide} onClose={() => setShowGuide(false)} />

      <Footer />
    </div>
  );
}
