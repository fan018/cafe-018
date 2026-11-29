import { settings } from '@/lib/db';
import { PublicNav } from '@/components/public-nav';
import { Footer } from '@/components/public-content';
export const dynamic = 'force-dynamic';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const site = await settings();
  return <><PublicNav logo={site.logo} image={site.logoImage} /><main id="main">{site.demoMode && <p className="demo-notice">Demo site · Sample menu, offers and photography</p>}{children}</main><Footer site={site} /></>;
}
