// Controls are found by id at the moment of use and handlers live on the document, so replacing a control's
// node (a browser extension rebuilt the footer row 0.13 s after load, 2026-12-17) cannot disconnect it.
function onControl(type, id, handler) {
  document.addEventListener(type, event => {
    const node = event.target.closest?.('#' + id)
    if (node) handler(node, event)
  })
}

// Rule it keeps: a control has one handler per event, found by id at the moment the event happens, so a control
// whose node was replaced keeps working. Same meaning as node.onclick = handler, but the document holds it.
// (Astra, 2026-12-18: after the Studio desk's nodes were replaced, #closeDesk and #studioBtn were dead.)
class ControlBoard {
  #handlers = new Map()      // event type -> Map of control id -> handler

  on(type, id, handler) {
    if (!this.#handlers.has(type)) {
      this.#handlers.set(type, new Map())
      // capture phase: the control's handler runs before listeners further up, as node.onclick did
      document.addEventListener(type, event => this.#deliver(type, event), true)
    }
    this.#handlers.get(type).set(id, handler)      // a second handler for the same control replaces the first
  }

  wired(id) { return [...this.#handlers.values()].some(byId => byId.has(id)) }

  #deliver(type, event) {
    const byId = this.#handlers.get(type)
    for (let node = event.target; node && node !== document; node = node.parentNode) {
      const handler = node.id && byId.get(node.id)
      if (!handler) continue
      if (handler.call(node, event) === false) event.preventDefault()     // what a property handler's `false` did
      if (event.cancelBubble) return
    }
  }
}
const controlBoard = new ControlBoard()

class PlaybackView {
  #last = ''
  #stageReady = false
  #started = false
  #dismiss

  bind(controller, media) {
    media.controls = true
    media.preload = 'auto'
    media.volume = Number($('volume').value)
    $('audio18').append(media)
    onControl('click', 'play', () => controller.toggle())
    onControl('click', 'stop19', () => controller.stop())
    onControl('input', 'seek', node => controller.seek(Number(node.value) * media.duration))
    onControl('input', 'volume', node => controller.volume(Number(node.value)))
    onControl('click', 'mute', () => controller.mute())
    onControl('click', 'load', () => $('file').click())
    onControl('change', 'file', node => {
      controller.upload(node.files)
      node.value = ''
    })
    window.ondragover = e => e.preventDefault()
    window.ondrop = e => { e.preventDefault(); controller.upload(e.dataTransfer.files) }
    this.#menu(controller)
    media.addEventListener('playing', () => {
      this.#started = true
      if (this.#stageReady) this.#hide()
    })
    stage.onclick = () => {
      if (document.body.classList.contains('quiet')) wake()
      else controller.toggle()
    }
  }

  #menu(controller) {
    const button = () => $('trackPicker'), list = () => $('songs182')
    function open(value) {
      list().hidden = !value
      button().setAttribute('aria-expanded', String(value))
      wake()
      if (value) list().querySelector('[aria-pressed=true]')?.focus()
    }
    onControl('click', 'trackPicker', () => open(list().hidden))
    document.addEventListener('pointerdown', e => {
      if (!list().hidden && !e.target.closest?.('#songs182,#trackPicker')) open(false)
    })
    document.addEventListener('keydown', e => {
      if (list().hidden) return
      if (e.key === 'Escape') { open(false); button().focus() }
      if (['ArrowDown','ArrowUp'].includes(e.key)) {
        e.preventDefault()
        const items = [...list().children]
        items[(items.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : 2)) % 3].focus()
      }
    })
    document.addEventListener('click', event => {
      const item = event.target.closest?.('[data-song]')
      if (!item) return
      const inList = !!item.closest('#songs182')
      open(false)
      if (inList) button().focus({preventScroll:true})
      controller.select(item.dataset.song)
    })
  }

  progress(media) {
    const duration = Number.isFinite(media.duration) ? media.duration : 0
    const seek = $('seek')
    seek.value = duration ? media.currentTime / duration : 0
    range(seek)
    $('now').textContent = clock(media.currentTime)
    $('end').textContent = duration ? clock(duration) : '–:––'
    $('position19').textContent = clock(media.currentTime)
  }

  painted() {
    if (this.#stageReady) return
    this.#stageReady = true
    if (this.#started) this.#hide()
    else this.#intro(this.#last)
  }

  #hide() {
    $('arrival19').classList.add('gone')
  }

  #intro(state) {
    const box = $('arrival19')
    clearTimeout(this.#dismiss)
    if (this.#started || ['error','paused','stopped'].includes(state)) return this.#hide()
    box.classList.remove('gone')
    const ready = this.#stageReady && state === 'ready'
    $('arrivalText').textContent = ready ? 'Ready to play' :
      !this.#stageReady ? 'Awakening Vesper' : 'Preparing audio'
    box.classList.toggle('ready', ready)
    if (ready) this.#dismiss = setTimeout(() => this.#hide(), 2200)
  }

  render(media, {state, intent, track, context, problem, label}) {
    const idle = media.paused || media.ended
    const changed = this.#last !== state
    if (changed) {
      this.#last = state
      if (!this.#started) this.#intro(state)
      wake()
    }
    $('shape').setAttribute('d', idle ? 'M6 4L20 12 6 20Z' : 'M6 5h4v14H6ZM15 5h4v14h-4Z')
    $('play').setAttribute('aria-label', idle ? 'Play' : 'Pause')
    $('song').textContent = track.title
    const pending = ['starting','loading','buffering'].includes(state)
    $('kind').textContent = pending ? state+'…' : state === 'error' ? 'Retry play' : label.toUpperCase()
    for (const button of document.querySelectorAll('[data-song]'))
      button.setAttribute('aria-pressed', String(track.key === button.dataset.song))
    $('status19').dataset.state = state
    $('state18').textContent = track.title+' · '+state
    $('detail19').textContent = 'Requested '+intent+' · Audio '+context+' · Buffer '+media.readyState+'/4'
    $('reason19').textContent = problem ? 'Last issue · '+problem : ''
    if (changed && state === 'error') say('Playback interrupted · Press Play to retry or choose another song.')
    const vol = $('volume')
    vol.value = media.volume
    range(vol)
    $('waves').setAttribute('d', media.muted || !media.volume ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8M19 5q7 7 0 14')
    this.progress(media)
  }
}
