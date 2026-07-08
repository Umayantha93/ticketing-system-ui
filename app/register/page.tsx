'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { CredentialResponse, GoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import BrandLogo from '@/components/layout/BrandLogo';
import { Mail, Lock, User, Phone, AlertCircle } from 'lucide-react';

const schema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email'),
    phone_number: z
      .string()
      .min(10, 'Enter a valid phone number')
      .regex(/^[0-9+\s-]+$/, 'Invalid phone number'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    password_confirmation: z.string(),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: 'Passwords do not match',
    path: ['password_confirmation'],
  });

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: registerUser, signInWithGoogle } = useAuth();
  const router = useRouter();
  const hasGoogleClient = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim());

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    try {
      await registerUser(data);
      toast.success('Account created! Welcome aboard 🎉');
      router.push('/');
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } };
      toast.error(apiErr?.response?.data?.message ?? 'Registration failed. Please try again.');
    }
  };

  const onGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) {
      toast.error('Google login did not return a credential. Please try again.');
      return;
    }

    try {
      await signInWithGoogle(credentialResponse.credential);
      toast.success('Welcome to Bookකරා!');
      router.push('/');
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } };
      toast.error(apiErr?.response?.data?.message ?? 'Google sign in failed.');
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-b from-slate-50 to-orange-50/30">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0b3856] via-[#0c5460] to-[#075985] flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 right-20 w-80 h-80 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-10 left-10 w-72 h-72 rounded-full bg-orange-300/30 blur-3xl" />
        </div>
        <div className="relative z-10 text-center">
          <div className="flex justify-center mb-8">
            <BrandLogo textClassName="text-white text-3xl" iconClassName="bg-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Create your travel account
          </h2>
          <p className="text-white/80 text-lg leading-relaxed max-w-sm">
            Join Bookකරා to search routes, compare daily schedules, pick your seat,
            and complete secure bookings in minutes.
          </p>
          <div className="mt-10 space-y-3">
            {[
                'Permanent schedules Monday to Sunday',
              'Google or email registration',
              'Real-time seat selection',
              'Instant ticket confirmation',
            ].map((item) => (
              <div key={item} className="text-white font-medium text-sm bg-white/10 border border-white/15 rounded-xl py-2 px-3">
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white border border-border rounded-2xl shadow-xl p-6 sm:p-8">
          {/* Mobile logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <BrandLogo textClassName="text-lg" />
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-1">
            Create Account
          </h1>
          <p className="text-muted text-sm mb-8">
            Register as a passenger and start booking with Bookකරා.
          </p>

          <div className="mb-5 space-y-3">
            {hasGoogleClient ? (
              <GoogleLogin
                onSuccess={onGoogleSuccess}
                onError={() => toast.error('Google sign in failed. Please try again.')}
                text="signup_with"
                shape="pill"
                size="large"
                width="100%"
              />
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Google sign-in is ready to use</div>
                    <div className="text-xs mt-1 text-amber-800">
                      Add <span className="font-mono">NEXT_PUBLIC_GOOGLE_CLIENT_ID</span> to the UI env file to display the Google button.
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div className="relative text-center text-xs text-muted">
              <span className="bg-white px-3 relative z-10">or continue with email</span>
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t border-border" />
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Nimal Silva"
              icon={<User className="h-4 w-4" />}
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              icon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="+94 77 123 4567"
              icon={<Phone className="h-4 w-4" />}
              error={errors.phone_number?.message}
              {...register('phone_number')}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Min. 8 characters"
              icon={<Lock className="h-4 w-4" />}
              error={errors.password?.message}
              {...register('password')}
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="Repeat your password"
              icon={<Lock className="h-4 w-4" />}
              error={errors.password_confirmation?.message}
              {...register('password_confirmation')}
            />

            <Button
              type="submit"
              loading={isSubmitting}
              size="lg"
              className="w-full mt-2"
            >
              Create Account
            </Button>
          </form>

          <p className="text-center text-sm text-muted mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-primary font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
