import type { Metadata } from 'next';
import '@/styles/globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { I18nProvider } from '@/lib/i18n';
import { AuthProvider } from '@/components/providers/AuthProvider';

export const metadata: Metadata = {
  title: 'عالم لمات — منصة إدارة العمليات',
  description: 'منصة داخلية لإدارة الأقسام والمهام والمشاريع والأهداف',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" data-theme="dark" suppressHydrationWarning>
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
        <script dangerouslySetInnerHTML={{
          __html: `
            tailwind.config = {
              darkMode: ['class', '[data-theme="dark"]'],
              theme: {
                extend: {
                  colors: {
                    brand: {
                      50: 'var(--brand-50)',
                      100: 'var(--brand-100)',
                      200: 'var(--brand-200)',
                      300: 'var(--brand-300)',
                      400: 'var(--brand-400)',
                      500: 'var(--brand-500)',
                      600: 'var(--brand-600)',
                      700: 'var(--brand-700)',
                      800: 'var(--brand-800)',
                      900: 'var(--brand-900)',
                    },
                    surface: {
                      DEFAULT: 'var(--bg-primary)',
                      card: 'var(--surface-card)',
                      hover: 'var(--surface-hover)',
                      active: 'var(--surface-active)',
                      input: 'var(--surface-input)',
                    },
                    primary: 'var(--text-primary)',
                    secondary: 'var(--text-secondary)',
                    tertiary: 'var(--text-tertiary)',
                    default: 'var(--border-default)',
                    light: 'var(--border-light)',
                    error: {
                      DEFAULT: 'var(--status-error)',
                      50: 'var(--status-error-bg)',
                      100: 'var(--status-error-bg)',
                      200: 'var(--status-error-bg)',
                      400: 'var(--status-error)',
                      500: 'var(--status-error)',
                      700: 'var(--status-error)',
                    },
                    success: {
                      DEFAULT: 'var(--status-success)',
                      50: 'var(--status-success-bg)',
                      100: 'var(--status-success-bg)',
                      200: 'var(--status-success-bg)',
                      400: 'var(--status-success)',
                      500: 'var(--status-success)',
                      700: 'var(--status-success)',
                    },
                    warning: {
                      DEFAULT: 'var(--status-warning)',
                      50: 'var(--status-warning-bg)',
                      100: 'var(--status-warning-bg)',
                      200: 'var(--status-warning-bg)',
                      400: 'var(--status-warning)',
                      500: 'var(--status-warning)',
                      700: 'var(--status-warning)',
                    },
                    info: {
                      DEFAULT: 'var(--status-info)',
                      50: 'var(--status-info-bg)',
                      100: 'var(--status-info-bg)',
                      200: 'var(--status-info-bg)',
                      400: 'var(--status-info)',
                      500: 'var(--status-info)',
                      700: 'var(--status-info)',
                    }
                  },
                  fontFamily: {
                    arabic: ['"IBM Plex Sans Arabic"', 'sans-serif'],
                  }
                }
              }
            }
          `
        }} />
      </head>
      <body>
        <ThemeProvider>
          <I18nProvider>
            <AuthProvider>
              {children}
            </AuthProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
