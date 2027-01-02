import { useEffect, useRef, useMemo, type CSSProperties } from "react";
import "./booster-pack.css";

export type BoosterCard = {
  name: string;
  role: string;
  rarity: "Common" | "Rare" | "Epic";
  image: string;
  emblem: string;
  crest: string;
  pattern?: string;
  house: string;
  shadow: string;
};
export type BoosterPackProps = {
  /** One to six collectibles, in reveal order (no random purchase or wagering). */
  cards: readonly BoosterCard[];
  /** Your image URLs and brand, not bundled third-party artwork. */
  logo?: string;
  brandName: string;
  backPattern?: string;
  duration?: number;
  className?: string;
  onReveal?: (card: BoosterCard, index: number) => void;
};
type Phase = "sealed" | "tearing" | "opening" | "cards";
type TearDrag = {id:number;x:number;y:number;w:number;base:number;dir:number};
type CardDrag = {id:number;x:number;y:number;turn:number;moved:boolean};

/** The high-frequency pointer/foil geometry is instance-local and updated without React rerenders. */
export function BoosterPack({cards:sourceCards, logo="",brandName,backPattern,duration=1460,className="",onReveal}:BoosterPackProps) {
  const root=useRef<HTMLDivElement>(null);
  const cards=useMemo(()=>sourceCards.slice(0,6),[sourceCards]);
  const durationRef=useRef(duration);durationRef.current=duration;
  const callback=useRef(onReveal);callback.current=onReveal;
  useEffect(()=>{
    if(!root.current||!cards.length)return;
    const stage=root.current;
    const $=(key:string)=>stage.querySelector<HTMLElement>('[data-bp="'+key+'"]')!;
    const pack=$("pack"),seal=$("seal") as HTMLButtonElement,zone=$("cardZone"),inspector=$("cardInspector") as HTMLButtonElement,front=$("cardFront"),hint=$("hint"),collection=$("collection"),tabs=$("drawTabs"),next=$("next") as HTMLButtonElement,notice=$("notice"),burst=$("epicBurst");
    const abort=new AbortController();
    // Touch recovery/browser heuristics can preserve :focus-visible after a
    // drag. Record modality for this instance without blurring real focus, and
    // restore keyboard indication on Tab/keys even when focus enters from outside.
    const pointerInput=()=>{stage.dataset.bpInput="pointer";};
    const keyboardInput=()=>{stage.dataset.bpInput="keyboard";};
    stage.addEventListener("pointerdown",pointerInput,{capture:true,signal:abort.signal});
    stage.addEventListener("touchstart",pointerInput,{capture:true,passive:true,signal:abort.signal});
    stage.ownerDocument.addEventListener("keydown",keyboardInput,{capture:true,signal:abort.signal});

    const on=<K extends keyof HTMLElementEventMap>(element:HTMLElement,key:K,listener:(ev:HTMLElementEventMap[K])=>void)=>element.addEventListener(key,listener as EventListener,{signal:abort.signal});
    const speed=()=>Math.max(400,Math.min(10000,Number.isFinite(durationRef.current)?durationRef.current:1460))/1460;
    const setSpeed=()=>stage.style.setProperty('--bp-ms',Math.round(speed()*1460)+'ms');

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const css=(name:string,value:string|number)=>stage.style.setProperty(name,String(value));
const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(value,max));
const setNotice=(value:string)=>{notice.textContent=value};
let phase:Phase='sealed',tearDrag:TearDrag|null=null,cardDrag:CardDrag|null=null,turn=0,index=0,seen=0,transitionTimer=0,burstTimer=0,changeTimer=0;
let tearProgress=0,tearDirection=1,autoTearFrame=0,epicReveal=false,epicFlipTimer=0,epicEndTimer=0;
const goPhase=(value:Phase)=>{phase=value;stage.dataset.phase=value};
function resetTilt(){css('--card-tilt-x','0deg');css('--card-tilt-y','0deg');css('--shine','0');inspector.dataset.moving='false'}
function setTurn(value:number){turn=value;css('--turn',turn+'deg')}
function shineAt(x:number,y:number,strength:number,tilt=true){
 const b=inspector.getBoundingClientRect(),u=clamp((x-b.left)/b.width,0,1),v=clamp((y-b.top)/b.height,0,1);
 css('--shine-x',u*100+'%');css('--shine-y',v*100+'%');
 css('--shine',strength);
 if(tilt){css('--card-tilt-y',((u-.5)*19)+'deg');css('--card-tilt-x',((.5-v)*15)+'deg')}
}
function buildTabs(){
 tabs.replaceChildren();
 cards.forEach((card,i)=>{
  const b=document.createElement('button');
  b.type='button';b.className='bp-draw-tab';b.dataset.seen=String(i<=seen);b.dataset.epic=String(card.rarity==='Epic');b.style.setProperty('--mini-house',card.house);
  b.disabled=i>seen;b.setAttribute('aria-label',i<=seen?card.name+', '+card.rarity:'Unrevealed card '+(i+1));b.setAttribute('aria-current',String(i===index));
  if(i<=seen){const img=new Image();img.src=card.emblem;img.alt='';img.draggable=false;b.append(img)}
  else if(logo){const img=new Image();img.src=logo;img.alt='';img.draggable=false;b.append(img)}else b.textContent='?'
  on(b,'click',()=>showCard(i,false));
  tabs.append(b);
 });
 next.textContent=index===cards.length-1?'Open another pack':'Next card';
 
}
function applyCard(i:number){
 const c=cards[i];
 front.dataset.rarity=c.rarity.toLowerCase();front.style.setProperty('--house',c.house);front.style.setProperty('--house-shadow',c.shadow);front.style.setProperty('--pattern',c.pattern ? 'url('+JSON.stringify(c.pattern)+')' : 'none');
 ($('fighter') as HTMLImageElement).src=c.image;($('emblem') as HTMLImageElement).src=c.emblem;($('crest') as HTMLImageElement).src=c.crest;
 $('cardName').textContent=c.name;$('cardRole').textContent=c.role;$('rarityText').textContent=c.rarity;$('rarityBadge').title=c.rarity;
 zone.dataset.epic=String(c.rarity==='Epic');
 inspector.setAttribute('aria-label',c.name+', '+c.role+', '+c.rarity+'. Drag to rotate, tap or press Enter to flip.');
}
function flashEpic(){
 window.clearTimeout(burstTimer);burst.classList.remove('bp-active');void burst.offsetWidth;burst.classList.add('bp-active');
 css('--shine-x','38%');css('--shine-y','29%');css('--shine','.62');
 burstTimer=window.setTimeout(()=>{burst.classList.remove('bp-active');if(!cardDrag&&!inspector.matches(':hover'))css('--shine','0')},reduced.matches?5:Math.round(speed()*1250));
}
function cancelEpic(){
 window.clearTimeout(epicFlipTimer);window.clearTimeout(epicEndTimer);
 epicReveal=false;stage.dataset.epicReveal='false';burst.classList.remove('bp-active');next.disabled=false;
}
function revealEpic(){
 setSpeed();
 if(reduced.matches){setTurn(0);stage.dataset.epicActive='true';setNotice('Epic pull! '+cards[index].name+', '+cards[index].role+'.');callback.current?.(cards[index],index);return}
 epicReveal=true;inspector.disabled=true;next.disabled=true;Array.from(tabs.querySelectorAll('button')).forEach(b=>b.disabled=true);
 inspector.dataset.moving='true';setTurn(180);void inspector.offsetWidth;
 stage.dataset.epicReveal='true';stage.dataset.epicActive='true';zone.dataset.change='false';
 setNotice('A special card is about to be revealed.');
 epicFlipTimer=window.setTimeout(()=>{
  if(!epicReveal)return;
  inspector.dataset.moving='false';setTurn(360);flashEpic();setNotice('Epic pull! '+cards[index].name+', '+cards[index].role+'.');
 },Math.round(speed()*310));
 epicEndTimer=window.setTimeout(()=>{
  if(!epicReveal)return;
  cancelEpic();inspector.disabled=false;buildTabs();resetTilt();callback.current?.(cards[index],index);
 },Math.round(speed()*1570));
}
function showCard(i:number,newReveal:boolean){
 if(phase!=='cards'||epicReveal||i<0||i>=cards.length||i>seen+1)return;
 const fresh=i>seen||newReveal;
 if(i>seen)seen=i;
 index=i;cardDrag=null;resetTilt();setTurn(0);applyCard(index);buildTabs();
 window.clearTimeout(changeTimer);zone.dataset.change='false';
 stage.dataset.epicActive=String(cards[i].rarity==='Epic');
 if(cards[i].rarity==='Epic'&&fresh){revealEpic();return}
 void zone.offsetWidth;zone.dataset.change='true';
 changeTimer=window.setTimeout(()=>zone.dataset.change='false',reduced.matches?5:350);
 setNotice(cards[i].name+' — '+cards[i].rarity+' card. '+(i+1)+' of '+cards.length+'.');if(fresh)callback.current?.(cards[i],i);
}
const tearPath=[[0,17],[3,17.6],[7,16.9],[11,18],[15,17.1],[19,18.2],[23,17],[27,17.8],[31,16.8],[36,18.2],[40,17.3],[44,18.1],[49,16.7],[54,17.6],[58,16.9],[63,18.1],[67,17.2],[72,17.8],[76,16.8],[81,18],[85,17],[89,17.8],[94,16.9],[98,18],[100,17]];
const attached=$('packTop'), free=$('packFree'), tearPaper=pack.querySelector<HTMLElement>('.bp-tear-paper')!, mouth=pack.querySelector<HTMLElement>('.bp-pack-mouth')!;
const pct=(n:number)=>Number(n.toFixed(3))+'%';
const poly=(ps:number[][])=>'polygon('+ps.map(p=>pct(p[0])+' '+pct(p[1])).join(',')+')';
function atX(x:number){
 for(let i=1;i<tearPath.length;i++)if(x<=tearPath[i][0]){
  const [ax,ay]=tearPath[i-1],[bx,by]=tearPath[i];return [x,ay+(by-ay)*(x-ax)/(bx-ax)];
 }
 return tearPath[tearPath.length-1];
}
function tearSpan(a:number,b:number){return [atX(a),...tearPath.filter(p=>p[0]>a&&p[0]<b),atX(b)]}
function setTear(p:number,dir=tearDirection,lift=0){
 tearProgress=clamp(p,0,1);tearDirection=dir;css('--tear',tearProgress);css('--tear-dir',dir);
 const cut=dir===1?tearProgress*100:100-tearProgress*100;
 const a=dir===1?0:cut,b=dir===1?cut:100;
 const c=dir===1?cut:0,d=dir===1?100:cut;
 const span=tearSpan(a,b);
 attached.style.clipPath=poly([[c,.6],[d,.6],[d,18.35],[c,18.35]]);
 free.style.clipPath=poly([[a,.6],[b,.6],...span.slice().reverse()]);
 free.style.visibility=tearProgress>.006?'visible':'hidden';
 free.style.transformOrigin=pct(cut)+' 17.6%';
 css('--peel-angle',dir*clamp(12+Math.sin(tearProgress*Math.PI*.94)*26-lift*.09,9,40)+'deg');
 css('--peel-fold',clamp(19+tearProgress*36-lift*.16,16,57)+'deg');
 css('--peel-light',.35+tearProgress*.48);
 tearPaper.style.clipPath=poly([...span,...span.slice().reverse().map(([x,y])=>[x,y+.95])]);
 mouth.style.clipPath=dir===1?'inset(0 '+pct(100-cut)+' 0 0)':'inset(0 0 0 '+pct(cut)+')';
 css('--guide-clip',dir===1?'inset(0 0 0 '+pct(cut)+')':'inset(0 '+pct(100-cut)+' 0 0)');
}
function reset(){
 window.clearTimeout(transitionTimer);window.clearTimeout(burstTimer);window.clearTimeout(changeTimer);cancelAnimationFrame(autoTearFrame);autoTearFrame=0;cancelEpic();
 tearDrag=null;cardDrag=null;index=0;seen=0;setTear(0,1);resetTilt();setTurn(0);applyCard(0);
 stage.dataset.epicActive='false';zone.dataset.change='false';burst.classList.remove('bp-active');collection.hidden=true;hint.hidden=false;hint.textContent='Pull the seal from either edge';
 seal.disabled=false;inspector.disabled=true;zone.setAttribute('aria-hidden','true');pack.setAttribute('aria-hidden','false');
 goPhase('sealed');setNotice('Fresh pack, '+cards.length+' collectible cards. Pull the seal from either edge.');
}
function openPack(){
 setSpeed();
 if(phase!=='sealed'&&phase!=='tearing')return;
 tearDrag=null;seal.disabled=true;setTear(1,tearDirection,-20);goPhase('opening');
 hint.textContent='Opening pack…';setNotice('Opening booster pack.');
 applyCard(0);resetTilt();setTurn(0);
 window.clearTimeout(transitionTimer);transitionTimer=window.setTimeout(()=>{
  if(phase!=='opening')return;
  goPhase('cards');pack.setAttribute('aria-hidden','true');zone.setAttribute('aria-hidden','false');inspector.disabled=false;hint.hidden=true;collection.hidden=false;buildTabs();
  if(cards[0].rarity==='Epic')revealEpic();else {setNotice(cards[0].name+', '+cards[0].rarity+'. Card 1 of '+cards.length+'. Drag to rotate or tap to flip.');callback.current?.(cards[0],0);}
 },reduced.matches?10:Math.round(speed()*1460));
}
function completeTear(){
 if(autoTearFrame)return;
 if(reduced.matches){openPack();return}
 goPhase('tearing');const start=performance.now(),initial=tearProgress;
 const duration=clamp((1-initial)*460,130,460)*speed();
 const tick=(now:number)=>{
  if(phase!=='tearing'){autoTearFrame=0;return}
  const t=clamp((now-start)/duration,0,1);
  setTear(initial+(1-initial)*(1-Math.pow(1-t,1.6)),tearDirection,-12);
  if(t<1)autoTearFrame=requestAnimationFrame(tick);else{autoTearFrame=0;openPack()}
 };
 autoTearFrame=requestAnimationFrame(tick);
}
function partialRelease(){
 if(phase!=='tearing')return;
 tearDrag=null;
 if(tearProgress>=.91){completeTear();return}
 if(tearProgress<.025){setTear(0,tearDirection);goPhase('sealed');return}
 hint.textContent='Keep pulling the foil';
 setNotice('Foil partly torn. Continue pulling from the torn edge.');
}
on(seal,'pointerdown',e=>{
 if((phase!=='sealed'&&phase!=='tearing')||autoTearFrame||!e.isPrimary||e.button!==0)return;
 e.preventDefault();const rect=seal.getBoundingClientRect();
 const dir=tearProgress>.025?tearDirection:(e.clientX<rect.left+rect.width/2?1:-1);
 tearDrag={id:e.pointerId,x:e.clientX,y:e.clientY,w:rect.width,base:tearProgress,dir};
 setTear(tearProgress,dir);goPhase('tearing');
 try{seal.setPointerCapture(e.pointerId)}catch(_){}
});
on(seal,'pointermove',e=>{
 if(!tearDrag||tearDrag.id!==e.pointerId||autoTearFrame)return;
 const dx=e.clientX-tearDrag.x,dy=e.clientY-tearDrag.y;
 if(tearDrag.base<.025&&tearProgress<.025&&Math.abs(dx)>7)tearDrag.dir=Math.sign(dx);
 const movement=Math.max(0,dx*tearDrag.dir);
 const p=clamp(tearDrag.base+movement/(tearDrag.w*.83),0,1);
 setTear(Math.max(tearProgress,p),tearDrag.dir,dy);
});
on(seal,'pointerup',e=>{
 if(!tearDrag||tearDrag.id!==e.pointerId)return;
 const d=tearDrag;tearDrag=null;try{if(seal.hasPointerCapture(e.pointerId))seal.releasePointerCapture(e.pointerId)}catch(_){}
 const distance=Math.hypot(e.clientX-d.x,e.clientY-d.y);
 if(tearProgress>=.91||distance<7)completeTear();else partialRelease();
});
on(seal,'pointercancel',()=>{if(tearDrag)partialRelease()});
on(seal,'lostpointercapture',()=>{if(tearDrag)partialRelease()});
on(seal,'click',e=>{if(e.detail===0&&(phase==='sealed'||phase==='tearing'))completeTear()});
function flip(){resetTilt();setTurn(Math.round(turn/180)*180+180);setNotice(Math.abs(Math.round(turn/180))%2?'Card back':'Card front: '+cards[index].name)}
on(inspector,'pointerenter',e=>{if(phase==='cards'&&!epicReveal&&e.pointerType==='mouse'&&!cardDrag){inspector.dataset.moving='true';shineAt(e.clientX,e.clientY,.6)}});
on(inspector,'pointermove',e=>{
 if(phase!=='cards'||epicReveal)return;
 if(cardDrag&&cardDrag.id===e.pointerId){
  const dx=e.clientX-cardDrag.x,dy=e.clientY-cardDrag.y;
  if(Math.hypot(dx,dy)>7)cardDrag.moved=true;
  if(cardDrag.moved){inspector.dataset.moving='true';setTurn(cardDrag.turn+dx*1.35);css('--card-tilt-x',clamp(-dy*.22,-35,35)+'deg');css('--card-tilt-y','0deg');shineAt(e.clientX,e.clientY,.83,false)}
 }else if(e.pointerType==='mouse'){inspector.dataset.moving='true';shineAt(e.clientX,e.clientY,.62,true)}
});
on(inspector,'pointerleave',()=>{if(!cardDrag)resetTilt()});
on(inspector,'pointerdown',e=>{
 if(phase!=='cards'||epicReveal||!e.isPrimary||e.button!==0)return;
 e.preventDefault();cardDrag={id:e.pointerId,x:e.clientX,y:e.clientY,turn,moved:false};
 inspector.dataset.moving='true';resetTilt();inspector.dataset.moving='true';shineAt(e.clientX,e.clientY,.78,false);
 try{inspector.setPointerCapture(e.pointerId)}catch(_){}
});
function finishDrag(e:PointerEvent,cancel=false){
 if(!cardDrag||cardDrag.id!==e.pointerId)return;
 const d=cardDrag;cardDrag=null;try{if(inspector.hasPointerCapture(e.pointerId))inspector.releasePointerCapture(e.pointerId)}catch(_){}
 resetTilt();
 if(cancel){setTurn(Math.round(d.turn/180)*180);return}
 if(!d.moved){flip();return}
 const dx=e.clientX-d.x;
 let final=Math.round((d.turn+dx*1.35)/180)*180;
 if(Math.abs(dx)>42&&final===d.turn)final=d.turn+Math.sign(dx)*180;
 setTurn(final);setNotice(Math.abs(Math.round(final/180))%2?'Card back':'Card front: '+cards[index].name)
}
on(inspector,'pointerup',e=>finishDrag(e));on(inspector,'pointercancel',e=>finishDrag(e,true));on(inspector,'lostpointercapture',e=>finishDrag(e,true));
on(inspector,'click',e=>{if(phase==='cards'&&!epicReveal&&e.detail===0)flip()});
on(inspector,'keydown',e=>{if(phase==='cards'&&!epicReveal&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();resetTilt();setTurn(Math.round(turn/180)*180+(e.key==='ArrowLeft'?-180:180));setNotice(Math.abs(Math.round(turn/180))%2?'Card back':'Card front: '+cards[index].name)}});
on(next,'click',()=>{if(epicReveal)return;if(index===cards.length-1){reset();seal.focus({preventScroll:true})}else {showCard(index+1,false);next.focus({preventScroll:true})}});

reset();

    return ()=>{abort.abort();window.clearTimeout(transitionTimer);window.clearTimeout(burstTimer);window.clearTimeout(changeTimer);window.clearTimeout(epicFlipTimer);window.clearTimeout(epicEndTimer);cancelAnimationFrame(autoTearFrame);tearDrag=null;cardDrag=null;};
  },[cards,logo]);
  const c=cards[0];
  if(!c)return <div className="bp">No cards in this pack.</div>;
  const brand=(classes:string)=>logo ? <img className={classes} src={logo} alt={brandName} draggable={false}/> : <span className={classes+" bp-brand-text"}>{brandName}</span>;
  const topArt=<div className="bp-top-foil"><div className="bp-pack-crimp bp-top"/><span className="bp-seal-title">{brandName}</span><div className="bp-seal-dash"/><div className="bp-foil-fold"/></div>;
  return <div ref={root} className={"bp "+className} data-phase="sealed" aria-label="Interactive booster pack" style={{"--bp-pattern":backPattern?"url("+JSON.stringify(backPattern)+")":"none"} as CSSProperties}>
    <div className="bp-stage-floor"/>
    <div className="bp-epic-scene" aria-hidden="true"><div className="bp-epic-rays"/><div className="bp-epic-orbit bp-one"/><div className="bp-epic-orbit bp-two"/></div>
    <div className="bp-stage-inner">
      <div className="bp-object-space">
        <div className="bp-epic-title" aria-hidden="true"><span>EPIC</span><small>COLLECTOR’S PULL</small></div>
        <div className="bp-card-zone" data-bp="cardZone" aria-hidden="true">
          <button type="button" className="bp-card-inspector" data-bp="cardInspector" aria-label="Inspect card: tap to flip, drag to rotate" disabled>
            <span className="bp-card-glow"/>
            <span className="bp-card-rotor" aria-hidden="true">
              <span className="bp-card-face bp-card-front" data-bp="cardFront" data-rarity={c.rarity.toLowerCase()} style={{"--house":c.house,"--house-shadow":c.shadow,"--pattern":c.pattern?"url("+JSON.stringify(c.pattern)+")":"none"} as CSSProperties}>
                <span className="bp-card-frame">
                  <span className="bp-card-illustration"><span className="bp-card-pattern"/><span className="bp-card-halo"/><span className="bp-epic-engraving"><i/><i/><i/><i/></span>
                    <img data-bp="fighter" className="bp-fighter" src={c.image} alt="" draggable={false}/>
                    <span className="bp-crest"><img data-bp="emblem" src={c.emblem} alt="" draggable={false}/></span>
                    <span className="bp-rarity" data-bp="rarityBadge" title={c.rarity}>
                      <svg className="bp-rarity-common" viewBox="0 0 48 48" aria-hidden="true">
                        <circle cx="24" cy="25" r="20" fill="#515b65"/>
                        <circle cx="24" cy="23" r="20" fill="#acb5bc"/>
                        <circle cx="24" cy="22" r="17.6" fill="#e9eef0" stroke="#82909c" strokeWidth="1"/>
                        <circle cx="24" cy="23" r="12.8" fill="#647686" stroke="#f8faf9" strokeWidth="1.5"/>
                        <path d="M24 13.5 32 23 24 32.5 16 23Z" fill="#eff5f6" stroke="#405262" strokeWidth=".7"/>
                        <path d="m24 13.5 0 9.5-8 0Z" fill="#fff"/><path d="m24 32.5 0-9.5 8 0Z" fill="#b4c4cc"/>
                        <path d="M10 15a16 16 0 0 1 24-5" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/>
                      </svg>
                      <svg className="bp-rarity-rare" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M24 2 43 18 38 34 24 46 10 34 5 18Z" fill="#245484"/>
                        <path d="M24 1 43 17 37 33 24 44 11 33 5 17Z" fill="#c6eafa" stroke="#547e9d" strokeWidth=".7"/>
                        <path d="M24 5 38 18 32 31 24 39 16 31 10 18Z" fill="#377ac2"/>
                        <path d="M24 5 24 17 10 18Z" fill="#aeeeff"/><path d="m24 5 14 13-14-1Z" fill="#65bced"/>
                        <path d="m10 18 14-1-8 14Z" fill="#6bd5ec"/><path d="m38 18-14-1 8 14Z" fill="#2966ac"/>
                        <path d="m24 17 8 14-8 8-8-8Z" fill="#3287c9"/><path d="m24 17 4 9-4 8-4-8Z" fill="#c9fcff"/>
                        <path d="m9 15 15-12 8 6" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      <svg className="bp-rarity-epic" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M24 1 30 8 40 6 41 16 47 24 41 31 40 41 30 40 24 47 18 40 8 41 7 31 1 24 7 16 8 6 18 8Z" fill="#995b16"/>
                        <path d="M24 1 30 7 39 6 40 15 46 23 40 30 39 39 30 38 24 45 18 38 9 39 8 30 2 23 8 15 9 6 18 7Z" fill="#f5c348" stroke="#d39b28" strokeWidth=".8"/>
                        <path d="M24 5 29 12 37 11 36 18 42 23 36 28 37 35 29 34 24 41 19 34 11 35 12 28 6 23 12 18 11 11 19 12Z" fill="#fff0ae"/>
                        <circle cx="24" cy="23" r="14" fill="#744099" stroke="#9f6526" strokeWidth="1.5"/>
                        <path d="M24 11 28 19 36 23 28 27 24 35 20 27 12 23 20 19Z" fill="#f8d569" stroke="#5a267e" strokeWidth=".8"/><path d="m24 11 0 12-12 0 8-4Z" fill="#fff4ba"/><path d="m24 35 0-12 12 0-8 4Z" fill="#e6a934"/>
                        <path d="m8 15 2-8 8 1 6-6" fill="none" stroke="#fff5c7" strokeLinecap="round" strokeWidth="1.7"/>
                      </svg>
                      <span className="bp-visually-hidden" data-bp="rarityText">{c.rarity}</span>
                    </span>
                  </span>
                  <span className="bp-card-nameplate"><span className="bp-card-name" data-bp="cardName">{c.name}</span><span className="bp-card-role" data-bp="cardRole">{c.role}</span><img data-bp="crest" src={c.crest} alt="" draggable={false}/></span>
                  
                  <span className="bp-foil bp-foil-front"/><span className="bp-foil-grain"/>
                </span>
              </span>
              <span className="bp-card-face bp-card-back"><span className="bp-back-inner"><span className="bp-back-ring"/><span className="bp-back-ring bp-second"/><span className="bp-back-emblems">{cards.slice(0,3).map((card,i)=><img src={card.crest} key={i} alt="" draggable={false}/>)}</span>{brand("bp-back-logo")}<span className="bp-back-title">HERO COLLECTION</span><span className="bp-back-corner bp-tl"/><span className="bp-back-corner bp-tr"/><span className="bp-back-corner bp-bl"/><span className="bp-back-corner bp-br"/><span className="bp-foil bp-foil-back"/></span></span>
            </span>
          </button>
        </div>
        <div className="bp-pack" data-bp="pack"><div className="bp-pack-shadow"/>
          <div className="bp-pack-bottom"><div className="bp-pack-surface"><div className="bp-pack-rays"/><div className="bp-pack-creases"/>
            {brand("bp-pack-logo")}
            <div className="bp-pack-characters">{cards[1]&&<img className="bp-pack-wren" src={cards[1].image} alt="" draggable={false}/>} {cards[2]&&<img className="bp-pack-odile" src={cards[2].image} alt="" draggable={false}/>}<img className="bp-pack-bram" src={c.image} alt="" draggable={false}/></div>
            <div className="bp-pack-plaque"><span>{cards.length}</span><span>COLLECTIBLE<br/>CARDS</span></div><div className="bp-pack-corner-shine"/><div className="bp-pack-crimp bp-bottom"/>
          </div><div className="bp-pack-mouth"/><div className="bp-tear-paper"/></div>
          <div className="bp-pack-top-attached" data-bp="packTop">{topArt}</div>
          <div className="bp-pack-top-free" data-bp="packFree" aria-hidden="true">{topArt}<span className="bp-foil-underside"/></div>
          <button type="button" className="bp-seal-hit" data-bp="seal" aria-label="Tear the booster pack open. Pull the seal from either edge, or activate to open"><span className="bp-seal-notch bp-left"/><span className="bp-seal-notch bp-right"/><span className="bp-tear-guide"/></button>
        </div>
        <div className="bp-epic-burst" data-bp="epicBurst" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
      </div>
      <div className="bp-interaction"><p data-bp="hint" className="bp-hint">Pull the seal from either edge</p><div className="bp-collection" data-bp="collection" hidden><div className="bp-draw-controls"><div className="bp-draw-tabs" data-bp="drawTabs" aria-label="Cards in this pack"/><button type="button" data-bp="next" className="bp-next">Next card</button></div><p className="bp-card-hint">Drag to rotate · Tap to flip</p></div></div>
    </div>
    <span className="bp-visually-hidden" data-bp="notice" role="status" aria-live="polite"/>
  </div>;
}
