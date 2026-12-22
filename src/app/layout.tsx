import type { Metadata, Viewport } from 'next';
import '@/styles/fonts.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://sanyam.space'),
  title: 'Sanyam Sharma, Product Designer',
  description: 'Sanyam Sharma, product designer at Psquare in Mohali. Product design on the surface, design systems underneath.',
  alternates: { canonical: '/' },
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    url: 'https://sanyam.space/',
    title: 'Sanyam Sharma, Product Designer',
    description: 'Product design on the surface. Design systems underneath.',
    images: ['/media/og.png'],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

/* Picks the saved theme, or the system one, before anything paints. */
const THEME = `{let s=null;try{s=localStorage.getItem('theme')}catch(e){}document.documentElement.setAttribute('data-theme',s||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        <meta name="theme-color" content="#F3F4F2" id="tc" />
        <link rel="preload" href="/fonts/geist-latin-wght.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/faculty-glyphic-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
