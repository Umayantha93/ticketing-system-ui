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
