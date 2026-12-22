import type { Metadata } from 'next';
import { PLAY } from '@/data/chapters';
import { Bar } from '@/components/Chrome';
import PlayView from '@/components/premium/PlayView';
import Island from '@/components/v3/Island';
import ThemeButton from '@/components/premium/ThemeButton';
import '@/styles/home.css';
import '@/styles/premium.css';
import '@/styles/v3.css';

export const metadata: Metadata = {
  title: 'Playground | Sanyam Sharma',
  description: 'Small interactions from the products I design and from this site.',
  alternates: { canonical: '/playground' },
};

export default function Playground() {
  return (
    <>
      <Bar home={false} />
      <main id="top" className="pg">
        <header className="pg-h wrap">
          <a className="pg-back" href="/">Sanyam Sharma</a>
          <h1>Playground</h1>
          <p>Small interactions, pulled out of the products I design and out of this site. <b>Each one is a decision you can feel</b>, not just see.</p>
        </header>
        <PlayView items={PLAY} />
      </main>
      <Island page="playground" />
      <ThemeButton />
    </>
  );
}
