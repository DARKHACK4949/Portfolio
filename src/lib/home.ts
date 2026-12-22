// @ts-nocheck
/* Everything the homepage does once it is on screen: the hero strata, card hovers, the halftone field,
   smooth scroll, menu, theme switch, photo carousel, clock and copy-to-clipboard.
   Ported as-is from the hand-built version, which is why it talks to the DOM directly. */
import Lenis from 'lenis';
import { driveLenis } from './motion';

export function initHome() {

const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover: hover) and (pointer: fine)').matches;

/* photography: plays on its own like Apple's galleries. The active dot fills as a timer and the photo moves on when it is full;
   pointing at it, scrolling away or a reduced-motion setting pauses it. Swipe, arrows, dots or arrow keys move it by hand. */
(()=>{const box=document.querySelector('.bx.photo');if(!box)return;const im=[...box.querySelectorAll('.ph-st img')],dt=[...box.querySelectorAll('.ph-d button')];let i=0,vis=false,hov=false;
const go=n=>{im[i].classList.remove('on');dt[i].removeAttribute('aria-current');i=(n+im.length)%im.length;im[i].classList.add('on');dt[i].setAttribute('aria-current','true')};
const run=()=>box.classList.toggle('paused',!vis||hov);
dt.forEach((d,k)=>{d.addEventListener('click',()=>go(k));d.addEventListener('animationend',e=>{if(e.pseudoElement==='::after'&&k===i)go(i+1)})});
box.querySelector('.ph-prev').addEventListener('click',()=>go(i-1));
box.querySelector('.ph-next').addEventListener('click',()=>go(i+1));
box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();go(i-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(i+1)}});
/* a horizontal swipe changes the photo; a vertical one still scrolls the page */
let sx=0,sy=0,tracking=false;const st=box.querySelector('.ph-st');
st.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;tracking=true;sx=e.clientX;sy=e.clientY});
st.addEventListener('pointerup',e=>{if(!tracking)return;tracking=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2)go(i+(dx<0?1:-1))});
st.addEventListener('pointercancel',()=>{tracking=false});
box.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hov=true;run()}});box.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hov=false;run()}});
box.classList.add('paused');
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)im.forEach(x=>x.loading='eager');run()},{threshold:.3}).observe(box)})();


/* devices: the real recording plays on the device screen while hovered */
(()=>{if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const Q=[[0.49356,0.06736],[0.91836,0.28318],[0.75717,0.65992],[0.34503,0.43227]];
function h(w,h,p){const [x0,y0]=p[0],[x1,y1]=p[1],[x2,y2]=p[2],[x3,y3]=p[3];const dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,d=dx1*dy2-dx2*dy1;const g=(sx*dy2-dx2*sy)/d,k=(dx1*sy-sx*dy1)/d;const a=x1-x0+g*x1,b=x3-x0+k*x3,c=x0,e=y1-y0+g*y1,f=y3-y0+k*y3,i=y0;
 return `matrix3d(${a/w},${e/w},0,${g/w},${b/h},${f/h},0,${k/h},0,0,1,0,${c},${i},0,1)`}
const fit=v=>{const box=v.parentElement.getBoundingClientRect();if(!box.width)return;v.style.transform=h(1280,960,Q.map(([x,y])=>[x*box.width,y*box.height]))};
document.querySelectorAll('.tile.card').forEach(t=>{const v=t.querySelector('.dv');if(!v)return;const tab=v.closest('.tab');let off;
 if(tab){fit(v);addEventListener('resize',()=>fit(v))}
 t.addEventListener('pointerenter',()=>{clearTimeout(off);if(tab)fit(v);if(!v.src){v.src=v.dataset.src;v.preload='auto'}v.addEventListener('playing',()=>v.classList.add('on'),{once:true});v.play().catch(()=>{})});
 t.addEventListener('pointerleave',()=>{v.classList.remove('on');off=setTimeout(()=>{v.pause();v.currentTime=0},420)})})})();


