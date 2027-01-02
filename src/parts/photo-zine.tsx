import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./photo-zine.css";

export type ZinePage = {
  image?: string;
  alt?: string;
  title?: string;
  kicker?: string;
  caption?: string;
  layout?: "cover" | "photo" | "editorial";
  /** Optional secondary photographs for a printed contact-sheet layout. */
  details?: { image: string; alt?: string }[];
};
type Props = {
  /** Facing pages in reading order. Odd page counts get a blank last page. */
  pages: ZinePage[];
  duration?: number;
  /** Flex of the paper during a turn, in degrees. */
  curl?: number;
  onSpreadChange?: (spread: number) => void;
  /** Use the continuous mesh for interactive readers. */
  mesh?: boolean;
  /** Small inert preview: one intact two-sided leaf, no sliced renderer. */
  preview?: boolean;
};
const strips = 36;
const blank: ZinePage = {};
const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));

const pageW = 14, pageH = 18.5;
type Picture = { image: string; alt?: string; x: number; y: number; w: number; h: number };
// Shared print geometry: the fallback DOM and the WebGL texture use the same
// photo placements, so a photograph never jumps when its page begins to bend.
function printPictures(page: ZinePage): Picture[] {
  if (!page.image) return [];
  const x = .72, w = pageW - x * 2, y = page.title ? 2.62 : .72;
  const end = pageH - (page.caption ? 1.72 : .72);
  const h = end - y, gap = .24, more = page.details?.slice(0,2) ?? [];
  const primary = {image:page.image,alt:page.alt,x,y,w,h};
  if (!more.length) return [primary];
  const detailH = h * (page.layout === "cover" ? .24 : .36);
  const first = {...primary,h:h-detailH-gap};
  return [first,...more.map((image,i)=>({...image,x:x+i*(w+gap)/more.length,y:end-detailH,w:(w-gap*(more.length-1))/more.length,h:detailH}))];
}
const Print = memo(function Print({ page }: { page: ZinePage; number: number }) {
  return <div className="zine-print" data-layout={page.layout ?? "photo"}>
    {page.kicker && <span className="zine-kicker">{page.kicker}</span>}
    {page.title && <h3>{page.title.replace(/\n/g," ")}</h3>}
    {printPictures(page).map((pic,i)=><img key={i} src={pic.image} alt={pic.alt ?? ""} draggable={false} style={{left:pic.x+"em",top:pic.y+"em",width:pic.w+"em",height:pic.h+"em"}}/>)}
    {page.caption && <p>{page.caption}</p>}

  </div>;
});

// Page textures are made from the same editorial layout, then used for the
// flat spread and for the moving, double-sided mesh. No external renderer.
type Paper = { canvas: HTMLCanvasElement; url: string };
async function makePaper(page: ZinePage, _number: number): Promise<Paper> {
  const c = document.createElement("canvas"); c.width = 640; c.height = 846;
  const ctx = c.getContext("2d")!; ctx.scale(c.width / pageW, c.height / pageH);
  const cover = page.layout === "cover";
  const ink = cover ? "#f5eed8" : "#272b24";
  ctx.fillStyle = cover ? "#34413b" : "#f4f0e5"; ctx.fillRect(0, 0, pageW, pageH);
  // A subtle print grain, not a large decorative gradient.
  for(let i=0;i<2200;i++){const x=((i*157.31)%pageW),y=((i*109.73)%pageH);ctx.fillStyle=cover?"#ffffff06":"#5c563609";ctx.fillRect(x,y,.025,.025);}
  ctx.fillStyle = ink; ctx.textBaseline = "top";
  const left = .72, width = pageW - left * 2;
  const text = (value: string, font: string, lineHeight: number, x: number, y: number, max: number, spacing = 0) => {
    ctx.font = font; if ("letterSpacing" in ctx) ctx.letterSpacing = spacing + "px";
    let lines: string[] = [], line = "";
    for (const word of value.replace(/\n/g," ").split(" ")) {
      const next = line ? line + " " + word : word;
      if (line && ctx.measureText(next).width > max) { lines.push(line); line = word; } else line = next;
    }
    lines.push(line); lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight, max));
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
  };
  if(page.kicker) text(page.kicker.toUpperCase(),"600 .40px system-ui",.52,left,.72,width,.055);
  if(page.title) text(page.title,"1.08px Georgia",1.15,left,1.31,width,-.025);
  const pics=printPictures(page);
  const images=await Promise.all(pics.map(pic=>new Promise<HTMLImageElement>((resolve,reject)=>{
    const img=new Image();img.crossOrigin="anonymous";img.onload=()=>resolve(img);img.onerror=()=>reject(Error("Image unavailable"));img.src=pic.image;
  })));
  pics.forEach((pic,i)=>{const img=images[i],scale=Math.max(pic.w/img.width,pic.h/img.height),sw=pic.w/scale,sh=pic.h/scale;
    ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,pic.x,pic.y,pic.w,pic.h);
  });
  ctx.fillStyle=ink;
  if(page.caption) text(page.caption,"400 .46px system-ui",.57,left,pageH-1.42,width-.65);

  return { canvas:c,url:c.toDataURL("image/png") };
}
const columns = 44, rows = 24;
type Grip = { y: number; vertical: number; pull: number };
type Turn = { direction: 1 | -1; progress: number; grip: Grip };
type Contact = Pick<PointerEvent, "pointerId" | "clientX" | "clientY">;
const restingGrip: Grip = { y: .5, vertical: 0, pull: 0 };

