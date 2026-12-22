'use client';
/* The floating dock. On the homepage it is the navigation: labels at the top of the page,
   icons once you are reading. In a case study it becomes a reading ruler that fills as you go. */
import { useEffect, useRef, useState } from 'react';

const ICON = {
  work: <path d="M3.5 7.5h13v8a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5zM7.5 7.5V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2" />,
  playground: <path d="M4 4h5v5H4zM11 4h5v5h-5zM4 11h5v5H4zM13.5 11v5M11 13.5h5" />,
  about: <path d="M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 17c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5" />,
};

const TICKS = 26;

export default function Dock({ mode, next, page }: { mode: 'home' | 'case'; next?: { href: string; name: string }; page?: 'playground' }) {
  const [small, setSmall] = useState(false);
  const [hide, setHide] = useState(mode === 'home' && !page);
  const [p, setP] = useState(0);
  const [here, setHere] = useState(page || 'work');
  const raf = useRef(0);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const nav = useRef<HTMLElement>(null);
  const more = useRef<HTMLButtonElement>(null);

  /* menu: Esc or a click outside closes it and hands focus back to the chevron */
  useEffect(() => {
    if (!open) return;
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); more.current?.focus(); } };
    const out = (e: PointerEvent) => { if (nav.current && !nav.current.contains(e.target as Node)) setOpen(false); };
    addEventListener('keydown', key);
    addEventListener('pointerdown', out);
    nav.current?.querySelector<HTMLElement>('.dk-menu a, .dk-menu button')?.focus({ preventScroll: true });
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out); };
  }, [open]);

  /* the bar's switch already owns the circular reveal and the saved choice, so reuse it */
  const pick = (t: 'light' | 'dark') => (e: React.MouseEvent) => {
    if (document.documentElement.getAttribute('data-theme') === t) return;
    const b = document.getElementById('theme');
    if (b) { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); b.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); }
    else { document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('theme', t); } catch { /* storage off */ } }
    setTheme(t);
  };

  useEffect(() => {
    const ids = ['work', 'playground', 'about'];
    const tick = () => {
      raf.current = 0;
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      setSmall(y > innerHeight * 0.9);
      /* on the homepage the hero has the stage to itself; the dock arrives once you start reading */
      if (mode === 'home' && !page) setHide(y < innerHeight * 0.55);
      setP(max > 0 ? Math.min(1, y / max) : 0);
      if (mode === 'home' && !page) {
        let cur = 'work';
        ids.forEach((id) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * 0.5) cur = id; });
        setHere(cur);
      }
    };
    const on = () => { if (!raf.current) raf.current = requestAnimationFrame(tick); };
    addEventListener('scroll', on, { passive: true });
    tick();
    return () => removeEventListener('scroll', on);
  }, [mode, page]);

  const jump = (id: string) => (e: React.MouseEvent) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', location.pathname);
  };

  if (mode === 'case')
    return (
      <nav className="dock case" aria-label="Case study">
        <a className="dk-x" href="/#work" aria-label="Close, back to all work">
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5.5 5.5l9 9m0-9l-9 9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
        </a>
        <button className="ruler" type="button" aria-label={`${Math.round(p * 100)}% read, back to top`}
                onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>
          {Array.from({ length: TICKS }, (_, i) => <i key={i} className={i / (TICKS - 1) <= p ? 'on' : ''} style={{ height: i % 5 === 0 ? 14 : 9 }} />)}
        </button>
        {next && (
          <a className="dk-next" href={next.href} aria-label={`Next case study: ${next.name}`}>
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        )}
      </nav>
    );

  const label = (id: string) => id[0].toUpperCase() + id.slice(1);
  return (
    <nav ref={nav} className={`dock home${small ? ' small' : ''}${hide && !open ? ' hide' : ''}${open ? ' open' : ''}`} aria-label="Sections">
      <div className="dk-menu" id="dk-menu" hidden={!open}>
        <div className="dk-seg" role="group" aria-label="Theme">
          <i style={{ translate: theme === 'dark' ? '100% 0' : '0 0' }} aria-hidden="true" />
          {(['light', 'dark'] as const).map((t) => (
            <button key={t} type="button" aria-pressed={theme === t} onClick={pick(t)}>{label(t)}</button>
          ))}
        </div>
        <ul>
          {(['work', 'playground', 'about'] as const).map((id) => (
            <li key={id}><a href={id === 'playground' ? '/playground' : `/#${id}`} onClick={id === 'playground' ? () => setOpen(false) : jump(id)}>{id === 'playground' ? 'Playground' : label(id)}<em>{id === 'playground' ? 'All interactions' : id === 'work' ? 'Products and systems' : 'Who I am'}</em></a></li>
          ))}
          <li><a href="/media/Sanyam_Sharma_Resume.pdf" target="_blank" rel="noopener" onClick={() => setOpen(false)}>Resume<em>PDF, opens in a new tab</em></a></li>
        </ul>
      </div>
      {(['work', 'playground', 'about'] as const).map((id) => (
        <a key={id} href={id === 'playground' && page ? '/playground' : `/#${id}`} onClick={jump(id)} className={`dk-i${here === id ? ' on' : ''}`} aria-current={here === id ? 'true' : undefined}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICON[id]}</g></svg>
          <span>{label(id)}</span>
        </a>
      ))}
      <button ref={more} type="button" className="dk-more" aria-expanded={open} aria-controls="dk-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5.5 12l4.5-4.5 4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </nav>
  );
}
