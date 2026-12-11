// @ts-nocheck
/* Inspect mode: press G (or the link in the footer) to see the grid, each element's type spec and the spacing to the next one. */
export function initInspect() {

const R=document.documentElement,L=document.querySelector('.ins'),box=L.querySelector('.ins-box'),tag=box.querySelector('.ins-tag'),size=box.querySelector('.ins-size'),gap=L.querySelector('.ins-gap'),gl=gap.querySelector('b'),rows=L.querySelector('.ins-rows');
let on=false,cur=null,raf=0;
const set=v=>{on=v;R.classList.toggle('inspect',v);document.querySelectorAll('[data-ins]').forEach(b=>b.setAttribute('aria-pressed',v));if(!v){box.classList.remove('on');gap.classList.remove('on');cur=null}};
const toggle=()=>set(!on);
document.addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const t=e.target;if(t.closest&&t.closest('input,textarea,[contenteditable]'))return;if(e.key==='g'||e.key==='G'){e.preventDefault();toggle()}else if(e.key==='Escape'&&on)set(false)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ins]');if(b){e.preventDefault();toggle()}});
document.getElementById('ins-off').addEventListener('click',()=>set(false));
const OK='h1,h2,h3,h4,p,a,button,img,video,svg,li,figure,figcaption,canvas,dt,dd,span,kbd,label';
const pick=el=>{while(el&&el!==document.body){if(el.matches&&el.matches(OK)){const r=el.getBoundingClientRect();if(r.width>4&&r.height>4&&r.width*r.height<innerWidth*innerHeight*1.2)return el}el=el.parentElement}return null};
const fam=f=>f.split(',')[0].replace(/["']/g,'').trim();
const spec=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();
 if(/^(IMG|VIDEO|CANVAS)$/.test(el.tagName)||el.tagName==='svg'||el.tagName==='FIGURE'){const rad=parseFloat(s.borderTopLeftRadius)||0;return (el.tagName==='svg'?'Vector':el.tagName==='FIGURE'?'Frame':el.tagName==='CANVAS'?'Canvas':el.tagName==='VIDEO'?'Video':'Image')+(rad?' · radius '+Math.round(rad):'')}
 const fs=parseFloat(s.fontSize),lh=s.lineHeight==='normal'?Math.round(fs*1.2):Math.round(parseFloat(s.lineHeight)),ls=parseFloat(s.letterSpacing)||0;
 return fam(s.fontFamily)+' · '+s.fontWeight+' · '+Math.round(fs*10)/10+'/'+lh+(Math.abs(ls)>.05?' · '+(Math.round(ls/fs*1000)/1000)+'em':'')};
const next=el=>{let n=el;while(n&&n!==document.body){let s=n.nextElementSibling;while(s){const r=s.getBoundingClientRect(),st=getComputedStyle(s);if(r.height>0&&st.display!=='none'&&st.position!=='absolute'&&st.position!=='fixed')return s;s=s.nextElementSibling}n=n.parentElement}return null};
const draw=()=>{raf=0;rows.style.backgroundPositionY=(-(scrollY%8))+'px';if(!cur)return;const r=cur.getBoundingClientRect();
 box.style.transform=`translate(${r.left}px,${r.top}px)`;box.style.width=r.width+'px';box.style.height=r.height+'px';
 tag.textContent=spec(cur);size.textContent=Math.round(r.width)+' × '+Math.round(r.height);box.classList.add('on');
 tag.style.bottom=r.top<28?'auto':'';tag.style.top=r.top<28?'4px':'';tag.style.left=r.top<28?'4px':'';
 const n=next(cur);if(n){const q=n.getBoundingClientRect(),d=Math.round(q.top-r.bottom);if(d>=4&&d<600){gap.style.transform=`translate(${Math.max(r.left,q.left)+16}px,${r.bottom}px)`;gap.style.height=d+'px';gl.textContent=d;gap.classList.add('on');return}}gap.classList.remove('on')};
const q=()=>{if(!raf)raf=requestAnimationFrame(draw)};
addEventListener('pointermove',e=>{if(!on)return;const el=pick(document.elementFromPoint(e.clientX,e.clientY));if(el!==cur){cur=el;if(!el){box.classList.remove('on');gap.classList.remove('on')}}q()},{passive:true});
addEventListener('scroll',()=>{if(on)q()},{passive:true});addEventListener('resize',()=>{if(on)q()});

}
