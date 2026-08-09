import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { EVProvider } from '@/lib/context/ev-context';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ChargeGoh — The AI-Powered EV Companion Platform',
  description:
    'Manage your EV, automatically detect charger compatibility, plan trips, and make intelligent charging decisions tailored specifically for your electric vehicle.',
  keywords: [
    'ChargeGoh',
    'EV Companion',
    'Electric Vehicle',
    'EV Charger Finder',
    'CCS2 Charger',
    'Tata Nexon EV',
    'Ather 450X',
    'Ola S1 Pro',
    'Bajaj Chetak',
    'Smart Charging',
    'EV Trip Planner',
    'Open Charge Map',
  ],
  authors: [{ name: 'ChargeGoh Team' }],
  applicationName: 'ChargeGoh',
  openGraph: {
    title: 'ChargeGoh — The AI-Powered EV Companion Platform',
    description:
      'Manage your EV, automatically detect charger compatibility, plan trips, and make intelligent charging decisions tailored specifically for your electric vehicle.',
    siteName: 'ChargeGoh',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ChargeGoh — The AI-Powered EV Companion Platform',
    description:
      'Manage your EV, automatically detect charger compatibility, plan trips, and make intelligent charging decisions.',
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#070709] text-gray-100 antialiased selection:bg-[#00FF66] selection:text-[#070709]`}>
        <EVProvider>{children}</EVProvider>
      </body>
    </html>
  );
}
