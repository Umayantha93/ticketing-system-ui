import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { z } from 'zod';

export const runtime = 'nodejs';

const requestSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z
    .string()
    .min(8)
    .regex(/^[+\d\s()-]+$/),
  message: z.string().min(10),
  recaptchaToken: z.string().min(1),
});

const recaptchaResponseSchema = z.object({
  success: z.boolean(),
  score: z.number().optional(),
  'error-codes': z.array(z.string()).optional(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = requestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json({ message: 'Invalid contact form data.' }, { status: 400 });
    }

    const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
    if (!recaptchaSecret) {
      return NextResponse.json(
        { message: 'reCAPTCHA is not configured on the server.' },
        { status: 500 }
      );
    }

    const verifyResponse = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        secret: recaptchaSecret,
        response: parsed.data.recaptchaToken,
      }),
      cache: 'no-store',
    });

    const verifyJson = await verifyResponse.json();
    const verifyParsed = recaptchaResponseSchema.safeParse(verifyJson);

    if (!verifyParsed.success || !verifyParsed.data.success) {
      return NextResponse.json(
        { message: 'reCAPTCHA verification failed. Please try again.' },
        { status: 400 }
      );
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpFrom = process.env.SMTP_FROM || smtpUser;
    const contactReceiver = process.env.CONTACT_RECEIVER_EMAIL || smtpUser;

    if (!smtpHost || !smtpUser || !smtpPass || !smtpFrom || !contactReceiver) {
      return NextResponse.json(
        { message: 'Email service is not configured on the server.' },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const { firstName, lastName, email, phone, message } = parsed.data;

    const subject = `New Contact Message - ${firstName} ${lastName}`;
    const textBody = [
      'New contact message received.',
      '',
      `First Name: ${firstName}`,
      `Last Name: ${lastName}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      '',
      'Message:',
      message,
    ].join('\n');

    const htmlBody = `
      <h2>New contact message received</h2>
      <p><strong>First Name:</strong> ${firstName}</p>
      <p><strong>Last Name:</strong> ${lastName}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>Message:</strong></p>
      <p>${message.replace(/\n/g, '<br/>')}</p>
    `;

    await transporter.sendMail({
      from: smtpFrom,
      to: contactReceiver,
      replyTo: email,
      subject,
      text: textBody,
      html: htmlBody,
    });

    return NextResponse.json({ message: 'Message sent successfully.' });
  } catch {
    return NextResponse.json(
      { message: 'Unexpected error while sending your message.' },
      { status: 500 }
    );
  }
}
