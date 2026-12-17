"""Fault injection against the web release. Pass the V18.2 URL to compare."""
import os
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("BROWSER") or shutil.which("chromium"),
                                 args=['--disable-webgl'])
    page = browser.new_page()
    page.set_default_timeout(12000)
    page.add_init_script("""window.AudioContext=class {
        constructor(){throw new DOMException('Test unavailable','NotSupportedError')}
    }""")
    page.goto(sys.argv[1], timeout=90000)
    page.click('#play')
    page.wait_for_function('music.currentTime > .3')
    page.click('#play')
    page.wait_for_function('music.paused')
    page.click('#play')
    page.wait_for_function('music.currentTime > .8')
    print('Diagnostics:', page.locator('#status19').count(), page.inner_text('#msg'))
    assert page.locator('#status19').count() and 'NotSupportedError' in page.text_content('#status19')
    page = browser.new_page()
    page.set_default_timeout(14000)
    page.route('**/acid-reactor.mp3', lambda route: route.abort())
    page.goto(sys.argv[1], timeout=90000)

    def select(key):
        page.click('#trackPicker')
        page.click(f'#songs182 [data-song={key}]')

    select('acid')
    page.wait_for_function('document.querySelector("#status19").dataset.state==="error"')
    select('solar')
    page.wait_for_function('music.currentTime>.2 && !music.paused')
    page.unroute('**/acid-reactor.mp3')
    page.route('**/*.mp3', lambda route: route.abort() if route.request.resource_type=='fetch'
               else route.continue_())
    select('acid')
    page.wait_for_function('music.duration>320 && music.currentTime>.3 && !music.paused')
    page.wait_for_function('document.querySelector("#status19").textContent.includes("Analysis")')
    print('Missing track recovery and analysis isolation passed')
    browser.close()
