import type { CSSProperties, ReactNode } from 'react';
import type { Work } from '@/data/work';

/* The strata bands that sweep a card in the first time it scrolls into view. */
export function Bands() {
  return (
    <div className="bands" aria-hidden="true">
      {[7, 6, 5, 4, 3, 2, 1, 0].map((k) => (
        <i key={k} style={{ '--k': k } as CSSProperties} />
      ))}
    </div>
  );
}

/* The round arrow; on hover with a mouse it opens into "Read case study". */
export function Go() {
  return (
    <span className="go" aria-hidden="true">
      <span className="lbl">Read case study</span>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
        <path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

type TileProps = {
  slug: string;
  size?: 'wide' | 'tall';
  tint: string;
  glyph: string;
  meta: string;
  title: string;
  line: string;
  children: ReactNode;
};

/* One project card. The whole card is the link. */
export function Tile({ slug, size, tint, glyph, meta, title, line, children }: TileProps) {
  return (
    <a className={`tile card${size ? ' ' + size : ''}`} href={`/work/${slug}`} data-p={slug} aria-label={`${title}, read the case study`}>
      <div className="reel" data-t={tint} data-g={glyph}>
        <Bands />
        <i className="tint" aria-hidden="true" />
        <div className="ct">
          <p className="meta">{meta}</p>
          <h3>{title}</h3>
          <p className="one">{line}</p>
        </div>
        {children}
        <Go />
      </div>
    </a>
  );
}

/* A product card with its device: tablet, MacBook or phone. Hover recordings load only when asked for. */
export function WorkCard({ w, size }: { w: Work; size?: 'wide' | 'tall' }) {
  const d = w.device;
  let shot: ReactNode;
  if (d.kind === 'tablet') {
    shot = (
      <div className="shot tab">
        <img src={d.still} alt="" loading="lazy" decoding="async" />
        {d.video && <video className="dv" muted loop playsInline preload="none" data-src={d.video} aria-hidden="true" />}
      </div>
    );
  } else if (d.kind === 'mac') {
    shot = (
      <div className={`shot mac${d.dark ? ' duo' : ''}`}>
        <img className={d.dark ? 'th-l' : undefined} src={d.still} alt="" loading="lazy" decoding="async" />
        {d.dark && <img className="th-d" src={d.dark} alt="" loading="lazy" decoding="async" />}
      </div>
    );
  } else if (d.kind === 'ui') {
    const vid = (on: 'web' | 'phone') =>
      d.video && d.videoOn === on ? <video className="dv" muted loop playsInline preload="none" data-src={d.video} aria-hidden="true" /> : null;
    const n = d.phones?.length || 0;
    shot = (
      <div className={`shot ui${d.web ? ' has-web' : ''}${n ? ` ph${n}` : ''}`}>
        {d.web && (
          <span className={`ui-f ui-web${d.webDark ? ' duo' : ''}`}>
            <img className={d.webDark ? 'th-l' : undefined} src={d.web} alt="" loading="lazy" decoding="async" />
            {d.webDark && <img className="th-d" src={d.webDark} alt="" loading="lazy" decoding="async" />}
            {vid('web')}
          </span>
        )}
        {d.phones?.map((p, k) => (
          <span key={p} className={`ui-f ui-ph ui-ph${k + 1}`}>
            <img src={p} alt="" loading="lazy" decoding="async" />
            {k === n - 1 && vid('phone')}
          </span>
        ))}
      </div>
    );
  } else {
    shot = (
      <div className="shot phone">
        <span className="pw">
          <img src={d.still} alt="" loading="lazy" decoding="async" />
          {d.video && <video className="dv" muted loop playsInline preload="none" data-src={d.video} aria-hidden="true" />}
        </span>
      </div>
    );
  }
  return (
    <Tile slug={w.slug} size={size} tint={w.tint} glyph={w.glyph} meta={w.status} title={w.name} line={w.line}>
      {shot}
    </Tile>
  );
}
