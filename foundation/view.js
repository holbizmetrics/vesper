class PlaybackView {
  #last = ''
  #stageReady = false
  #started = false
  #dismiss

  bind(controller, media) {
    media.controls = true
    media.preload = 'auto'
    media.volume = Number(vol.value)
    $('audio18').append(media)
    play.onclick = () => controller.toggle()
    $('resume19').onclick = () => controller.play()
    $('stop19').onclick = () => controller.stop()
    seek.oninput = () => controller.seek(Number(seek.value) * media.duration)
    vol.oninput = () => controller.volume(Number(vol.value))
    $('mute').onclick = () => controller.mute()
    $('load').onclick = () => $('file').click()
    $('file').onchange = e => {
      controller.upload(e.target.files)
      e.target.value = ''
    }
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
    const button = $('trackPicker'), list = $('songs182')
    function open(value) {
      list.hidden = !value
      button.setAttribute('aria-expanded', String(value))
      wake()
      if (value) list.querySelector('[aria-pressed=true]')?.focus()
    }
    button.onclick = () => open(list.hidden)
    document.addEventListener('pointerdown', e => {
      if (!list.hidden && !list.contains(e.target) && !button.contains(e.target)) open(false)
    })
    document.addEventListener('keydown', e => {
      if (list.hidden) return
      if (e.key === 'Escape') { open(false); button.focus() }
      if (['ArrowDown','ArrowUp'].includes(e.key)) {
        e.preventDefault()
        const items = [...list.children]
        items[(items.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : 2)) % 3].focus()
      }
    })
    for (const item of document.querySelectorAll('[data-song]')) {
      item.onclick = () => {
        open(false)
        if (list.contains(item)) button.focus({preventScroll:true})
        controller.select(item.dataset.song)
      }
    }
  }

  progress(media) {
    const duration = Number.isFinite(media.duration) ? media.duration : 0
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
    play.setAttribute('aria-label', idle ? 'Play' : 'Pause')
    $('resume19').hidden = !(state === 'paused' && media.currentTime > 0)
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
    vol.value = media.volume
    range(vol)
    $('waves').setAttribute('d', media.muted || !media.volume ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8M19 5q7 7 0 14')
    this.progress(media)
  }
}
