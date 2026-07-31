'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, LogOut, LayoutDashboard, Ticket } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import BrandLogo from '@/components/layout/BrandLogo';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const pathname = usePathname();

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin/dashboard';
    if (user?.role === 'bus_owner') return '/owner/dashboard';
    return '/my-bookings';
  };

  const getDashboardLabel = () => {
    if (user?.role === 'admin') return 'Admin Panel';
    if (user?.role === 'bus_owner') return 'Owner Dashboard';
    return 'My Bookings';
  };

  return (
    <nav className="sticky top-0 z-50 bg-primary shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <BrandLogo
            textClassName="text-white text-lg"
            iconClassName="h-10 md:h-12 w-auto"
            containerClassName="group -ml-1"
          />

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/"
              className={cn(
                'text-sm font-medium transition-colors',
                pathname === '/' ? 'text-secondary' : 'text-white/80 hover:text-white'
              )}
            >
              Home
            </Link>
            <Link
              href="/trips"
              className={cn(
                'text-sm font-medium transition-colors',
                pathname.startsWith('/trips') ? 'text-secondary' : 'text-white/80 hover:text-white'
              )}
            >
              Search Trips
            </Link>
            <Link
              href="/contact"
              className={cn(
                'text-sm font-medium transition-colors',
                pathname.startsWith('/contact') ? 'text-secondary' : 'text-white/80 hover:text-white'
              )}
            >
              Contact
            </Link>
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white rounded-xl px-3 py-2 text-sm font-medium transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-white font-bold text-xs">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[100px] truncate">{user?.name}</span>
                </button>

                {profileOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setProfileOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-border z-20 overflow-hidden">
                      <div className="px-4 py-3 border-b border-border bg-slate-50">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {user?.name}
                        </p>
                        <p className="text-xs text-muted truncate">{user?.email}</p>
                      </div>
                      <div className="py-1">
                        <Link
                          href={getDashboardLink()}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-slate-50 transition-colors"
                        >
                          <LayoutDashboard className="h-4 w-4 text-primary" />
                          {getDashboardLabel()}
                        </Link>
                        {user?.role === 'passenger' && (
                          <Link
                            href="/my-bookings"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-slate-50 transition-colors"
                          >
                            <Ticket className="h-4 w-4 text-primary" />
                            My Bookings
                          </Link>
                        )}
                        <button
                          onClick={() => { setProfileOpen(false); logout(); }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-white/80 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="bg-secondary hover:bg-secondary-light text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-white p-1"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/10 bg-primary pb-4">
          <div className="px-4 pt-3 flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="text-white/90 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 text-sm font-medium"
            >
              Home
            </Link>
            <Link
              href="/trips"
              onClick={() => setMenuOpen(false)}
              className="text-white/90 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 text-sm font-medium"
            >
              Search Trips
            </Link>
            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className="text-white/90 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 text-sm font-medium"
            >
              Contact
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  href={getDashboardLink()}
                  onClick={() => setMenuOpen(false)}
                  className="text-white/90 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 text-sm font-medium flex items-center gap-2"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {getDashboardLabel()}
                </Link>
                <button
                  onClick={() => { setMenuOpen(false); logout(); }}
                  className="text-red-300 hover:text-red-200 px-3 py-2 rounded-lg hover:bg-white/10 text-sm font-medium text-left flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2 mt-2">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center border border-white/30 text-white py-2 rounded-xl text-sm font-medium"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center bg-secondary text-white py-2 rounded-xl text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
