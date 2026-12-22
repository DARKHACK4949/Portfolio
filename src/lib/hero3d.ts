/* The hero in real depth: the same "Built in layers" hairlines, drawn by Three.js. Every course of
   five lines sits on its own plane; the stack leans toward the cursor and the courses pull apart
   as you scroll into the work. Loaded only after the page is up, and only where WebGL and motion are welcome. */
import type * as T from 'three';

export async function startHero3D(hero: HTMLElement, flat: HTMLCanvasElement) {
  const THREE: typeof T = await import('three');
  const { gsap } = (await import('./motion')).motion();
  const root = document.documentElement;
  const css = (n: string) => getComputedStyle(root).getPropertyValue(n).trim();

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  const mobile = innerWidth < 760;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  const el = renderer.domElement;
  el.className = 'strata3d';
  el.setAttribute('aria-hidden', 'true');
  hero.insertBefore(el, flat);
  flat.style.visibility = 'hidden';

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 1, 20000);
  const stack = new THREE.Group();
  scene.add(stack);
  const inkMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const lineMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const paint = () => { inkMat.color.set(css('--ink')); const l = css('--ink'); lineMat.color.set(l); lineMat.opacity = root.dataset.theme === 'dark' ? 0.09 : 0.08; };
  paint();

  let W = 0, H = 0, courses: { g: T.Group; k: number; mat: T.MeshBasicMaterial }[] = [];
  const quad = (pos: number[], x0: number, x1: number, y: number, h: number) => {
    const a = y + h / 2, b = y - h / 2;
    pos.push(x0, a, 0, x1, a, 0, x1, b, 0, x0, a, 0, x1, b, 0, x0, b, 0);
  };

  function build() {
    courses.forEach((c) => { c.g.children.forEach((m) => (m as T.Mesh).geometry.dispose()); c.mat.dispose(); stack.remove(c.g); });
    courses = [];
    W = hero.clientWidth; H = hero.clientHeight;
    renderer.setSize(W, H, false);
    el.style.width = W + 'px'; el.style.height = H + 'px';
    cam.aspect = W / H;
    cam.position.set(0, 0, H / 2 / Math.tan((cam.fov * Math.PI) / 360));
    cam.updateProjectionMatrix();

    /* same sampling as the flat hero, so both versions draw the identical words */
    const pitch = W < 700 ? 5 : W < 1100 ? 6 : 7;
    const o = document.createElement('canvas'); o.width = W; o.height = H;
    const g = o.getContext('2d')!;
    const two = W < 760, lines = two ? ['Built in', 'layers'] : ['Built in layers'];
    const font = (s: number) => `600 ${s}px "Instrument Sans", system-ui, sans-serif`;
    g.textAlign = 'center'; g.font = font(100);
    const w = Math.max(...lines.map((l) => g.measureText(l).width));
    const pad = Math.min(64, Math.max(20, W * 0.05)), col = Math.min(1200, W - 2 * pad);
    const fs = Math.min((100 * col) / w, H * (two ? 0.26 : 0.34));
    g.font = font(fs);
    const lh = fs * 0.92, base = H * 0.47 - (lh * lines.length) / 2 + fs * 0.74;
    lines.forEach((l, i) => g.fillText(l, W / 2, base + i * lh));
    const d = g.getImageData(0, 0, W, H).data;

    const thick = pitch > 6 ? 1.6 : 1.3;
    let y = Math.round(pitch / 2), k = 0;
    while (y < H) {
      const ink: number[] = [], bg: number[] = [];
      for (let r = 0; r < 5 && y < H; r++, y += pitch) {
        const yy = H / 2 - y;
        quad(bg, -W / 2 - 200, W / 2 + 200, yy, 1);
        let s = -1;
        for (let x = 0; x <= W; x++) {
          const on = x < W && d[(y * W + x) * 4 + 3] > 110;
          if (on && s < 0) s = x;
          if (!on && s >= 0) { if (x - s > 1) quad(ink, s - W / 2, x - W / 2, yy, thick); s = -1; }
        }
      }
      const grp = new THREE.Group();
      const mat = inkMat.clone();
      const mk = (p: number[], m: T.Material) => { if (!p.length) return; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); grp.add(new THREE.Mesh(geo, m)); };
      mk(bg, lineMat); mk(ink, mat);
      stack.add(grp);
      courses.push({ g: grp, k: k++, mat });
    }
  }

  /* state that drives the frame */
  const st = { tilt: { x: 0, y: 0 }, aim: { x: 0, y: 0 }, open: 0, rise: 0 };
  let dirty = true, raf = 0, seen = true;
  const frame = () => {
    raf = 0;
    st.tilt.x += (st.aim.x - st.tilt.x) * 0.08;
    st.tilt.y += (st.aim.y - st.tilt.y) * 0.08;
    stack.rotation.set(st.tilt.y * 0.09, st.tilt.x * 0.12, 0);
    const n = courses.length, s = st.open;
    courses.forEach(({ g, k, mat }) => {
      const c = k - (n - 1) / 2;
      /* building: courses rise into place from below, bottom first */
      const intro = Math.min(1, Math.max(0, st.rise * (n + 6) - (n - 1 - k)) / 6);
      const e = 1 - Math.pow(1 - intro, 3);
      /* reading on: alternate courses step toward and away, like stone and timber */
      g.position.set((k % 2 ? 1 : -1) * s * 40, (1 - e) * -40, (k % 2 ? 1 : -1) * s * 220 + c * s * -18 + (1 - e) * -260);
      mat.opacity = e * Math.max(0, 1 - s * 1.25);
    });
    lineMat.opacity = (root.dataset.theme === 'dark' ? 0.09 : 0.08) * Math.max(0, 1 - s * 1.4);
    renderer.render(scene, cam);
    const moving = Math.abs(st.aim.x - st.tilt.x) > 0.001 || Math.abs(st.aim.y - st.tilt.y) > 0.001;
    if ((moving || dirty) && seen) { dirty = false; kick(); }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  await document.fonts?.load('600 100px "Instrument Sans"').catch(() => {});
  build();
  kick();
  gsap.to(st, { rise: 1, duration: 1.6, ease: 'none', delay: 0.1, onUpdate: () => { dirty = true; kick(); } });

  if (matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => { const b = hero.getBoundingClientRect(); st.aim.x = (e.clientX - b.left) / b.width - 0.5; st.aim.y = (e.clientY - b.top) / b.height - 0.5; kick(); });
    hero.addEventListener('pointerleave', () => { st.aim.x = 0; st.aim.y = 0; kick(); });
  }
  /* scroll opens the layers; ScrollTrigger keeps it on the same clock as Lenis */
  const { ScrollTrigger } = (await import('./motion')).motion();
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.5, onUpdate: (t) => { st.open = t.progress; dirty = true; kick(); } });
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen) { dirty = true; kick(); } }).observe(hero);
  new MutationObserver(() => { paint(); courses.forEach((c) => c.mat.color.copy(inkMat.color)); dirty = true; kick(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = window.setTimeout(() => { build(); dirty = true; kick(); }, 150); });
}
