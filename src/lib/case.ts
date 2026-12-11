// @ts-nocheck
/* Case study behaviour: back link, film, bar, menu, theme, the reveal motion and smooth scroll.
   Ported from the hand-built version, so it talks to the DOM directly. */
import Lenis from 'lenis';

export function initCase() {
{
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const slug=document.querySelector('main').dataset.slug;
/* back: return to the exact spot when we came from the homepage */
document.getElementById('back').addEventListener('click',ev=>{if(document.referrer&&(new URL(document.referrer).pathname==='/'||new URL(document.referrer).pathname.endsWith('index.html'))||history.length>1&&document.referrer.includes(location.host)){ev.preventDefault();history.back()}});
try{sessionStorage.setItem('cs',slug)}catch(_){}
document.getElementById('totop').addEventListener('click',ev=>{ev.preventDefault();scrollTo({top:0,behavior:reduce?'auto':'smooth'})});
/* film */
const dlg=document.querySelector('.film'),fv=dlg.querySelector('video'),pf=document.getElementById('playfilm');
if(pf)pf.addEventListener('click',()=>{if(!fv.src)fv.src=pf.dataset.film;dlg.showModal();fv.play().catch(()=>{})});
dlg.querySelector('.x').addEventListener('click',()=>dlg.close());dlg.addEventListener('click',ev=>{if(ev.target===dlg)dlg.close()});dlg.addEventListener('close',()=>fv.pause());
/* bar */
const bar=document.getElementById('bar');let last=0;addEventListener('scroll',()=>{const y=scrollY;bar.classList.toggle('solid',y>16);bar.classList.toggle('away',y>last&&y>innerHeight*.8&&!root.classList.contains('menu-open'));last=y},{passive:true});
/* menu */
const mb=document.getElementById('menu'),sheet=document.getElementById('sheet');
const closeMenu=()=>{root.classList.remove('menu-open');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','Open menu')};
mb.addEventListener('click',()=>{if(root.classList.contains('menu-open')){closeMenu();return}root.classList.add('menu-open');mb.setAttribute('aria-expanded','true');mb.setAttribute('aria-label','Close menu')});
sheet.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));addEventListener('keydown',ev=>{if(ev.key==='Escape')closeMenu()});
/* theme */
const tc=()=>{const m=document.getElementById('tc');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()||'#F3F4F2'};tc();const setTheme=t=>{root.setAttribute('data-theme',t);try{localStorage.setItem('theme',t)}catch(_){}tc()};
document.getElementById('theme').addEventListener('click',ev=>{const next=root.getAttribute('data-theme')==='dark'?'light':'dark';if(!document.startViewTransition||reduce){setTheme(next);return}const b=ev.currentTarget.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));const vt=document.startViewTransition(()=>setTheme(next));vt.ready.then(()=>root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`]},{duration:650,easing:'cubic-bezier(.77,0,.175,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})});

}
{
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

if(!reduce){
 root.classList.add('mo-on');
 /* when Chrome prerenders this page in the background, hold the intro until it is actually shown */
 const whenShown=f=>document.prerendering?document.addEventListener('prerenderingchange',f,{once:true}):f();
 const main=document.querySelector('main'),cover=main.querySelector('.cs-cover');
 /* title: each word rises out of its own mask, the text stays one readable string */
 const h1=main.querySelector('h1');
 /* intro blocks, staggered after the title */
 const intro=[main.querySelector('.cs-one'),...main.querySelectorAll('.cs-facts>div'),main.querySelector('.cs-acts')].filter(Boolean);
 intro.forEach((el,i)=>{el.classList.add('mo');el.style.setProperty('--dl',(.28+i*.06).toFixed(2)+'s')});
 /* scroll blocks */
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -10% 0px'});
 main.querySelectorAll('.cs-sec').forEach(sec=>{
  const parts=[sec.querySelector('h2'),sec.querySelector('.lead'),...sec.querySelectorAll('li'),sec.querySelector('.note')].filter(Boolean);
  parts.forEach((el,i)=>{el.classList.add('mo');el.style.setProperty('--dl',Math.min(i*.07,.42).toFixed(2)+'s');io.observe(el)});
  sec.querySelectorAll('.cs-media figure').forEach((f,i)=>{f.classList.add('mo');f.style.setProperty('--dl',(i%2?.08:0)+'s');io.observe(f)});
 });
 const nx=main.querySelector('.cs-next');if(nx){nx.classList.add('mo');io.observe(nx)}
 whenShown(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{h1.classList.add('lit');intro.forEach(el=>el.classList.add('in'));if(cover){cover.classList.add('lit');setTimeout(()=>cover.classList.add('settled'),1700)}})));
 /* cover: the device drifts a touch slower than the page */
 let ticking=false;const drift=()=>{ticking=false;if(!cover)return;const r=cover.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const p=Math.max(-1,Math.min(1,(r.top+r.height/2-innerHeight/2)/innerHeight));cover.style.setProperty('--py',(p*-28).toFixed(1)+'px')};
 addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(drift)}},{passive:true});drift();
 /* smooth scroll, paused while the menu or the film is open */
 {const lenis=new Lenis({lerp:.085,wheelMultiplier:.95});const r=t=>{lenis.raf(t);requestAnimationFrame(r)};requestAnimationFrame(r);
  new MutationObserver(()=>root.classList.contains('menu-open')?lenis.stop():lenis.start()).observe(root,{attributes:true,attributeFilter:['class']});
  const dlg=document.querySelector('.film');if(dlg){new MutationObserver(()=>dlg.open?lenis.stop():lenis.start()).observe(dlg,{attributes:true,attributeFilter:['open']})}
  const tt=document.getElementById('totop');if(tt)tt.addEventListener('click',ev=>{ev.stopImmediatePropagation();ev.preventDefault();lenis.scrollTo(0,{duration:1.6})},true);
 }
}

}
document.addEventListener('click',e=>{const b=e.target.closest('.vplay');if(!b)return;const f=b.closest('.cs-cover'),v=f.querySelector('video');v.controls=true;f.classList.add('playing');v.play().catch(()=>{})});

}
