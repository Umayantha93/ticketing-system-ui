import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import BrandLogo from '@/components/layout/BrandLogo';

export default function Footer() {
  return (
    <footer className="bg-primary text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <BrandLogo textClassName="text-lg text-white" containerClassName="mb-4" />
            <p className="text-white/70 text-sm leading-relaxed">
              Sri Lanka&apos;s modern bus booking experience for families, commuters, and
              long-distance travelers. Discover routes, compare times, and reserve seats quickly.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-secondary mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {[
                { href: '/', label: 'Home' },
                { href: '/trips', label: 'Search Trips' },
                { href: '/contact', label: 'Contact' },
                { href: '/login', label: 'Sign In' },
                { href: '/register', label: 'Register' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-white/70 hover:text-white text-sm transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Payments */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-secondary mb-4">
              Payment Methods
            </h3>
            <p className="text-white/70 text-sm mb-4">
              Fast and secure checkout with leading card providers.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-center">
                <span className="text-[11px] font-black tracking-[0.18em] text-white">VISA</span>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-center">
                <span className="text-[11px] font-semibold tracking-wide text-white">mastercard</span>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-center">
                <span className="text-[11px] font-semibold tracking-wide text-white">AMEX</span>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-secondary" />
                <span className="text-[11px] font-semibold tracking-wide text-white">3D Secure</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
          <span>© {new Date().getFullYear()} BookKara. All rights reserved.</span>
          <span>Card payments only · Secure booking</span>
        </div>
      </div>
    </footer>
  );
}
