'use client';
/* Small, honest demos for case studies: each one lets you feel a single decision.
   Built from the product's real structure (stage names, statuses), drawn in the site's own tokens. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

function Seg<T extends string>({ value, set, opts, label }: { value: T; set: (v: T) => void; opts: [T, string][]; label: string }) {
  const i = opts.findIndex(([v]) => v === value);
  return (
    <div className="dm-seg" role="group" aria-label={label} style={{ '--n': opts.length, '--i': i } as CSSProperties}>
      <i aria-hidden="true" />
      {opts.map(([v, t]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => set(v)}>{t}</button>)}
    </div>
  );
}

function Frame({ bar, children, cls }: { bar?: ReactNode; children: ReactNode; cls?: string }) {
  return (
    <div className={`dm${cls ? ' ' + cls : ''}`}>
      {bar && <div className="dm-bar">{bar}</div>}
      <div className="dm-stage">{children}</div>
    </div>
  );
}

/* ---------- one deal, six handoffs ---------- */
const STEPS: [string, string][] = [['Lead', 'a call'], ['Quote', 'a chat'], ['Contract', 'a chat'], ['Payment plan', 'tracked apart'], ['Shipment', 'tracked apart'], ['Installation', 'a call']];
const SCATTER = [[8, 14, -6], [56, 6, 4], [30, 46, -3], [70, 52, 6], [12, 70, 3], [48, 78, -5]];
function Stretch() {
  const [m, setM] = useState<'before' | 'now'>('before');
  const [at, setAt] = useState(2);
  const now = m === 'now';
  return (
    <Frame bar={<Seg label="Deal view" value={m} set={setM} opts={[['before', 'Before'], ['now', 'With Sline Sales']]} />}>
      <div className={`st ${m}`}>
        <span className="st-line" aria-hidden="true"><i style={{ scale: `${now ? at / 5 : 0} 1` }} /></span>
        {STEPS.map(([n, w], k) => {
          const [x, y, r] = SCATTER[k];
          const style = (now ? { left: `${1.5 + k * 16.6}%`, top: '42%', rotate: '0deg', transitionDelay: `${k * 40}ms` } : { left: `${x}%`, top: `${y}%`, rotate: `${r}deg`, transitionDelay: `${(5 - k) * 30}ms` }) as CSSProperties;
          return (
            <button key={n} type="button" className={`st-c${now && k <= at ? ' on' : ''}${now && k === at ? ' cur' : ''}`} style={style}
                    onClick={() => now && setAt(k)} tabIndex={now ? 0 : -1} aria-label={now ? `${n}, step ${k + 1} of 6` : `${n}, lived in ${w}`}>
              <b>{n}</b><em>{now ? `Step ${k + 1}` : `in ${w}`}</em>
            </button>
          );
        })}
        <p className="st-say" aria-live="polite">{now ? `One record. ${STEPS[at][0]} is step ${at + 1} of 6, and everyone sees it.` : 'Six pieces, six places. Nobody holds the whole deal.'}</p>
      </div>
    </Frame>
  );
}

/* ---------- the six-stage pipeline ---------- */
const STAGES = ['New Lead', 'Contacted', 'Quote Sent', 'Site Visit', 'Negotiation', 'Job Won'];
const LEADS = [
  { n: 'Olivia Carter', t: 'New Installation', v: '$410K', s: 0 },
  { n: 'Aarav Sharma', t: 'New Installation', v: '$170K', s: 2 },
  { n: 'Preeti Bansal', t: 'Modernization', v: '$88K', s: 3 },
  { n: 'Tarun Khurana', t: 'New Installation', v: '$305K', s: 5 },
];
function Pipeline() {
  const [at, setAt] = useState(LEADS.map((l) => l.s));
  const [drag, setDrag] = useState<{ i: number; dx: number; dy: number } | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const start = useRef({ x: 0, y: 0 });
  const colAt = (x: number) => {
    const cols = [...board.current!.querySelectorAll<HTMLElement>('.pl-col')];
    let best = 0, bd = Infinity;
    cols.forEach((c, k) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - x); if (d < bd) { bd = d; best = k; } });
    return best;
  };
  const move = (i: number, to: number) => setAt((a) => a.map((s, k) => (k === i ? Math.max(0, Math.min(5, to)) : s)));
  return (
    <Frame cls="dm-wide" bar={<span className="dm-note">{at.filter((s) => s === 5).length} of {LEADS.length} won</span>}>
      <div className="pl" ref={board}>
        {STAGES.map((st, c) => (
          <div key={st} className={`pl-col${drag && colAt(start.current.x + drag.dx) === c ? ' over' : ''}`}>
            <p className="pl-h">{st} <span>{at.filter((s) => s === c).length}</span></p>
            {LEADS.map((l, i) => at[i] === c && (
              <button key={l.n} type="button" className={`pl-card${drag?.i === i ? ' lift' : ''}`}
                      style={drag?.i === i ? { translate: `${drag.dx}px ${drag.dy}px` } : undefined}
                      aria-label={`${l.n}, ${STAGES[c]}. Arrow keys move it between stages`}
                      onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); move(i, c + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); move(i, c - 1); } }}
                      onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); start.current = { x: r.left + r.width / 2, y: e.clientY }; setDrag({ i, dx: 0, dy: 0 }); (start.current as { px?: number }).px = e.clientX; }}
                      onPointerMove={(e) => { if (drag?.i !== i) return; const px = (start.current as { px?: number }).px!; setDrag({ i, dx: e.clientX - px, dy: e.clientY - start.current.y }); }}
                      onPointerUp={() => { if (drag?.i !== i) return; move(i, colAt(start.current.x + drag.dx)); setDrag(null); }}
                      onPointerCancel={() => setDrag(null)}>
                <b>{l.n}</b>
                <span><i>{l.t}</i><em>{l.v}</em></span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* ---------- dashboards that never scroll away ---------- */
