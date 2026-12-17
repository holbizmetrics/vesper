"""Hold the first draw until after a play request on a cold launch."""
import os
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER') or shutil.which('chromium'),
                                 args=['--disable-webgl'])
    for early in [True, False]:
        page = browser.new_page()
        page.add_init_script("""{
            const request = window.requestAnimationFrame.bind(window)
            window.requestAnimationFrame = fn => fn.name === 'frame' ? 0 : request(fn)
        }""")
        page.goto(sys.argv[1], timeout=90000)
        page.evaluate('art.decode()')
        page.wait_for_function('music.readyState >= 3', polling=50)
        assert page.text_content('#arrivalText') == 'Awakening Vesper'
        if early:
            page.click('#play')
            page.wait_for_function('music.currentTime > .2', polling=50)
        page.evaluate('frame(100)')
        if not early:
            assert page.text_content('#arrivalText') == 'Ready to play'
            page.click('#play')
        page.wait_for_function('!music.paused && arrival19.classList.contains("gone")', polling=50)
        page.close()
    browser.close()
    print('Early play and ready prompt passed')
