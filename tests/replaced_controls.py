"""Do the stage controls survive when something replaces their nodes?

A browser extension that rewrites page content replaces buttons with copies that have no handlers (found
2026-12-17 in the footer; Astra found the same for the Studio desk on 2026-12-18). This test does that
replacement on purpose (innerHTML written back onto the desk, the header and the camera menu) and then uses
the controls with real clicks.

Usage: python tests/replaced_controls.py <page url>      exit 0 all steps pass, 1 otherwise
"""
import os
import sys

from playwright.sync_api import sync_playwright

browser_path = os.getenv('BROWSER') or r'C:\Program Files\Google\Chrome\Application\chrome.exe'
REPLACE = "id => { const box = id === 'desk' ? document.getElementById('desk') : document.getElementById(id).parentElement; box.innerHTML = box.innerHTML }"
hidden = lambda page, element: page.evaluate(f"document.getElementById('{element}').hidden")
steps, failed = [], 0


def step(name, passed):
    global failed
    failed += 0 if passed else 1
    steps.append(('PASS ' if passed else 'FAIL ') + name)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=browser_path, headless=True)
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)[:160]))
    page.goto(sys.argv[1])
    page.wait_for_function("typeof renderer !== 'undefined' && art.naturalWidth > 0", timeout=60000)
    page.wait_for_timeout(1000)
    page.click('#studioBtn'); step('untouched page: Studio button opens the desk', not hidden(page, 'desk'))
    page.click('#closeDesk'); step('untouched page: close button closes the desk', hidden(page, 'desk'))
    page.click('#studioBtn')
    page.evaluate(REPLACE, 'desk')
    page.click('#closeDesk', timeout=5000); step('desk nodes replaced: close button closes the desk', hidden(page, 'desk'))
    page.evaluate(REPLACE, 'studioBtn')
    page.click('#studioBtn', timeout=5000); step('header nodes replaced: Studio button opens the desk', not hidden(page, 'desk'))
    page.click('#closeDesk', timeout=5000); step('header nodes replaced: close button still closes it', hidden(page, 'desk'))
    page.click('#camera', timeout=5000); step('header nodes replaced: camera button opens its menu', not hidden(page, 'panel'))
    page.click('#camera', timeout=5000); step('header nodes replaced: camera button closes its menu', hidden(page, 'panel'))
    step('no page errors', not errors)
    browser.close()
for line in steps:
    print(line)
for error in errors[:3]:
    print('   page error:', error)
print(f'RECORD: steps={len(steps)} failed={failed}')
sys.exit(1 if failed else 0)
