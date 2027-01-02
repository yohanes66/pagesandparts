import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import "./sticker-peel.css";

export type StickerPeelProps = {
  /** Time in milliseconds for a peel to settle or release. */
  duration?: number;
  /** Gallery thumbnails use the side-by-side composition at all sizes. */
  compact?: boolean;
  /** Limit of custom images, up to six. Images never leave the browser. */
  maxUploads?: number;
};
type Sticker = { id: string; name: string; scale: number; image?: string };
type Placed = { id: string; x: number; y: number; angle: number; z: number };
type Point = [number, number];
type Fold = { id: string; normal: Point; progress: number; exit?: boolean };
type Drag = { id: string; kind: "sheet" | "peel"; pointer: number; target: HTMLButtonElement; start: Point; moved: boolean; normal: Point };
const originals: Sticker[] = [
  { id: "bot", name: "Happy bot", scale: 1.04 }, { id: "treasure", name: "Treasure chest", scale: .93 },
  { id: "potion", name: "Pink potion", scale: .75 }, { id: "gem", name: "Green gem", scale: .70 },
  { id: "key", name: "Golden key", scale: .75 }, { id: "sword", name: "Tidebreaker", scale: .88 },
];
const initial: Placed[] = [
  { id: "bot", x: .34, y: .41, angle: -11, z: 1 }, { id: "treasure", x: .68, y: .65, angle: 9, z: 2 },
  { id: "gem", x: .67, y: .28, angle: 8, z: 3 },
];
const square = [[0, 0], [1, 0], [1, 1], [0, 1]] as Point[];
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const imageStyle = (s: Sticker) => s.image ? { "--sp-art": `url("${s.image}")` } as CSSProperties : undefined;
function clip(normal: Point, cut: number, side: number) {
  const [nx, ny] = normal, points: Point[] = [];
  square.forEach((a, i) => {
    const b = square[(i + 1) % 4], da = (a[0] * nx + a[1] * ny - cut) * side, db = (b[0] * nx + b[1] * ny - cut) * side;
    if (da >= 0) points.push(a);
    if ((da >= 0) !== (db >= 0)) {
      const t = da / (da - db);
      points.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return points.length > 2 ? `polygon(${points.map(([x,y]) => `${x * 100}% ${y * 100}%`).join(",")})` : "polygon(0 0,0 0,0 0)";
}
function folded(f: Fold) {
  const [nx, ny] = f.normal;
  const proj = square.map(([x, y]) => x * nx + y * ny), lo = Math.min(...proj), hi = Math.max(...proj);
  const cut = lo + (hi - lo) * (.035 + .93 * f.progress);
  return {
    front: clip(f.normal, cut, 1), back: clip(f.normal, cut, -1),
    transform: `translate(${2 * cut * nx * 100}%,${2 * cut * ny * 100}%) matrix(${1-2*nx*nx},${-2*nx*ny},${-2*nx*ny},${1-2*ny*ny},0,0)`,
  };
}
function Artwork({ fold }: { fold?: Fold }) {
  const shape = fold && fold.progress > .002 ? folded(fold) : null;
  return <>
    <span className="sp-front" style={shape ? { clipPath: shape.front } : undefined} />
    {shape && <span className="sp-flap" style={{ transform: shape.transform }}><span className="sp-back-cut" style={{ clipPath: shape.back }}><span className="sp-back" /></span></span>}
  </>;
}
function direction(e: PointerEvent<HTMLButtonElement>, angle: number): Point {
  const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2), a = -angle * Math.PI / 180;
  const dx = x * Math.cos(a) - y * Math.sin(a), dy = x * Math.sin(a) + y * Math.cos(a);
  if (Math.abs(dx) + Math.abs(dy) < 4) return [-Math.SQRT1_2, Math.SQRT1_2];
  if (Math.abs(dx) > Math.abs(dy) * 2) return [-Math.sign(dx), 0];
  if (Math.abs(dy) > Math.abs(dx) * 2) return [0, -Math.sign(dy)];
  return [-Math.sign(dx || 1) * Math.SQRT1_2, -Math.sign(dy || -1) * Math.SQRT1_2];
}
// Decode to a small, die-cut sticker with an opaque paper edge. Do not retain original file bytes.
async function uploadedSticker(file: File, id: string): Promise<Sticker> {
  // The production CSP permits data: images but not blob: URLs. Read only
  // the selected file, in memory, without broadening that policy.
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(Error("Image is unreadable"));
    reader.onerror = () => reject(reader.error ?? Error("Image is unreadable"));
    reader.onabort = () => reject(Error("Image read cancelled"));
    reader.readAsDataURL(file);
  });
  const im = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = data;
  });
  const n = 256, canvas = () => Object.assign(document.createElement("canvas"), { width: n, height: n });
  const scan = canvas(), ctx = scan.getContext("2d")!, k = n / Math.max(im.width, im.height);
  const w = Math.max(1, Math.round(im.width*k)), h = Math.max(1, Math.round(im.height*k));
  ctx.drawImage(im, 0, 0, w, h); const a = ctx.getImageData(0, 0, w, h).data;
  let minX=w, minY=h, maxX=-1, maxY=-1;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(a[(y*w+x)*4+3]>28) { minX=Math.min(minX,x); minY=Math.min(minY,y); maxX=Math.max(maxX,x); maxY=Math.max(maxY,y); }
  if(maxX<0) throw Error("Empty image");
  const sw=(maxX-minX+1)/k, sh=(maxY-minY+1)/k, scale=208/Math.max(sw,sh), dw=sw*scale, dh=sh*scale;
  const raw=canvas(), r=raw.getContext("2d")!; r.drawImage(im,minX/k,minY/k,sw,sh,(n-dw)/2,(n-dh)/2,dw,dh);
  const front=canvas(), f=front.getContext("2d")!;
  for(const rad of [0,4,8,11]) for(let i=0;i<(rad?24:1);i++){const q=i/24*Math.PI*2;f.drawImage(raw,Math.cos(q)*rad,Math.sin(q)*rad);}
  f.globalCompositeOperation="source-in";f.fillStyle="#fcfbf5";f.fillRect(0,0,n,n);f.globalCompositeOperation="source-over";f.drawImage(raw,0,0);
  return { id, name: file.name.replace(/\.[^.]*$/,"").slice(0,40)||"Custom sticker", scale: .9, image:front.toDataURL("image/webp",.88) };
}

