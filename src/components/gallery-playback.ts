// Gallery media are previews, not simultaneous applications. Share one
// viewport-aware playback budget across demos and video decoders.
type Entry = { element: HTMLElement; setPlaying: (playing: boolean) => void; visible: boolean; playing: boolean };
const entries = new Map<HTMLElement, Entry>();
let observer: IntersectionObserver | undefined;
let frame = 0;
let navigating = false;
const stop = (entry: Entry, value: boolean) => {
  if (entry.playing === value) return;
  entry.playing = value;
  entry.setPlaying(value);
};
function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    const quiet = document.hidden || navigating || matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const touch = matchMedia("(hover: none), (pointer: coarse)").matches;
    const selected = quiet ? [] : [...entries.values()]
      .filter(entry => entry.visible && entry.element.isConnected)
      .map(entry => ({entry, box:entry.element.getBoundingClientRect()}))
      .filter(({box}) => box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < innerHeight)
      .sort((a,b) => Math.abs(a.box.top + a.box.height/2 - innerHeight/2) - Math.abs(b.box.top + b.box.height/2 - innerHeight/2))
      .slice(0,touch ? 1 : 3).map(({entry}) => entry);
    const active = new Set(selected);
    for (const entry of entries.values()) stop(entry,active.has(entry));
  });
}
function resume() {
  navigating = false;
  document.documentElement.removeAttribute("data-gallery-navigating");
  schedule();
}
function suspend() {
  navigating = true;
  document.documentElement.setAttribute("data-gallery-navigating","");
  for (const entry of entries.values()) stop(entry,false);
}
function onLink(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const target = event.target;
  const link = target instanceof Element ? target.closest<HTMLAnchorElement>(".tile .caption a") : null;
  if (!link || link.target === "_blank" || !link.href) return;
  suspend();
  // If a browser cancels the navigation, the gallery must not remain frozen.
  window.setTimeout(() => { if (!document.hidden) resume(); }, 2500);
}
export function observeGalleryPlayback(element: HTMLElement,setPlaying:(playing:boolean)=>void) {
  if (!observer) {
    observer = new IntersectionObserver(changes => {
      for (const change of changes) {
        const entry = entries.get(change.target as HTMLElement);
        if (entry) entry.visible = change.isIntersecting && change.intersectionRatio >= .3;
      }
      schedule();
    }, { threshold:[0,.3,.5,1] });
    addEventListener("scroll",schedule,{passive:true});
    addEventListener("resize",schedule,{passive:true});
    addEventListener("pageshow",resume);
    addEventListener("pagehide",suspend);
    document.addEventListener("visibilitychange",schedule);
    document.addEventListener("click",onLink,true);
  }
  const entry = {element,setPlaying,visible:false,playing:false};
  entries.set(element,entry);
  observer.observe(element);
  return () => {
    observer?.unobserve(element);
    stop(entry,false);
    entries.delete(element);
    schedule();
  };
}
