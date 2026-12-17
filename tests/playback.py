"""Exercise real player controls. Serve docs with byte ranges for seeking."""
import argparse
import os
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('--cycles', type=int, default=50)
parser.add_argument('--baseline', action='store_true')
parser.add_argument('--gpu', action='store_true')
args = parser.parse_args()
assets = Path(__file__).resolve().parents[1] / 'docs/audio'
errors = []


def wait(condition):
    page.wait_for_function(condition, polling=60)


def signal():
    # Sample the recording output after gain, not the play icon.
    wait("""() => {
        const node = typeof transport === 'undefined' ? showFX.output() : transport.output
        if (!node || node.context.state !== 'running') return false
        if (!window.probe) {
            window.probe = node.context.createAnalyser()
            node.connect(window.probe)
        }
        const samples = new Float32Array(2048)
        window.probe.getFloatTimeDomainData(samples)
        return !music.paused && Math.max(...samples) > .001
    }""")


def cycle(delay=80):
    page.click('#play')
    wait('music.paused && play.ariaLabel==="Play"')
    position = page.evaluate('music.currentTime')
    page.wait_for_timeout(delay)
    assert abs(page.evaluate('music.currentTime') - position) < .05
    page.click('#play')
    wait(f'!music.paused && music.currentTime>{position + .12}')
    signal()


def select(key, seconds):
    page.click('#trackPicker')
    page.click(f'#songs182 [data-song="{key}"]')
    wait(f'!music.paused && Math.abs(music.duration-{seconds})<1 && music.currentTime>.1')
    assert page.locator(f'#songs182 [data-song="{key}"]').get_attribute('aria-pressed') == 'true'
    signal()


def exercise():
    page.click('#play')
    signal()
    for i in range(args.cycles):
        cycle(3700 if i == 0 else 80)
    print('Resume cycles', args.cycles)
    select('acid', 322)
    page.evaluate('music.currentTime=195')
    wait('!music.seeking && music.currentTime>=195')
    cycle()
    if args.gpu:
        wait('stageClock.stamp>0 && renderer.isWebGLRenderer')
        return
    page.click('#play')
    select('moment', 273.56)
    page.set_viewport_size(dict(width=390, height=844))
    select('solar', 60)
    page.set_viewport_size(dict(width=1150, height=720))
    page.evaluate("""() => {
        for (const id of ['moment','solar','acid'])
            document.querySelector('#songs182 [data-song='+id+']').click()
    }""")
    wait('!music.paused && Math.abs(music.duration-322)<1')
    signal()
    page.set_input_files('#file', [assets/'solar-eclipse-ii-21.mp3', assets/'techno-overdrive-vesper.mp3'])
    wait('music.duration===60 && music.currentTime>.1')
    cycle()
    page.evaluate('music.currentTime=music.duration-.15')
    wait('Math.abs(music.duration-273.56)<1 && !music.paused')
    signal()
    page.evaluate('music.currentTime=music.duration-.15')
    wait('music.ended')
    page.click('#play')
    wait('music.currentTime<4 && !music.paused')
    signal()
    print('Tracks, seek, rapid changes, uploads, queue and replay passed')
    if args.baseline:
        return
    if page.locator('#deck').count() and not page.locator('#studioBtn').is_visible():
        page.click('#halt')
        wait('music.paused && music.currentTime===0')
        page.click('#deck [data-song=solar]')
        signal()
    else:
        page.click('#studioBtn')
        page.click('#transport18 summary')
        page.click('#stop19')
        wait('music.paused && music.currentTime===0')
        page.click('#transport18 [data-song=solar]')
        signal()
        page.keyboard.press('Escape')
    page.evaluate("(typeof transport === 'undefined' ? showFX.output() : transport.output).context.suspend()")
    cycle()
    page.evaluate('music.pause()')
    page.click('#resume19')
    signal()
    wait('document.querySelector("#status19").dataset.state==="playing"')
    print('Stop, selection, suspended context and explicit resume passed')


with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv('BROWSER') or shutil.which('chromium'),
        args=['--enable-unsafe-swiftshader' if args.gpu else '--disable-webgl'])
    page = browser.new_page(viewport=dict(width=940, height=580))
    page.set_default_timeout(90000 if args.gpu else 22000)
    page.on('pageerror', lambda exc: errors.append(str(exc)[:200]))
    page.goto(args.url, timeout=90000)
    try:
        exercise()
    finally:
        print('Browser exceptions', errors)
        browser.close()
    assert not errors
