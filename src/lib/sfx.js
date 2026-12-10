// Tiny WebAudio blips, no assets. The AudioContext is created lazily on the first user gesture.
let ctx = null
let enabled = true
export const setSoundEnabled = (v) => { enabled = v }

function audio() {
  if (!enabled) return null
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  } catch { return null }
}
function tone(freq, t0, dur, type = 'sine', vol = 0.08) {
  const c = audio()
  if (!c) return
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(c.destination)
  o.start(t); o.stop(t + dur + 0.02)
}

export const sfx = {
  spend() { tone(700, 0, 0.09, 'triangle'); tone(470, 0.07, 0.13, 'triangle') },
  earn() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.2, 'sine', 0.09)) },
  undo() { tone(340, 0, 0.08, 'square', 0.035); tone(270, 0.06, 0.1, 'square', 0.035) },
  nope() { tone(220, 0, 0.12, 'square', 0.03) },
}
