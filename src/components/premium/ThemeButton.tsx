'use client';
import { useEffect } from 'react';
/* For pages without the homepage script: the bar's theme switch, with the same circular reveal. */
export default function ThemeButton() {
  useEffect(() => {
    const b = document.getElementById('theme');
    if (!b) return;
    const root = document.documentElement;
    const set = (t: string) => { root.setAttribute('data-theme', t); try { localStorage.setItem('theme', t); } catch { /* storage off */ } };
    const on = (ev: MouseEvent) => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      const d = document as Document & { startViewTransition?: (f: () => void) => { ready: Promise<void> } };
      if (!d.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { set(next); return; }
      const r = (ev.currentTarget as HTMLElement).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      d.startViewTransition(() => set(next)).ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.77,0,.175,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    };
    b.addEventListener('click', on);
    return () => b.removeEventListener('click', on);
  }, []);
  return null;
}
