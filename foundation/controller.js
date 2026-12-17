// Only this component issues transport commands. An attempt number also
// invalidates pending play promises on pause without invalidating the song.
class PlaybackController {
  #media
  #playlist
  #engine
  #view
  #attempt = 0
  #intent = 'pause'
  #state = 'loading'
  #problem = ''
  #stage
  #live = ''
  #guide = false

  constructor(media, playlist, view) {
    this.#media = media
    this.#playlist = playlist
    this.#view = view
    this.#engine = new AudioEngine(media, (op, error) => this.report(op, error))
    for (const type of ['play','playing','waiting','pause','ended','error','canplay',
      'seeking','seeked','durationchange','loadedmetadata','volumechange']) {
      media.addEventListener(type, () => this.#observe(type))
    }
    media.addEventListener('timeupdate', () => view.progress(media))
    view.bind(this, media)
    this.#load(playlist.current, false)
  }

  get current() { return this.#playlist.current }
  get usesTrackAnalysis() { return this.current.key !== 'solar' }
  get output() { return this.#engine.output }
  read(bins) { this.#engine.read(bins) }

  mount(stage) {
    this.#stage = stage
    this.#notifyStage()
    this.#render()
  }

  #notifyStage() {
    const track = this.current
    if (!this.#stage) return
    try {
      this.#stage.select(track)
      if (!this.#media.paused && this.#media.readyState >= 3) this.#stage.analyse(track)
    } catch (error) { this.report('Stage selection', error) }
  }

  report(operation, error) {
    this.#problem = operation + ' · ' + (error.name || 'Error') + ' · ' + error.message
    this.#render()
  }

  #render() {
    this.#view.render(this.#media, {
      state: this.#state, intent: this.#intent, track: this.current,
      context: this.#engine.state, problem: this.#problem,
      label: this.#live || (this.#guide ? 'Vocal sync' : this.current.label)
    })
  }

  #observe(event) {
    const m = this.#media
    if (event === 'error' && m.error) {
      this.#state = 'error'
      this.#intent = 'pause'
      this.report('Audio '+m.error.code, m.error)
      return
    }
    if (event === 'ended' && m.ended) {
      const next = this.#playlist.advance()
      if (next) return this.#load(next, true)
      this.#stage?.end()
      this.#intent = 'pause'
      this.#state = 'ended'
    } else if (event === 'pause' && m.paused && !m.ended && this.#state !== 'error') {
      if (this.#intent === 'play') ++this.#attempt
      this.#intent = 'pause'
      if (this.#state !== 'stopped' && this.#state !== 'loading') this.#state = 'paused'
    } else if (!m.paused && !m.error) {
      if (event === 'play') {
        this.#intent = 'play'
        this.#stage?.leaveLive()
        this.#engine.unlock()
      }
      if (m.seeking || event === 'waiting' || m.readyState < 3) this.#state = 'buffering'
      else if (event === 'playing' || event === 'seeked') this.#state = 'playing'
      if (event === 'playing') this.#stage?.analyse(this.current)
    } else if (event === 'canplay' && this.#state === 'loading') this.#state = 'ready'
    this.#render()
  }

  select(key) { this.#load(this.#playlist.select(key), true) }
  upload(files, autoplay = true) {
    if (files.length) this.#load(this.#playlist.upload(files), autoplay)
  }

  #load(track, autoplay) {
    ++this.#attempt
    this.#stage?.leaveLive()
    this.#media.pause()
    this.#engine.detach()
    this.#intent = 'pause'
    this.#state = 'loading'
    this.#problem = ''
    this.#guide = false
    this.#media.src = track.src
    this.#render()
    if (autoplay) this.play()
    this.#notifyStage()
  }

  async play() {
    const m = this.#media
    const attempt = ++this.#attempt
    this.#stage?.leaveLive()
    this.#intent = 'play'
    this.#state = 'starting'
    this.#render()
    try {
      if (m.error) m.load()
      if (m.ended) m.currentTime = 0
      this.#engine.unlock()
      await m.play()
    } catch (error) {
      if (attempt !== this.#attempt) return
      this.#state = 'error'
      this.#intent = 'pause'
      this.report('Play', error)
    }
  }

  pause() {
    ++this.#attempt
    this.#intent = 'pause'
    this.#media.pause()
    this.#state = 'paused'
    this.#render()
  }

  stop() {
    this.pause()
    this.seek(0)
    this.#state = 'stopped'
    this.#render()
  }

  toggle() {
    if (this.#media.paused || this.#media.ended) this.play()
    else this.pause()
  }

  seek(seconds) {
    if (Number.isFinite(this.#media.duration))
      this.#media.currentTime = Math.max(0, Math.min(seconds, this.#media.duration))
  }

  volume(value) { this.#media.volume = value; this.#media.muted = false }
  mute() { this.#media.muted = !this.#media.muted }
  live(label) { this.#live = label; this.#render() }
  guide(active) { this.#guide = active; this.#render() }
}
