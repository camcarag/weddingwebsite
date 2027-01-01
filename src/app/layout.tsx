import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
});

const preview = {
  title: "Cam & Jon’s Wedding",
  description: "Welcome to our wedding weekend!",
  images: [{
    url: "/cam-jon-link.jpg",
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: "Cam & Jon embroidered in burgundy on cream fabric",
  }],
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.RSVP_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : `http://127.0.0.1:${process.env.PORT || 3000}`)),
  openGraph: { ...preview, type: "website" },
  twitter: { ...preview, card: "summary_large_image" },
  title: "Cam & Jon: Save the Date",
  description: "Save the date for our wedding.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
