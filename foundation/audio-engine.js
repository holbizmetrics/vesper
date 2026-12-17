// In browsers with media capture the player stays on the native output.
// The analyser listens to a copy. Only the fallback Web Audio path drives
// speakers, so attaching a recorder never doubles the sound.
class AudioEngine {
  #context
  #meter
  #output
  #stream
  #source
  #report
  #element

  constructor(element, report) {
    this.#element = element
    this.#report = report
    element.addEventListener('playing', () => this.#tap())
    element.addEventListener('volumechange', () => this.#syncVolume())
  }

  get output() { return this.#output }
  get state() { return this.#context?.state ?? 'native' }

  read(bins) {
    if (this.#meter && this.state === 'running') this.#meter.getByteFrequencyData(bins)
    else bins.fill(0)
  }

  unlock() {
    try {
      if (!this.#context) this.#open()
      if (this.state !== 'running') {
        this.#context.resume().catch(error => this.#report('Resume audio analysis', error))
      }
    } catch (error) { this.#report('Audio analysis', error) }
  }

  #open() {
    const context = new AudioContext()
    this.#context = context
    this.#meter = context.createAnalyser()
    this.#meter.smoothingTimeConstant = .62
    this.#output = context.createGain()
    this.#meter.connect(this.#output)
    if (!this.#element.captureStream) {
      context.createMediaElementSource(this.#element).connect(this.#meter)
      this.#output.connect(context.destination)
    } else {
      // Keep the analyser graph active without sending a second copy.
      const sink = context.createGain()
      sink.gain.value = 0
      this.#output.connect(sink).connect(context.destination)
    }
    this.#syncVolume()
  }

  #syncVolume() {
    if (this.#output && this.#element.captureStream)
      this.#output.gain.value = this.#element.muted ? 0 : this.#element.volume
  }

  detach() {
    this.#source?.disconnect()
    this.#source = null
    if (this.#stream) {
      this.#stream.onaddtrack = null
      for (const track of this.#stream.getTracks()) track.stop()
      this.#stream = null
    }
  }

  #tap() {
    if (!this.#meter || !this.#element.captureStream) return
    if (this.#stream?.getAudioTracks().some(t => t.readyState === 'live') && this.#source) return
    try {
      this.detach()
      const stream = this.#element.captureStream()
      this.#stream = stream
      const attach = () => {
        if (this.#stream !== stream || !stream.getAudioTracks().length) return
        try {
          this.#source?.disconnect()
          this.#source = this.#context.createMediaStreamSource(stream)
          this.#source.connect(this.#meter)
        } catch (error) { this.#report('Audio input', error) }
      }
      stream.onaddtrack = attach
      attach()
    } catch (error) { this.#report('Audio capture', error) }
  }
}
