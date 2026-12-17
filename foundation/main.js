const $ = id => document.getElementById(id)
const stage = $('stage'), ctx = stage.getContext('2d', {alpha:false})
const play = $('play'), vol = $('volume'), seek = $('seek'), desk = $('desk')
const pi = Math.PI, {sin, cos, random} = Math
const bins = new Uint8Array(1024)
let timer, toast, low = matchMedia('(prefers-reduced-motion: reduce)').matches
const clock = v => Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
function range(el) { el.style.setProperty('--v', 100*el.value+'%') }
function say(message) {
  $('msg').hidden = false
  $('msg').textContent = message
  clearTimeout(toast)
  toast = setTimeout(() => $('msg').hidden = true, 3800)
}
function wake() {
  document.body.classList.remove('quiet')
  clearTimeout(timer)
  if (!music.paused && desk.hidden) timer = setTimeout(() => {
    if (!music.paused && desk.hidden && $('songs182').hidden && !document.querySelector('footer:hover,header:hover'))
      document.body.classList.add('quiet')
  }, 3200)
}
const music = new Audio()
const view19 = new PlaybackView()
const transport = new PlaybackController(music, new Playlist({
  solar:{src:demoURL, title:'Solar Eclipse II · 2.1', label:'01 / 03'},
  acid:{src:acidURL, title:'Solar Eclipse II — Acid Reactor', label:'02 / 03'},
  moment:{src:secondSource, title:'This Is the Moment — Techno Overdrive', label:'03 / 03'}
}), view19)
window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') wake() })
document.querySelector('footer').addEventListener('pointerdown', wake, true)
document.addEventListener('focusin', wake)
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake() })
window.addEventListener('keydown', e => {
  if (e.target.matches('input,button,select,textarea,summary,a,audio') || e.repeat) return
  if (e.code === 'Space') { e.preventDefault(); transport.toggle() }
  if (e.key === 'f') $('full').click()
  if (e.key === 'm') transport.mute()
})
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch (error) { say('Fullscreen unavailable · '+error.name) }
}
$('fx').setAttribute('aria-pressed',low)
onControl('click', 'fx', () => {
  low = !low
  $('fx').setAttribute('aria-pressed',low)
  say(low ? 'Reduced effects' : 'Full effects')
})
$('save').onclick = () => {
  if (location.protocol !== 'file:') {
    location.href = 'https://raw.githubusercontent.com/holbizmetrics/vesper/main/downloads/Vesper-V19.zip'
    return
  }
  const link = document.createElement('a')
  link.download = 'Vesper-V19.html'
  link.href = location.href.split('#')[0]
  link.click()
}
window.addEventListener('error', event => {
  if (!event.message) return
  view19.painted()
  transport.report('Stage', event.error || new Error(event.message))
})
