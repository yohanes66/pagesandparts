import type { ClientDirective } from "astro";
// Hydrate only the central previews the visitor is actually looking at.
// Landing pages keep their SSR artwork, so a tap never has to wait for React.
type Pending = { node: Element; visible: boolean; hydrated: boolean; hydrate: () => Promise<void> };
const pending = new Map<Element,Pending>();
let observer: IntersectionObserver | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
let busy = false, paused = false, lastScroll = 0;
const idle = (fn: () => void) => {
  if ("requestIdleCallback" in window) window.requestIdleCallback(fn,{timeout:1000});
  else setTimeout(fn,60);
};
function schedule() {
  if (timer || busy || paused) return;
  timer = setTimeout(() => {
    timer = undefined;
    if (paused || document.hidden || busy) return;
    if (performance.now() - lastScroll < 180) { schedule(); return; }
    idle(() => void hydrateCentral());
  },180);
}
async function hydrateCentral() {
  if (busy || paused || document.hidden || performance.now() - lastScroll < 180) { schedule(); return; }
  const budget = matchMedia("(hover:none), (pointer:coarse)").matches ? 1 : 3;
  const next = [...pending.values()].filter(x => x.visible && x.node.isConnected)
    .map(x=>({x,box:x.node.getBoundingClientRect()}))
    .filter(x=>x.box.height > 0 && x.box.bottom > 0 && x.box.top < innerHeight)
    .sort((a,b)=>Math.abs(a.box.top+a.box.height/2-innerHeight/2)-Math.abs(b.box.top+b.box.height/2-innerHeight/2))
    .slice(0,budget).find(x=>!x.x.hydrated)?.x;
  if (!next) return;
  busy = true; next.hydrated = true;
  try { await next.hydrate(); } catch (e) { console.warn("Preview unavailable",e); }
  finally { busy=false; schedule(); }
}
function initialize() {
  if (observer) return;
  observer = new IntersectionObserver(changes => {
    for (const c of changes) { const x=pending.get(c.target); if(x) x.visible=c.isIntersecting && c.intersectionRatio>=.3; }
    schedule();
  },{threshold:[0,.3,.5,1]});
  addEventListener("scroll",()=>{lastScroll=performance.now();schedule()},{passive:true});
  addEventListener("resize",schedule,{passive:true});
  addEventListener("pagehide",()=>{paused=true});
  addEventListener("pageshow",()=>{paused=false;schedule()});
  document.addEventListener("visibilitychange",schedule);
  document.addEventListener("click",e=>{
    if (e.target instanceof Element && e.target.closest(".tile .caption a") && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button===0) {
      paused=true;setTimeout(()=>{if(!document.hidden){paused=false;schedule()}},2500);
    }
  },true);
}
const preview: ClientDirective=(load,_options,el)=>{
  if(matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData) return;
  initialize();
  const node=el.firstElementChild;
  if(!node)return;
  pending.set(node,{node,visible:false,hydrated:false,hydrate:async()=>{const run=await load();await run();}});
  observer!.observe(node);
};
export default preview;