export function StickerPeel({ duration = 450, compact = false, maxUploads = 6 }: StickerPeelProps) {
  const [stickers, setStickers] = useState<Sticker[]>(originals);
  const [placed, setPlaced] = useState<Placed[]>(initial);
  const [page, setPage] = useState<0|1>(0), [editing,setEditing] = useState(false), [busy,setBusy] = useState(false);
  const [message,setMessage] = useState(""), [error,setError] = useState("");
  const [fold,setFold] = useState<Fold|null>(null), [ghost,setGhost] = useState<{s:Sticker; x:number; y:number; size:number; inside:boolean}|null>(null);
  const root=useRef<HTMLDivElement>(null), board=useRef<HTMLDivElement>(null), file=useRef<HTMLInputElement>(null);
  const drag=useRef<Drag|null>(null), current=useRef(placed), foldRef=useRef<Fold|null>(null), animation=useRef(0), seq=useRef(3), epoch=useRef(0), uploading=useRef(false), mounted=useRef(true);
  current.current=placed;
  const uploads=stickers.filter(s=>s.image), visible=page?uploads:originals, used=(id:string)=>placed.some(p=>p.id===id);
  const limit=clamp(Math.floor(maxUploads),1,6);
  const updateFold=(value:Fold|null)=>{foldRef.current=value;setFold(value)};
  function switchSheet(value:0|1) {
    if(drag.current)return;
    setEditing(false);setPage(value);
  }
  function put(s:Sticker,x?:number,y?:number) {
    if(current.current.some(p=>p.id===s.id))return;
    const r=board.current?.getBoundingClientRect();
    if(!r?.width||!r.height)return;
    const candidates:Point[]=[[.31,.46],[.68,.68],[.72,.30],[.34,.76],[.54,.49],[.72,.76],[.22,.27],[.54,.79],[.51,.24]];
    const clearance=([a,b]:Point)=>Math.min(...current.current.map(p=>Math.hypot(p.x-a,p.y-b)));
    const p=candidates.reduce((best,next)=>clearance(next)>clearance(best)?next:best,candidates[0]);
    const size=r.width*.28*s.scale, mx=size/(2*r.width)+.025, my=size/(2*r.height)+.025;
    const next={id:s.id,x:clamp(x??p[0],mx+.04,1-mx),y:clamp(y??p[1],my,1-my-.035),angle:((seq.current%5)-2)*5,z:++seq.current};
    setPlaced(prev=>prev.some(p=>p.id===s.id)?prev:[...prev,next]);setMessage(s.name+" placed");
  }
  function finishPeel(s:Sticker, remove:boolean, normal:Point, start=0, tap=false) {
    cancelAnimationFrame(animation.current);
    const end=remove ? .96 : 0, startTime=performance.now(), ms=calm()?1:Math.max(50,duration*(tap?1:.58));
    const step=(time:number)=>{
      const t=clamp((time-startTime)/ms,0,1), progress=start+(end-start)*(1-(1-t)**3);
      updateFold({id:s.id,normal,progress,exit:remove&&t>.76});
      if(t<1) animation.current=requestAnimationFrame(step);
      else {
        animation.current=0;updateFold(null);
        if(remove){setPlaced(prev=>prev.filter(p=>p.id!==s.id));setMessage(s.name+" back on the sheet");}
        else setMessage("Sticker stays on the cover");
      }
    };
    animation.current=requestAnimationFrame(step);
  }
  function release() {
    const d=drag.current;drag.current=null;setGhost(null);if(!d)return;
    try{if(d.target.hasPointerCapture(d.pointer))d.target.releasePointerCapture(d.pointer)}catch{/* synthetic or cancelled pointer */}
    d.target.removeAttribute("data-pointer-active");
  }
  function cancel() {
    const d=drag.current;if(!d)return;const f=foldRef.current;release();
    if(d.kind==="peel"){const s=stickers.find(v=>v.id===d.id);if(s)finishPeel(s,false,d.normal,f?.progress??0);}
  }
  function begin(e:PointerEvent<HTMLButtonElement>,s:Sticker,kind:Drag["kind"],p?:Placed) {
    if(e.button!==0||drag.current||editing||busy||foldRef.current||animation.current)return;
    if(kind==="sheet"&&used(s.id))return;
    e.preventDefault(); const target=e.currentTarget;target.setAttribute("data-pointer-active","");
    try{target.setPointerCapture(e.pointerId)}catch{/* demo inputs do not have an actual hardware pointer */}
    drag.current={id:s.id,kind,pointer:e.pointerId,target,start:[e.clientX,e.clientY],moved:false,normal:direction(e,p?.angle??0)};
    if(p)setPlaced(prev=>prev.map(item=>item.id===p.id?{...item,z:++seq.current}:item));
  }
  function move(e:PointerEvent<HTMLButtonElement>) {
    const d=drag.current;if(!d||d.pointer!==e.pointerId)return;
    const distance=Math.hypot(e.clientX-d.start[0],e.clientY-d.start[1]);if(distance>5)d.moved=true;if(!d.moved)return;
    e.preventDefault();const s=stickers.find(v=>v.id===d.id)!;
    if(d.kind==="peel"){updateFold({id:d.id,normal:d.normal,progress:Math.min(.9,distance/Math.max(1,d.target.offsetWidth))});return;}
    const r=board.current!.getBoundingClientRect(),inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    setGhost({s,x:e.clientX,y:e.clientY,size:r.width*.28*s.scale,inside});
  }
  function end(e:PointerEvent<HTMLButtonElement>) {
    const d=drag.current;if(!d||d.pointer!==e.pointerId)return;
    const s=stickers.find(v=>v.id===d.id)!,f=foldRef.current;release();
    if(d.kind==="sheet"){
      if(!d.moved)put(s);
      else{const r=board.current!.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)put(s,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);else setMessage("Sticker returned to sheet");}
    }else finishPeel(s,!d.moved||(f?.progress??0)>=.5,d.normal,f?.progress??0,!d.moved);
  }
  const handlers={onPointerMove:move,onPointerUp:end,onPointerCancel:cancel,onLostPointerCapture:cancel};
  // No idle animation, image decoding, ResizeObserver, or global listener in gallery thumbnails.
  useEffect(()=>{
    mounted.current=true;
    const blur=()=>{const d=drag.current;if(!d)return;release();updateFold(null);};
    const visibility=()=>{if(document.hidden)blur()};
    if(!compact){window.addEventListener("blur",blur);document.addEventListener("visibilitychange",visibility);}
    return()=>{mounted.current=false;epoch.current++;cancelAnimationFrame(animation.current);animation.current=0;
      const d=drag.current;drag.current=null;if(d)try{if(d.target.hasPointerCapture(d.pointer))d.target.releasePointerCapture(d.pointer)}catch{}
      window.removeEventListener("blur",blur);document.removeEventListener("visibilitychange",visibility);
    };
  },[compact]);
  function remove(s:Sticker) {
    if(!editing||!s.image||busy)return;
    const rest=stickers.filter(v=>v.id!==s.id);
    if(foldRef.current?.id===s.id){cancelAnimationFrame(animation.current);animation.current=0;updateFold(null)}
    setPlaced(prev=>prev.filter(p=>p.id!==s.id));setStickers(rest);
    if(!rest.some(v=>v.image)){setPage(0);setEditing(false);file.current?.focus({preventScroll:true});}
    setError("");setMessage(s.name+" removed");
  }
  async function add(files:FileList|null) {
    if(!files?.length||uploading.current)return;
    const list=Array.from(files), gen=epoch.current;uploading.current=true;setBusy(true);setEditing(false);setError("");
    let next=[...stickers],added=0,problem="";
    try{
      for(const f of list){
        if(next.filter(v=>v.image).length>=limit){problem=`Your upload sheet holds up to ${limit} stickers.`;break}
        if(!(["image/png","image/jpeg","image/webp"].includes(f.type)||(!f.type&&/\.(png|jpe?g|webp)$/i.test(f.name)))||f.size>8*1024*1024){problem="Choose PNG, JPG or WebP up to 8 MB.";continue}
        try{const s=await uploadedSticker(f,"upload-"+(++seq.current));if(!mounted.current||epoch.current!==gen)return;next.push(s);added++}catch{problem="This image could not be read."}
      }
      if(mounted.current&&epoch.current===gen){setStickers(next);if(added)setPage(1);setError(problem);setMessage(added?`${added} sticker${added===1?"":"s"} ready`:"");}
    }finally{uploading.current=false;if(mounted.current&&epoch.current===gen)setBusy(false)}
  }
  return <div ref={root} className="sp-root" data-compact={compact||undefined} data-editing={editing||undefined}>
    <div className="sp-workbench">
      <div className="sp-book-zone">
        <div className="sp-book" ref={board} aria-label="Notebook cover — place stickers here" data-drop={ghost?.inside||undefined}>
          {placed.map(p=>{
            const s=stickers.find(v=>v.id===p.id);if(!s)return null;
            const active=fold?.id===p.id;
            return <button key={p.id} type="button" className="sp-placed" data-sticker={s.id} data-peeling={active||undefined} data-exit={active&&fold.exit||undefined}
              style={{...imageStyle(s),left:`${p.x*100}%`,top:`${p.y*100}%`,width:`${28*s.scale}%`,rotate:`${p.angle}deg`,zIndex:active?60:p.z}}
              aria-label={`Peel ${s.name} sticker`} aria-disabled={editing||undefined}
              onPointerDown={e=>begin(e,s,"peel",p)} {...handlers} onClick={e=>{if(e.detail===0&&!editing&&!drag.current&&!animation.current)finishPeel(s,true,[-Math.SQRT1_2,Math.SQRT1_2],0,true)}}>
              <Artwork fold={active?fold:undefined}/>
            </button>
          })}
        </div>
        <span className="sp-hint">Pull an edge to peel</span>
      </div>
      <div className="sp-sheet-zone">
        <div className="sp-sheet-head"><strong>Stickers</strong><div className="sp-sheet-actions"><span>{visible.filter(s=>!used(s.id)).length} left</span>
          {page===1&&<button type="button" className="sp-edit" aria-pressed={editing} disabled={busy} onClick={()=>{if(!drag.current){setEditing(!editing);setMessage(editing?"Finished editing uploads":"Select a sticker to remove")}}}>{editing?"Done":"Edit"}</button>}</div></div>
        {!!uploads.length&&<div className="sp-pages" role="group" aria-label="Sticker sheets">
          <button type="button" aria-pressed={page===0} onClick={()=>switchSheet(0)}>Originals</button>
          <button type="button" aria-pressed={page===1} onClick={()=>switchSheet(1)}>Uploads</button>
        </div>}
        <div className="sp-sheet">
          <div className="sp-tray" aria-label={page?"Uploaded stickers":"Original stickers"}>
            {visible.map(s=>{
              const unavailable=used(s.id)||ghost?.s.id===s.id;
              const removing=editing&&page===1;
              return <button type="button" key={s.id} className="sp-slot" data-sticker={s.id} data-used={unavailable&&!removing||undefined} data-removing={removing||undefined}
                style={imageStyle(s)} disabled={used(s.id)&&!removing}
                aria-label={removing?`Remove ${s.name} sticker${used(s.id)?" from notebook and uploads":" from uploads"}`:used(s.id)?s.name+" on notebook":"Place "+s.name+" sticker"}
                onPointerDown={e=>begin(e,s,"sheet")} {...handlers} onClick={e=>{if(removing)remove(s);else if(e.detail===0&&!drag.current&&!busy)put(s)}}>
                {unavailable&&!removing?<span className="sp-backing"/>:<Artwork/>}
                {removing&&<span className="sp-remove" aria-hidden="true">×</span>}
              </button>
            })}
          </div>
        </div>
        <label className="sp-upload"><svg viewBox="0 0 20 20" width="1.15em" height="1.15em" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="3" width="14" height="14" rx="3"/><path d="M7 10h6m-3-3v6" strokeLinecap="round"/></svg>{busy?"Preparing…":"Upload sticker"}<input ref={file} type="file" aria-label="Upload your own sticker" multiple accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" disabled={busy} onChange={e=>{const files=e.currentTarget.files;void add(files);e.currentTarget.value=""}}/></label>
      </div>
    </div>
    {error&&<p className="sp-error" role="alert">{error}</p>}
    <span className="sp-sr" role="status" aria-live="polite">{message}</span>
    {ghost&&createPortal(<div className="sp-ghost" data-sticker={ghost.s.id} style={{...imageStyle(ghost.s),left:ghost.x,top:ghost.y,width:ghost.size,height:ghost.size}} aria-hidden="true"><Artwork/></div>,document.body)}
  </div>
}
