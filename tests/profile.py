"""Where does one frame's time go? Wraps the stage's own drawing functions with timers. Changes no file.

Usage: python tests/profile.py <url> [--seconds N] [--click-start]
Reports, per wrapped function, calls and milliseconds per frame, on the installed Chrome and the real graphics card.
Nested functions are counted inside their caller too, so the rows do not add up to the frame total.
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

url = sys.argv[1]
seconds = int(sys.argv[sys.argv.index('--seconds') + 1]) if '--seconds' in sys.argv else 8
browser_path = os.getenv('BROWSER') or r'C:\Program Files\Google\Chrome\Application\chrome.exe'

WRAP = """() => {
  const spent = window.__spent = {}
  const timed = (name, original) => function (...args) {
    const start = performance.now()
    try { return original.apply(this, args) }
    finally { const row = spent[name] ||= {calls: 0, ms: 0}; row.calls++; row.ms += performance.now() - start }
  }
  const wrapped = [], missing = []
  for (const name of %s) {
    if (typeof window[name] === 'function') { window[name] = timed(name, window[name]); wrapped.push(name) }
    else missing.push(name)
  }
  const owners = {showFX: typeof showFX !== 'undefined' && showFX, acid18: typeof acid18 !== 'undefined' && acid18,
                  ritual: typeof ritual !== 'undefined' && ritual, renderer: typeof renderer !== 'undefined' && renderer,
                  ctx: typeof ctx !== 'undefined' && ctx}
  for (const [owner, object] of Object.entries(owners)) {
    if (!object) { missing.push(owner + '.*'); continue }
    const names = owner === 'ctx' ? ['drawImage', 'stroke', 'fill', 'fillRect', 'getImageData']
      : owner === 'renderer' ? ['render', 'setSize', 'readRenderTargetPixels']
      : Object.keys(object).filter(key => typeof object[key] === 'function')
    for (const key of names) if (typeof object[key] === 'function') {
      object[key] = timed(owner + '.' + key, object[key]); wrapped.push(owner + '.' + key) }
  }
  return {wrapped: wrapped.length, missing}
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=browser_path, headless=True,
                                 args=['--headless=new', '--autoplay-policy=no-user-gesture-required'])
    page = browser.new_page(viewport={'width': 1600, 'height': 900})
    page.goto(url, wait_until='load', timeout=120000)
    page.wait_for_timeout(2500)
    if '--click-start' in sys.argv:
        page.click('#startStage')
        page.wait_for_timeout(4000)
    page.click('#play')
    page.wait_for_timeout(3000)
    names = page.evaluate("""() => Object.keys(window).filter(k => { try { return typeof window[k] === 'function'
        && !/\\[native code\\]/.test(Function.prototype.toString.call(window[k])) } catch (e) { return false } })""")
    print(json.dumps(page.evaluate(WRAP % json.dumps(names))))
    page.wait_for_timeout(seconds * 1000)
    spent = page.evaluate('window.__spent')
    frames = spent.get('frame', {}).get('calls', 0)
    browser.close()
print(f'frame() calls in {seconds}s: {frames}')
for name, row in sorted(spent.items(), key=lambda item: -item[1]['ms'])[:28]:
    per_frame = row['ms'] / frames if frames else float('nan')
    print(f"{name:28s} {row['calls']:7d} calls  {row['ms']:9.1f} ms total  {per_frame:7.2f} ms per frame")
