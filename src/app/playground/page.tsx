import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { PLAY } from '@/data/chapters';
import { Bar } from '@/components/Chrome';
import { Placeholder } from '@/components/premium/Chapter';
import Dock from '@/components/premium/Dock';
import ThemeButton from '@/components/premium/ThemeButton';
import '@/styles/home.css';
import '@/styles/premium.css';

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
          <a className="pg-back" href="/#playground">Back to work</a>
          <h1>Playground</h1>
          <p>Small interactions, pulled out of the products I design and out of this site. <b>Each one is a decision you can feel</b>, not just see.</p>
        </header>
        <div className="pg-grid wrap">
          {PLAY.map((p, i) => (
            <figure key={p.name} className={`pg-t${p.size ? ` ${p.size}` : ''}`} style={{ '--i': i } as CSSProperties}>
              <div className="pg-c reel" data-t={p.t}>
                <span className="sl-bg" />
                <Placeholder s={{ shape: p.shape }} />
              </div>
              <figcaption><b>{p.name}</b><span>{p.from}</span></figcaption>
            </figure>
          ))}
        </div>
      </main>
      <Dock mode="home" page="playground" />
      <ThemeButton />
    </>
  );
}
