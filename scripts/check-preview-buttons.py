"""Optional browser regression: npm run build; python scripts/check-preview-buttons.py.

Install Playwright and WebKit in a development environment first:
    python -m pip install playwright
    python -m playwright install webkit
No production dependency, external network, or account access is required.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
if not (ROOT / "dist/index.html").exists():
    raise SystemExit("Run npm run build first.")
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT / "dist")))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
measure = """els => els.map(button => {
    const bounds = button.getBoundingClientRect();
    const span = button.querySelector("span").getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(button.querySelector("span"));
    const label = range.getBoundingClientRect();
    return {
      text: button.textContent, width: bounds.width, height: bounds.height,
      spanWidth: span.width, left: span.left - bounds.left,
      right: bounds.right - span.right, textWidth: label.width,
      textLeft: label.left - bounds.left, textRight: bounds.right - label.right,
      x: bounds.x, rightEdge: bounds.right, overflow: button.scrollWidth - button.clientWidth,
      appearance: getComputedStyle(button).appearance,
    };
})"""
try:
    with sync_playwright() as playwright:
        browser = playwright.webkit.launch(headless=True)
        for width, height in [(1366, 1024), (1024, 768), (393, 852)]:
            for theme in ["light", "dark"]:
                page = browser.new_page(viewport={"width": width, "height": height},
                                        reduced_motion="reduce", color_scheme=theme,
                                        is_mobile=True, has_touch=True)
                page.add_init_script(f"localStorage.setItem('theme', '{theme}')")
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(url, wait_until="domcontentloaded")
                page.evaluate("document.fonts.ready")
                for name in ["Thinking steps", "Agent timeline", "Health bar"]:
                    tile = page.locator(f'.feed .tile[data-name="{name}"]')
                    tile.scroll_into_view_if_needed()
                    buttons = tile.locator(".demo-btn")
                    buttons.first.wait_for()
                    # Capture to force painting even when content-visibility
                    # previously skipped the preview. Measure actual text and box.
                    tile.screenshot()
                    bounds = tile.bounding_box()
                    stats = buttons.evaluate_all(measure)
                    for row in stats:
                        assert row["width"] > row["height"], (width, theme, name, row)
                        assert row["spanWidth"] > 8 and row["left"] >= 2 and row["right"] >= 2, row
                        assert row["appearance"] == "none" and row["overflow"] <= 1, row
                        assert row["x"] >= bounds["x"] and row["rightEdge"] <= bounds["x"] + bounds["width"], row
                        if row["textWidth"] > 0:
                            assert row["textLeft"] >= 2 and row["textRight"] >= 2, row
                    if len(stats) > 1:
                        assert stats[0]["rightEdge"] < stats[1]["x"], stats
                assert not errors, errors
                assert page.evaluate("document.documentElement.scrollWidth") <= width
                print(f"WebKit {width}px {theme}: passed", flush=True)
                page.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
