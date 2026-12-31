// Repeat-tap regression from the iPad report: native WebKit touch contacts
// continue after cancellation, but its synthesized compatibility click can
// disappear. This suite exercises actual browser-level input, plus explicit
// missing pointer-event faults, without a physical iPad.
const assert=require('node:assert/strict');
const path=require('node:path');
const bundle=process.env.PLAYWRIGHT_CORE_BUNDLE || path.join(path.dirname(require.resolve('playwright-core/package.json')),'lib','coreBundle.js');
const {playwright:p}=require(bundle).inprocess;
const BASE=process.env.AUDIT_BASE || 'http://127.0.0.1:4321';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let failures=0;
async function run(name,browser,viewport){
 const ctx=await browser.newContext({viewport,deviceScaleFactor:2,hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.dropPointerEvents=false;
  // Test recovery when raw touch events still arrive but the native pointer
  // start/move/end doesn't. Synthetic recovery events pass through this gate.
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])document.addEventListener(type,e=>{
   if(window.dropPointerEvents && e.isTrusted && e.pointerType==='touch')e.stopImmediatePropagation();
  },true);
 });
 const session=name==='webkit'?page._connection.toImpl(page).delegate._pageProxySession:await ctx.newCDPSession(page);
 const touch=(type,x,y,id)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:name==='webkit'?[{x:Math.round(x),y:Math.round(y),id}]:['touchEnd','touchCancel'].includes(type)?[]:[{x,y,id}]});
 let seq=0;
 const main=selector=>page.locator('.detail .stage '+selector).first();
 const open=async(slug,selector)=>{await page.goto(BASE+'/components/'+slug+'?touchdebug=1',{waitUntil:'domcontentloaded'});await main(selector).waitFor();await main(selector).scrollIntoViewIfNeeded();await page.locator('[aria-label="Local touch diagnostics"]').waitFor()};
 const wait=async(label,fn,ms=5000)=>{const t=Date.now();while(Date.now()-t<ms){if(await fn())return;await delay(60)}throw Error(label)};
 const swipe=async(x,y,dx,dy,cancel=false)=>{const id=++seq;await touch('touchStart',x,y,id);await delay(40);for(let i=1;i<=6;i++){await touch('touchMove',x+dx*i/6,y+dy*i/6,id);await delay(25)}await touch(cancel?'touchCancel':'touchEnd',x+dx,y+dy,id)};
 const cancelOn=async(l)=>{const b=await l.boundingBox();await swipe(b.x+b.width*.5,b.y+b.height*.5,25,0,true);await delay(100)};
 const test=async(label,fn)=>{try{await fn();console.log(name,viewport.width,label,'PASS')}catch(e){failures++;console.error(name,viewport.width,label,'FAIL',String(e))}};
 await test('like: 8 taps after native cancellation, no double action',async()=>{
  await open('like-button','.like');const button=main('.like');
  const tap=async()=>{const old=await button.getAttribute('aria-pressed');await button.tap();await wait('tap did not toggle',async()=>await button.getAttribute('aria-pressed')!==old);await delay(70);assert.notEqual(await button.getAttribute('aria-pressed'),old)};
  await tap();const old=await button.getAttribute('aria-pressed');await cancelOn(button);assert.equal(await button.getAttribute('aria-pressed'),old);
  for(let i=0;i<8;i++)await tap();
  // Real keyboard and mouse must still activate once after touch.
  let before=await button.getAttribute('aria-pressed');await button.press('Space');await wait('keyboard did not toggle',async()=>await button.getAttribute('aria-pressed')!==before);
  before=await button.getAttribute('aria-pressed');await button.click();await wait('mouse did not toggle',async()=>await button.getAttribute('aria-pressed')!==before);
 });
 await test('accordion: repeated toggle and touch cancellation',async()=>{
  await open('accordion','.acc-row h3 button');let first=main('.acc-row h3 button');await cancelOn(first);
  for(let i=0;i<4;i++){const old=await first.getAttribute('aria-expanded');await first.tap();await wait('accordion did not toggle',async()=>await first.getAttribute('aria-expanded')!==old);await delay(80);assert.notEqual(await first.getAttribute('aria-expanded'),old)}
 });
 await test('hero radio and save settings checkbox',async()=>{
  await open('hero-select','.heroes-pick label');const labels=page.locator('.detail .stage .heroes-pick label');await cancelOn(labels.first());
  for(const index of [1,2,0,2]){await labels.nth(index).tap();await wait('hero radio not selected',async()=>labels.nth(index).locator('input').isChecked())}
  await open('save-bar','.demo-settings input');const check=main('.demo-settings input');await cancelOn(check);
  for(let i=0;i<4;i++){const old=await check.isChecked();await main('.demo-settings label').tap();await wait('checkbox did not toggle',async()=>await check.isChecked()!==old)}
 });
 await test('model picker: select repeatedly, effort and text entry',async()=>{
  await open('model-switcher','.model-trigger');const trigger=main('.model-trigger');await cancelOn(trigger);
  for(const [id,expected] of [['opus','Opus'],['astra','Astra'],['sonnet','Sonnet']]){
   if(await trigger.getAttribute('aria-expanded')!=='true')await trigger.tap();
   const option=main('.model-option[data-model="'+id+'"]');await option.tap();await wait('model did not switch',async()=>(await trigger.getAttribute('aria-label')).includes(expected));
  }
  for(let i=0;i<3;i++){const button=main('.model-effort-trigger'),old=await button.getAttribute('aria-expanded');await button.tap();await wait('effort did not toggle',async()=>await button.getAttribute('aria-expanded')!==old)}
  const textarea=main('textarea');await textarea.tap();await textarea.fill('Hello');assert.equal(await textarea.inputValue(),'Hello');
 });
 await test('toolbar Reset, Background, and code tabs repeatedly',async()=>{
  await open('like-button','.like');const button=main('.like');await cancelOn(button);
  for(let i=0;i<3;i++){const bg=main('.toolbar').getByRole('button',{name:'Background'});const before=await main('.backdrop').getAttribute('src');await bg.tap();await wait('background did not change',async()=>await main('.backdrop').getAttribute('src')!==before)}
  for(let i=0;i<2;i++){await button.tap();await main('.toolbar').getByRole('button',{name:'Reset'}).tap();await wait('reset did not remount',async()=>await button.getAttribute('aria-pressed')==='false')}
  const tabs=page.locator('.detail .code-tabs button');for(const i of [1,0,2,0]){await tabs.nth(i).tap();await wait('code tab unavailable',async()=>await tabs.nth(i).getAttribute('aria-pressed')==='true')}
 });
 await test('native pointer stream missing: raw touch still activates and turns pages',async()=>{
  await open('like-button','.like');await page.evaluate(()=>window.dropPointerEvents=true);
  for(let i=0;i<4;i++){const old=await main('.like').getAttribute('aria-pressed');await main('.like').tap();await wait('tap raw touch failed',async()=>await main('.like').getAttribute('aria-pressed')!==old)}
  await open('photo-zine','.zine-book');await page.evaluate(()=>window.dropPointerEvents=true);
  const b=await main('.zine-book').boundingBox();await swipe(b.x+b.width*.87,b.y+b.height*.45,-b.width*.54,0);
  await wait('missing native stream: Zine did not turn',async()=>(await main('.zine-counter strong').innerText()).includes('02 / 03'),6500);
  await page.touchscreen.tap(b.x+b.width*.85,b.y+b.height*.5);await wait('Zine next page tap after lost pointer',async()=>(await main('.zine-counter strong').innerText()).includes('03 / 03'),6500);
 });
 await test('card hand: short drags return, no ghost hover; table drop and taps work',async()=>{
  await open('card-hand','.hand > button:not([disabled])');const cards=page.locator('.detail .stage .hand > button:not([disabled])');
  const hand=page.locator('.detail .stage .hand');await cancelOn(cards.last());await delay(550);
  const before=await hand.locator('button[data-out]').count(), b=await cards.last().boundingBox();
  // Finger starts inside the exposed right card. Move away, then release
  // nowhere near the play area; remaining cards must not be fanned or lifted.
  await swipe(b.x+b.width*.7,b.y+b.height*.35,32,20);await delay(550);
  assert.equal(await hand.locator('button[data-out]').count(),before);
  assert.equal(await hand.locator('button[data-up]:not([data-out])').count(),0);
  assert.equal(await hand.locator('button[data-held]').count(),0);
  const positions=await hand.locator('button:not([data-out])').evaluateAll(nodes=>nodes.map(el=>el.style.getPropertyValue('--push')));assert(positions.every(x=>x==='0em'));
  const top=await cards.last().boundingBox(),target=await main('.hand-table').boundingBox();
  const x=top.x+top.width*.7,y=top.y+top.height*.35;
  await swipe(x,y,target.x+target.width/2-x,target.y+target.height/2-y);
  await wait('card not played onto table',async()=>await hand.locator('button[data-out]').count()===before+1);
  await delay(550);
  let n=await hand.locator('button[data-out]').count();
  // Pointer tap on the exposed corner of the frontmost card.
  const c=await cards.last().boundingBox();await page.touchscreen.tap(c.x+c.width*.68,c.y+c.height*.35);
  await wait('second card tap failed',async()=>await hand.locator('button[data-out]').count()===n+1);
  if(process.env.AUDIT_SCREENSHOTS)await page.screenshot({path:process.env.AUDIT_SCREENSHOTS+'/'+name+'-'+viewport.width+'-hand.jpg'});
 });
 assert.deepEqual(errors, [], name+' JavaScript errors');await ctx.close();
}
(async()=>{for(const [name,kw] of [['webkit',{}],['chromium',{...(process.env.AUDIT_CHROMIUM?{executablePath:process.env.AUDIT_CHROMIUM}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}]]) {
 const b=await p[name].launch({headless:true,...kw});try{await run(name,b,{width:1194,height:834});await run(name,b,{width:393,height:852})}catch(e){failures++;console.error(name,e)}finally{await b.close()}
}if(failures)process.exitCode=1})()
