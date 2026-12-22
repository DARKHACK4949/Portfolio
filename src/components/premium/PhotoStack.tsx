'use client';
/* About: a loose pile of photos. The one on top is in colour with a white border; the rest wait
   behind it in halftone. Tap one (or use the arrow keys) to bring it to the front. */
import { useState, type CSSProperties } from 'react';

const PICS = [
  { src: '/media/portrait.webp', alt: 'Sanyam in the Himachal hills, in a black hoodie', pos: '50% 30%', cap: 'Me, back home' },
  { src: '/media/hills.webp', alt: 'A river running down a green valley in the hills', pos: '50% 62%', cap: 'A river valley in the hills' },
  { src: '/media/photos/p1.webp', alt: 'Snow peaks above a forested ridge', pos: '50% 62%', cap: 'Snow peaks above the ridge' },
  { src: '/media/photos/p3.webp', alt: 'A hill village with a temple tower under snow mountains', pos: '50% 70%', cap: 'A temple village under the snow' },
  { src: '/media/photos/p2.webp', alt: 'Orchard trees in evening light below the mountains', pos: '50% 55%', cap: 'Orchards in the evening' },
  { src: '/media/photos/p5.webp', alt: 'Prayer flags over a mountain valley', pos: '50% 40%', cap: 'Prayer flags over the valley' },
];
/* resting spots behind the front photo: x, y in %, rotation in deg */
const FAN = [[0, 0, -2], [-24, -4, -10], [23, -6, 8], [-15, 10, 5], [17, 9, -6], [2, -12, 3]];

export default function PhotoStack() {
  const [top, setTop] = useState(0);
  const n = PICS.length;
  const go = (i: number) => setTop(((i % n) + n) % n);
  return (
    <div className="pst" role="group" aria-roledescription="photo stack" aria-label="Photos"
         onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(top + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(top - 1); } }}>
      <div className="pst-stage">
        {PICS.map((p, i) => {
          const d = (i - top + n) % n; // 0 is the front
          const [x, y, r] = FAN[d];
          return (
            <button key={p.src} type="button" className={`pst-p${d === 0 ? ' on' : ''}`}
                    style={{ '--x': `${x}%`, '--y': `${y}%`, '--r': `${r}deg`, zIndex: n - d } as CSSProperties}
                    aria-label={d === 0 ? `${p.alt}, photo ${i + 1} of ${n}` : `Bring forward: ${p.alt}`} aria-current={d === 0 ? 'true' : undefined}
                    onClick={() => (d === 0 ? go(top + 1) : go(i))}>
              <img src={p.src} alt="" style={{ objectPosition: p.pos }} loading="lazy" decoding="async" draggable={false} />
            </button>
          );
        })}
      </div>
      <p className="pst-cap" aria-live="polite"><span>{PICS[top].cap}</span><em>{top + 1} of {n}</em></p>
    </div>
  );
}
