'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Photo } from './photo';

export const links = [['Home', '/'], ['Menu', '/menu'], ['About', '/about'], ['Gallery', '/gallery'], ['Contact', '/contact']];
export function PublicNav({ logo, image }: { logo: string; image: string }) {
  const path = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === path;
  return <header className="site-header"><div className="shell nav-inner">
    <Link href="/" aria-label="018 Café home" className="wordmark">{image ? <Photo src={image} alt={logo} className="logo-image" sizes="100px" /> : logo}</Link>
    <button className="nav-toggle icon-button" aria-expanded={open} aria-controls="main-nav" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpenedAt(open ? null : path)}>{open ? <X /> : <Menu />}</button>
    <nav id="main-nav" aria-label="Main navigation" className={open ? 'nav-open' : ''}>{links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpenedAt(null)} aria-current={path === href ? 'page' : undefined}>{label}</Link>)}</nav>
    <Link href="/contact" className="visit">Visit us</Link>
  </div></header>;
}
