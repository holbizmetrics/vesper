"""Does the stage clock treat the awkward frames the same as the reference did?

Drives frame(ms) by hand through: the very first frame, a call that comes too soon and must be skipped without
moving anything, a normal frame, a 5 s stall (the step must be capped at .16 s) and a normal frame after it.
After every call it reads stage time and the last-drawn timestamp, from `t` / `last` on a page that still has
them and from stageClock on a page that has the clock. Two pages must give the same list.

Usage: python tests/clock_edges.py <docs folder A> <docs folder B> [page.html]      exit 0 same, 1 different
"""
import functools
import http.server
import os
import sys
import threading

from playwright.sync_api import sync_playwright

page_name = sys.argv[3] if len(sys.argv) > 3 else 'recovery.html'
browser_path = os.getenv('BROWSER') or r'C:\Program Files\Google\Chrome\Application\chrome.exe'
STAMPS = [5000, 5008, 5040, 5073.4, 10073.4, 10106.8, 10110, 10140.2]     # 5008 and 10110 come too soon
HOLD = """window.requestAnimationFrame = () => 0; window.heldNow = 1000; performance.now = () => window.heldNow
  let state = 7; Math.random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296 }"""
STEP = """ms => { window.heldNow = ms
  transport.read = bins => bins.fill(90)
  frame(ms)
  return typeof stageClock === 'undefined' ? [t, last] : [stageClock.time, stageClock.stamp] }"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def readings(browser, folder):
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=folder))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    page = browser.new_page(viewport={'width': 960, 'height': 540})
    page.add_init_script(HOLD)
    page.goto(f'http://127.0.0.1:{server.server_address[1]}/{page_name}')
    page.wait_for_function("typeof renderer !== 'undefined' && art.naturalWidth > 0", timeout=60000)
    page.evaluate("Object.defineProperty(music, 'paused', {get: () => false})")
    result = [page.evaluate(STEP, ms) for ms in STAMPS]
    page.close()
    server.shutdown()
    return result


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=browser_path, headless=True,
                                         args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    first, second = readings(browser, sys.argv[1]), readings(browser, sys.argv[2])
    browser.close()
for ms, a, b in zip(STAMPS, first, second):
    print(f"frame({ms}): time {a[0]:.6f} | {b[0]:.6f}   last drawn {a[1]} | {b[1]}   {'same' if a == b else 'DIFFERENT'}")
skipped_held = all(first[i] == first[i - 1] for i in (1, 6))
stall = first[4][0] - first[3][0]
print(f"skipped calls moved nothing in A: {skipped_held} | time gained over the 5 s stall in A: {stall:.4f} (cap .16 s times rate)")
different = sum(1 for a, b in zip(first, second) if a != b)
print(f"RECORD: calls={len(STAMPS)} different={different}")
sys.exit(1 if different else 0)
