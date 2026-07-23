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

const siteUrl = "https://bookkara.com";
const siteTitle = "BookKara — Smart Bus Ticket Booking";
const siteDescription =
  "Discover buses, compare schedules, and book seats in minutes with BookKara.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s | BookKara",
  },
  description: siteDescription,
  applicationName: "BookKara",
  keywords: [
    "bus tickets",
    "bus booking",
    "Sri Lanka buses",
    "BookKara",
    "online bus reservation",
  ],
  authors: [{ name: "BookKara" }],
  creator: "BookKara",
  publisher: "BookKara",
  alternates: {
    canonical: "/",
  },
  // app/favicon.ico, app/icon.png, app/apple-icon.png also auto-injected by Next
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: "BookKara",
    url: siteUrl,
    locale: "en_LK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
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
