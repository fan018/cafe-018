'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Utensils, ListTree, Tag, Images, Settings2, Mail, PanelLeft, LogOut, ExternalLink } from 'lucide-react';
import { logout } from '@/lib/actions';

const navigation = [
  { path: '/admin', label: 'Overview', icon: LayoutDashboard },
  { path: '/admin/menu', label: 'Menu items', icon: Utensils },
  { path: '/admin/categories', label: 'Categories', icon: ListTree },
  { path: '/admin/offers', label: 'Offers', icon: Tag },
  { path: '/admin/gallery', label: 'Gallery', icon: Images },
  { path: '/admin/settings', label: 'Website content', icon: Settings2 },
  { path: '/admin/enquiries', label: 'Enquiries', icon: Mail },
];

export function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileAt, setMobileAt] = useState<string | null>(null);
  const mobileOpen = mobileAt === path;
  return <div className={'admin-shell' + (collapsed ? ' admin-collapsed' : '') + (mobileOpen ? ' admin-mobile-open' : '')}>
    <aside className="admin-sidebar" id="admin-nav"><Link className="wordmark" href="/admin" aria-label="Admin overview">018.</Link>
      <nav aria-label="Admin navigation">{navigation.map(({ path: href, label, icon: Icon }) => <Link href={href} title={label} key={href} onClick={() => setMobileAt(null)} aria-current={path === href ? 'page' : undefined}><Icon size={20} /><span>{label}</span></Link>)}</nav>
    </aside>
    <div className="admin-body"><header className="admin-top">
      <button className="icon-button desktop-panel" type="button" aria-label="Toggle sidebar labels" aria-expanded={!collapsed} aria-controls="admin-nav" onClick={() => setCollapsed(!collapsed)}><PanelLeft size={21} /></button>
      <button className="icon-button mobile-panel" type="button" aria-label="Toggle admin navigation" aria-expanded={mobileOpen} aria-controls="admin-nav" onClick={() => setMobileAt(mobileOpen ? null : path)}><PanelLeft size={21} /></button>
      <Link href="/" className="public-link">View website <ExternalLink size={14} /></Link>
      <div className="admin-account"><span title={email}>{email}</span><form action={logout}><button type="submit" className="icon-button" aria-label="Sign out" title="Sign out"><LogOut size={20} /></button></form></div>
    </header><main id="main" className="admin-main">{children}</main></div>
  </div>;
}