// Integrate the tangent of each horizontal fiber starting at the actual
// book spine. Fibers share vertices and deform differently near the grip;
// the far corner stays near the flat spread as the held corner lifts.
function paperMesh(turn: Turn, curl: number) {
  const q = turn.direction === 1 ? turn.progress : 1 - turn.progress;
  const p = turn.progress;
  const v = turn.grip.vertical;
  const lift = Math.sin(Math.PI * p);
  const positions = new Float32Array((columns + 1) * (rows + 1) * 3);
  const uv = new Float32Array((columns + 1) * (rows + 1) * 2);
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, y = (t - .5) * pageH;
    const dist = Math.abs(t - turn.grip.y);
    const weight = Math.exp(-dist * dist * 5.5);
    const corner = clamp(Math.abs(v) * 1.4 + turn.grip.pull * .18) * weight * (1 - p);
    // The held corner turns before the rest, including when the pointer
    // moves only vertically. The same sheet can twist in both directions.
    const local = clamp(q + turn.direction * corner * .38 * Math.sin((1 - p) * Math.PI / 2));
    const bend = (Math.sin(Math.PI * local) + corner * .6) * curl * Math.PI / 180;
    let x = 0, z = .06;
    for (let i = 0; i <= columns; i++) {
      const u = i / columns;
      const k = j * (columns + 1) + i;
      const shift = clamp(v * .68, -.43, .43) * pageH * weight * (1 - p);
      const deformation = shift * u * u;
      positions.set([x, y + deformation, z + Math.sin(u * Math.PI / 2) * corner * .35], k * 3);
      uv.set([u, t], k * 2);
      if (i < columns) {
        const next = (i + .5) / columns;
        const angle = -Math.PI * local + bend * (next - .35);
        // Reserve fiber length for vertical displacement instead of stretching it.
        const slope = (2 * shift * next) / pageW;
        const step = Math.sqrt(Math.max(.22, 1-slope*slope)) * pageW / columns;
        x += Math.cos(angle) * step;
        z -= Math.sin(angle) * step;
      }
    }
  }
  const normal = new Float32Array(positions.length);
  const stride = columns + 1;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) {
    const k = (j * stride + i) * 3;
    const a = (j * stride + Math.max(0, i - 1)) * 3, b = (j * stride + Math.min(columns, i + 1)) * 3;
    const c = (Math.max(0, j - 1) * stride + i) * 3, d = (Math.min(rows, j + 1) * stride + i) * 3;
    const ax = positions[b] - positions[a], ay = positions[b+1] - positions[a+1], az = positions[b+2] - positions[a+2];
    const bx = positions[d] - positions[c], by = positions[d+1] - positions[c+1], bz = positions[d+2] - positions[c+2];
    const nx = ay*bz-az*by, ny = az*bx-ax*bz, nz = ax*by-ay*bx;
    const norm = Math.hypot(nx,ny,nz) || 1;
    normal.set([nx/norm,ny/norm,nz/norm], k);
  }
  return { positions, uv, normal, lift: Math.max(lift, clamp(Math.abs(v) * 2) * (1 - p)) };
}
const triangles = new Uint16Array(columns * rows * 6);
for (let y = 0, n = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
  const a = y * (columns + 1) + x, b = a + 1, c = a + columns + 1, d = c + 1;
  triangles.set([a,c,b,b,c,d], n); n += 6;
}

