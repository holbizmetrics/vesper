"""What does a visitor get? One page, the installed browser, the machine's real graphics card.

Reports facts only, changes nothing: which graphics renderer the browser used, whether the 3D stage started without
a click, the drawing-buffer size against the window, whether the visible controls are wired, and how long frames take.
Writes one screenshot per moment into the folder given as the third argument.

Usage: python tests/probe.py <url> <label> <output-folder> [--click-start] [--seconds N] [--headed]
BROWSER may name the browser executable; default is the installed Chrome.
"""
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

url, label, folder = sys.argv[1], sys.argv[2], Path(sys.argv[3])
click_start = '--click-start' in sys.argv
seconds = int(sys.argv[sys.argv.index('--seconds') + 1]) if '--seconds' in sys.argv else 8
folder.mkdir(parents=True, exist_ok=True)
browser_path = os.getenv('BROWSER') or r'C:\Program Files\Google\Chrome\Application\chrome.exe'

# Controls that stage.js wires. If a page shows them before the stage runs, they are dead until it does.
STAGE_CONTROLS = ['awaken', 'castNow', 'chooseMix', 'chooseVoice', 'clear15', 'clearStems', 'closeDesk', 'crowdFile',
                  'detach', 'jawGain', 'lipCam', 'lyrics', 'mic', 'midi', 'mixFile', 'open15', 'pairPlay', 'project',
                  'recSave', 'recStop', 'record', 'rest15', 'share', 'start15', 'stopCam', 'studioBtn', 'useStem',
                  'voiceFile', 'voiceShift']

STATE = """() => {
  const canvases = [...document.querySelectorAll('canvas')].map(c => ({
    id: c.id || '(no id)', buffer: c.width + 'x' + c.height,
    shown: Math.round(c.getBoundingClientRect().width) + 'x' + Math.round(c.getBoundingClientRect().height)}))
  // The 3D picture is drawn off-screen and copied onto the visible canvas, so ask the page's own renderer.
  let graphics = 'stage renderer not created'
  let stageBuffer = null
  if (typeof renderer !== 'undefined' && renderer.getContext) {
    const gl = renderer.getContext()
    const info = gl.getExtension && gl.getExtension('WEBGL_debug_renderer_info')
    graphics = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'WebGL context without a renderer name'
    stageBuffer = renderer.domElement.width + 'x' + renderer.domElement.height
  }
  const ids = %s
  const present = ids.filter(id => document.getElementById(id))
  // wired either on the node itself (V18.2 to V19.2 at 3c769ec) or through the page's control board (later)
  const wired = present.filter(id => { const e = document.getElementById(id)
    return e.onclick || e.oninput || e.onchange || (typeof controlBoard !== 'undefined' && controlBoard.wired(id)) })
  const cover = document.getElementById('cover191')
  return {graphics, stageBuffer, canvases, window: innerWidth + 'x' + innerHeight,
    stageState: document.body.dataset.stage || '(page has no stage gate)',
    coverShown: cover ? !cover.hidden : '(page has no cover)',
    stageControlsPresent: present.length, stageControlsWired: wired.length,
    musicPaused: typeof music === 'undefined' ? '(no music element)' : music.paused,
    musicTime: typeof music === 'undefined' ? null : Math.round(music.currentTime * 100) / 100}
}""" % json.dumps(STAGE_CONTROLS)

FRAMES = """(ms) => new Promise(done => {
  const gaps = []; let last = performance.now(); const end = last + ms
  const tick = now => { gaps.push(now - last); last = now; now < end ? requestAnimationFrame(tick) : done(gaps) }
  requestAnimationFrame(tick)
})"""

errors = []
with sync_playwright() as pw:
    headed = '--headed' in sys.argv
    browser = pw.chromium.launch(executable_path=browser_path, headless=not headed,
                                 args=([] if headed else ['--headless=new']) +
                                 ['--autoplay-policy=no-user-gesture-required', '--window-size=1600,900'])
    page = browser.new_page(viewport={'width': 1600, 'height': 900})
    page.on('pageerror', lambda error: errors.append(str(error)[:200]))
    page.goto(url, wait_until='load', timeout=120000)
    page.wait_for_timeout(2500)
    report = {'label': label, 'url': url, 'at_load': page.evaluate(STATE)}
    page.screenshot(path=str(folder / f'{label}-1-at-load.png'))
    if click_start and page.locator('#startStage').count():
        page.click('#startStage')
        page.wait_for_timeout(4000)
        report['after_start_click'] = page.evaluate(STATE)
    page.click('#play')
    page.wait_for_timeout(1500)
    gaps = page.evaluate(FRAMES, seconds * 1000)
    gaps.sort()
    report['after_play'] = page.evaluate(STATE)
    report['frames'] = {'count': len(gaps), 'seconds': seconds,
                        'median_ms': round(gaps[len(gaps) // 2], 1),
                        'p95_ms': round(gaps[int(len(gaps) * 0.95)], 1), 'worst_ms': round(gaps[-1], 1),
                        'note': 'gaps between browser animation frames while the song plays'}
    page.screenshot(path=str(folder / f'{label}-2-playing.png'))
    report['page_errors'] = errors
    browser.close()
print(json.dumps(report, indent=1))
