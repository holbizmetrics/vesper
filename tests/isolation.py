"""Regression for a usable player even when stage startup fails."""
import os
import sys
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER') or shutil.which('chromium'),
                                 args=['--enable-unsafe-swiftshader'])
    for width, height in [(3200,1698), (390,844)]:
        page = browser.new_page(viewport=dict(width=width,height=height),
                                ignore_https_errors=bool(os.getenv('TEST_PROXY')))
        page.add_init_script("""const originalContext=HTMLCanvasElement.prototype.getContext
            HTMLCanvasElement.prototype.getContext=function(type,...args){
              if(type.includes('webgl')) throw Error('Stage failure test')
              return originalContext.call(this,type,...args)
            }""")
        page.goto(sys.argv[1])
        page.set_default_timeout(12000)
        assert page.locator('#deck [data-song]:visible').count()==3
        assert page.evaluate("typeof THREE==='undefined'")
        page.click('#deck [data-song=moment]')
        page.wait_for_function('music.currentTime>.2 && music.duration>273 && music.duration<274')
        page.click('#forward')
        page.wait_for_function('music.currentTime>10')
        page.click('#back')
        page.wait_for_function('music.currentTime<5')
        page.click('#startStage')
        page.wait_for_function('document.body.dataset.stage==="failed"')
        page.click('#deck [data-song=acid]')
        page.wait_for_function('music.currentTime>.2 && music.duration>320')
        page.click('#play')
        page.wait_for_function('music.paused')
        page.click('#play')
        page.wait_for_function('!music.paused && music.currentTime>.7')
        print(width,'stage failure, visible tracks, jumps, resume passed')
        page.close()
    browser.close()