/* halftone ridge: product glyphs sized by a mountain-ridge density field; marks near the pointer swell on a spring */
(()=>{if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,G=12;
const draw={
 dot:(c,x,y,r)=>{c.moveTo(x+r,y);c.arc(x,y,r,0,7)},
 sq:(c,x,y,r)=>{c.rect(x-r*.9,y-r*.9,r*1.8,r*1.8)},
 tri:(c,x,y,r)=>{c.moveTo(x,y-r*1.1);c.lineTo(x+r,y+r*.75);c.lineTo(x-r,y+r*.75);c.closePath()},
 plus:(c,x,y,r)=>{const t=r*.42;c.rect(x-r,y-t,r*2,t*2);c.rect(x-t,y-r,t*2,r*2)},
 half:(c,x,y,r)=>{c.moveTo(x,y-r);c.arc(x,y,r,-Math.PI/2,Math.PI/2);c.closePath()},
 spark:(c,x,y,r)=>{const k=r*.22;c.moveTo(x,y-r*1.2);c.quadraticCurveTo(x+k,y-k,x+r*1.2,y);c.quadraticCurveTo(x+k,y+k,x,y+r*1.2);c.quadraticCurveTo(x-k,y+k,x-r*1.2,y);c.quadraticCurveTo(x-k,y-k,x,y-r*1.2)},
 ring:null};
document.querySelectorAll('.tile.card .reel[data-g]').forEach(reel=>{
 const studio=!!reel.closest('.studio-card');
 const tile=reel.closest('.tile'),cv=document.createElement('canvas');cv.className='field';cv.setAttribute('aria-hidden','true');reel.prepend(cv);reel.classList.add('has-field');
 const ctx=cv.getContext('2d'),g=reel.dataset.g;let W=0,H=0,pts=[],raf=0,on=false,mx=-999,my=-999,px=-999,py=-999,amp=0,seed=Math.random()*10;
 function build(){const r=reel.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(d,0,0,d,0,0);pts=[];
  for(let y=G/2;y<H;y+=G)for(let x=G/2;x<W;x+=G){const u=x/W;
   const ridge=H*(.58-.22*Math.sin(u*2.1+seed)*.6-.08*Math.sin(u*6.3+seed*2)-.035*Math.sin(u*13+seed*3)) + H*.18*u;
   const below=(y-ridge)/(H*.42);if(below<=0)continue;
   const fade=Math.min(1,below)*(studio?Math.max(0,1-Math.max(0,(u-.3)/.26)):(1-.55*u));const b=Math.max(0,Math.min(1,fade));if(b<.06)continue;pts.push([x,y,b])}}
 function frame(){raf=0;px+=(mx-px)*.18;py+=(my-py)*.18;amp+=((on?1:0)-amp)*.12;
  ctx.clearRect(0,0,W,H);const col=getComputedStyle(reel).getPropertyValue('--a').trim()||'#888';ctx.fillStyle=col;ctx.strokeStyle=col;ctx.lineWidth=1.1;
  const R=130;ctx.beginPath();
  for(const [x,y,b] of pts){let k=1;if(!still){const dx=x-px,dy=y-py,d2=dx*dx+dy*dy;if(d2<R*R){k=1+.9*amp*(1-Math.sqrt(d2)/R)**2}}
   const r=Math.min(G*.42,(.8+3.2*b)*k*.95);
   if(g==='ring'){ctx.moveTo(x+r,y);ctx.arc(x,y,r*.9,0,7)}else draw[g](ctx,x,y,r)}
  ctx.globalAlpha=document.documentElement.dataset.theme==='dark'?.42:.38;g==='ring'?ctx.stroke():ctx.fill();ctx.globalAlpha=1;
  if(on?(Math.abs(mx-px)>.3||Math.abs(my-py)>.3||amp<.98):amp>.02)raf=requestAnimationFrame(frame)}
 const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 tile.addEventListener('pointerenter',e=>{if(!W)build();on=true;const r=reel.getBoundingClientRect();mx=px=e.clientX-r.left;my=py=e.clientY-r.top;kick()});
 tile.addEventListener('pointermove',e=>{const r=reel.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;kick()});
 tile.addEventListener('pointerleave',()=>{on=false;kick()});
 addEventListener('resize',()=>{W=0})})})();


/* ERA specimen: one component, the brand tokens cycle while hovered */
(()=>{const pn=document.querySelector('.pn-era');if(!pn)return;const tile=pn.closest('.tile'),tabs=[...pn.querySelectorAll('.tabs span')],hex=pn.querySelector('.hex'),rad=pn.querySelector('.rad');
const B=[['#5B5BD6','8px'],['#3DB9CF','2px'],['#29A383','0px']];let i=0,t=null;
const set=n=>{i=n;pn.dataset.b=n;tabs.forEach((x,k)=>x.classList.toggle('on',k===n));hex.textContent=B[n][0];rad.textContent=B[n][1]};
tile.addEventListener('pointerenter',()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;clearInterval(t);set(1);t=setInterval(()=>set((i+1)%3),1400)});
tile.addEventListener('pointerleave',()=>{clearInterval(t);set(0)})})();

