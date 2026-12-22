'use client';
/* One company's work as a row of cards, the way David shows it: the current card large at the
   column's edge, the next ones smaller to the right, and the ones you've passed folded into a stack
   on the left. Every move is a transform with one easing, so it can be interrupted at any point. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Chapter } from '@/data/chapters';
import { Placeholder } from '@/components/premium/Chapter';

export default function Carousel({ c, label, role }: { c: Chapter; label: string; role: string }) {
  const n = c.slides.length;
  const [at, setAt] = useState(0);
  const [dims, setDims] = useState({ W: 740, H: 416, left: 24, gap: 32, s: 0.66 });
  const wrap = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, t: 0, dx: 0, on: false, moved: false });
  const wheel = useRef({ acc: 0, lock: 0 });

  useEffect(() => {
    const size = () => {
      const vw = document.documentElement.clientWidth;
      const left = Math.max(24, (vw - 680) / 2);
      const W = Math.min(740, vw - 48), H = Math.round((W * 9) / 16);
      setDims({ W, H, left, gap: vw < 700 ? 16 : 32, s: vw < 700 ? 0.86 : 0.66 });
    };
    size();
    addEventListener('resize', size);
    return () => removeEventListener('resize', size);
  }, []);

  const go = (i: number) => setAt(Math.max(0, Math.min(n - 1, i)));

  /* trackpads scroll sideways; one gesture moves one card */
  useEffect(() => {
    const el = wrap.current!;
    const on = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
      e.preventDefault();
      const w = wheel.current, now = performance.now();
      if (now < w.lock) return;
      w.acc += e.deltaX;
      if (Math.abs(w.acc) > 40) { setAt((a) => Math.max(0, Math.min(n - 1, a + Math.sign(w.acc)))); w.acc = 0; w.lock = now + 520; }
    };
    el.addEventListener('wheel', on, { passive: false });
    return () => el.removeEventListener('wheel', on);
  }, [n]);

  const { W, H, left, gap, s } = dims;
  const place = (i: number): CSSProperties => {
    const d = i - at;
    if (d === 0) return { transform: `translate3d(${left}px,0,0)`, zIndex: 50 };
    if (d > 0) {
      const x = left + W + gap + (d - 1) * (W * s + gap);
      return { transform: `translate3d(${x}px,${(H * (1 - s)) / 2}px,0) scale(${s})`, zIndex: 50 - d };
    }
    /* passed: hinge on the right edge and fold back into a stack left of the column */
    const k = -d;
    const x = left - 32 - W * s * 0.5 - (k - 1) * 28;
    return { transform: `translate3d(${x}px,${(H * (1 - s)) / 2}px,0) perspective(1200px) rotateY(58deg) scale(${s})`, zIndex: 50 - k, opacity: Math.max(0.25, 1 - (k - 1) * 0.25) };
  };

  return (
    <section className="cr" aria-roledescription="carousel" aria-label={`${label}, ${role}`}>
      <h3 className="cr-l col"><b>{label},</b> <span>{role}</span></h3>
      <div className="cr-stage" ref={wrap} style={{ height: H }}
           onPointerDown={(e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; drag.current = { x: e.clientX, t: performance.now(), dx: 0, on: true, moved: false }; }}
           onPointerMove={(e) => { const d = drag.current; if (!d.on) return; d.dx = e.clientX - d.x; if (Math.abs(d.dx) > 8) d.moved = true; }}
           onPointerUp={() => { const d = drag.current; if (!d.on) return; d.on = false; const v = d.dx / Math.max(1, performance.now() - d.t); if (d.dx < -60 || v < -0.4) go(at + 1); else if (d.dx > 60 || v > 0.4) go(at - 1); }}
           onPointerCancel={() => { drag.current.on = false; }}
           onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); } }}>
        {c.slides.map((sl, i) => {
          const href = sl.slug ? `/work/${sl.slug}` : sl.href!;
          const ext = !sl.slug;
          return (
            <a key={sl.name} href={href} className={`sl cr-c reel sh-${sl.shape}${i === at ? ' on' : ''}`} data-t={sl.t}
               style={{ width: W, height: H, ...place(i) }} draggable={false}
               tabIndex={Math.abs(i - at) <= 1 ? 0 : -1}
               {...(ext ? { target: '_blank', rel: 'noopener' } : {})}
               aria-label={`${sl.name}, ${sl.kind.toLowerCase()}${ext ? ', opens in a new tab' : ''}`}
               onClick={(e) => { if (drag.current.moved) { e.preventDefault(); drag.current.moved = false; return; } if (i !== at) { e.preventDefault(); go(i); } }}
               onFocus={() => { if (i !== at) go(i); }}>
              <span className="sl-bg" aria-hidden="true" />
              <Placeholder s={sl} />
              <span className="pill l">{sl.name}</span>
              <span className="pill r">{sl.kind}</span>
            </a>
          );
        })}
      </div>
      <div className="cr-bars col" role="tablist" aria-label={`${label} slides`}>
        {c.slides.map((sl, i) => (
          <button key={sl.name} type="button" role="tab" aria-selected={i === at} aria-label={sl.name} className={i === at ? 'on' : ''} onClick={() => go(i)} />
        ))}
      </div>
    </section>
  );
}
