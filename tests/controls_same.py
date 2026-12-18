"""Do the controls do the same thing in two builds?

For every control in the list: fresh page, open the Studio desk if the control is inside it, click (or move, for
sliders and choices) the control once, then record which elements with an id are hidden, every aria-expanded /
aria-pressed value and the text of the status lines. Two builds must record the same for every control.
File pickers are not clicked (they open a system dialog).

Limit, found 2026-12-18 with three buttons disconnected on purpose: a control whose effect does not show in those
recorded things (it changes a pose, starts something inside, opens a system dialog) looks the same connected or
dead. So the test also uses no control at all, with the desk open and closed, and counts for how many controls the
page then looks different. Only those are judged; the RECORD line says how many.

Usage: python tests/controls_same.py <url A> <url B>      exit 0 same, 1 different
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

browser_path = os.getenv('BROWSER') or r'C:\Program Files\Google\Chrome\Application\chrome.exe'
CONTROLS = ['awaken', 'castNow', 'chooseMix', 'chooseVoice', 'clear15', 'clearStems', 'closeDesk', 'detach', 'jawGain',
            'lipCam', 'lyrics', 'mic', 'midi', 'open15', 'pairPlay', 'project', 'recSave', 'recStop', 'record', 'rest15',
            'share', 'start15', 'stopCam', 'studioBtn', 'useStem', 'voiceShift', 'earlier', 'later', 'zeroShift',
            'camera', 'liveCam']
USE = """id => { const node = document.getElementById(id)
  if (id === '(nothing, desk open)') { document.getElementById('studioBtn').click(); return 'nothing' }
  if (id === '(nothing)') return 'nothing'
  if (!node) return 'absent'
  if (node.closest('#desk') && document.getElementById('desk').hidden) document.getElementById('studioBtn').click()
  if (node.type === 'file') return 'file picker, not used'
  if (node.tagName === 'INPUT' && node.type === 'range') { node.value = (Number(node.min) + Number(node.max)) / 2 + 1; node.dispatchEvent(new Event('input', {bubbles: true})); return 'moved' }
  if (node.tagName === 'INPUT' && node.type === 'checkbox') { node.click(); return 'ticked' }
  if (node.tagName === 'SELECT' || node.tagName === 'TEXTAREA' || node.tagName === 'INPUT') { node.dispatchEvent(new Event('input', {bubbles: true})); node.dispatchEvent(new Event('change', {bubbles: true})); return 'changed' }
  node.click(); return 'clicked' }"""
SEEN = """() => JSON.stringify({
  hidden: [...document.querySelectorAll('[id]')].filter(e => e.hidden).map(e => e.id).sort(),
  aria: [...document.querySelectorAll('[aria-expanded],[aria-pressed]')].map(e => (e.id || e.dataset.song || e.dataset.mode || e.tagName) + '=' + (e.getAttribute('aria-expanded') ?? e.getAttribute('aria-pressed'))).sort(),
  text: ['msg', 'status15', 'read15', 'cal15', 'crowdStatus', 'deckNote'].map(id => id + ':' + (document.getElementById(id)?.textContent ?? '(absent)').replace(/[0-9.]+/g, '#')),
  disabled: [...document.querySelectorAll('button[id],input[id],select[id]')].filter(e => e.disabled).map(e => e.id).sort()})"""


def record(browser, url):
    results = {}
    for control in CONTROLS + ['(nothing)', '(nothing, desk open)']:
        context = browser.new_context(viewport={'width': 1280, 'height': 720})
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)[:120]))
        page.goto(url)
        page.wait_for_function("typeof renderer !== 'undefined' && art.naturalWidth > 0", timeout=60000)
        page.wait_for_timeout(600)
        how = page.evaluate(USE, control)
        page.wait_for_timeout(900)
        results[control] = {'how': how, 'seen': json.loads(page.evaluate(SEEN)), 'errors': errors}
        context.close()
    return results


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=browser_path, headless=True)
    first, second = record(browser, sys.argv[1]), record(browser, sys.argv[2])
    browser.close()
different = [c for c in CONTROLS if first[c] != second[c]]
used = [c for c in CONTROLS if first[c]['how'] not in ('absent', 'file picker, not used')]
idle = [first['(nothing)']['seen'], first['(nothing, desk open)']['seen']]
judged = [c for c in used if first[c]['seen'] not in idle]
for control in different:
    for key in ('how', 'errors'):
        if first[control][key] != second[control][key]:
            print(f'DIFFERENT {control} {key}: {first[control][key]} | {second[control][key]}')
    for key, value in first[control]['seen'].items():
        if value != second[control]['seen'][key]:
            print(f'DIFFERENT {control} {key}: only A {sorted(set(value) - set(second[control]["seen"][key]))[:6]} | only B {sorted(set(second[control]["seen"][key]) - set(value))[:6]}')
print('no visible effect in this test, so not judged:', ', '.join(c for c in used if c not in judged) or '(none)')
print(f"RECORD: controls={len(CONTROLS)} used={len(used)} judged={len(judged)} different={len(different)} page-errors A/B="
      f"{sum(len(first[c]['errors']) for c in CONTROLS)}/{sum(len(second[c]['errors']) for c in CONTROLS)}")
sys.exit(1 if different else 0)
