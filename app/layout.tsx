import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "sonner";
import GoogleAuthProvider from "@/components/providers/GoogleAuthProvider";
import ServiceWorkerCleanup from "@/components/providers/ServiceWorkerCleanup";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://bookkara.com"),
  title: "BookKara — Smart Bus Ticket Booking",
  description:
    "Discover buses, compare schedules, and book seats in minutes with BookKara.",
  icons: {
    icon: "/bookkara-logo.png",
    shortcut: "/bookkara-logo.png",
    apple: "/bookkara-logo.png",
  },
  openGraph: {
    title: "BookKara — Smart Bus Ticket Booking",
    description:
      "Discover buses, compare schedules, and book seats in minutes with BookKara.",
    siteName: "BookKara",
    url: "https://bookkara.com",
    images: [
      {
        url: "https://bookkara.com/bookkara-logo.png?v=20260723",
        width: 1187,
        height: 322,
        alt: "BookKara — Smart Bus Ticket Booking",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BookKara — Smart Bus Ticket Booking",
    description:
      "Discover buses, compare schedules, and book seats in minutes with BookKara.",
    images: ["https://bookkara.com/bookkara-logo.png?v=20260723"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${manrope.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <head>
        <meta property="og:title" content="BookKara — Smart Bus Ticket Booking" />
        <meta
          property="og:description"
          content="Discover buses, compare schedules, and book seats in minutes with BookKara."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://bookkara.com" />
        <meta property="og:site_name" content="BookKara" />
        <meta
          property="og:image"
          content="https://bookkara.com/bookkara-logo.png?v=20260723"
        />
        <meta property="og:image:secure_url" content="https://bookkara.com/bookkara-logo.png?v=20260723" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1187" />
        <meta property="og:image:height" content="322" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="BookKara — Smart Bus Ticket Booking" />
        <meta
          name="twitter:description"
          content="Discover buses, compare schedules, and book seats in minutes with BookKara."
        />
        <meta
          name="twitter:image"
          content="https://bookkara.com/bookkara-logo.png?v=20260723"
        />

        <link rel="icon" href="/bookkara-logo.png?v=20260723" sizes="32x32" type="image/png" />
        <link rel="icon" href="/bookkara-logo.png?v=20260723" sizes="192x192" type="image/png" />
        <link rel="apple-touch-icon" href="/bookkara-logo.png?v=20260723" />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ServiceWorkerCleanup />
        <GoogleAuthProvider>
          <AuthProvider>
            {children}
            <Toaster position="top-right" richColors />
          </AuthProvider>
        </GoogleAuthProvider>
      </body>
    </html>
  );
}
