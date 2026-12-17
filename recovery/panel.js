// The player panel is a second way to reach the transport. It never starts, pauses, resizes or delays the stage.
// Rule it keeps: the panel is closed unless the visitor opened it, or the 3D stage could not start.
class PlayerPanel {
  #panel
  #toggle
  #transport
  #media

  constructor({panel, toggleBefore, transport, media, status}) {
    this.#panel = panel
    this.#transport = transport
    this.#media = media
    this.#toggle = document.createElement('button')
    this.#toggle.id = 'deckToggle'
    this.#toggle.textContent = 'Player'
    this.#toggle.setAttribute('aria-controls', panel.id)
    toggleBefore.before(this.#toggle)
    this.#toggle.onclick = () => this.show(panel.hidden)
    panel.querySelector('#deckClose').onclick = () => this.show(false)
    panel.querySelector('#back').onclick = () => transport.seek(media.currentTime - 10)
    panel.querySelector('#forward').onclick = () => transport.seek(media.currentTime + 10)
    panel.querySelector('#rewind').onclick = () => transport.seek(0)
    panel.querySelector('#halt').onclick = () => transport.stop()
    document.addEventListener('keydown', event => { if (event.key === 'Escape') this.show(false) })
    new MutationObserver(() => this.#describe(status)).observe(status, {attributes: true})
    this.#describe(status)
    this.show(false)
  }

  show(visible) {
    this.#panel.hidden = !visible
    this.#toggle.setAttribute('aria-expanded', String(visible))
  }

  // The only caller that opens the panel without a click.
  stageUnavailable(reason) {
    const note = this.#panel.querySelector('#deckNote')
    note.textContent = '3D stage unavailable (' + reason + '). Audio controls still work.'
    note.hidden = false
    this.show(true)
  }

  #describe(status) {
    const state = status.dataset.state
    const seekable = Number.isFinite(this.#media.duration)
    for (const id of ['back', 'forward', 'rewind']) this.#panel.querySelector('#' + id).disabled = !seekable
    this.#panel.querySelector('#trackNote').textContent = state === 'error'
      ? 'Could not play this file. Retry or choose another song.'
      : this.#transport.current.title + ' · ' + state
  }
}

const playerPanel = new PlayerPanel({panel: $('deck'), toggleBefore: $('classic'), transport, media: music,
                                     status: $('status19')})
// This script element runs even when the stage script above it threw, so both failure shapes are visible here.
if (typeof renderer === 'undefined') playerPanel.stageUnavailable('the stage did not load')
else if (!renderer.isWebGLRenderer) playerPanel.stageUnavailable('WebGL is off')
