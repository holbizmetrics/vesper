"""Hit-test the actual controls after automatic hiding."""
import os
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER') or shutil.which('chromium'),
                                 args=['--disable-webgl'])
    page = browser.new_page()
    page.goto(sys.argv[1], timeout=90000)
    page.click('#play')
    page.mouse.move(300, 300)
    for button in ['play', 'trackPicker']:
        page.wait_for_function('document.body.classList.contains("quiet")')
        assert page.evaluate("""id=>{
            const button=document.getElementById(id)
            const rect=button.getBoundingClientRect()
            return button.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))
        }""", button), button
        page.click('#'+button)
        if button == 'play':
            page.wait_for_function('music.paused')
            page.click('#play')
            page.mouse.move(300, 300)
        else:
            page.click('#songs182 [data-song=acid]')
            page.wait_for_function('music.duration>320 && !music.paused')
    browser.close()
    print('Idle controls passed')
