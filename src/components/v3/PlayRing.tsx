'use client';
/* Homepage Playground: small pieces of work orbit the word on a slow ring. Scrolling turns the ring;
   pieces in front pass over the word and the ones behind dim and pass under it. */
import { useEffect, useRef, type CSSProperties } from 'react';
import { PLAY } from '@/data/chapters';
import { Placeholder } from '@/components/premium/Chapter';
import { motion } from '@/lib/motion';

const ROWS = [-1, 0, 1];
const PER = 6;
const TILES = ROWS.flatMap((r, ri) => Array.from({ length: PER }, (_, k) => ({ r, a: ((k + ri * 0.5) / PER) * Math.PI * 2, p: PLAY[(k * 3 + ri * 2) % PLAY.length] })));

export default function PlayRing() {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current!;
    const tiles = [...el.querySelectorAll<HTMLElement>('.pr-t')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let turn = 0.6, R = 520, rowH = 190;
    const size = () => { const w = el.clientWidth; R = Math.min(560, w * 0.44); rowH = Math.min(170, Math.max(96, w * 0.16)); el.style.setProperty('--k', String(Math.min(1, Math.max(0.55, w / 1200)))); };
    const paint = () => {
      tiles.forEach((t, i) => {
        const { r, a } = TILES[i];
        const th = a + turn;
        const x = Math.sin(th) * R, z = Math.cos(th) * R;
        const f = (z / R + 1) / 2; // 0 at the back, 1 in front
        t.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${(r * rowH).toFixed(1)}px,${z.toFixed(1)}px)`;
        t.style.zIndex = String(Math.round(f * 100) + (z > 0 ? 100 : 0));
        t.style.opacity = (0.5 + f * 0.5).toFixed(3);
      });
    };
    size(); paint();
    if (still) return;
    const { gsap } = motion();
    const st = { v: 0.6 };
    const tw = gsap.to(st, { v: 0.6 + Math.PI * 0.9, ease: 'none', onUpdate: () => { turn = st.v; paint(); },
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
    const rs = () => { size(); paint(); };
    addEventListener('resize', rs);
    return () => { tw.scrollTrigger?.kill(); tw.kill(); removeEventListener('resize', rs); };
  }, []);

  return (
    <div className="pr">
      <div className="pr-stage" ref={stage}>
        {TILES.map((t, i) => (
          <a key={i} href="/playground" className={`pr-t reel sh-${t.p.shape}${t.r === 0 ? ' mid' : ''}`} data-t={t.p.t} tabIndex={-1} aria-hidden="true" style={{ '--w': t.p.shape === 'phone' ? '120px' : '210px' } as CSSProperties}>
            <span className="sl-bg" />
            <Placeholder s={{ shape: t.p.shape }} />
          </a>
        ))}
        <h2 className="pr-w" id="play-h"><a href="/playground">Playground</a></h2>
      </div>
      <a className="pr-go" href="/playground">Explore the Playground
        <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </a>
    </div>
  );
}
