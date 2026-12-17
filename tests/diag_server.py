"""Local server for one diagnosis: serves docs/ like serve.py, plus /diag.html and POST /log.

/diag.html is docs/recovery.html with a recorder added in memory (no file is written to docs/). The recorder
reports pointer and click events, changes of the song list and camera menu with the code that caused them,
page errors, and what lies under the pointer. Everything goes to the file named in the first argument.
Local only: binds 127.0.0.1.
"""
import json
import sys
import time
from pathlib import Path

from aiohttp import web

docs = Path(__file__).resolve().parents[1] / 'docs'
log_path = Path(sys.argv[1])

RECORDER = r"""<script>
(() => {
  const send = (kind, data) => navigator.sendBeacon('/log', JSON.stringify({kind, t: Math.round(performance.now()), ...data}))
  const name = e => !e ? null : (e.id || e.tagName) + (e.className && typeof e.className === 'string' ? '.' + e.className : '')
  const under = (x, y) => document.elementsFromPoint(x, y).slice(0, 6).map(e => name(e) + '[' + getComputedStyle(e).pointerEvents + ']')
  send('start', {ua: navigator.userAgent, dpr: devicePixelRatio, inner: innerWidth + 'x' + innerHeight,
    outer: outerWidth + 'x' + outerHeight, brave: !!navigator.brave, touch: navigator.maxTouchPoints})
  for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'click', 'mousedown', 'mouseup', 'keydown', 'contextmenu'])
    window.addEventListener(type, e => send(type, {target: name(e.target), x: Math.round(e.clientX), y: Math.round(e.clientY),
      pointerType: e.pointerType, button: e.button, key: e.key, trusted: e.isTrusted, prevented: e.defaultPrevented,
      under: e.clientX === undefined ? null : under(e.clientX, e.clientY), body: document.body.className,
      list: typeof songs182 !== 'undefined' ? !songs182.hidden : null}), true)
  for (const type of ['click', 'pointerdown'])
    window.addEventListener(type, e => send(type + '-reached-bubble', {target: name(e.target), stopped: e.cancelBubble,
      path: e.composedPath().slice(0, 5).map(n => n === window ? 'window' : n === document ? 'document' : name(n)),
      disabled: e.composedPath().filter(n => n.disabled).map(name), inert: !!e.target.closest?.('[inert]')}), false)
  window.addEventListener('error', e => send('error', {message: e.message, where: (e.filename || '').slice(-30) + ':' + e.lineno}))
  window.addEventListener('unhandledrejection', e => send('rejection', {message: String(e.reason).slice(0, 200)}))
  addEventListener('load', () => {
    for (const id of ['songs182', 'panel', 'deck', 'desk']) {
      const node = document.getElementById(id)
      if (!node) { send('missing', {id}); continue }
      new MutationObserver(() => send('toggled', {id, open: !node.hidden})).observe(node, {attributes: true, attributeFilter: ['hidden']})
    }
    const picker = document.getElementById('trackPicker')
    const atLoad = {play: document.getElementById('play'), trackPicker: picker, footer: document.querySelector('footer')}
    window.addEventListener('click', e => {
      const path = e.composedPath()
      send('identity', {
        playInPathIsLoadNode: path.includes(atLoad.play), pickerInPathIsLoadNode: path.includes(atLoad.trackPicker),
        footerInPathIsLoadNode: path.includes(atLoad.footer),
        playNodesNow: document.querySelectorAll('#play').length, pickerNodesNow: document.querySelectorAll('#trackPicker').length,
        footersNow: document.querySelectorAll('footer').length,
        loadPlayStillInPage: atLoad.play.isConnected, loadPickerStillInPage: atLoad.trackPicker.isConnected,
        loadPlayHasHandler: typeof atLoad.play.onclick === 'function',
        clickedPlayHasHandler: typeof (path.find(n => n.id === 'play') || {}).onclick,
        clickedPickerHasHandler: typeof (path.find(n => n.id === 'trackPicker') || {}).onclick,
        pageVarPlayIsLoadNode: typeof play !== 'undefined' && play === atLoad.play})
    }, true)
    new MutationObserver(records => send('page-rebuilt', {changes: records.slice(0, 8).map(r => ({in: name(r.target),
      added: [...r.addedNodes].map(name).slice(0, 4), removed: [...r.removedNodes].map(name).slice(0, 4)}))}))
      .observe(document.body, {childList: true, subtree: false})
    new MutationObserver(records => send('footer-rebuilt', {changes: records.slice(0, 8).map(r => ({in: name(r.target),
      added: [...r.addedNodes].map(name).slice(0, 4), removed: [...r.removedNodes].map(name).slice(0, 4)}))}))
      .observe(atLoad.footer, {childList: true, subtree: true})
    const original = picker.onclick
    send('wired', {pickerHasHandler: typeof original === 'function', cameraHasHandler: typeof document.getElementById('camera')?.onclick === 'function',
      scripts: document.scripts.length, foreign: [...document.querySelectorAll('body > *')].filter(e => !e.id && !['SCRIPT', 'STYLE', 'CANVAS', 'HEADER', 'FOOTER'].includes(e.tagName)).map(name).slice(0, 12)})
    picker.onclick = function (event) { send('picker-handler-ran', {listBefore: !songs182.hidden}); const result = original.call(this, event); send('picker-handler-done', {listAfter: !songs182.hidden}); return result }
    for (const method of ['toggle', 'play', 'pause', 'stop', 'select', 'seek']) {
      const inner = transport[method]
      transport[method] = function (...args) { send('transport.' + method, {state: status19.dataset.state, paused: music.paused,
        from: (new Error().stack || '').split('\n').slice(2, 5).map(line => line.trim().slice(0, 90))}); return inner.apply(this, args) }
    }
    for (const event of ['play', 'pause', 'playing', 'ended', 'waiting', 'error', 'emptied', 'seeked'])
      music.addEventListener(event, () => send('media.' + event, {pos: Math.round(music.currentTime * 10) / 10, ready: music.readyState}))
    const wrapper = picker.onclick
    setInterval(() => { if (picker.onclick !== wrapper) send('picker-onclick-was-replaced', {}) }, 2000)
    setInterval(() => send('beat', {paused: music.paused, pos: Math.round(music.currentTime), state: status19.dataset.state, list: !songs182.hidden, body: document.body.className}), 5000)
  })
})()
</script>"""


async def diag(request):
    page = (docs / 'recovery.html').read_text(encoding='utf8')
    return web.Response(text=page.replace('</html>', RECORDER + '</html>'), content_type='text/html',
                        headers={'Cache-Control': 'no-store'})


async def log(request):
    record = json.loads(await request.text())
    record['wall'] = time.strftime('%H:%M:%S')
    with log_path.open('a', encoding='utf8') as out:
        out.write(json.dumps(record) + '\n')
    return web.Response(status=204)


app = web.Application()
app.router.add_get('/diag.html', diag)
app.router.add_post('/log', log)
app.router.add_static('/', docs)
web.run_app(app, host='127.0.0.1', port=3910)
