import './globals.css';
import { Fraunces, Inter } from 'next/font/google';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SITE_URL, SITE_NAME, jsonLdString } from '../lib/site';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-display' });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Saranda, Albania: Local Travel Guide, Beaches & Things to Do',
    template: '%s | Saranda Guide'
  },
  description:
    'Plan your trip to Saranda, Albania: the best beaches, things to do, where to stay, the Corfu ferry, Butrint and Ksamil, plus local restaurants and hotels.',
  // './' gives every page its own canonical address
  alternates: { canonical: './' },
  openGraph: { siteName: SITE_NAME, type: 'website', locale: 'en_US', url: './' },
  twitter: { card: 'summary_large_image' }
};

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  alternateName: 'SarandaGuide.com',
  url: SITE_URL
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(siteJsonLd) }}
        />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
