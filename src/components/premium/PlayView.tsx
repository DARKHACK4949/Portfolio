'use client';
/* Playground: the same pieces as a grid to scan, or a shelf to flip through one at a time. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Play } from '@/data/chapters';
import { Placeholder } from './Chapter';

export default function PlayView({ items }: { items: Play[] }) {
  const [view, setView] = useState<'grid' | 'shelf'>('grid');
  const shelf = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);

  useEffect(() => {
    try { const v = localStorage.getItem('pg-view'); if (v === 'shelf') setView('shelf'); } catch { /* storage off */ }
  }, []);

  /* cover flow: each piece turns away the further it is from the middle of the shelf */
  useEffect(() => {
    const el = shelf.current;
    if (view !== 'shelf' || !el) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, bd = Infinity;
      [...el.children].forEach((c, i) => {
        const n = c as HTMLElement, w = n.offsetWidth, d = (n.offsetLeft + w / 2 - mid) / w;
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
        if (still) return;
        const k = Math.max(-1.6, Math.min(1.6, d));
        n.style.transform = `perspective(1600px) rotateY(${-k * 32}deg) scale(${1 - Math.min(1, Math.abs(k)) * 0.14})`;
        n.style.opacity = String(1 - Math.min(1, Math.abs(k)) * 0.45);
        n.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      });
      setCur(best);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    el.addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { el.removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [view]);

  const pick = (v: 'grid' | 'shelf') => { setView(v); try { localStorage.setItem('pg-view', v); } catch { /* storage off */ } };
  const go = (i: number) => {
    const el = shelf.current, n = el?.children[i] as HTMLElement | undefined;
    if (!el || !n) return;
    el.scrollTo({ left: n.offsetLeft + n.offsetWidth / 2 - el.clientWidth / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const tile = (p: Play) => (
    <>
      <div className="pg-c reel" data-t={p.t}>
        <span className="sl-bg" />
        <Placeholder s={{ shape: p.shape }} />
      </div>
      <figcaption><b>{p.name}</b><span>{p.from}</span></figcaption>
    </>
  );

  return (
    <>
      <div className="pg-bar wrap">
        <div className="dk-seg pg-seg" role="group" aria-label="View">
          <i style={{ translate: view === 'shelf' ? '100% 0' : '0 0' }} aria-hidden="true" />
          <button type="button" aria-pressed={view === 'grid'} onClick={() => pick('grid')}>Grid</button>
          <button type="button" aria-pressed={view === 'shelf'} onClick={() => pick('shelf')}>Shelf</button>
        </div>
        <span>{items.length} pieces</span>
      </div>
      {view === 'grid' ? (
        <div className="pg-grid wrap">
          {items.map((p, i) => (
            <figure key={p.name} className={`pg-t${p.size ? ` ${p.size}` : ''}`} style={{ '--i': i } as CSSProperties}>{tile(p)}</figure>
          ))}
        </div>
      ) : (
        <div className="pg-shelf-w">
          <div className="pg-shelf" ref={shelf} tabIndex={0} aria-label="Playground shelf, scroll sideways"
               onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(Math.min(items.length - 1, cur + 1)); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(Math.max(0, cur - 1)); } }}>
            {items.map((p, i) => (
              <figure key={p.name} className="pg-t pg-s" onClick={() => i !== cur && go(i)}>{tile(p)}</figure>
            ))}
          </div>
          <div className="pg-nav">
            <button type="button" onClick={() => go(Math.max(0, cur - 1))} disabled={cur === 0} aria-label="Previous">
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M12 5l-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <span aria-live="polite">{cur + 1} of {items.length}</span>
            <button type="button" onClick={() => go(Math.min(items.length - 1, cur + 1))} disabled={cur === items.length - 1} aria-label="Next">
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M8 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
