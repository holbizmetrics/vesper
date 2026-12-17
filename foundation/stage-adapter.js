// The legacy stage consumes the song clock. Background work may publish
// only for the selection that started it, including on repeat selections.
function connectStage() {
  let analysis
  return {
    leaveLive: stopLive,
    end() { if (movie) stopTake() },
    select(track) {
      $('local18').checked = false
      $('localRow18').hidden = track.key !== 'local'
      $('showNote').textContent = track.key === 'local'
        ? 'Use show timing only for a matching copy of track 02. Other songs can use Estimate vocals or a vocal guide.'
        : 'Track 02 · Timed gestures, speech and lighting. Turn off for standard audio response.'
      resetGuide(track.file || (track.key === 'solar' ? null : {name:track.title+'.mp3'}))
      ritual.reset()
      glass.scan(track.file)
    },
    async analyse(track) {
      if (analysis === track || track.file || track.key === 'solar') return
      analysis = track
      try {
        const response = await fetch(track.src, {signal:track.signal})
        if (!response.ok) throw new Error('HTTP '+response.status)
        const data = await response.blob()
        if (!track.signal.aborted) await glass.scan(data)
      } catch (error) {
        if (!track.signal.aborted) transport.report('Analysis · using live levels', error)
      }
    }
  }
}
