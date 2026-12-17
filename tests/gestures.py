"""Use the real footer, including a held pointer drag, on the published build."""
import os
from pathlib import Path
import shutil
import sys
from time import monotonic
from playwright.sync_api import sync_playwright

def drag(start, target):
    box = page.locator('#seek').bounding_box()
    y = box['y'] + box['height']/2
    def x(fraction):
        return box['x'] + 5 + (box['width'] - 10)*fraction
    page.mouse.move(x(start), y)
    page.mouse.down()
    page.mouse.move(x(target), y, steps=5)
    page.wait_for_timeout(400)
    page.mouse.up()
    page.wait_for_function('!music.seeking', polling=50)
    actual = page.evaluate('music.currentTime/music.duration')
    print('Drag', target, 'measured', round(actual, 3))
    assert abs(actual-target) < .035

def press(selector):
    start = monotonic()
    page.locator(selector).click()
    print(selector, round(monotonic()-start, 2), 'seconds')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER') or shutil.which('chromium'),
        args=['--enable-unsafe-swiftshader' if '--gpu' in sys.argv else '--disable-webgl'])
    page = browser.new_page(viewport={'width':3200,'height':1698},device_scale_factor=.64,
                            ignore_https_errors=bool(os.getenv('TEST_PROXY')))
    page.on('pageerror',lambda e: print('ERROR', str(e)[:100]))
    page.set_default_timeout(90000)
    page.goto(sys.argv[1])
    press('#trackPicker .playlist')
    press('#songs182 [data-song=acid]')
    page.wait_for_function('music.duration>320 && music.currentTime>.1')
    press('#play')
    page.wait_for_function('music.paused')
    drag(0, .75)
    drag(.75, .2)
    press('#play')
    page.wait_for_function('!music.paused && music.currentTime>65')
    with page.expect_file_chooser() as chooser:
        press('#load')
    chooser.value.set_files(Path(__file__).resolve().parents[1]/'docs/audio/techno-overdrive-vesper.mp3')
    page.wait_for_function('music.currentSrc.startsWith("blob:") && Math.abs(music.duration-273.56)<1 && music.currentTime>.2 && !music.paused')
    print(page.evaluate('[song.textContent,music.duration]'))
    drag(.1,.65)
    drag(.65,.15)
    browser.close()
