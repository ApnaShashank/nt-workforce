import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/store';

export const metadata: Metadata = {
  title: 'NT Workforce Management System — NT TalentBridge Enterprises',
  description:
    'Nationwide examination manpower tracking, GPS + selfie attendance, OTP candidate PWA, and central admin approval platform.',
};

const THEME_INIT_SCRIPT = `
try {
  var raw = localStorage.getItem('nt_workforce_next_v2');
  if (raw) {
    var parsed = JSON.parse(raw);
    if (parsed && parsed.theme) document.documentElement.setAttribute('data-theme', parsed.theme);
  } else {
    document.documentElement.setAttribute('data-theme', 'studio');
  }
} catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="studio" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
