'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ReCAPTCHA from 'react-google-recaptcha';
import { Mail, Phone, Send } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Button from '@/components/ui/Button';

const schema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Enter a valid email address'),
  phone: z
    .string()
    .min(8, 'Enter a valid phone number')
    .regex(/^[+\d\s()-]+$/, 'Enter a valid phone number'),
  message: z.string().min(10, 'Message should be at least 10 characters'),
});

type ContactFormValues = z.infer<typeof schema>;

export default function ContactPage() {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      message: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitSuccess(null);
    setSubmitError(null);

    const token = captchaToken;
    if (!token) {
      setSubmitError('Please complete reCAPTCHA verification.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          recaptchaToken: token,
        }),
      });

      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message || 'Failed to send message.');
      }

      setSubmitSuccess('Your message has been sent. We will contact you soon.');
      reset();
      setCaptchaToken(null);
      setCaptchaKey((prev) => prev + 1);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to send message.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1 bg-gradient-to-b from-primary/5 via-white to-white">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-10">
            <div className="lg:col-span-2 bg-primary rounded-3xl p-7 sm:p-8 text-white shadow-xl">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Contact Us</h1>
              <p className="mt-3 text-white/80 text-sm leading-relaxed">
                Need help with bookings, schedules, or payments? Send us a message and we will get
                back to you as quickly as possible.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3">
                  <Phone className="h-5 w-5 text-secondary" />
                  <div>
                    <p className="text-xs text-white/60 uppercase tracking-wider">Phone</p>
                    <a
                      href="tel:+94711708399"
                      className="text-sm font-semibold text-white hover:text-secondary transition-colors"
                    >
                      +94711708399
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3">
                  <Mail className="h-5 w-5 text-secondary" />
                  <div>
                    <p className="text-xs text-white/60 uppercase tracking-wider">Email</p>
                    <p className="text-sm font-semibold">support@bookkara.lk</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 bg-white rounded-3xl border border-border shadow-sm p-6 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">Send a Message</h2>
              <p className="text-sm text-muted mt-1 mb-6">
                Fill out the form below and complete reCAPTCHA before sending.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-foreground/85 mb-1.5">
                      First Name
                    </label>
                    <input
                      id="firstName"
                      {...register('firstName')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="John"
                    />
                    {errors.firstName && (
                      <p className="text-xs text-red-500 mt-1">{errors.firstName.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-foreground/85 mb-1.5">
                      Last Name
                    </label>
                    <input
                      id="lastName"
                      {...register('lastName')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="Perera"
                    />
                    {errors.lastName && (
                      <p className="text-xs text-red-500 mt-1">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-foreground/85 mb-1.5">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      {...register('email')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="john@email.com"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-foreground/85 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      {...register('phone')}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="+94 71 170 8399"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-foreground/85 mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="message"
                    {...register('message')}
                    rows={6}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
                    placeholder="Tell us how we can help you..."
                  />
                  {errors.message && (
                    <p className="text-xs text-red-500 mt-1">{errors.message.message}</p>
                  )}
                </div>

                <div>
                  {siteKey ? (
                    <ReCAPTCHA
                      key={captchaKey}
                      sitekey={siteKey}
                      onChange={(token) => setCaptchaToken(token)}
                    />
                  ) : (
                    <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      reCAPTCHA is not configured yet. Set NEXT_PUBLIC_RECAPTCHA_SITE_KEY to enable it.
                    </p>
                  )}
                </div>

                {submitError && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {submitError}
                  </p>
                )}

                {submitSuccess && (
                  <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    {submitSuccess}
                  </p>
                )}

                <Button
                  type="submit"
                  loading={isSubmitting}
                  disabled={!siteKey}
                  className="w-full sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
