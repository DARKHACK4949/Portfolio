'use client';
/* One chapter of work: a heading, then a horizontal run of slides.
   The slide you are on is full size; the ones ahead wait a little smaller;
   the ones you have passed fold back against the left edge like turned pages. */
import { useEffect, useRef, useState } from 'react';
import type { Chapter, Shape } from '@/data/chapters';

export function Placeholder({ s }: { s: { shape: Shape; tone?: 'dark' } }) {
  const dark = s.tone === 'dark' ? ' dk' : '';
  if (s.shape === 'phone')
    return <span className={`ph-shot phone${dark}`}><i className="isl" /><i className="sk" /><i className="sk s2" /><i className="sk s3" /></span>;
  if (s.shape === 'duo')
    return (
      <span className="ph-duo">
        <span className={`ph-shot phone back${dark}`}><i className="isl" /><i className="sk" /><i className="sk s2" /></span>
        <span className={`ph-shot phone${dark}`}><i className="isl" /><i className="sk" /><i className="sk s2" /><i className="sk s3" /></span>
      </span>
    );
  if (s.shape === 'system')
    return (
      <span className="ph-sys" aria-hidden="true">
        <i className="ly l3"><b>Component</b><em className="btn">Save changes</em></i>
        <i className="ly l2"><b>Semantic</b><em className="chips"><u /><u /><u /></em></i>
        <i className="ly l1"><b>Primitive</b><em className="sw"><u /><u /><u /><u /><u /><u /></em></i>
      </span>
    );
  return (
    <span className={`ph-shot web${dark}`}>
      <i className="dots"><u /><u /><u /></i>
      <i className="sk" /><i className="sk s2" /><i className="sk s3" />
      <i className="grid"><u /><u /><u /></i>
    </span>
  );
}

export default function ChapterRow({ c }: { c: Chapter }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const el = track.current!;
    const slides = [...el.querySelectorAll<HTMLElement>('.sl')];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const edge = el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft);
      let best = 0, bestD = Infinity;
      slides.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const d = r.left - edge;
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
        if (reduce) return;
        const w = r.width;
        if (d < -1) {
          /* passed: fold back and pile up against the edge */
          const p = Math.min(1, -d / w);
          s.style.transform = `translateX(${(-d * (1 - 0.16)).toFixed(1)}px) perspective(1400px) rotateY(${(p * 62).toFixed(1)}deg) scale(${(1 - p * 0.12).toFixed(3)})`;
          s.style.opacity = String(1 - p * 0.55);
          s.style.zIndex = String(i);
        } else {
          /* ahead: a touch smaller until it arrives */
          const p = Math.min(1, d / w);
          s.style.transform = `scale(${(1 - p * 0.1).toFixed(3)})`;
          s.style.opacity = '1';
          s.style.zIndex = String(100 - i);
        }
      });
      setAt(best);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(paint); };
    el.addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    paint();
    return () => { el.removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  const go = (i: number) => {
    const el = track.current!;
    const s = el.querySelectorAll<HTMLElement>('.sl')[Math.max(0, Math.min(c.slides.length - 1, i))];
    el.scrollTo({ left: s.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: 'smooth' });
  };

  return (
    <div className="chap" id={`ch-${c.id}`}>
      <div className="chap-h">
        <h3 className="sr">{c.who}, {c.role}</h3>
        <p className="chap-n" aria-hidden="true">{at + 1} of {c.slides.length}</p>
        <div className="chap-nav">
          <button type="button" aria-label={`Previous in ${c.who}`} onClick={() => go(at - 1)} disabled={at === 0}>
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M12 4.5L6.5 10l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" aria-label={`Next in ${c.who}`} onClick={() => go(at + 1)} disabled={at === c.slides.length - 1}>
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M8 4.5l5.5 5.5L8 15.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>
      <div className="track" ref={track} role="list">
        {c.slides.map((s, i) => {
          const href = s.slug ? `/work/${s.slug}` : s.href!;
          const ext = !s.slug;
          return (
            <a key={s.name} role="listitem" className={`sl reel sh-${s.shape}${i === at ? ' on' : ''}`} data-t={s.t} href={href}
               {...(ext ? { target: '_blank', rel: 'noopener' } : {})}
               aria-label={`${s.name}, ${s.kind.toLowerCase()}${ext ? ', opens in a new tab' : ''}`}>
              <span className="sl-bg" aria-hidden="true" />
              <span className="sl-go" aria-hidden="true"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
              <Placeholder s={s} />
              <span className="pill l">{s.name}</span>
              <span className="pill r">{s.kind}</span>
            </a>
          );
        })}
        <span className="track-end" aria-hidden="true" />
      </div>
      <div className="dashes" role="tablist" aria-label={`${c.who} slides`}>
        {c.slides.map((s, i) => (
          <button key={s.name} type="button" role="tab" aria-selected={i === at} aria-label={s.name} onClick={() => go(i)} className={i === at ? 'on' : ''} />
        ))}
      </div>
    </div>
  );
}
