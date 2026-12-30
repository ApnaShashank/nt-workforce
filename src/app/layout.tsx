import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/store';

export const metadata: Metadata = {
  title: 'NT TalentBridge — Workforce Attendance & Duty Platform',
  description:
    'Simple, reliable exam-centre workforce management: OTP login, GPS + selfie check-in/out, central admin approvals, and Excel/PDF reports.',
};

const THEME_INIT_SCRIPT = `
try {
  var raw = localStorage.getItem('nt_workforce_next_v4');
  if (raw) {
    var parsed = JSON.parse(raw);
    if (parsed && parsed.theme) document.documentElement.setAttribute('data-theme', parsed.theme);
  } else {
    document.documentElement.setAttribute('data-theme', 'daylight');
  }
} catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="daylight" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600&display=swap"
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
