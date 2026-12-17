// The player owns the song. Starting, freezing or losing graphics never
// changes that element, its position or the upload queue.
function showDeck(visible) {
  $('deck').hidden = !visible
  $('deckToggle').setAttribute('aria-expanded', String(visible))
  wake()
}

function bindDeck() {
  $('deckToggle').onclick = () => showDeck($('deck').hidden)
  $('deckClose').onclick = () => showDeck(false)
  $('showPlayer').onclick = () => { openDesk(false); showDeck(true) }
  $('back').onclick = () => transport.seek(music.currentTime - 10)
  $('forward').onclick = () => transport.seek(music.currentTime + 10)
  $('halt').onclick = () => transport.stop()
  $('rewind').onclick = () => transport.seek(0)
  const update = () => {
    const state = $('status19').dataset.state
    const available = Number.isFinite(music.duration)
    for (const id of ['back','forward','rewind']) $(id).disabled = !available
    $('trackNote').textContent = state === 'error'
      ? 'Could not play this file. Retry or choose another song.'
      : transport.current.title + ' · ' + state
  }
  new MutationObserver(update).observe($('status19'),{attributes:true})
  update()
  showDeck(true)
}

class StageGate {
  #state = 'idle'
  #slow = 0
  #next
  #pending = false
  #hold = false
  #gap = 0

  constructor() {
    $('startStage').onclick = () => this.toggle()
    document.addEventListener('pointerdown', e => {
      if (e.target.closest('footer,#deck,header')) this.#hold = true
    }, true)
    for (const event of ['pointerup','pointercancel','blur'])
      window.addEventListener(event, () => { this.#hold = false }, true)
    window.addEventListener('error', e => {
      if (this.#state === 'starting' && e.message) this.#fail(e.error || Error(e.message))
    })
  }

  #set(state, label, note) {
    this.#state = document.body.dataset.stage = state
    $('startStage').textContent = label
    $('startStage').disabled = ['starting','failed'].includes(state)
    $('deckNote').textContent = note
  }

  #fail(error) {
    this.#set('failed','3D unavailable','Audio controls remain available. Reload to retry the stage.')
    $('cover191').hidden = false
    showDeck(true)
    transport.report('Graphics',error)
  }

  toggle() {
    if (this.#state === 'idle') {
      this.#set('starting','Preparing stage…','Music continues while graphics load.')
      requestAnimationFrame(() => setTimeout(() => this.#start(),0))
    } else if (this.#state === 'ready') {
      this.#set('paused','Resume stage','Stage paused. Playback is independent.')
    } else if (this.#state === 'paused') {
      this.#slow = 0
      $('cover191').hidden = true
      this.#set('ready','Pause stage','Close the player for the full view.')
      this.request(this.#next)
    }
  }

  #start() {
    const source = $('stageSource').content
    for (const inert of source.querySelectorAll('script')) {
      if (this.#state !== 'starting') return
      const script = document.createElement('script')
      for (const attr of inert.attributes) script.setAttribute(attr.name,attr.value)
      script.textContent = inert.textContent
      document.body.append(script)
    }
  }

  request(draw) {
    this.#next = draw
    if (this.#state === 'starting') {
      this.#set('ready','Pause stage','Close the player for the full view.')
      $('cover191').hidden = true
    }
    // Frame requests made within draw only register the next callback.
    if (this.#pending || this.#state !== 'ready') return
    this.#pending = true
    const tick = ms => {
      if (this.#state !== 'ready') { this.#pending = false; return }
      if (this.#hold) { requestAnimationFrame(tick); return }
      const start = performance.now()
      try { this.#next(ms) }
      catch (error) { this.#fail(error); return }
      const cost = performance.now() - start
      // Allow shader warmup. Lower resolution before suspending repeated stalls.
      if (cost > 100 && renderer.domElement.width > 768) {
        renderer.setSize(768,432,false)
      }
      this.#slow = cost > 180 ? this.#slow+1 : 0
      if (this.#slow >= 3) {
        this.#pending = false
        $('cover191').hidden = false
        this.#set('paused','Retry stage','Rendering was slow. The stage paused to keep controls responsive.')
        showDeck(true)
        return
      }
      this.#gap = cost > 45 ? 60 : 0
      if (this.#gap) setTimeout(() => requestAnimationFrame(tick),this.#gap)
      else requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
}
bindDeck()
const stageGate = new StageGate()
