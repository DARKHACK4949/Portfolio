'use client';
/* A tiny game for the footer: build a wall the way old Himachal houses are built,
   stone, then wood, then stone again. Each layer slides in; tap to set it down.
   Whatever hangs over the edge falls away, so the wall gets narrower if you miss. */
import { useEffect, useRef, useState } from 'react';

type Layer = { x: number; w: number; wood: boolean };

export default function Stack() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [state, setState] = useState<'idle' | 'play' | 'over'>('idle');
  const g = useRef({ layers: [] as Layer[], cur: null as null | Layer, dir: 1, speed: 2.2, cam: 0, falls: [] as { x: number; y: number; w: number; vy: number; wood: boolean; a: number }[], t: 0 });

  useEffect(() => {
    try { setBest(Number(localStorage.getItem('stack-best') || 0)); } catch { /* storage off */ }
  }, []);

  useEffect(() => {
    const c = cv.current!;
    const ctx = c.getContext('2d')!;
    let raf = 0;
    const H = 18; // layer height in css px
    const size = () => {
      const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    addEventListener('resize', size);

    const draw = () => {
      const s = g.current;
      const W = c.clientWidth, Hh = c.clientHeight;
      const css = getComputedStyle(c);
      const stone = css.getPropertyValue('--stone').trim() || '#8E918F';
      const wood = css.getPropertyValue('--wood').trim() || '#9A6B45';
      const ground = css.getPropertyValue('--ground').trim() || '#D9DAD6';
      ctx.clearRect(0, 0, W, Hh);
      const base = Hh - 22;
      const target = Math.max(0, (s.layers.length - 5) * H);
      s.cam += (target - s.cam) * 0.12;
      ctx.save();
      ctx.translate(0, s.cam);
      ctx.fillStyle = ground;
      ctx.fillRect(0, base, W, 40);
      const paint = (l: Layer, y: number, alpha = 1) => {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = l.wood ? wood : stone;
        const rr = 3;
        ctx.beginPath(); ctx.roundRect(l.x, y, l.w, H - 2, rr); ctx.fill();
        /* a hint of texture: stone gets joints, wood gets grain */
        ctx.globalAlpha = alpha * 0.18;
        ctx.fillStyle = '#000';
        if (l.wood) { ctx.fillRect(l.x + 4, y + 6, l.w - 8, 1); ctx.fillRect(l.x + 10, y + 11, l.w - 20, 1); }
        else for (let k = l.x + 22; k < l.x + l.w - 6; k += 26) ctx.fillRect(k, y + 2, 1.5, H - 6);
        ctx.globalAlpha = 1;
      };
      s.layers.forEach((l, i) => paint(l, base - (i + 1) * H));
      if (s.cur) paint(s.cur, base - (s.layers.length + 1) * H);
      s.falls = s.falls.filter((f) => f.y < Hh + 200 - s.cam);
      s.falls.forEach((f) => { f.vy += 0.5; f.y += f.vy; f.a = Math.max(0, f.a - 0.02); paint({ x: f.x, w: f.w, wood: f.wood }, f.y, f.a); });
      ctx.restore();
    };

    const loop = () => {
      const s = g.current;
      if (s.cur) {
        const W = c.clientWidth;
        s.cur.x += s.dir * s.speed;
        if (s.cur.x + s.cur.w > W - 8) { s.cur.x = W - 8 - s.cur.w; s.dir = -1; }
        if (s.cur.x < 8) { s.cur.x = 8; s.dir = 1; }
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }, []);

  const start = () => {
    const c = cv.current!, W = c.clientWidth;
    const w = Math.min(220, W * 0.42);
    g.current.layers = [{ x: (W - w) / 2, w, wood: false }];
    g.current.cur = { x: 8, w, wood: true };
    g.current.speed = 2.2; g.current.dir = 1; g.current.falls = [];
    setScore(0); setState('play');
  };

  const drop = () => {
    const s = g.current;
    if (state !== 'play' || !s.cur) { start(); return; }
    const top = s.layers[s.layers.length - 1];
    const a = Math.max(s.cur.x, top.x), b = Math.min(s.cur.x + s.cur.w, top.x + top.w);
    const H = 18, base = cv.current!.clientHeight - 22, y = base - (s.layers.length + 1) * H;
    if (b - a < 2) {
      s.falls.push({ x: s.cur.x, y, w: s.cur.w, vy: 0, wood: s.cur.wood, a: 1 });
      s.cur = null;
      setState('over');
      const n = s.layers.length - 1;
      if (n > best) { setBest(n); try { localStorage.setItem('stack-best', String(n)); } catch { /* storage off */ } }
      return;
    }
    /* trim the overhang and let it fall */
    if (s.cur.x < a) s.falls.push({ x: s.cur.x, y, w: a - s.cur.x, vy: 0, wood: s.cur.wood, a: 1 });
    if (s.cur.x + s.cur.w > b) s.falls.push({ x: b, y, w: s.cur.x + s.cur.w - b, vy: 0, wood: s.cur.wood, a: 1 });
    s.layers.push({ x: a, w: b - a, wood: s.cur.wood });
    setScore(s.layers.length - 1);
    s.speed = Math.min(6, s.speed + 0.18);
    s.cur = { x: s.dir > 0 ? 8 : cv.current!.clientWidth - 8 - (b - a), w: b - a, wood: !s.cur.wood };
  };

  return (
    <div className="stack">
      <div className="stack-top">
        <p className="stack-t">Build it in layers. Stone, then wood, then stone again.</p>
        <p className="stack-s" aria-live="polite">{state === 'idle' ? (best ? `Best: ${best}` : 'Tap to start') : state === 'over' ? `${score} layers. ${score >= best && score > 0 ? 'Your best.' : `Best: ${best}.`} Tap to rebuild.` : `${score} layers`}</p>
      </div>
      <canvas ref={cv} className="stack-c" role="button" tabIndex={0}
              aria-label={state === 'play' ? 'Set the layer down' : 'Start building'}
              onPointerDown={(e) => { e.preventDefault(); drop(); }}
              onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); drop(); } }} />
    </div>
  );
}
