import Link from 'next/link';
import { activeOffers, db, settings } from '@/lib/db';
import { Photo } from '@/components/photo';
import { ContactDetails } from '@/components/public-content';
import { ProductCard } from '@/components/menu-browser';
import { Reveal } from '@/components/reveal';
import { pageMeta } from '@/lib/meta';

export const metadata = { ...pageMeta('018 Café', 'Specialty coffee, feel-good food and a little room to slow down.', '/'), title: { absolute: '018 Café' } };

export default async function Home() {
  const [site, categories, best, offers, gallery, testimonials] = await Promise.all([
    settings(),
    db.category.findMany({ where: { enabled: true, items: { some: { published: true } } }, orderBy: [{ position: 'asc' }, { name: 'asc' }], take: 7 }),
    db.menuItem.findMany({ where: { published: true, available: true, bestseller: true, category: { enabled: true } }, include: { category: { select: { name: true } } }, orderBy: { name: 'asc' }, take: 3 }),
    db.offer.findMany({ where: activeOffers(), orderBy: { startsAt: 'desc' } }),
    db.galleryImage.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], take: 3 }),
    db.testimonial.findMany({ orderBy: { createdAt: 'desc' }, take: 3 }),
  ]);
  return <>
    <section className="hero">
      <Photo src={site.heroImage} alt="" priority sizes="100vw" className="hero-image" />
      <div className="shell hero-inner"><div className="hero-content"><p className="eyebrow">Coffee · Kitchen · Café</p><h1>{site.heroHeading === 'Good Food. Better Moods.' ? <>Good Food.<br /><em>Better Moods.</em></> : site.heroHeading}</h1><p>{site.heroDescription}</p><Link href="/menu" className="button accent">Explore menu</Link></div></div>
    </section>
    {!!categories.length && <section className="shell section"><div className="section-heading"><div><p className="eyebrow">The menu</p><h2>Find your favourite.</h2></div><Link href="/menu" className="text-link">Full menu</Link></div>
      <div className="category-grid">{categories.map(category => <Link className="category-card" key={category.id} href={'/menu?category=' + category.id}><Photo src={category.image} alt="" sizes="(max-width: 600px) 44vw, 15vw" /><span>{category.name}</span></Link>)}</div>
    </section>}
    {!!best.length && <section className="section tint"><div className="shell"><div className="section-heading"><div><p className="eyebrow">On repeat</p><h2>Café favourites.</h2></div></div><div className="product-grid">{best.map(item => <ProductCard key={item.id} item={item} />)}</div></div></section>}
    {!!offers.length && <section className="shell section"><div className="section-heading"><h2>Current offers.</h2></div><div className="offers">{offers.map(offer => <article key={offer.id}><Photo src={offer.image} alt="" /><div><h3>{offer.title}</h3><p>{offer.description}</p></div></article>)}</div></section>}
    <section className="tint"><div className="shell split section"><Photo src={site.aboutImage} alt="Seating inside a café" /><Reveal><p className="eyebrow">About 018 Café</p><h2>Take a little time.</h2><p>{site.about}</p><Link className="text-link" href="/about">Our story</Link></Reveal></div></section>
    {!!gallery.length && <section className="shell section"><div className="section-heading"><h2>Around the café.</h2><Link className="text-link" href="/gallery">View gallery</Link></div><div className="gallery-grid">{gallery.map(image => <Photo key={image.id} src={image.image} alt={image.caption} />)}</div></section>}
    <section className="section tint"><div className="shell"><h2>Guest notes.</h2>{testimonials.length ? <div className="quote-grid">{testimonials.map(note => <figure key={note.id}><blockquote>{note.quote}</blockquote><figcaption>{note.attribution}{note.demo && ' · Demo testimonial'}</figcaption></figure>)}</div> : <p>Guest testimonials will appear here once available.</p>}</div></section>
    <section className="shell section split visit-section"><div><p className="eyebrow">Plan a visit</p><h2>See you at 018.</h2><Link className="text-link" href="/contact">Contact us</Link></div><ContactDetails site={site} /></section>
  </>;
}