const ROWS = ['Revenue this month', 'Task allocation', 'Team on site', 'Shipments in transit', 'Payments due', 'Leads this week', 'Overdue tasks', 'Site visits'];
function Scroll() {
  const [m, setM] = useState<'page' | 'cards'>('cards');
  const list = (k: number) => <ul>{Array.from({ length: 9 }, (_, j) => <li key={j}><i style={{ width: `${40 + ((j * 37 + k * 13) % 50)}%` }} /><em /></li>)}</ul>;
  return (
    <Frame bar={<Seg label="Scrolling" value={m} set={setM} opts={[['page', 'The page scrolls'], ['cards', 'The cards scroll']]} />}>
      <div className={`sc ${m}`} tabIndex={m === 'page' ? 0 : -1} aria-label="Mini dashboard, scroll inside it">
        <div className="sc-top"><b>Dashboard</b><span>Sline Elevator</span></div>
        <div className="sc-grid">
          {ROWS.slice(0, 4).map((r, k) => (
            <section key={r} className="sc-card"><p>{r}</p><div className="sc-in" tabIndex={m === 'cards' ? 0 : -1}>{list(k)}</div></section>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ---------- shipments next to payments ---------- */
const STOPS = ['Factory', 'Port', 'Customs', 'Site'];
function Ship() {
  const [p, setP] = useState(1.2);
  const [hold, setHold] = useState(false);
  const raf = useRef(0);
  const q = hold ? Math.min(p, 2) : p;
  const status = q < 0.1 ? 'Pending' : q >= 2.95 ? 'Delivered' : hold && q >= 2 ? 'Held at customs' : 'In transit';
  const play = () => {
    cancelAnimationFrame(raf.current);
    const t0 = performance.now(), from = 0;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 2600); const e = 1 - Math.pow(1 - k, 3); setP(from + 3 * e); if (k < 1) raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const late = hold && p > 2;
  return (
    <Frame bar={<><button type="button" className="dm-btn" onClick={play}>Play the route</button><Seg label="Customs" value={hold ? 'hold' : 'clear'} set={(v) => setHold(v === 'hold')} opts={[['clear', 'Clears customs'], ['hold', 'Held at customs']]} /></>}>
      <div className="sp">
        <div className="sp-route">
          <span className="sp-rail" aria-hidden="true"><i style={{ scale: `${q / 3} 1` }} /></span>
          {STOPS.map((s, k) => <span key={s} className={`sp-stop${q >= k - 0.02 ? ' on' : ''}${hold && k === 2 && p >= 2 ? ' warn' : ''}`} style={{ left: `${(k / 3) * 100}%` }}><i /><b>{s}</b></span>)}
          <span className={`sp-box${late ? ' warn' : ''}`} style={{ left: `${(q / 3) * 100}%` }} aria-hidden="true" />
          <input type="range" min={0} max={3} step={0.01} value={p} onChange={(e) => { cancelAnimationFrame(raf.current); setP(+e.target.value); }} aria-label="Shipment position" aria-valuetext={status} />
        </div>
        <div className="sp-rows">
          <div className="sp-row"><span>Shipment 002-SEA</span><b className={late ? 'warn' : q >= 2.95 ? 'ok' : ''}>{status}</b></div>
          <div className="sp-row"><span>Payment on order</span><b className="ok">Paid</b></div>
          <div className={`sp-row${late ? ' flag' : ''}`}><span>Payment on delivery</span><b className={late ? 'warn' : q >= 2.95 ? 'ok' : ''}>{late ? 'At risk, shipment held' : q >= 2.95 ? 'Due now' : 'Waiting on delivery'}</b></div>
        </div>
      </div>
    </Frame>
  );
}

/* ---------- projects, departments, tasks ---------- */
const TS = ['To do', 'In progress', 'Overdue'] as const;
const DEPTS: [string, [string, number][]][] = [
  ['Sales', [['Final quote signed', 1], ['Payment plan agreed', 0]]],
  ['Logistics', [['Book container', 1], ['Customs papers', 2]]],
  ['Installation', [['Site survey', 0], ['Shaft ready check', 0]]],
];
function Tree() {
  const [open, setOpen] = useState(1);
  const [st, setSt] = useState(DEPTS.map(([, t]) => t.map(([, s]) => s)));
  return (
    <Frame>
      <div className="tr">
        <p className="tr-p"><b>Hillcrest Private Residence</b><span>Project 26CL-DAL-286 · 1 × 6 Person</span></p>
        {DEPTS.map(([d, tasks], i) => (
          <div key={d} className={`tr-d${open === i ? ' open' : ''}`}>
            <button type="button" className="tr-dh" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M7.5 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <b>{d}</b>
              <span className="tr-dots" aria-label={`${st[i].filter((s) => s === 2).length} overdue`}>{st[i].map((s, k) => <i key={k} className={`s${s}`} />)}</span>
            </button>
            <div className="tr-t"><div>
              {tasks.map(([t], k) => (
                <button key={t} type="button" className="tr-task" tabIndex={open === i ? 0 : -1} onClick={() => setSt((a) => a.map((r, x) => (x === i ? r.map((s, y) => (y === k ? (s + 1) % 3 : s)) : r)))}>
                  <span>{t}</span><em className={`s${st[i][k]}`}>{TS[st[i][k]]}</em>
                </button>
              ))}
            </div></div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* ---------- the system underneath ---------- */
function Layers() {
  const [o, setO] = useState(0.7);
  const [dark, setDark] = useState(false);
  const t = dark ? { surf: '#15181B', ink: '#E8EAEC', act: '#86A6FF', on: '#0C0E10' } : { surf: '#FFFFFF', ink: '#15181B', act: '#2B59C3', on: '#FFFFFF' };
  return (
    <Frame bar={<><label className="dm-range"><span>Pull apart</span><input type="range" min={0} max={1} step={0.01} value={o} onChange={(e) => setO(+e.target.value)} /></label><Seg label="Theme" value={dark ? 'dark' : 'light'} set={(v) => setDark(v === 'dark')} opts={[['light', 'Light'], ['dark', 'Dark']]} /></>}>
      <div className="ly" style={{ '--o': o } as CSSProperties}>
        <div className="ly-l l3"><p>Component</p>
          <div className="ly-cmp" style={{ background: t.surf, color: t.ink }}><span>Payment plan</span><button type="button" tabIndex={-1} style={{ background: t.act, color: t.on }}>Save changes</button></div>
        </div>
        <div className="ly-l l2"><p>Semantic</p>
          <div className="ly-tok"><code>action.primary</code><i style={{ background: t.act }} /><code>surface.raised</code><i style={{ background: t.surf }} /><code>text.default</code><i style={{ background: t.ink }} /></div>
        </div>
        <div className="ly-l l1"><p>Primitive</p>
          <div className="ly-sw">{['#2B59C3', '#86A6FF', '#FFFFFF', '#15181B', '#E8EAEC', '#0C0E10'].map((c) => <i key={c} className={[t.act, t.surf, t.ink].includes(c) ? 'on' : ''} style={{ background: c }} />)}</div>
        </div>
      </div>
    </Frame>
  );
}

const MAP = { stretch: Stretch, pipeline: Pipeline, scroll: Scroll, ship: Ship, tree: Tree, layers: Layers };
export default function CaseDemo({ k, cap }: { k: keyof typeof MAP; cap?: string }) {
  const D = MAP[k];
  return (
    <figure className="bt-demo">
      <D />
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}