/* tiles: strata reveal once */
const tiles=[...document.querySelectorAll('.tile')];


const tio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');tio.unobserve(e.target)}}),{threshold:.25});
tiles.forEach(t=>tio.observe(t));

/* covers: still by default; on hover the intro fades in, on leave it fades back */
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduce)document.querySelectorAll('.tile').forEach(t=>{const v=t.querySelector('.hv');if(!v)return;const r=v.parentElement;let off;
 t.addEventListener('pointerenter',()=>{clearTimeout(off);if(!v.src){v.preload='auto';v.src=v.dataset.src}v.addEventListener('playing',()=>r.classList.add('live'),{once:true});v.play().catch(()=>{})});
 t.addEventListener('pointerleave',()=>{r.classList.remove('live');off=setTimeout(()=>v.pause(),320)});v.addEventListener('pause',()=>r.classList.remove('live'))});

/* about: local time in Chandigarh */
const clk=document.getElementById('clock');if(clk){const f=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'});const c2=document.getElementById('clock2');const tick=()=>{clk.textContent=f.format(new Date())+' local time';if(c2)c2.textContent=f.format(new Date())};tick();setInterval(tick,30000)}

/* creed: lines arrive one at a time, then the sign-off is written */
root.classList.add('js');
(()=>{const box=document.querySelector('.creed');if(!box)return;const sig=box.querySelector('.sig');
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in')}),{rootMargin:'0px 0px -18% 0px'});
 box.querySelectorAll('.ml').forEach(el=>io.observe(el));
 const so=new IntersectionObserver(es=>{if(es[0].isIntersecting){so.disconnect();setTimeout(()=>sig.classList.add('in'),reduce?0:500)}},{rootMargin:'0px 0px -22% 0px'});so.observe(sig)})();

/* touch says tap */

/* case studies: start loading a project the moment you point at or touch its card, so the click feels instant */
(()=>{const done=new Set();const warm=href=>{if(done.has(href))return;done.add(href);const l=document.createElement('link');l.rel='prefetch';l.href=href;document.head.append(l)};
document.querySelectorAll('.tile[href^="/work/"]').forEach(t=>{const h=t.getAttribute('href');t.addEventListener('pointerenter',()=>warm(h),{passive:true});t.addEventListener('touchstart',()=>warm(h),{passive:true});t.addEventListener('focus',()=>warm(h))})})();

/* arriving on a section link (like "Back to work"): the browser has already jumped there, so tidy the address bar.
   Keeping /#surface in the URL would also stop a reload from starting fresh with the preloader. */
if(location.hash){const id=location.hash;addEventListener('load',()=>{const t=document.querySelector(id);if(t&&Math.abs(t.getBoundingClientRect().top)>innerHeight)t.scrollIntoView();history.replaceState(history.state,'',location.pathname+location.search)},{once:true});if(document.readyState==='complete')dispatchEvent(new Event('load'))}

/* back to top, smooth when we can */
document.getElementById('totop').addEventListener('click',e=>{e.preventDefault();if(lenis&&!reduce)lenis.scrollTo(0,{duration:1.6});else scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

/* the launch film, with sound, only when asked */
const dlg=document.querySelector('dialog.film');dlg.setAttribute('aria-label','Sline Sales launch film');
const fv=dlg.querySelector('video');
document.querySelectorAll('[data-film]').forEach(b=>b.addEventListener('click',()=>{if(!fv.src)fv.src='/media/'+b.dataset.film+'.mp4';dlg.showModal();if(lenis)lenis.stop();fv.play().catch(()=>{})}));
dlg.querySelector('.x').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{fv.pause();if(lenis)lenis.start()});

/* hero: words drawn from horizontal strata */
const cv=document.getElementById('strata'),cx=cv.getContext('2d'),hero=cv.parentElement;
let settle=0,W=0,H=0,dpr=1,pitch=7,rows=[],t0=0,raf=0,ptr={x:-1e4,y:-1e4,tx:-1e4,ty:-1e4,amp:0,tamp:0};
const css=n=>getComputedStyle(root).getPropertyValue(n).trim();
function build(){
  dpr=Math.min(2,devicePixelRatio||1);W=hero.clientWidth;H=hero.clientHeight;cv.width=W*dpr;cv.height=H*dpr;
  pitch=W<700?5:W<1100?6:7;
  const o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d');
  const two=W<760,lines=two?['Built in','layers']:['Built in layers'];
  g.textBaseline='alphabetic';g.textAlign='center';g.fillStyle='#000';
  
  const font=s=>`600 ${s}px "Instrument Sans", system-ui, sans-serif`;
  g.font=font(100);const w=Math.max(...lines.map(l=>g.measureText(l).width));
  const pad=Math.min(64,Math.max(20,W*.05)),col=Math.min(1200,W-2*pad);let fs=100*col/w;fs=Math.min(fs,H*(two?.26:.34));g.font=font(fs);
  const lh=fs*.92,total=lh*lines.length,base=H*.47-total/2+fs*.74;
  lines.forEach((l,i)=>g.fillText(l,W/2,base+i*lh));
  const d=g.getImageData(0,0,W,H).data;rows=[];
  for(let y=Math.round(pitch/2);y<H;y+=pitch){const segs=[];let s=-1;for(let x=0;x<W;x++){const on=d[(y*W+x)*4+3]>110;if(on&&s<0)s=x;if(!on&&s>=0){if(x-s>1)segs.push([s,x]);s=-1}}if(s>=0)segs.push([s,W]);rows.push({y,segs})}
}
const rip=[];let nowT=0;const RT=1400,RV=.6,RW=26;
function disp(x,y){let o=0;if(ptr.amp>.002){const dx=x-ptr.x,dy=y-ptr.y,q=(dx*dx+dy*dy)/12100;if(q<4)o+=Math.sign(dy||1)*Math.exp(-q)*pitch*2.2*ptr.amp}
  for(const r of rip){const t=nowT-r.t;if(t<0||t>RT)continue;const dx=x-r.x,dy=y-r.y,u=Math.sqrt(dx*dx+dy*dy)-t*RV;if(u>-3*RW&&u<3*RW){const e=1-t/RT;o+=Math.sign(dy||1)*Math.exp(-u*u/(2*RW*RW))*pitch*2.4*e*e}}
  return o}
function path(x0,x1,y){cx.moveTo(x0,y+disp(x0,y));const near=(Math.abs(y-ptr.y)<240&&ptr.amp>.002)||rip.length>0;if(near){for(let x=x0+8;x<x1;x+=8)cx.lineTo(x,y+disp(x,y))}cx.lineTo(x1,y+disp(x1,y))}
function render(now){
  nowT=now;const el=reduce?1e9:now-t0,n=rows.length,ink=css('--ink'),faint=css('--line');
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);cx.lineWidth=1;
  let building=false;
  for(let i=0;i<n;i++){const r=rows[i],delay=(n-1-i)*(1100/n),a=Math.min(1,Math.max(0,(el-delay)/420));if(a<1)building=true;if(a<=0)continue;
    const bc=(Math.floor(i/5)*5+2.5)*pitch,yy=r.y+(bc-H*.47)*settle*.9-settle*H*.08+.5;cx.globalAlpha=a*Math.max(0,1-settle*1.4);cx.strokeStyle=faint;cx.beginPath();path(0,W,yy);cx.stroke();
    if(r.segs.length){cx.strokeStyle=ink;cx.lineWidth=pitch>6?1.6:1.3;cx.beginPath();r.segs.forEach(s=>path(s[0],s[1],yy));cx.stroke();cx.lineWidth=1}}
  cx.globalAlpha=1;return building;
}
function loop(now){
  ptr.x+=(ptr.tx-ptr.x)*.16;ptr.y+=(ptr.ty-ptr.y)*.16;ptr.amp+=(ptr.tamp-ptr.amp)*.08;
  const building=render(now);
  while(rip.length&&now-rip[0].t>RT)rip.shift();
  const moving=rip.length>0||Math.abs(ptr.tx-ptr.x)>.3||Math.abs(ptr.ty-ptr.y)>.3||Math.abs(ptr.tamp-ptr.amp)>.002;
  raf=(building||moving)?requestAnimationFrame(loop):0;
}
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
/* the 3D hero is opt-in while we compare: add ?hero=3d to the address */
if(!reduce&&/[?&]hero=3d/.test(location.search)){const gl=document.createElement('canvas');if(gl.getContext('webgl2')||gl.getContext('webgl'))Promise.resolve(window.__plGate).then(()=>import('./hero3d')).then(m=>m.startHero3D(hero,cv)).catch(()=>{cv.style.visibility=''})}
if(fine&&!reduce){hero.addEventListener('pointermove',e=>{const b=hero.getBoundingClientRect();ptr.tx=e.clientX-b.left;ptr.ty=e.clientY-b.top;if(ptr.amp<.01){ptr.x=ptr.tx;ptr.y=ptr.ty}ptr.tamp=1;kick()});hero.addEventListener('pointerleave',()=>{ptr.tamp=0;kick()})}
if(!reduce){hero.addEventListener('click',e=>{if(settle>.05||e.target.closest('a,button'))return;const b=hero.getBoundingClientRect();rip.push({x:e.clientX-b.left,y:e.clientY-b.top,t:performance.now()});if(rip.length>3)rip.shift();kick()})}
let rz;const start=()=>{build();t0=performance.now();kick();root.classList.add('ready')};
addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{build();t0=-1e9;kick()},120)});
(document.fonts?document.fonts.load('600 100px "Instrument Sans"').then(()=>document.fonts.ready):Promise.resolve()).then(()=>window.__plGate,()=>window.__plGate).then(start,start);

