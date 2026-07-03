'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Bus, Mail, Lock, Eye, EyeOff } from 'lucide-react';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormValues = z.infer<typeof schema>;

function LoginContent() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get('redirect') ?? '/';
  const [showPwd, setShowPwd] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    try {
      const user = await login(data.email, data.password);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') router.push('/admin/dashboard');
      else if (user.role === 'bus_owner') router.push('/owner/dashboard');
      else router.push(redirect);
    } catch {
      toast.error('Invalid email or password. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-primary-light to-[#0f2540] flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 rounded-full bg-white" />
          <div className="absolute bottom-10 right-10 w-64 h-64 rounded-full bg-secondary" />
        </div>
        <div className="relative z-10 text-center">
          <Link href="/" className="flex items-center gap-3 justify-center mb-8">
            <div className="bg-secondary rounded-2xl p-3">
              <Bus className="h-8 w-8 text-white" />
            </div>
            <span className="text-white font-extrabold text-3xl">
              Lanka<span className="text-secondary">Express</span>
            </span>
          </Link>
          <h2 className="text-3xl font-bold text-white mb-4">
            Your Journey Awaits
          </h2>
          <p className="text-white/70 text-lg leading-relaxed max-w-sm">
            Sign in to book your Kandy–Colombo bus tickets with ease. Select
            your seat, pay securely, and travel comfortably.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6">
            {[
              { v: '12+', l: 'Daily Trips' },
              { v: '97%', l: 'On-time' },
              { v: '50K+', l: 'Passengers' },
            ].map(({ v, l }) => (
              <div key={l} className="text-center">
                <div className="text-2xl font-bold text-white">{v}</div>
                <div className="text-xs text-white/60 mt-0.5">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <Link
            href="/"
            className="flex lg:hidden items-center gap-2 justify-center mb-8"
          >
            <div className="bg-primary rounded-xl p-1.5">
              <Bus className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg">
              Lanka<span className="text-secondary">Express</span>
            </span>
          </Link>

          <h1 className="text-2xl font-bold text-foreground mb-1">Sign In</h1>
          <p className="text-muted text-sm mb-8">
            Welcome back! Enter your credentials to continue.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              icon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-foreground/80">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Your password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                >
                  {showPwd ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              loading={isSubmitting}
              size="lg"
              className="w-full mt-2"
            >
              Sign In
            </Button>
          </form>

          <p className="text-center text-sm text-muted mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-primary font-semibold hover:underline">
              Register here
            </Link>
          </p>

          {/* Demo credentials */}
          <div className="mt-6 border border-border rounded-xl p-4 bg-slate-50">
            <p className="text-xs font-semibold text-muted mb-2">Demo Credentials</p>
            <div className="space-y-1 text-xs text-muted">
              <p>
                <span className="font-medium text-foreground">Passenger:</span>{' '}
                passenger@lankaexpress.com / password123
              </p>
              <p>
                <span className="font-medium text-foreground">Bus Owner:</span>{' '}
                owner@lankaexpress.com / password123
              </p>
              <p>
                <span className="font-medium text-foreground">Admin:</span>{' '}
                admin@lankaexpress.com / password123
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
