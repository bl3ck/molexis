import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AppProviders from "./providers";
import Header from "@/components/header";
import Footer from "@/components/footer";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import AmplitudeProvider from "@/components/AmplitudeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Molexis - Chemical Substance Analysis",
  description: "Chemical Substance Analysis and Properties",
  icons: {
    icon: "./favicon.ico",
    shortcut: "./favicon.ico",
    apple: "./apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isProduction = process.env.NODE_ENV === 'production';
  const amplitudeKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* Amplitude Analytics - Production Only */}
        {isProduction && amplitudeKey && (
          <>
            <Script
              src={`https://cdn.amplitude.com/script/${amplitudeKey}.js`}
              strategy="afterInteractive"
            />
            <AmplitudeProvider amplitudeKey={amplitudeKey}>
              <AppProviders>
                <Header />
                {children}
                <Footer/>
              </AppProviders>
            </AmplitudeProvider>
          </>
        )}
        {(!isProduction || !amplitudeKey) && (
          <AppProviders>
            <Header />
            {children}
            <Footer/>
          </AppProviders>
        )}
        <Analytics />
      </body>
    </html>
  );
}