/* smooth scroll + bar */
let lenis=null;const bar=document.getElementById('bar');let last=0;
const onY=y=>{if(!reduce&&H){const ns=Math.min(1,Math.max(0,y/H));if(Math.abs(ns-settle)>.002&&(ns<1||settle<1)){settle=ns;if(!raf)render(1e12)}}bar.classList.toggle('solid',y>16);bar.classList.toggle('away',y>last&&y>innerHeight*.8&&!root.classList.contains('menu-open'));last=y};
if(!reduce){lenis=new Lenis({lerp:.085,wheelMultiplier:.95});if(root.classList.contains('pload-on')){lenis.stop();Promise.resolve(window.__plGate).then(()=>{scrollTo(0,0);lenis.scrollTo(0,{immediate:true});lenis.start()})}lenis.on('scroll',e=>onY(e.scroll));driveLenis(lenis)}else addEventListener('scroll',()=>onY(scrollY),{passive:true});
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href'),t=id==='#top'?document.body:document.querySelector(id);if(!t)return;e.preventDefault();closeMenu();if(lenis)lenis.scrollTo(id==='#top'?0:t,{offset:-40,duration:1.4});else t.scrollIntoView({behavior:reduce?'auto':'smooth'})}));

/* menu */
const mb=document.getElementById('menu'),sheet=document.getElementById('sheet');
function closeMenu(){if(!root.classList.contains('menu-open'))return;root.classList.remove('menu-open');mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-label','Open menu');if(lenis)lenis.start()}
mb.addEventListener('click',()=>{if(root.classList.contains('menu-open')){closeMenu();return}root.classList.add('menu-open');bar.classList.remove('away');mb.setAttribute('aria-expanded','true');mb.setAttribute('aria-label','Close menu');if(lenis)lenis.stop();setTimeout(()=>sheet.querySelector('nav a').focus({preventScroll:true}),320)});
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});

