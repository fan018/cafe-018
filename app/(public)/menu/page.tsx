import { db } from '@/lib/db';
import { pageMeta } from '@/lib/meta';
import { MenuBrowser } from '@/components/menu-browser';
export const metadata = pageMeta('Menu', 'Browse coffee, breakfast, sandwiches, rice bowls and desserts at 018 Café.', '/menu');

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [query, categories, items] = await Promise.all([
    searchParams,
    db.category.findMany({ where: { enabled: true }, orderBy: [{ position: 'asc' }, { name: 'asc' }], select: { id: true, name: true } }),
    db.menuItem.findMany({ where: { published: true, category: { enabled: true } }, orderBy: [{ category: { position: 'asc' } }, { name: 'asc' }], include: { category: { select: { name: true } } } }),
  ]);
  const category = typeof query.category === 'string' ? query.category : undefined;
  return <section className="shell section page-section"><div className="page-intro"><h1>Our menu.</h1><p>From the first coffee to the last bite.</p></div><MenuBrowser key={category} categories={categories} items={items} initial={category} /></section>;
}
