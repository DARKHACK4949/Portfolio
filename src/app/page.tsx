import { CHAPTERS } from '@/data/chapters';
import CaseSheet from '@/components/premium/CaseSheet';
import Island from '@/components/v3/Island';
import Carousel from '@/components/v3/Carousel';
import PlayRing from '@/components/v3/PlayRing';
import { Bar, Sheet, FilmDialog, InspectOverlay } from '@/components/Chrome';
import HomeEffects from '@/components/HomeEffects';
import { PRELOAD_DECIDE, PRELOAD_RUN } from '@/lib/preloader-inline';
import '@/styles/home.css';
import '@/styles/premium.css';
import '@/styles/v3.css';

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: PRELOAD_DECIDE }} />
      <div className="pload" id="pload" aria-hidden="true" suppressHydrationWarning><canvas suppressHydrationWarning></canvas><div className="pload-cap"><span>Sanyam Sharma</span><span className="pload-k"><b suppressHydrationWarning>English</b><b suppressHydrationWarning>Spanish</b><b suppressHydrationWarning>French</b><b suppressHydrationWarning>Italian</b><b suppressHydrationWarning>Japanese</b><b suppressHydrationWarning>Punjabi</b><b suppressHydrationWarning>Hindi</b></span></div></div>
      <script dangerouslySetInnerHTML={{ __html: PRELOAD_RUN }} />
      <a className="skip" href="#work">Skip to work</a>
      <Bar home />
      <Sheet home />
      <main id="top">
  <div className="v-sheet">
  <section className="hero" aria-labelledby="hero-h">
    <h1 className="sr" id="hero-h">Built in layers. Sanyam Sharma, product designer at Psquare. Product design on the surface, design systems underneath.</h1>
    <canvas id="strata" aria-hidden="true"></canvas>
    <div className="cap wrap"><p><b>Sanyam Sharma</b><br />Product designer at Psquare</p><p className="r">Product design on the surface.<br />Design systems underneath.</p></div>
  </section>

  <section className="v-work" id="work" aria-labelledby="work-h">
    <div className="col v-head">
      <h2 className="v-h" id="work-h">Latest work</h2>
    </div>
    <Carousel c={CHAPTERS[0]} label="Psquare" role="Product Designer, 2025 to now" />
    <Carousel c={CHAPTERS[1]} label="Design systems" role="At Psquare, and my own" />
  </section>
  </div>

  <section className="v-play" id="playground" aria-labelledby="play-h">
    <PlayRing />
  </section>

  <footer className="v-foot" id="contact" aria-labelledby="c-h">
    <div className="col v-foot-in">
      <div>
        <h2 className="v-ft" id="c-h">Let&apos;s get connected</h2>
        <p className="v-fs">Building something that has to hold up? Copy my email and say hello.</p>
        <button className="v-mail" id="mail" aria-label="Copy email address sanyamsharma4978@gmail.com">sanyamsharma4978@gmail.com</button>
        <p className="v-hint" id="hint" aria-live="polite">Click to copy</p>
      </div>
      <nav className="v-links" aria-label="Elsewhere">
        <ul>
          <li><a href="https://www.linkedin.com/in/sanyamsharma98/" target="_blank" rel="noopener">LinkedIn</a></li>
          <li><a href="mailto:sanyamsharma4978@gmail.com">Email</a></li>
          <li><a href="/media/Sanyam_Sharma_Resume.pdf" target="_blank" rel="noopener">Resume</a></li>
        </ul>
        <ul>
          <li><a href="#work">Work</a></li>
          <li><a href="/playground">Playground</a></li>
          <li><a href="/about">About</a></li>
        </ul>
      </nav>
    </div>
    <div className="col v-foot-b"><p>© 2026 Sanyam Sharma · <span id="clock2">daytime</span> in Chandigarh</p><a href="#top" id="totop">Back to top</a></div>
  </footer>
</main>
      <FilmDialog />
      <InspectOverlay />
      {/* Chrome and Edge render a case study in the background as you hover its card, so it opens instantly */}
      <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify({ prerender: [{ where: { href_matches: '/work/*' }, eagerness: 'moderate' }] }) }} />
      <Island page="home" />
      <CaseSheet />
      <HomeEffects />
    </>
  );
}
