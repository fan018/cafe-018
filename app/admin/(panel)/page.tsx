import Link from 'next/link';
import { db, activeOffers } from '@/lib/db';
import { requireAdmin } from '@/lib/security';

export default async function AdminDashboard() {
  await requireAdmin();
  const [items, categories, available, unavailable, offers, enquiries, unread] = await Promise.all([
    db.menuItem.count(), db.category.count(), db.menuItem.count({ where: { available: true } }),
    db.menuItem.count({ where: { available: false } }), db.offer.count({ where: activeOffers() }),
    db.enquiry.count(), db.enquiry.count({ where: { read: false } }),
  ]);
  return <><div className="admin-heading"><h1>Overview</h1><p>Review menu availability, offers and enquiries.</p></div>
    <div className="stats">{[
      ['Total menu items', items, 'menu'], ['Total categories', categories, 'categories'], ['Available products', available, 'menu?status=available'],
      ['Unavailable products', unavailable, 'menu?status=unavailable'], ['Active offers', offers, 'offers?status=active'], ['Customer enquiries', enquiries, 'enquiries'],
    ].map(([label, count, href]) => <Link key={label} className="stat" href={'/admin/' + href}><span>{label}</span><strong>{count}</strong>{label === 'Customer enquiries' && <small>{unread} unread</small>}</Link>)}</div>
  </>;
}
