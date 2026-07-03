'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Bus, Mail, Lock, User, Phone } from 'lucide-react';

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
  const { register: registerUser } = useAuth();
  const router = useRouter();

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

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-secondary via-orange-500 to-amber-500 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-20 w-72 h-72 rounded-full bg-white" />
          <div className="absolute bottom-10 left-10 w-64 h-64 rounded-full bg-primary" />
        </div>
        <div className="relative z-10 text-center">
          <Link href="/" className="flex items-center gap-3 justify-center mb-8">
            <div className="bg-white rounded-2xl p-3">
              <Bus className="h-8 w-8 text-secondary" />
            </div>
            <span className="text-white font-extrabold text-3xl">
              Lanka<span className="text-white/80">Express</span>
            </span>
          </Link>
          <h2 className="text-3xl font-bold text-white mb-4">
            Start Booking Today
          </h2>
          <p className="text-white/80 text-lg leading-relaxed max-w-sm">
            Create your account and enjoy seamless bus ticket booking. Choose
            your seat, pay online, and travel comfortably.
          </p>
          <div className="mt-10 space-y-3">
            {[
              '✅ Free to register',
              '✅ Book any trip instantly',
              '✅ Secure card payments',
              '✅ View booking history',
            ].map((item) => (
              <div key={item} className="text-white font-medium text-sm">
                {item}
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

          <h1 className="text-2xl font-bold text-foreground mb-1">
            Create Account
          </h1>
          <p className="text-muted text-sm mb-8">
            Register as a passenger to start booking tickets.
          </p>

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
