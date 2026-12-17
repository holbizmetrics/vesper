"""Real 3D startup with deliberately slow frames during music playback."""
import shutil
import sys
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('BROWSER') or shutil.which('chromium'),
                               args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':960,'height':540})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)[:160]))
    page.add_init_script("""const draw=CanvasRenderingContext2D.prototype.drawImage
        CanvasRenderingContext2D.prototype.drawImage=function(image,...args) {
            if (this.canvas.id==='stage' && image===window.artForTest) {
                const t=performance.now()
                while(performance.now()-t<205){}
            }
            return draw.call(this,image,...args)
        }""")
    page.goto(sys.argv[1])
    page.click('#deck [data-song=moment]')
    page.wait_for_function('music.currentTime>.2')
    page.click('#startStage')
    page.wait_for_function('typeof art!=="undefined"',polling=60)
    page.evaluate('window.artForTest=art')
    page.wait_for_function('document.body.dataset.stage==="paused"',polling=60,timeout=45000)
    assert page.evaluate('stageClock.stamp>0 && renderer.isWebGLRenderer && !music.paused && music.duration>273')
    print('Slow stage yielded',page.evaluate('music.currentTime'),errors)
    page.click('#deck [data-song=solar]')
    page.wait_for_function('music.duration===60 && music.currentTime>.1')
    page.click('#forward')
    page.wait_for_function('music.currentTime>10')
    assert not errors
    browser.close()
