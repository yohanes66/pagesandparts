"""Gallery-wide WebKit regression. Run npm run build first.
Dependency: python -m pip install playwright; python -m playwright install webkit.
Measures actual rendered text ranges, not just wrapper widths.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os
import json

ROOT = Path(__file__).resolve().parents[1]
if not (ROOT / "dist/index.html").exists():
    raise SystemExit("Run npm run build first.")

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT / "dist")))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
measure = """(visibleOnly) => [...document.querySelectorAll('.feed .tile:not([hidden])')].filter(t=>{
    const r=t.getBoundingClientRect();
    return !visibleOnly || (r.top>=-1 && r.bottom<=innerHeight+1);
}).map(t=>{
    const buttons=[...t.querySelectorAll('.part button')];
    return {name:t.dataset.name, shared:buttons.filter(b=>b.classList.contains('demo-btn')).length,
      controls:buttons.flatMap(b=>{
        const box=b.getBoundingClientRect();
        if(box.width<2 || box.height<2 || getComputedStyle(b).visibility==='hidden')return [];
        const walker=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);
        let n, labels=[];
        while(n=walker.nextNode()){
          if(!n.textContent.trim())continue;
          // These are intentionally outside the button: shortcut tags and
          // bowl labels. Other invisible, collapsed or screen-reader-only
          // labels are not painted text and are excluded from measurement.
          let node=n.parentElement;
          if(node.closest('.skills kbd, .td-drop-zone > span'))continue;
          let hidden=false;
          for(let p=node;p && p!==b;p=p.parentElement){
            const style=getComputedStyle(p);
            if(p.getAttribute('aria-hidden')==='true'||style.opacity==='0'||style.visibility==='hidden'||style.display==='none'||p.classList.contains('sr-only')){hidden=true;break;}
          }
          if(hidden)continue;
          const range=document.createRange();range.selectNodeContents(n);
          const r=range.getBoundingClientRect();
          if(r.width<=0||r.height<=0){
            if(b.classList.contains('demo-btn'))labels.push({text:n.textContent,zero:true});
            continue;
          }
          labels.push({text:n.textContent.trim(),left:r.left-box.left,right:box.right-r.right,top:r.top-box.top,bottom:box.bottom-r.bottom});
        }
        return labels.length?[{className:typeof b.className==='string'?b.className:'',width:box.width,height:box.height,labels}]:[];
      })
    };
})"""

def check(rows, shared_only=False):
    failures=[]
    for row in rows:
        for control in row["controls"]:
            shared=control["className"]=="demo-btn"
            if shared_only and not shared:
                continue
            for label in control["labels"]:
                # A normal button label must not paint outside its control.
                # A couple pixels of glyph overhang is acceptable.
                bad=label.get("zero", False) or min(label.get(k,-100) for k in ("left","right","top","bottom")) < -2
                if shared:
                    bad=bad or control["width"]<=control["height"] or abs(label.get("left",-100)-label.get("right",100))>3
                if bad:
                    failures.append((row["name"],control["className"],label))
    return failures

try:
    with sync_playwright() as playwright:
        browser=playwright.webkit.launch(headless=True)
        cases=[(1536,1010,"dark"),(1366,1024,"light"),(1024,768,"dark"),(393,852,"light"),(320,700,"dark")]
        only=os.environ.get("PP_TEST_WIDTH")
        if only:
            cases=[c for c in cases if c[0]==int(only)]
        for width,height,theme in cases:
            page=browser.new_page(viewport={"width":width,"height":height},color_scheme=theme,
                                  is_mobile=True,has_touch=True,reduced_motion="reduce")
            page.add_init_script(f"localStorage.setItem('theme','{theme}')")
            errors=[]
            page.on("pageerror",lambda error:errors.append(str(error)))
            page.goto(url,wait_until="domcontentloaded")
            page.evaluate("document.fonts.ready")
            tiles=page.locator('.feed .tile:not([hidden])')
            expected=set(tiles.evaluate_all("els=>els.map(t=>t.dataset.name)"))
            # All the server-rendered controls, including those below the fold.
            rows=page.evaluate(measure,False)
            failures=check(rows)
            print(f"Initial {width}: {len(rows)} tiles; {len(failures)} failures",flush=True)
            for fail in failures[:20]: print("INITIAL",fail,flush=True)
            assert len(rows)==len(expected), (len(rows),len(expected))
            seen=set()
            shared_seen=set()
            # Scroll through the full gallery, then test each remaining tile
            # directly. This also catches layouts that change on hydration.
            positions=tiles.evaluate_all("els=>[...new Set(els.map(t=>Math.max(0,t.getBoundingClientRect().top+scrollY-12)))].sort((a,b)=>a-b)")
            last=-height
            def sample():
                page.evaluate("()=>new Promise(r=>{setTimeout(r,100);requestAnimationFrame(()=>requestAnimationFrame(r))})")
                for row in page.evaluate(measure,True):
                    seen.add(row["name"])
                    if row["shared"]:shared_seen.add(row["name"])
                    failures.extend(check([row]))
            for y in positions:
                if y-last<height*.45:continue
                page.evaluate("(y)=>scrollTo(0,y)",y)
                sample()
                last=y
            for name in expected-seen:
                page.locator(f'.feed .tile[data-name={json.dumps(name)}]').evaluate("t=>t.scrollIntoView({block:'center',behavior:'instant'})")
                sample()
            # Each shared action must have measurable text after scrolling.
            assert seen==expected, (width,expected-seen)
            assert shared_seen=={r["name"] for r in rows if r["shared"]}, shared_seen
            assert not errors, errors
            assert page.evaluate("document.documentElement.scrollWidth")<=width
            print(f"WebKit {width}px {theme}: {len(seen)} tiles, {sum(len(r['controls']) for r in rows)} text controls, {len(shared_seen)} shared-action tiles",flush=True)
            if failures:
                for fail in failures[:30]: print("FAIL",fail,flush=True)
                raise AssertionError(f"{len(failures)} label overflows at {width}px")
            # Normal motion: on the real gallery, scroll directly to every
            # shared action from above or below. Confirm text after paint.
            page.close()
            page=browser.new_page(viewport={"width":width,"height":height},color_scheme=theme,
                                  is_mobile=True,has_touch=True,reduced_motion="no-preference")
            page.add_init_script(f"localStorage.setItem('theme','{theme}')")
            page.on("pageerror",lambda error:errors.append(str(error)))
            page.goto(url,wait_until="domcontentloaded")
            page.evaluate("document.fonts.ready")
            motion_failures=[]
            print(f"Motion {width}: starting {len(shared_seen)} shared-action tiles",flush=True)
            for name in sorted(shared_seen):
                tile=page.locator(f'.feed .tile[data-name={json.dumps(name)}]')
                tile.evaluate("t=>t.scrollIntoView({block:'center',behavior:'instant'})")
                page.wait_for_timeout(80)
                page.evaluate("()=>new Promise(r=>{setTimeout(r,100);requestAnimationFrame(()=>requestAnimationFrame(r))})")
                motion_failures.extend(check(page.evaluate(measure,True),shared_only=True))
                if os.environ.get("PP_TEST_SCREENSHOTS") and name in {"Gauge","Scramble text","Health bar","Agent timeline"}:
                    tile.screenshot(path=f"/tmp/pp49-{name.replace(' ','-')}.png")
            copy=page.locator('.feed .tile[data-name="Copy button"]')
            copy.evaluate("t=>t.scrollIntoView({block:'center',behavior:'instant'})")
            page.wait_for_timeout(1100)
            # Let the copy animation settle, then inspect the painted label.
            page.evaluate("()=>new Promise(r=>{setTimeout(r,100);requestAnimationFrame(()=>requestAnimationFrame(r))})")
            for row in page.evaluate(measure,True):
                if row["name"]=="Copy button":motion_failures.extend(check([row]))
            assert not motion_failures,motion_failures
            assert not errors,errors
            print(f"WebKit {width}px: normal-motion shared actions passed",flush=True)
            page.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
