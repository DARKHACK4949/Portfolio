'use client';
/* "Off screen": the hill photos, thrown wide, gather into a loose pile as you scroll in.
   Tap one to lift it out of the pile and see it properly. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';

const PHOTOS = [
  { src: '/media/hills.webp', alt: 'A river running down a green valley', x: -36, y: -8, r: -7, w: 21 },
  { src: '/media/photos/p1.webp', alt: 'Snow peaks above a forested ridge', x: -16, y: 10, r: 4, w: 27 },
  { src: '/media/photos/p3.webp', alt: 'A hill town under snow mountains', x: 3, y: -12, r: -3, w: 20 },
  { src: '/media/photos/p2.webp', alt: 'Orchard trees in evening light', x: 20, y: 12, r: 6, w: 27 },
  { src: '/media/photos/p5.webp', alt: 'Prayer flags against the peaks', x: 37, y: -6, r: -5, w: 19 },
  { src: '/media/photos/p6.webp', alt: 'Evening clouds over the ridge', x: -2, y: 22, r: 2, w: 24 },
];

export default function Pile() {
  const box = useRef<HTMLDivElement>(null);
  const [lift, setLift] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.style.setProperty('--g', '1'); return; }
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      /* 0 when the section's top meets the bottom of the screen, 1 when it is centred */
      const g = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.5 + r.height * 0.5)));
      el.style.setProperty('--g', g.toFixed(3));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener('scroll', on, { passive: true });
    paint();
    return () => removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (lift === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setLift(null); if (e.key === 'ArrowRight') setLift((lift + 1) % PHOTOS.length); if (e.key === 'ArrowLeft') setLift((lift + PHOTOS.length - 1) % PHOTOS.length); };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [lift]);

  return (
    <div className={`pile2${lift !== null ? ' lifted' : ''}`} ref={box}>
      <h2 className="pile-h" id="photos-h">Off screen</h2>
      <p className="pile-sub">Mostly the hills back home. Tap one.</p>
      <div className="pile-in">
        {PHOTOS.map((p, i) => (
          <button key={p.src} type="button" className={`ph${lift === i ? ' up' : ''}`}
                  style={{ '--x': p.x, '--y': p.y, '--r': p.r, '--w': p.w, '--i': i } as CSSProperties}
                  aria-label={lift === i ? `Put back: ${p.alt}` : `Lift photo: ${p.alt}`}
                  onClick={() => setLift(lift === i ? null : i)}>
            <img src={p.src} alt={p.alt} loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      {lift !== null && <button type="button" className="pile-scrim" aria-label="Put the photo back" onClick={() => setLift(null)} />}
    </div>
  );
}
