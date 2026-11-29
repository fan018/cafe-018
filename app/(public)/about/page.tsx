import { Coffee, CookingPot, Armchair } from 'lucide-react';
import { settings } from '@/lib/db';
import { pageMeta } from '@/lib/meta';
import { Photo } from '@/components/photo';
export const metadata = pageMeta('About', 'The story and philosophy behind 018 Café.', '/about');

export default async function About() {
  const site = await settings();
  return <><section className="shell section split page-section"><div className="page-intro"><p className="eyebrow">Our story</p><h1>About 018 Café.</h1><p>{site.about}</p></div><Photo src={site.aboutImage} alt="Café seating and ambience" priority /></section>
    <section className="tint section"><div className="shell"><h2>What matters to us.</h2><div className="values">{[
      [Coffee, 'Coffee worth slowing down for', 'A short black coffee, a long iced one or something warm and milky. Take it at your own pace.'],
      [CookingPot, 'Food for the everyday', 'Simple breakfasts, filling bowls and something sweet to go with your coffee.'],
      [Armchair, 'A place to settle in', 'Drop by on your own or make time for a catch-up over lunch.'],
    ].map(([Icon, title, copy]) => { const Symbol = Icon as typeof Coffee; return <article key={String(title)}><Symbol size={26} /><h3>{String(title)}</h3><p>{String(copy)}</p></article>; })}</div></div></section>
    <section className="shell section"><Photo className="about-wide" src={site.heroImage} alt="A view of the café interior" sizes="100vw" /></section></>;
}
