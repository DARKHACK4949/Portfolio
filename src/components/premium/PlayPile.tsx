'use client';
/* Homepage Playground: small interaction tiles thrown wide that settle into a loose pile
   as you scroll in, with the word coming into focus among them. */
import { useEffect, useRef, type CSSProperties } from 'react';
import { PLAY } from '@/data/chapters';
import { Placeholder } from './Chapter';

/* where each tile lands, in % of the stage, plus its tilt and width */
const SPOTS = [
  { x: -36, y: -17, r: -6, w: 19 }, { x: -13, y: -21, r: 3, w: 17 }, { x: 13, y: -20, r: -2, w: 19 },
  { x: 36, y: -15, r: 5, w: 18 }, { x: -38, y: 16, r: 4, w: 20 }, { x: -14, y: 20, r: -4, w: 19 },
  { x: 14, y: 21, r: 3, w: 18 }, { x: 37, y: 17, r: -5, w: 20 },
];

export default function PlayPile() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.style.setProperty('--g', '1'); return; }
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const g = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.55 + r.height * 0.45)));
      el.style.setProperty('--g', g.toFixed(3));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener('scroll', on, { passive: true });
    paint();
    return () => removeEventListener('scroll', on);
  }, []);

  return (
    <div className="pp" ref={box}>
      <div className="pp-stage">
        {PLAY.slice(0, SPOTS.length).map((p, i) => {
          const s = SPOTS[i];
          return (
            <a key={p.name} href="/playground" className="pp-t reel" data-t={p.t} tabIndex={-1} aria-hidden="true"
               style={{ '--x': s.x, '--y': s.y, '--r': s.r, '--w': s.w, '--i': i } as CSSProperties}>
              <span className="sl-bg" />
              <Placeholder s={{ shape: p.shape }} />
            </a>
          );
        })}
        <h2 className="pp-h" id="play-h">Playground</h2>
      </div>
      <a className="pp-go" href="/playground">Explore the Playground
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </a>
    </div>
  );
}
