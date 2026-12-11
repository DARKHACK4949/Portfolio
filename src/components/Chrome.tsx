/* The fixed bar, the menu sheet, the film dialog and the inspect overlay, shared by every page. */

const RESUME = '/media/Sanyam_Sharma_Resume.pdf';
const LINKEDIN = 'https://www.linkedin.com/in/sanyamsharma98/';

export function Bar({ home }: { home: boolean }) {
  return (
    <header className="bar" id="bar">
      <div className="wrap">
        <a className="name" href={home ? '#top' : '/'}>Sanyam Sharma</a>
        <div className="ctl">
          <button className="ib" id="theme" aria-label="Switch between light and dark">
            <svg className="sun" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <circle cx="10" cy="10" r="3.5" />
              <path d="M10 1.75v1.75M10 16.5v1.75M1.75 10h1.75M16.5 10h1.75M4.17 4.17l1.24 1.24M14.59 14.59l1.24 1.24M4.17 15.83l1.24-1.24M14.59 5.41l1.24-1.24" />
            </svg>
            <svg className="moon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
              <path d="M16.75 12.4A7 7 0 0 1 7.6 3.25a7 7 0 1 0 9.15 9.15z" />
            </svg>
          </button>
          <button className="ib" id="menu" aria-label="Open menu" aria-expanded="false" aria-controls="sheet">
            <span className="burger" aria-hidden="true"><i><b /></i><i><b /></i></span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function Sheet({ home }: { home: boolean }) {
  const p = home ? '' : '/';
  return (
    <div className="sheet" id="sheet" aria-label="Menu">
      <div className="wrap">
        <nav>
          <a href={`${p}#surface`}>Work</a>
          <a href={`${p}#foundation`}>Systems</a>
          <a href={`${p}#bedrock`}>About</a>
          <a href={`${p}#contact`}>Contact</a>
        </nav>
        <div className="more">
          <a className="ln" href={RESUME} target="_blank" rel="noopener">Resume</a>
          <a className="ln" href={LINKEDIN} target="_blank" rel="noopener">LinkedIn</a>
          <span>sanyamsharma4978@<wbr />gmail.com</span>
        </div>
      </div>
    </div>
  );
}

export function FilmDialog() {
  return (
    <dialog className="film" aria-label="Film">
      <button className="x" type="button">Close</button>
      <video controls playsInline preload="none" />
    </dialog>
  );
}

export function InspectOverlay() {
  return (
    <>
      <div className="ins" aria-hidden="true">
        <div className="ins-rows" />
        <div className="ins-cols">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
        <div className="ins-gap"><b /></div>
        <div className="ins-box"><span className="ins-tag" /><span className="ins-size" /></div>
      </div>
      <div className="ins-pill" role="status">
        <span>Inspect mode<span className="ins-key">, press <kbd>G</kbd> to exit</span></span>
        <button type="button" id="ins-off">Done</button>
      </div>
    </>
  );
}

export function Colophon() {
  return (
    <p className="colo">
      Set in Instrument Sans on an 8px grid. <button type="button" data-ins aria-pressed="false">See how it&apos;s built</button>
      <span className="ins-key"> or press G</span>.
    </p>
  );
}

export { RESUME, LINKEDIN };
