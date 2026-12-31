// Catalogue-wide interaction smoke gate. Uses browser-level touch events and
// explicit per-component actions; deliberately interrupts one contact.
// It is not a substitute for feature-level assertions on a physical phone.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const plan=require('./interaction-audit-plan.cjs');
const bundle=process.env.PLAYWRIGHT_CORE_BUNDLE||path.join(path.dirname(require.resolve('playwright-core/package.json')),'lib','coreBundle.js');
const {playwright:p}=require(bundle).inprocess;
const BASE=process.env.AUDIT_BASE||'http://127.0.0.1:4321';
const delay=ms=>new Promise(r=>setTimeout(r,ms)); const engine=process.argv[2],width=+process.argv[3],height=width>700?834:852;
const filter=process.env.AUDIT_SLUGS?.split(','); const slugs=Object.keys(plan).filter(s=>!filter||filter.includes(s));
const max=+(process.env.AUDIT_WORKERS||2);
if(!['webkit','chromium'].includes(engine)||!Number.isFinite(width)||width<320)throw Error('Usage: node scripts/check-all-interactions.cjs webkit 1194 (or chromium 393)');
const catalogue=fs.readdirSync(path.join(__dirname,'../src/components/demos')).filter(f=>f.endsWith('.tsx')).map(f=>f.replace(/\.tsx$/,'')).sort();
assert.deepEqual(Object.keys(plan).sort(),catalogue,'Every catalogue component must have an interaction scenario');
const write=r=>console.log(JSON.stringify(r));
const signature=()=>document.querySelector('.detail .stage .part-inner')?.innerHTML||'';
let next=0,failures=0;
async function one(browser,slug) {
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
 if(engine==='chromium')await ctx.grantPermissions(['clipboard-write']);
 const page=await ctx.newPage(), errors=[],steps=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(3500);
 await page.addInitScript(()=>{window.auditEvents=[];for(const type of ['pointerdown','pointerup','pointercancel','touchstart','touchend','touchcancel','click','input','change','focusin'])document.addEventListener(type,e=>{if(e.target instanceof Element && e.target.closest('.detail'))window.auditEvents.push({type, trusted:e.isTrusted,target:e.target.closest('button,input,label,[role=button]')?.className||e.target.className,detail:e.detail});},true);});
 const sess=engine==='webkit'?page._connection.toImpl(page).delegate._pageProxySession:await ctx.newCDPSession(page);
 let id=0;
 const touch=(type,x,y,n)=>sess.send('Input.dispatchTouchEvent',{type,touchPoints:engine==='webkit'?[{x:Math.round(x),y:Math.round(y),id:n}]:['touchEnd','touchCancel'].includes(type)?[]:[{x,y,id:n}]});
 const root=page.locator('.detail .stage .part-inner').first();
 const locate=s=>root.locator(s).first();
 const snap=()=>page.evaluate(signature);
 const resetEvents=()=>page.evaluate(()=>window.auditEvents=[]);
 const events=()=>page.evaluate(()=>window.auditEvents);
 async function point(l,frac=.5) {
  await l.waitFor({state:'visible',timeout:4500}); await l.evaluate(el=>el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})); await delay(50);
  const deadline=Date.now()+4500;
  do {const hitPoint=await l.evaluate((el,frac)=>{const b=el.getBoundingClientRect();let arr=[[frac,.5],[.06,.1],[.94,.1],[.7,.4],[.85,.3],[.9,.55],[.15,.5],[.3,.3],[.5,.2],[.5,.8]];
    for(const [fx,fy] of arr){const x=b.left+b.width*fx,y=b.top+b.height*fy;const hit=document.elementFromPoint(x,y);if(hit&&(el===hit||el.contains(hit)))return{x,y,w:b.width,h:b.height};}
    return null;
  },frac);if(hitPoint)return hitPoint;await delay(100)}while(Date.now()<deadline);
  throw Error('No visible hit area after settling: '+await l.evaluate(el=>el.outerHTML.slice(0,160)));
 }
 async function gesture(l,dx,dy,mode='end',ms=200){
  const pt=await point(l),n=++id;const x=pt.x,y=pt.y;
  await touch('touchStart',x,y,n);await delay(30);
  for(let i=1;i<=5;i++){await touch('touchMove',Math.max(1,Math.min(width-1,x+dx*pt.w*i/5)),Math.max(1,Math.min(height-1,y+dy*pt.h*i/5)),n);await delay(ms/5)}
  const mid=await snap(); await touch(mode==='cancel'?'touchCancel':'touchEnd',Math.max(1,Math.min(width-1,x+dx*pt.w)),Math.max(1,Math.min(height-1,y+dy*pt.h)),n); return mid;
 }
 async function tap(l) {const a=await point(l);await page.touchscreen.tap(a.x,a.y);}
 async function cancel(){
   // Cancel one real touch inside the interactive stage, not a synthetic DOM event.
   await resetEvents();const l=page.locator('.detail .stage').first();try{const a=await point(l,.06),n=++id;await touch('touchStart',a.x,a.y,n);await delay(30);await touch('touchMove',a.x+12,a.y,n);await touch('touchCancel',a.x+12,a.y,n);await delay(120);const logs=await events();if(!logs.some(e=>e.type==='touchcancel'&&e.trusted))throw Error('trusted touchcancel not observed')}catch(e){throw Error('cancel injection: '+String(e))}
 }
 async function changed(old,timeout=650){const start=Date.now();while(Date.now()-start<timeout){if(await snap()!==old)return true;await delay(55)}return await snap()!==old}
 async function run(step){
  const [kind,s,a,b,w]=step; if(slug==='copy-button'&&kind==='click')await page.waitForFunction(()=>document.querySelector('.stage .copy')?.getAttribute('data-state')==='idle',null,{timeout:4000}); if(slug==='status-pill'&&kind==='click')await page.waitForFunction(()=>!document.querySelector('.stage .demo-btn')?.disabled,null,{timeout:4000}); const old=await snap();await resetEvents();let check=true, note='', midChanged=false;
  if(kind==='click'){
   const l=locate(s); if(slug==='copy-button'){await page.waitForFunction(()=>document.querySelector('.stage .copy')?.getAttribute('data-state')==='idle',null,{timeout:4000});} await tap(l);await delay(['copy-button','status-pill'].includes(slug)?200:(a??160));
  } else if(kind==='drag'){
   const mid=await gesture(locate(s),a,b);midChanged=mid!==old;await delay(w??300);
  } else if(kind==='range'){
   const l=locate(s);await l.waitFor();const prev=await l.inputValue();const bounds=await l.boundingBox();await l.scrollIntoViewIfNeeded();const box=await l.boundingBox();await page.touchscreen.tap(box.x+box.width*a,box.y+box.height/2);await delay(100);check=await l.inputValue()!==prev;note='range '+prev+' → '+await l.inputValue();
  } else if(kind==='type'){
   const l=locate(s);await tap(l);await delay(70);const focused=await l.evaluate(el=>document.activeElement===el);if(!focused)throw Error('native tap did not focus text field');if(slug==='invite-field'){await l.pressSequentially(a,{delay:18});await delay(150)}else{await l.fill(a);await delay(150)}check=(await l.inputValue())===a||a.endsWith(' ');note='focused input '+await l.inputValue();
  } else if(kind==='hold'){
   const l=locate(s),pt=await point(l),n=++id;await touch('touchStart',pt.x,pt.y,n);await delay(a);await touch('touchEnd',pt.x,pt.y,n);await delay(350);
  } else if(kind==='reset'){
   await tap(page.locator('.detail .toolbar button').first());await delay(180);return {kind,ok:true,note:'explicit reset'};
   } else if(kind==='zine'){
   const book=locate('.zine-book'), counter=locate('.zine-counter strong');
   const before=Number((await counter.innerText()).split('/')[0]);
   const box=await book.boundingBox();
   await page.touchscreen.tap(box.x+box.width*(s===1?.86:.14),box.y+box.height*.45);
   await page.waitForFunction(n=>Number(document.querySelector('.stage .zine-counter strong')?.textContent?.split('/')[0])===n,before+s,{timeout:6500});
   check=Number((await counter.innerText()).split('/')[0])===before+s;note='spread '+before+' → '+(before+s);
  } else if(kind==='card'){
   const l=root.locator('.hand > button:not([disabled])').last();const before=await root.locator('.hand > button[data-out]').count();await tap(l);await delay(350);check=(await root.locator('.hand > button[data-out]').count())===before+1;note='played '+before+' → '+await root.locator('.hand > button[data-out]').count();
  } else if(kind==='reselect-patch'){const l=locate('.patch-source[data-port="'+s+'"]');if(await l.getAttribute('aria-pressed')!=='true')await tap(l);return {kind,ok:await l.getAttribute('aria-pressed')==='true',note:'source selected'};
  } else if(kind==='model'){
   const tr=locate('.model-trigger');if(await tr.getAttribute('aria-expanded')!=='true')await tap(tr);await delay(300);await tap(locate('.model-option[data-model="'+s+'"]'));await delay(300);check=(await tr.getAttribute('aria-label')).toLowerCase().includes(s);note=await tr.getAttribute('aria-label');
  } else if(kind==='passive'){
   const motion=await changed(old,4500);const bg=page.locator('.detail .toolbar').getByRole('button',{name:'Background'});let before=await page.locator('.detail .stage .backdrop').last().getAttribute('src');await tap(bg);await delay(220);let first=await page.locator('.detail .stage .backdrop').last().getAttribute('src');await tap(bg);await delay(220);let second=await page.locator('.detail .stage .backdrop').last().getAttribute('src');return{kind,ok:motion&&before!==first&&first!==second,note:'auto motion '+motion+', repeated Background '+(before!==first&&first!==second)}
  }
  let stateChanged=await changed(old);if(slug==='setup-list'&&kind==='click'){const row=locate(s).locator('xpath=ancestor::li');check=(await row.getAttribute('data-ok'))!==null;note='completed step '+s}if(slug==='expand-gallery'&&kind==='click'){check=(await locate(s).getAttribute('aria-expanded'))==='true';note='selected '+await locate(s).getAttribute('aria-label')}if(slug==='copy-button'&&kind==='click'){check=(await locate('.copy').getAttribute('data-state'))==='done';note='clipboard '+await locate('.copy').getAttribute('data-state')}if(slug==='joystick'&&kind==='drag'){check=midChanged&&(await locate('.stick').getAttribute('data-on'))===null;stateChanged=midChanged;note='moves while held, releases to center'}
  const logs=await events();const native=logs.some(e=>e.trusted&&(e.type==='touchstart'||e.type==='pointerdown'));
  const clickCount=logs.filter(e=>e.type==='click').length;
  const ok=check&&native&&stateChanged;
  return{kind,selector:s,ok,stateChanged,native,clickCount,note,trace:ok?undefined:logs.slice(-8)};
 }
 try {
  await page.goto(BASE+'/components/'+slug+'/?touchdebug=1',{waitUntil:'domcontentloaded',timeout:12000});
  await page.locator('[aria-label="Local touch diagnostics"]').waitFor({timeout:9000});
  await root.waitFor();await root.evaluate(el=>el.scrollIntoView({block:'nearest',behavior:'instant'}));if(process.env.AUDIT_STABILIZE!=='0'){const pos=await root.boundingBox();await page.mouse.move(pos.x+pos.width/2,pos.y+pos.height/2);await delay(90)}
  // First actual action, then real cancellation, then remaining repeat actions.
  for(let i=0;i<plan[slug].length;i++){
   if(i===1) {try{await cancel();steps.push({kind:'cancel',ok:true})}catch(e){steps.push({kind:'cancel',ok:false,error:String(e)})}}
   try{steps.push(await run(plan[slug][i]))}catch(e){steps.push({kind:plan[slug][i][0],selector:plan[slug][i][1],ok:false,error:String(e).slice(0,650)})}
  }
  // Shared preview controls must also keep responding (without a reload).
  const bg=page.locator('.detail .toolbar').getByRole('button',{name:'Background'});
  try{for(let i=0;i<2;i++){const before=await page.locator('.detail .stage .backdrop').last().getAttribute('src');await tap(bg);let after=before;for(let j=0;j<18&&after===before;j++){await delay(80);after=await page.locator('.detail .stage .backdrop').last().getAttribute('src')}steps.push({kind:'toolbar-background',ok:before!==after});}}catch(e){steps.push({kind:'toolbar-background',ok:false,error:String(e)})}
 } catch(e) {steps.push({kind:'load',ok:false,error:String(e).slice(0,1000)})}
 const summary={engine,width,slug,ok:steps.every(x=>x.ok)&&errors.length===0,steps,errors};
 if(!summary.ok&&process.env.AUDIT_SCREENSHOTS){try{fs.mkdirSync(process.env.AUDIT_SCREENSHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.AUDIT_SCREENSHOTS,'interaction-'+engine+'-'+width+'-'+slug+'.png')});}catch{}}
 await ctx.close();return summary;
}
(async()=>{const b=await p[engine].launch({headless:true,...(engine==='chromium'?{...(process.env.AUDIT_CHROMIUM?{executablePath:process.env.AUDIT_CHROMIUM}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}: {})});try{
 await Promise.all(Array.from({length:max},async()=>{while(next<slugs.length){const slug=slugs[next++];try{const result=await one(b,slug);if(!result.ok)failures++;write(result)}catch(e){failures++;write({engine,width,slug,ok:false,errors:[String(e)],steps:[]})}}}));
 }finally{await b.close()}if(failures)process.exitCode=1})().catch(e=>{console.error(e);process.exitCode=1});
