// Browser-regression audit, using native touch injection, not just dispatched
// DOM pointer events. The missing-terminal-event case intentionally injects a
// faulty sequence to check recovery. WebKit's raw touch driver is only
// available through the in-process Playwright implementation; provide the
// installed core bundle with PLAYWRIGHT_CORE_BUNDLE if needed.
const assert=require('node:assert/strict');
const path=require('node:path');
const bundle=process.env.PLAYWRIGHT_CORE_BUNDLE || path.join(path.dirname(require.resolve('playwright-core/package.json')),'lib','coreBundle.js');
const {playwright:p}=require(bundle).inprocess;
let failures=0;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.AUDIT_BASE || 'http://127.0.0.1:4321';
async function run(name,browser){
 const ctx=await browser.newContext({viewport:{width:1194,height:834},deviceScaleFactor:2,hasTouch:true,isMobile:true});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const sess=name==='webkit'?page._connection.toImpl(page).delegate._pageProxySession:await ctx.newCDPSession(page);
 let id=0;
 const touch=async(type,x,y,n)=>await sess.send('Input.dispatchTouchEvent',{type,touchPoints:name==='webkit'?[{x:Math.round(x),y:Math.round(y),id:n}]:['touchEnd','touchCancel'].includes(type)?[]:[{x,y,id:n}]});
 const box=async (s,last=false)=>{const l=page.locator(s);return (last?l.last():l.first()).boundingBox();};
 async function gesture(s,dx=0,dy=0,mode='end',opts={}){const b=await box(s,opts.last);const n=++id,x=b.x+b.width*(opts.frac??.5),y=b.y+b.height*(opts.yfrac??.5);await touch('touchStart',x,y,n);await delay(opts.hold??45);if(dx||dy)for(let i=1;i<=6;i++){await touch('touchMove',x+dx*i/6,y+dy*i/6,n);await delay(22);}await touch(mode==='cancel'?'touchCancel':'touchEnd',x+dx,y+dy,n);}
 async function open(slug,s){await page.goto(BASE+'/components/'+slug,{waitUntil:'domcontentloaded'});await page.locator(s).first().waitFor();await page.locator(s).first().scrollIntoViewIfNeeded();};
 async function wait(name,fn,ms=4000){let t=Date.now();while(Date.now()-t<ms){if(await fn())return;await delay(75)}throw Error(name+' timed out')}
 const log=(what)=>console.log(name,what,'PASS');
 const runTest=async(label,fn)=>{try{await fn();log(label)}catch(e){failures++; console.error(name,label,'FAIL',String(e))}};
 await runTest('zine rapid page turn + missing terminal recovery',async()=>{
  await open('photo-zine','.zine-book');
  const b=await box('.zine-book');const counter=()=>page.locator('.zine-counter strong').innerText();
  await gesture('.zine-book',-b.width*.52,0,'end',{frac:.87});
  // Tap immediately rather than waiting for a GPU-composited turn to settle.
  await gesture('.zine-book',0,0,'end',{frac:.87});await wait('third spread',async()=>(await counter())==='03 / 03',6000);
  await gesture('.zine-book',b.width*.53,0,'end',{frac:.13});await wait('previous spread',async()=>(await counter())==='02 / 03',6000);
  await page.locator('.zine-book').dispatchEvent('pointerdown',{pointerId:987,pointerType:'touch',isPrimary:true,button:0,clientX:b.x+b.width*.8,clientY:b.y+b.height*.5,bubbles:true});
  await gesture('.zine-book',-b.width*.52,0,'end',{frac:.87});await wait('recovery to third spread',async()=>(await counter())==='03 / 03',6000);
  await gesture('.zine-book',0,0,'cancel',{frac:.13});await wait('cancel returns controls',async()=>!(await page.locator('.zine-prev').isDisabled()),6000);
  await gesture('.zine-book',b.width*.53,0,'end',{frac:.13});await wait('after cancel',async()=>(await counter())==='02 / 03',6000);
 });
 await runTest('swipe deck repeated + no transition event',async()=>{
  await open('swipe-deck','.deck-card[aria-hidden=false]');const s='.deck-card[aria-hidden=false]';
  await page.addStyleTag({content:'.deck-card{transition:none!important}'});
  for(let i=0;i<3;i++){let a=await page.locator(s+' .deck-text b').innerText(),b=await box(s);await gesture(s,-b.width*.8,0);await wait('advances even without transitionend',async()=>(await page.locator(s+' .deck-text b').innerText())!==a);}
 });
 await runTest('carousel repeated and cancel',async()=>{
  await open('card-carousel','.carousel-stage');let b=await box('.carousel-stage');
  for(let i=0;i<2;i++){let old=await page.locator('.carousel-label').innerText();await gesture('.carousel-stage',-b.width*.75,0);await wait('carousel label',async()=>(await page.locator('.carousel-label').innerText())!==old);}
  await gesture('.carousel-stage',-10,0,'cancel');assert.equal(await page.locator('.carousel-stage').getAttribute('data-held'),null);
 });
 await runTest('joystick repeated and cancel',async()=>{
  await open('joystick','.stick');let b=await box('.stick');
  for(const mode of ['end','cancel','end']){await gesture('.stick',b.width*.8,15,mode);await wait('release joystick',async()=>(await page.locator('.stick').getAttribute('data-on'))===null)}
 });
 await runTest('inventory repeated and cancel',async()=>{
  await open('inventory-grid','.bag-grid button');let s='.bag-grid button';for(let i=0;i<3;i++){const b=await box(s),old=await page.locator(s).first().getAttribute('style');await gesture(s,(i===1?-1:1)*b.width,0,i===2?'cancel':'end');await wait('drop inventory',async()=>(await page.locator(s).first().getAttribute('data-held'))===null);await delay(400);if(i<2)assert.notEqual(await page.locator(s).first().getAttribute('style'),old)}
 });
 await runTest('card hand repeated',async()=>{
  await open('card-hand','.hand > button:not([disabled])');const s='.hand > button:not([disabled])';
  const first=await page.locator('.hand > button[data-out]').count();let b=await box(s,true);await gesture(s,0,-b.height*.85,'end',{last:true,frac:.7,yfrac:.3});
  await wait('a card played',async()=>(await page.locator('.hand > button[data-out]').count())>first);
  const before=await page.locator('.hand > button[data-out]').count();b=await box(s,true);await gesture(s,0,-b.height*.9,'end',{last:true,frac:.7,yfrac:.3});await wait('second card played',async()=>(await page.locator('.hand > button[data-out]').count())>before);
 });
 await runTest('calendar range after cancellation',async()=>{
  await open('date-range','.dates-days button');let s='.dates-days button:nth-of-type(7)',b=await box(s);await gesture(s,b.width*2,0,'cancel');
  await page.locator('.dates-days button:nth-of-type(10)').tap();await page.locator('.dates-days button:nth-of-type(13)').tap();
  await wait('date range selected',async()=>(await page.locator('.dates-days button[aria-pressed=true]').count())>=4);
 });
 await runTest('hold confirmation cancellation then completion',async()=>{
  await open('hold-to-confirm','button.hold');await gesture('button.hold',0,0,'cancel',{hold:120});
  await wait('hold released',async()=>(await page.locator('button.hold').getAttribute('data-state'))==='idle');
  await gesture('button.hold',0,0,'end',{hold:1400});await wait('hold confirmed',async()=>(await page.locator('button.hold').getAttribute('data-state'))==='done');
 });
 await runTest('shredder drag cancellation and retry',async()=>{
  await open('paper-shredder','.ps-sheet');const b=await box('.ps-sheet');await gesture('.ps-sheet',0,b.height*.3,'cancel');await delay(250);
  await gesture('.ps-sheet',0,b.height*.78,'end');await wait('shredder completion',async()=>(await page.locator('.ps-shredder').first().getAttribute('data-state'))==='shredded',5000);
 });
 await runTest('price alert repeated and cancel',async()=>{
  await open('price-alert','.alert-line');let b=await box('.alert-line');for(let i=0;i<3;i++){let from=await page.locator('.alert-line').getAttribute('aria-valuenow');await gesture('.alert-line',0,b.height*(i===1?-1:1),i===2?'cancel':'end');await wait('alert released',async()=>(await page.locator('.alert').getAttribute('data-held'))===null);if(i<2)assert.notEqual(await page.locator('.alert-line').getAttribute('aria-valuenow'),from)}
 });
 await runTest('reorder repeated and cancel',async()=>{
  await open('reorder-list','.reorder li');let s='.reorder li',b=await box(s);
  for(let i=0;i<3;i++){let old=await page.locator(s).first().getAttribute('style');await gesture(s,0,b.height*(i===1?-1:1)*1.5,i===2?'cancel':'end');await wait('reorder released',async()=>(await page.locator('.reorder li[data-held]').count())===0);await delay(300);if(i<2)assert.notEqual(await page.locator(s).first().getAttribute('style'),old)}
 });
 await runTest('slide partial then complete',async()=>{
  await open('slide-to-send','.send-thumb');let b=await box('.send');await gesture('.send-thumb',b.width*.25,0,'cancel');await wait('slide idle',async()=>(await page.locator('.send').getAttribute('data-state'))==='idle');await delay(600);await gesture('.send-thumb',b.width*.9,0,'end');await wait('slide sent',async()=>(await page.locator('.send').getAttribute('data-state'))==='sent');
 });
 await runTest('toast swipe and dismiss again',async()=>{
  await open('toast-stack','.toasts li');const s='.toasts li';let n=await page.locator(s).count(),b=await box(s,true);await gesture(s,b.width*.65,0,'end',{last:true,frac:.35});await wait('toast dismissed',async()=>(await page.locator(s).count())<n);
  n=await page.locator(s).count();b=await box(s,true);await gesture(s,b.width*.65,0,'end',{last:true,frac:.35});await wait('second toast dismissed',async()=>(await page.locator(s).count())<n);
 });
 assert.deepEqual(errors, [], name+' JavaScript errors'); await ctx.close();
}
(async()=>{for(const [name,kw] of [['webkit',{}],['chromium',{...(process.env.AUDIT_CHROMIUM ? {executablePath:process.env.AUDIT_CHROMIUM} : {}),args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}]]){
 const b=await p[name].launch({headless:true,...kw});try{await run(name,b)}catch(e){failures++;console.error(name,e)}finally{await b.close()}
}if(failures) process.exitCode=1;})()
