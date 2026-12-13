// Short rising resonances, generated locally. No samples or network requests.
export function makePop(rate, compact = false) {
  const duration = compact ? 0.079 : 0.115
  const samples = new Float32Array(Math.round(rate * duration))
  let phase = 0
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    const u = i / (samples.length - 1)
    const pitch = (compact ? 540 : 428) + (compact ? 355 : 495) * (1 - Math.exp(-3.25 * u))
    phase += (2 * Math.PI * pitch) / rate
    const attack = Math.min(1, t / 0.002)
    const release = (1 - u) ** 2 * (1 + 2 * u)
    const body = Math.sin(phase) + 0.16 * Math.sin(phase * 3.01) * Math.exp(-45 * t)
    const tap = 0.28 * Math.sin(phase * 1.62) * Math.exp(-195 * t)
    samples[i] = (compact ? 0.105 : 0.13) * attack * release * (body + tap)
  }
  return samples
}

let context
const buffers = new Map()

export function playPop(compact = false) {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return
  try {
    // Only initialise audio inside a user gesture, including the first tap on iOS.
    if (!context || context.state === 'closed') {
      context = new Audio({ latencyHint: 'interactive' })
      buffers.clear()
    }
    if (context.state !== 'running') context.resume().catch(() => {})
    if (!buffers.has(compact)) {
      const samples = makePop(context.sampleRate, compact)
      const buffer = context.createBuffer(1, samples.length, context.sampleRate)
      buffer.getChannelData(0).set(samples)
      buffers.set(compact, buffer)
    }
    const voice = context.createBufferSource()
    voice.buffer = buffers.get(compact)
    voice.connect(context.destination)
    voice.start()
  } catch {
    // Browsers can restrict audio. Controls must still work.
  }
}

export function connectButtons() {
  const control = (event) => event.target.closest?.(
    'button:enabled, nav a[href], input[type="checkbox"]:enabled:not([data-sound-toggle])',
  )
  let down = null
  function press(event) {
    down = null
    if (event.pointerType !== 'mouse' || !event.isPrimary || event.button !== 0) return
    down = control(event)
    if (down) playPop(down.matches('input'))
  }
  function activate(event) {
    const element = control(event)
    // A mouse press has already sounded. Touch, keyboard, labels and assistive
    // technologies use the activation event, so swiping never triggers a note.
    const handled = element === down && event.detail > 0
    down = null
    if (element && !handled) playPop(element.matches('input'))
  }
  document.addEventListener('pointerdown', press, true)
  document.addEventListener('click', activate, true)
  return () => {
    document.removeEventListener('pointerdown', press, true)
    document.removeEventListener('click', activate, true)
  }
}
