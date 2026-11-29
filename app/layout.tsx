import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title: { default: '018 Café', template: '%s | 018 Café' },
  description: 'Specialty coffee, feel-good food and a little room to slow down.',
  openGraph: { siteName: '018 Café', type: 'website', title: '018 Café', description: 'Specialty coffee and feel-good food.', images: ['/photos/hero.jpg'] },
};
export default function Root({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a href="#main" className="skip-link">Skip to content</a>{children}</body></html>;
}
