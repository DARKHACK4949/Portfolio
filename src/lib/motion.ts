/* One motion clock for the whole site: GSAP's ticker drives Lenis, and ScrollTrigger
   reads Lenis, so smooth scroll and every scroll-linked effect move on the same frame. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';

let ready = false;
export function motion() {
  if (!ready && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    gsap.defaults({ ease: 'expo.out', duration: 0.8 });
    ready = true;
  }
  return { gsap, ScrollTrigger };
}

export function driveLenis(lenis: Lenis) {
  const { gsap, ScrollTrigger } = motion();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  /* expose for components that animate scroll (dock links, sheet) */
  (window as Window & { __lenis?: Lenis }).__lenis = lenis;
}
