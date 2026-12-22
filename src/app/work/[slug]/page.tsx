import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CASES, ORDER, type CaseStudy, type Media } from '@/data/cases';
import { Bar, Sheet, FilmDialog, InspectOverlay, Colophon } from '@/components/Chrome';
import CaseEffects from '@/components/CaseEffects';
import CaseDemo from '@/components/CaseDemos';
import '@/styles/case.css';
import '@/styles/v3.css';
import Island from '@/components/v3/Island';

/* Inside the homepage sheet: drop the page chrome, hand home links and Esc back to the sheet. */
const IN_SHEET = `{if(self!==top&&/[?&]sheet/.test(location.search)){const R=document.documentElement;R.classList.add('in-sheet');const say=m=>parent.postMessage(m,location.origin);addEventListener('keydown',e=>{if(e.key==='Escape')say({sheet:'close'})});document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank')return;const h=a.getAttribute('href');if(h==='/'||h.startsWith('/#')){e.preventDefault();say(h==='/'||h==='/#top'?{sheet:'close'}:{sheet:'home',to:h})}else if(h.startsWith('/work/')&&!h.includes('?')){e.preventDefault();location.href=h+'?sheet'}})}}`;

/* A case study always opens at its start; only the back button keeps a scroll position. */
const OPEN_AT_TOP = `{let nt='navigate';try{nt=(performance.getEntriesByType('navigation')[0]||{}).type||'navigate'}catch(e){}if(nt!=='back_forward'){try{history.scrollRestoration='manual'}catch(e){}scrollTo(0,0);addEventListener('pagehide',()=>{try{history.scrollRestoration='auto'}catch(e){}})}}`;

export function generateStaticParams() {
  return ORDER.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = CASES[slug];
  if (!c) return {};
  const description = c.one.length > 180 ? c.one.slice(0, c.one.lastIndexOf(' ', 177)) + '…' : c.one;
  const image = `/media/og/${slug}.jpg`;
  return {
    title: `${c.n} | Sanyam Sharma`,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { type: 'article', url: `https://sanyam.space/work/${slug}`, title: `${c.n}, a case study by Sanyam Sharma`, description, images: [image] },
  };
}

function Figure({ m, name }: { m: Media; name: string }) {
  if (m.t === 'web')
    return (
      <figure>
        <div className="panel web">
          <div className="win">
            <div className="win-bar" aria-hidden="true"><i /><i /><i /><span>{name}</span></div>
            <img src={m.src} alt={m.cap} loading="lazy" decoding="async" />
          </div>
        </div>
        <figcaption>{m.cap}</figcaption>
      </figure>
    );
  if (m.t === 'phones' && m.img)
    return (
      <figure>
        <img className="shot" src={m.img} alt={m.cap} loading="lazy" decoding="async" />
        <figcaption>{m.cap}</figcaption>
      </figure>
    );
  if (m.t === 'phones')
    return (
      <figure>
        <div className="panel phones">{(m.src || []).map((s) => <img key={s} src={s} alt="" loading="lazy" decoding="async" />)}</div>
        <figcaption>{m.cap}</figcaption>
      </figure>
    );
  return (
    <figure>
      <div className="panel slot">Add: {m.cap}</div>
      <figcaption>{m.cap}</figcaption>
    </figure>
  );
}

/* **like this** marks the one line in a beat that carries the point; it is set in full ink */
function Ink({ t }: { t: string }) {
  return <>{t.split(/(\*\*[^*]+\*\*)/).map((x, i) => (x.startsWith('**') ? <b key={i}>{x.slice(2, -2)}</b> : x))}</>;
}

