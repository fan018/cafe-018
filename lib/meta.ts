import type { Metadata } from 'next';
export function pageMeta(title: string, description: string, path: string): Metadata {
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path, type: 'website', siteName: '018 Café', images: ['/photos/hero.jpg'] } };
}