/* theme, spreading out from the switch */
const tc=()=>{const m=document.getElementById('tc');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()||'#F3F4F2'};tc();try{console.log('%cHi, you opened the console.%c\nThis site is built in layers too. Press G to see the grid, the spacing and the type specs.\nSay hello: sanyamsharma4978@gmail.com','font:600 14px system-ui','font:400 12px/1.6 system-ui')}catch(e){}
const setTheme=t=>{root.setAttribute('data-theme',t);try{localStorage.setItem('theme',t)}catch(e){}render(1e9);tc()};
document.getElementById('theme').addEventListener('click',e=>{const next=root.getAttribute('data-theme')==='dark'?'light':'dark';if(!document.startViewTransition||reduce){setTheme(next);return}const b=e.currentTarget.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));const vt=document.startViewTransition(()=>setTheme(next));vt.ready.then(()=>root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`]},{duration:650,easing:'cubic-bezier(.77,0,.175,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})});

/* copy email */
document.getElementById('mail').addEventListener('click',async()=>{const h=document.getElementById('hint');try{await navigator.clipboard.writeText('sanyamsharma4978@gmail.com');h.textContent='Copied to clipboard';clearTimeout(h.t);h.t=setTimeout(()=>h.textContent=matchMedia('(hover:none)').matches?'Tap to copy':'Click to copy',2400)}catch(e){location.href='mailto:sanyamsharma4978@gmail.com'}});

{const e=document.querySelector('.end');if(e){const io=new IntersectionObserver(x=>{if(x[0].isIntersecting){e.classList.add('in');io.disconnect()}},{threshold:.25});io.observe(e)}}
{const h=document.getElementById('hint');if(h&&matchMedia('(hover:none)').matches)h.textContent='Tap to copy'}
}
