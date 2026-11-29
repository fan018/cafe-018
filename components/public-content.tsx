import Link from 'next/link';
import { Instagram, MapPin, MessageCircle, Phone, Clock3 } from 'lucide-react';
import type { SiteSettings } from '@prisma/client';
import { Photo } from './photo';

export function ContactDetails({ site }: { site: SiteSettings }) {
  return <div className="contact-details">
    <div><MapPin size={20} /><section><h3>Find us</h3><p>{site.address || 'Address coming soon.'}</p>{site.maps && <a href={site.maps} target="_blank" rel="noreferrer">Open in Google Maps</a>}</section></div>
    <div><Clock3 size={20} /><section><h3>Opening hours</h3><p>{site.hours || 'Hours coming soon.'}</p></section></div>
    {(site.phone || site.whatsapp) && <div><Phone size={20} /><section><h3>Get in touch</h3>{site.phone && <a href={'tel:' + site.phone.replace(/[^+\d]/g, '')}>{site.phone}</a>}{site.whatsapp && <a className="whatsapp" href={'https://wa.me/' + site.whatsapp.replace(/\D/g, '')} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp us</a>}</section></div>}
  </div>;
}
export function Footer({ site }: { site: SiteSettings }) {
  return <footer className="site-footer"><div className="shell footer-main">
    <div><Link className="wordmark" href="/" aria-label="018 Café home">{site.logoImage ? <Photo src={site.logoImage} alt={site.logo} className="logo-image" sizes="100px" /> : site.logo}</Link><p>{site.footer}</p></div>
    <nav aria-label="Footer navigation"><Link href="/menu">Menu</Link><Link href="/about">About</Link><Link href="/gallery">Gallery</Link><Link href="/contact">Contact</Link></nav>
    {site.instagram && <a href={site.instagram} target="_blank" rel="noreferrer"><Instagram size={19} /> Instagram</a>}
  </div><div className="shell footer-bottom">© {new Date().getFullYear()} 018 Café</div></footer>;
}
