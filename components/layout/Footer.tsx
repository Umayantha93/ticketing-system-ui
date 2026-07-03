import Link from 'next/link';
import { Bus, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-primary text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="bg-secondary rounded-xl p-1.5">
                <Bus className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-lg">
                Lanka<span className="text-secondary">Express</span>
              </span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              Sri Lanka&apos;s trusted online bus ticket booking platform. Travel safely and
              comfortably on the Kandy–Colombo route.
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

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-secondary mb-4">
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-white/70">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-secondary" />
                No. 45, Kandy Road, Colombo 10, Sri Lanka
              </li>
              <li className="flex items-center gap-2.5 text-sm text-white/70">
                <Phone className="h-4 w-4 shrink-0 text-secondary" />
                +94 11 234 5678
              </li>
              <li className="flex items-center gap-2.5 text-sm text-white/70">
                <Mail className="h-4 w-4 shrink-0 text-secondary" />
                support@lankaexpress.lk
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
          <span>© {new Date().getFullYear()} LankaExpress. All rights reserved.</span>
          <span>Card payments only · Secure booking</span>
        </div>
      </div>
    </footer>
  );
}
