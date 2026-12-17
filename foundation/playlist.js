// Each selection owns its file URL and cancellation signal. Equality by
// identity distinguishes two successive plays of the very same URL.
class Playlist {
  #library
  #current
  #remaining = []
  #abort

  constructor(library) {
    this.#library = library
    this.select('solar')
  }

  get current() { return this.#current }

  select(key) {
    const entry = this.#library[key]
    if (!entry) throw new RangeError('Unknown song')
    this.#remaining = []
    return this.#replace({ ...entry, key })
  }

  upload(files) {
    this.#remaining = Array.from(files)
    return this.advance()
  }

  advance() {
    const file = this.#remaining.shift()
    if (!file) return null
    return this.#replace({
      key: 'local', label: 'Local audio', file,
      src: URL.createObjectURL(file), title: file.name.replace(/\.[^.]+$/, '')
    })
  }

  #replace(entry) {
    this.#abort?.abort()
    if (this.#current?.file) URL.revokeObjectURL(this.#current.src)
    this.#abort = new AbortController()
    this.#current = Object.freeze({ ...entry, signal: this.#abort.signal })
    return this.#current
  }
}