function Cover({ c }: { c: CaseStudy }) {
  if (c.vid)
    return (
      <figure className="cs-cover vid">
        <video src={c.vid} poster={c.poster} playsInline preload="metadata" aria-label={c.vidLabel || 'Explainer film'} />
        <button className="vplay" type="button" aria-label={`Play the ${c.vidLabel || 'film'}`}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
          <span>Watch the explainer</span><em>1:29</em>
        </button>
      </figure>
    );
  if (c.mac)
    return (
      <figure className={`cs-cover dev${c.phone ? ' has-ph' : ''}`}>
        <span className={`cv cv-mac${c.macDark ? ' duo' : ''}`}>
          <img className={c.macDark ? 'th-l' : undefined} src={c.mac} alt="" decoding="async" fetchPriority="high" />
          {c.macDark && <img className="th-d" src={c.macDark} alt="" decoding="async" fetchPriority="high" />}
        </span>
        {c.phone && (
          <span className="cv cv-ph"><img src={c.phone} alt="" decoding="async" fetchPriority="high" /></span>
        )}
      </figure>
    );
  return <figure className="cs-cover">{c.cover && <img src={c.cover} alt="" decoding="async" fetchPriority="high" />}</figure>;
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CASES[slug];
  if (!c) notFound();
  const i = ORDER.indexOf(slug);
  const nextSlug = ORDER[(i + 1) % ORDER.length];
  const next = CASES[nextSlug];
  const backTo = ['psquare-ds', 'era'].includes(slug) ? 'foundation' : 'surface';

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: IN_SHEET + OPEN_AT_TOP }} />
      <Bar home={false} />
      <Sheet home={false} />
      <main id="top" className="wrap cs" tabIndex={-1} data-slug={slug} style={{ '--tint': c.tint } as CSSProperties}>
        <a className="cs-back" href={`/#${backTo}`} id="back">Back to work</a>
        {c.tag && <p className="cs-tag">{c.tag}</p>}
        <h1 className={c.title ? 'long' : undefined}>
          {(c.title || c.n).split(' ').map((w, k) => (
            <span key={k}>
              {k > 0 && ' '}
              <span className="cs-wd"><span style={{ '--dl': `${(0.08 + k * 0.06).toFixed(2)}s` } as CSSProperties}>{w}</span></span>
            </span>
          ))}
        </h1>
        <p className="cs-one">{c.one}</p>
        <dl className="cs-facts">
          {c.facts.map(([t, d]) => (
            <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
          ))}
        </dl>
        {(c.film || c.link) && (
          <div className="cs-acts">
            {c.film && <button className="ln" type="button" id="playfilm" data-film={c.film}>Watch the film</button>}
            {c.link && <a className="ln" href={c.link[0]} target="_blank" rel="noopener">{c.link[1]}</a>}
          </div>
        )}
        <Cover c={c} />
        {c.story ? c.story.map((b) => (
          <section className={`bt${b.done ? ' bt-done' : ''}`} key={b.h}>
            <div className="bt-t">
              {b.label && <p className="bt-l">{b.label}</p>}
              <h2>{b.h}</h2>
              <p className="bt-b"><Ink t={b.b} /></p>
            </div>
            {b.demo && <CaseDemo k={b.demo} cap={b.cap} />}
            {b.done && (
              <ul className="bt-res">{b.done.map(([k, d]) => <li key={k}><b>{k}</b><span>{d}</span></li>)}</ul>
            )}
            {b.media && <div className="cs-media">{b.media.map((m) => <Figure key={m.cap} m={m} name={c.n} />)}</div>}
          </section>
        )) : (
          <>{c.s.map((s) => (
            <section className="cs-sec" key={s.h}>
              <div className="cs-row">
                <h2>{s.h}</h2>
                <div>
                  {s.lead && <p className="lead">{s.lead}</p>}
                  {s.items && (
                    <ul>{s.items.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
                  )}
                  {s.note && <p className="note">{s.note}</p>}
                </div>
              </div>
              {s.media && <div className="cs-media">{s.media.map((m) => <Figure key={m.cap} m={m} name={c.n} />)}</div>}
            </section>
          ))}</>
        )}
        <a className="cs-next" href={`/work/${nextSlug}`}><span>Next</span><b>{next.n}</b></a>
        <footer className="cs-foot">
          <p>© 2026 Sanyam Sharma · Updated December 2026</p>
          <Colophon />
          <a className="ln" href="#top" id="totop">Back to top</a>
        </footer>
      </main>
      <FilmDialog />
      <InspectOverlay />
      <CaseEffects />
      <Island page="case" />
    </>
  );
}
