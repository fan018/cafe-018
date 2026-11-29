import { Gallery } from '@/components/gallery';
import { db } from '@/lib/db';
import { pageMeta } from '@/lib/meta';
export const metadata = pageMeta('Gallery', 'Take a look around 018 Café.', '/gallery');

export default async function GalleryPage() {
  const images = await db.galleryImage.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'asc' }] });
  return <section className="shell section page-section"><div className="page-intro"><h1>Gallery.</h1><p>A look around the café.</p></div><Gallery images={images} /></section>;
}