type Renderer = { render: (front: Paper, back: Paper, turn: Turn, curl: number) => void; dispose: () => void };
function createRenderer(canvas: HTMLCanvasElement): Renderer | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) return null;
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!; gl.shaderSource(s,source); gl.compileShader(s);
    if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s) ?? "Shader error");
    return s;
  };
  const vs = shader(gl.VERTEX_SHADER, `
    attribute vec3 position, normal; attribute vec2 uv;
    varying vec2 vUv; varying vec3 vNormal;
    void main(){vUv=uv;vNormal=normal;
      float w=1.0-position.z/100.0;
      gl_Position=vec4(position.x/18.2, -position.y/16.65, -position.z/100.0, w);
    }`);
  const fs = shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    uniform sampler2D front, back; uniform float lift;
    varying vec2 vUv; varying vec3 vNormal;
    void main(){
      vec3 n=normalize(vNormal);
      bool facing=gl_FrontFacing;
      vec3 rgb=facing?texture2D(front,vUv).rgb:texture2D(back,vec2(1.0-vUv.x,vUv.y)).rgb;
      if(!facing)n=-n;
      vec3 light=normalize(vec3(-0.42,-0.50,0.82));
      float diffuse=abs(dot(n,light));
      float reflection=pow(max(0.0,abs(dot(n,normalize(vec3(-0.3,-0.26,0.92))))),8.0);
      float shade=1.0-lift*(0.26*(1.0-diffuse));
      rgb=rgb*shade+vec3(1.0,0.96,0.85)*reflection*lift*0.19;
      float edge=1.0-smoothstep(0.0,0.008,min(1.0-vUv.x,min(vUv.y,1.0-vUv.y)));
      rgb=mix(rgb,vec3(.93,.9,.82),edge*lift*.28);
      gl_FragColor=vec4(rgb,1.0);
    }`);
  const program=gl.createProgram()!;gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error("Could not link mesh");
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
  const buffers=[gl.createBuffer()!,gl.createBuffer()!,gl.createBuffer()!];
  const locations=["position","normal","uv"].map(n=>gl.getAttribLocation(program,n));
  const index=gl.createBuffer()!;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,triangles,gl.STATIC_DRAW);
  const textures=[gl.createTexture()!,gl.createTexture()!];let previous: Paper[]=[];
  function setTexture(paper: Paper,i: number) {
    gl!.activeTexture(gl!.TEXTURE0+i);gl!.bindTexture(gl!.TEXTURE_2D,textures[i]);
    if(previous[i]===paper)return;
    gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_WRAP_S,gl!.CLAMP_TO_EDGE);gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_WRAP_T,gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_MIN_FILTER,gl!.LINEAR);gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_MAG_FILTER,gl!.LINEAR);
    gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RGBA,gl!.RGBA,gl!.UNSIGNED_BYTE,paper.canvas);if(gl!.getError()!==gl!.NO_ERROR)throw Error("Paper texture upload failed");
  }
  gl.uniform1i(gl.getUniformLocation(program,"front"),0);gl.uniform1i(gl.getUniformLocation(program,"back"),1);
  return {
    render(front,back,turn,curl) {
      const ratio=Math.min(devicePixelRatio||1,2);
      const w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      setTexture(front,0);setTexture(back,1);previous=[front,back];
      const {positions,normal,uv,lift}=paperMesh(turn,curl);
      [positions,normal,uv].forEach((data,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i]);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(locations[i]);gl.vertexAttribPointer(locations[i],i===2?2:3,gl.FLOAT,false,0,0);});
      gl.uniform1f(gl.getUniformLocation(program,"lift"),lift);gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
    },
    dispose(){buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteBuffer(index);textures.forEach(t=>gl.deleteTexture(t));gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);}
  };
}

export function PhotoZine({ pages, duration = 780, curl = 65, onSpreadChange, mesh = true, preview = false }: Props) {
  const count = Math.max(1, Math.ceil(pages.length / 2));
  const [spread, setSpread] = useState(0);
  const current = Math.min(spread, count - 1);
  // The committed spread is also available synchronously when an incoming
  // touch interrupts the settling animation before React paints the next state.
  const committed = useRef(current);
  committed.current = current;
  const [turn, setTurn] = useState<Turn | null>(null);
  const active = useRef<Turn | null>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const renderer = useRef<Renderer | null>(null);
  const [meshReady, setMeshReady] = useState(false);
  const [papers, setPapers] = useState<Paper[]>([]);
  useEffect(() => {
    if (!mesh) return;
    let valid = true;
    Promise.all(Array.from({length: count * 2}, (_, i) => makePaper(pages[i] ?? blank,i)))
      .then(result=>{if(valid)setPapers(result);}).catch(()=>{if(valid)setPapers([]);});
    return ()=>{valid=false;};
  }, [pages,count,mesh]);
  useEffect(()=>{
    if (!mesh) return;
    const canvas=surface.current;
    if(!canvas)return;
    try {renderer.current=createRenderer(canvas);setMeshReady(!!renderer.current);} catch {setMeshReady(false);}
    const lost=(e:Event)=>{e.preventDefault();renderer.current=null;setMeshReady(false);};
    const restored=()=>{try {renderer.current=createRenderer(canvas);setMeshReady(!!renderer.current);} catch {setMeshReady(false);}};
    canvas.addEventListener("webglcontextlost",lost);
    canvas.addEventListener("webglcontextrestored",restored);
    return()=>{canvas.removeEventListener("webglcontextlost",lost);canvas.removeEventListener("webglcontextrestored",restored);renderer.current?.dispose();renderer.current=null;};
  },[mesh]);
  const frame = useRef(0);
  const settleTimer = useRef(0);
  const settling = useRef<{ direction: 1 | -1; complete: boolean } | null>(null);
  const pointer = useRef<{ id: number; type: string; x: number; y: number; height: number; gripY: number; width: number; direction: 1 | -1; last: number; time: number; velocity: number } | null>(null);
  const reduced = useRef(false);
  const at = (n: number) => pages[n] ?? blank;
  const update = (t: Turn | null) => { active.current = t; setTurn(t); };
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { reduced.current = media.matches; };
    sync(); media.addEventListener("change", sync);
    return () => { media.removeEventListener("change", sync); cancelAnimationFrame(frame.current); window.clearTimeout(settleTimer.current); };
  }, []);
  function finish(direction: 1 | -1, complete: boolean) {
    cancelAnimationFrame(frame.current);
    window.clearTimeout(settleTimer.current);
    frame.current = 0;
    settleTimer.current = 0;
    settling.current = null;
    update(null);
    if (complete) {
      const next = clamp(committed.current + direction, 0, count - 1);
      committed.current = next;
      setSpread(next);
      onSpreadChange?.(next);
    }
  }
  function settle(direction: 1 | -1, from: number, complete: boolean, grip: Grip = restingGrip) {
    cancelAnimationFrame(frame.current);
    window.clearTimeout(settleTimer.current);
    settling.current = { direction, complete };
    const to = complete ? 1 : 0;
    if (reduced.current || (Math.abs(from - to) < .002 && Math.abs(grip.vertical) < .002 && grip.pull < .002)) { finish(direction, complete); return; }
    const start = performance.now();
    const ms = Math.max(220, clamp(Number.isFinite(duration) ? duration : 780, 180, 5000) * Math.max(Math.abs(to - from), Math.abs(grip.vertical)*.65, grip.pull*.4));
    const tick = (now: number) => {
      const t = clamp((now - start) / ms);
      const eased = 1 - (1 - t) ** 3;
      update({ direction, progress: from + (to - from) * eased, grip:{ y:grip.y, vertical:grip.vertical*(1-eased), pull:grip.pull*(1-eased) } });
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else finish(direction, complete);
    };
    update({ direction, progress: from, grip });
    frame.current = requestAnimationFrame(tick);
    // An animation frame may be heavily delayed after a WebGL layer is composed
    // or a tab goes offscreen. Never require a final frame to unlock input.
    settleTimer.current = window.setTimeout(() => finish(direction, complete), ms + 100);
  }
  const canTurn = (direction: 1 | -1) => committed.current + direction >= 0 && committed.current + direction < count;
  function navigate(direction: 1 | -1) {
    if (active.current || !canTurn(direction)) return;
    settle(direction, 0, true);
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    // A recovered touch is still direct user input; the autoplay pointer
    // is mouse-type and must never interrupt a settled reader gesture.
    const userInput = e.isTrusted || e.pointerType === "touch";
    if ((e.pointerType === "mouse" && e.button !== 0) || (userInput && !e.isPrimary)) return;
    // A primary contact must be able to start again even if the browser lost
    // the preceding pointerup/cancel. A secondary finger must never steal it.
    if (pointer.current) {
      if (!userInput || pointer.current.id === e.pointerId) return;
      pointer.current = null;
      update(null);
    }
    // Commit the preceding turn immediately if the reader already wants the
    // next one. In particular, a very slow render cannot swallow that touch.
    const pending = settling.current;
    if (pending && userInput) finish(pending.direction, pending.complete);
    if (active.current) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    // The side only decides what a tap does. A swipe may start on either page:
    // move() turns the leaf that belongs to the way the finger goes.
    const direction = e.clientX >= bounds.left + bounds.width / 2 ? 1 : -1;
    pointer.current = { id: e.pointerId, type: e.pointerType, x: e.clientX, y:e.clientY, height:bounds.height, gripY:clamp((e.clientY-bounds.top)/bounds.height), width: bounds.width, direction, last: e.clientX, time: performance.now(), velocity: 0 };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    if (canTurn(direction)) update({ direction, progress: 0, grip:{y:pointer.current.gripY,vertical:0,pull:0} });
  }
  function move(e: Contact) {
    const p = pointer.current; if (!p || p.id !== e.pointerId) return;
    const now = performance.now();
    const way = e.clientX < p.x ? 1 : -1;
    if (way !== p.direction && Math.abs(e.clientX - p.x) > 6) p.direction = way;
    p.velocity = (p.last - e.clientX) / Math.max(1, now - p.time);
    p.last = e.clientX; p.time = now;
    if (!canTurn(p.direction)) { update(null); return; }
    const progress = clamp((p.x - e.clientX) * p.direction / (p.width * .64));
    const vertical = clamp((e.clientY - p.y) / p.height, -1.2, 1.2);
    const pull = clamp(Math.hypot(e.clientX-p.x,e.clientY-p.y)/(p.width*.65));
    if (!reduced.current) update({ direction: p.direction, progress, grip:{y:p.gripY,vertical,pull} });
  }
  function up(e: Contact, cancel = false) {
    const p = pointer.current; if (!p || p.id !== e.pointerId) return;
    pointer.current = null;
    const distance = (p.x - e.clientX) * p.direction;
    const progress = active.current?.progress ?? 0;
    const tap = Math.hypot(e.clientX - p.x,e.clientY-p.y) < 5;
    if (!canTurn(p.direction)) { update(null); return; }
    // Once the leaf is on its way it goes on, unless the finger pulled it back at the end.
    const speed = performance.now() - p.time < 90 ? p.velocity * p.direction : 0;
    const complete = !cancel && (tap || (speed > -.2 && (distance > p.width * .1 || (distance > 12 && speed > .3))));
    settle(p.direction, progress, complete, active.current?.grip);
  }
  // Safari can dispatch the touch end outside the captured element, or
  // cancel a gesture when a tab loses focus. Native fallback listeners only
  // act while this book owns a contact, so normal page scrolling is untouched.
  const recover = useRef({ move, up, interrupt: () => {} });
  recover.current = { move, up, interrupt: () => {
    if (pointer.current) {
      pointer.current = null;
      finish(active.current?.direction ?? 1, false);
    } else if (settling.current) {
      const { direction, complete } = settling.current;
      finish(direction, complete);
    }
  }};
  useEffect(() => {
    const outsideMove = (event: globalThis.PointerEvent) => {
      if (pointer.current && (!(event.target instanceof Node) || !book.current?.contains(event.target))) recover.current.move(event);
    };
    const released = (event: globalThis.PointerEvent) => recover.current.up(event);
    const cancelled = (event: globalThis.PointerEvent) => recover.current.up(event, true);
    const touchFinished = (event: TouchEvent) => {
      const p = pointer.current;
      if (!p || p.type !== "touch" || event.touches.length !== 0) return;
      const touch = event.changedTouches[0];
      if (touch) recover.current.up({ pointerId: p.id, clientX: touch.clientX, clientY: touch.clientY }, event.type === "touchcancel");
      else recover.current.interrupt();
    };
    const interrupted = () => recover.current.interrupt();
    const hidden = () => { if (document.hidden) interrupted(); };
    window.addEventListener("pointermove", outsideMove);
    window.addEventListener("pointerup", released);
    window.addEventListener("pointercancel", cancelled);
    window.addEventListener("touchend", touchFinished);
    window.addEventListener("touchcancel", touchFinished);
    window.addEventListener("blur", interrupted);
    window.addEventListener("pagehide", interrupted);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("pointermove", outsideMove);
      window.removeEventListener("pointerup", released);
      window.removeEventListener("pointercancel", cancelled);
      window.removeEventListener("touchend", touchFinished);
      window.removeEventListener("touchcancel", touchFinished);
      window.removeEventListener("blur", interrupted);
      window.removeEventListener("pagehide", interrupted);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, []);
  // Two fingers on a trackpad arrive as a wheel. One swipe, its run-out included, turns one page.
  const turnPage = useRef(navigate);
  turnPage.current = navigate;
  useEffect(() => {
    const el = book.current!;
    let sum = 0, used = false, rest = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); // otherwise the browser goes back in its history
      window.clearTimeout(rest);
      rest = window.setTimeout(() => { sum = 0; used = false; }, 140);
      sum += e.deltaX;
      if (used || Math.abs(sum) < 40) return;
      used = true;
      turnPage.current(sum > 0 ? 1 : -1);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { el.removeEventListener("wheel", wheel); window.clearTimeout(rest); };
  }, []);
  // A developable sheet: integrate tangent angles along the paper from the
  // bound spine. Each narrow strip has a front, reverse and local illumination.
  // At both endpoints it becomes a perfectly flat page (no image cross-fade).
  const turning = turn ? current + (turn.direction === -1 ? -1 : 0) : current;
  const q = turn ? (turn.direction === 1 ? turn.progress : 1 - turn.progress) : 0;
  const useMesh = meshReady && papers.length === count * 2;
  const flex = clamp(Number.isFinite(curl) ? curl : 65, 0, 95);
  useLayoutEffect(()=>{
    if(useMesh && turn && papers[turning*2+1] && papers[turning*2+2]){
      try { renderer.current?.render(papers[turning*2+1],papers[turning*2+2],turn,flex); } catch { setMeshReady(false); }
    }
  },[turn,turning,flex,useMesh,papers]);
  let x = 0, z = 0;
  const bend = Math.sin(Math.PI * q) * clamp(Number.isFinite(curl) ? curl : 65, 0, 95) * Math.PI / 180;
  const leaf = Array.from({ length: turn && !useMesh && !preview ? strips : 0 }, (_, i) => {
    const u = (i + .5) / strips;
    const a = -Math.PI * q + bend * (u - .4) - (turn?.direction ?? 1) * Math.abs(turn?.grip.vertical ?? 0) * u * .8;
    const angle = a * 180 / Math.PI;
    const highlight = Math.exp(-Math.pow((Math.abs(angle + 33) - 7) / 35, 2)) * Math.sin(q * Math.PI) * .40;
    const shadow = Math.sin(q * Math.PI) * (.08 + .24 * Math.abs(Math.sin(a)));
    const style = {
      "--slice-front": -i * 100 + "%",
      "--slice-back": -(strips - 1 - i) * 100 + "%",
      "--slice-light": highlight,
      "--slice-shadow": shadow,
      "--slice-count": strips,
      "--slice-index": i,
      transform: `translate3d(${x * strips * 100}%,${(turn?.grip.vertical ?? 0)*u*u*4}em,${(z * 14 + .055)}em) rotateY(${angle}deg)`,
    } as CSSProperties;
    x += Math.cos(a) / strips; z -= Math.sin(a) / strips;
    return style;
  });
  const left = turn?.direction === -1 ? current - 1 : current;
  const right = turn?.direction === 1 ? current + 1 : current;
  return <div className="photo-zine" role="region" aria-label="Photo zine" onKeyDown={e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); navigate(e.key === "ArrowRight" ? 1 : -1); }
  }}>
    <div ref={book} className="zine-book" tabIndex={0} aria-label="Open book. Hold and pull a corner, tap either page, or use the left and right arrow keys." aria-keyshortcuts="ArrowLeft ArrowRight" onPointerDown={down} onPointerMove={move} onPointerUp={e => up(e)} onPointerCancel={e => up(e, true)} onLostPointerCapture={e => { if (e.target === e.currentTarget && pointer.current) up(e, true); }}>
      <div className="zine-cover-edge" aria-hidden="true"/>
      <div className="zine-stack zine-stack-left" aria-hidden="true"/>
      <div className="zine-stack zine-stack-right" aria-hidden="true"/>
      <div className="zine-static zine-left" onClick={preview ? ()=>navigate(-1) : undefined}><Print page={at(left * 2)} number={left * 2}/>{useMesh && <img className="zine-texture" src={papers[left*2].url} alt="" aria-hidden="true" draggable={false}/>}</div>
      <div className="zine-static zine-right" onClick={preview ? ()=>navigate(1) : undefined}><Print page={at(right * 2 + 1)} number={right * 2 + 1}/>{useMesh && <img className="zine-texture" src={papers[right*2+1].url} alt="" aria-hidden="true" draggable={false}/>}</div>
      <div className="zine-gutter" aria-hidden="true"/><canvas ref={surface} className="zine-mesh" aria-hidden="true" style={{visibility:useMesh&&turn?"visible":"hidden"}}/>
      {turn && <><div className="zine-cast-shadow" aria-hidden="true" style={{ "--lift": Math.max(Math.sin(Math.PI * q), Math.abs(turn.grip.vertical)*.7), "--shadow-x": `${(1-q)*70+15}%`, "--shadow-y": `${turn.grip.y*100}%` } as CSSProperties}/>
        {!useMesh && preview && <div className="zine-preview-leaf" aria-hidden="true" style={{transform:`translateZ(.055em) rotateY(${-180*q}deg) scaleX(${1-.08*Math.sin(Math.PI*q)})`, "--slice-shadow": Math.sin(Math.PI*q)*.16, "--slice-light":Math.sin(Math.PI*q)*.18} as CSSProperties}>
          <div className="zine-face zine-front"><Print page={at(turning * 2 + 1)} number={turning * 2 + 1}/><div className="zine-paper-light"/></div>
          <div className="zine-face zine-back"><Print page={at(turning * 2 + 2)} number={turning * 2 + 2}/><div className="zine-paper-light"/></div>
        </div>}
        {!useMesh && !preview && <div className="zine-leaf" aria-hidden="true">
          {leaf.map((style, i) => <div className="zine-strip" style={style} key={i}>
            <div className="zine-face zine-front"><div className="zine-slice-print"><Print page={at(turning * 2 + 1)} number={turning * 2 + 1}/></div><div className="zine-paper-light"/></div>
            <div className="zine-face zine-back"><div className="zine-slice-print"><Print page={at(turning * 2 + 2)} number={turning * 2 + 2}/></div><div className="zine-paper-light"/></div>
          </div>)}
        </div>}</>}
    </div>
    <div className="zine-controls">
      <button type="button" className="zine-prev zine-access-nav" disabled={current === 0 || !!turn} onClick={() => navigate(-1)}>Previous spread</button>
      <div className="zine-counter" aria-live="polite"><strong>{String(current + 1).padStart(2,"0")} / {String(count).padStart(2,"0")}</strong></div>
      <button type="button" className="zine-next zine-access-nav" disabled={current === count - 1 || !!turn} onClick={() => navigate(1)}>Next spread</button>
    </div>
  </div>;
}
