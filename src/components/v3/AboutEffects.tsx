'use client';
/* About: lines arrive as you reach them, the signature writes itself, the clock keeps local time. */
import { useEffect } from 'react';

export default function AboutEffects() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('js');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('in'); } }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.creed .ml').forEach((el) => io.observe(el));
    const sig = document.querySelector('.creed .sig');
    let so: IntersectionObserver | null = null;
    if (sig) { so = new IntersectionObserver((es) => { if (es[0].isIntersecting) { so!.disconnect(); setTimeout(() => sig.classList.add('in'), reduce ? 0 : 400); } }, { rootMargin: '0px 0px -15% 0px' }); so.observe(sig); }
    const clk = document.getElementById('clock');
    const f = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
    const tick = () => { if (clk) clk.textContent = f.format(new Date()) + ' local time'; };
    tick();
    const t = setInterval(tick, 30000);
    return () => { io.disconnect(); so?.disconnect(); clearInterval(t); };
  }, []);
  return null;
}
