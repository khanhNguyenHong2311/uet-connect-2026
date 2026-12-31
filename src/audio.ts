type Effect = 'correct' | 'miss' | 'step' | 'ice' | 'wood' | 'transition'

// Shaped noise supplies foley and ambience between the supplied video clips.
const profiles = {
  step: [850, 0.13, 0.22],
  ice: [2500, 0.13, 0.13], wood: [470, 0.08, 0.16], transition: [1450, 0.38, 0.16],
} satisfies Record<Exclude<Effect, 'correct' | 'miss'>, [number, number, number]>

export class AudioManager {
  private context: AudioContext | undefined
  private master: GainNode | undefined
  private noise: AudioBuffer | undefined
  private ambience: { source: AudioBufferSourceNode; gain: GainNode } | undefined
  private ambienceMode: 'wind' | 'fire' | null = null
  private muted = true

  setMuted(muted: boolean) {
    const changed = this.muted !== muted
    this.muted = muted
    if (!muted) this.start()
    if (this.context && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.65, this.context.currentTime, 0.04)
    }
    if (changed) this.syncAmbience()
  }

  private start() {
    if (!window.AudioContext) return
    if (!this.context) {
      this.context = new AudioContext()
      this.master = this.context.createGain()
      this.master.gain.value = 0
      this.master.connect(this.context.destination)
      this.noise = this.context.createBuffer(1, this.context.sampleRate * 2, this.context.sampleRate)
      const samples = this.noise.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    }
    if (this.context.state === 'suspended') void this.context.resume().catch(() => {})
  }

  setAmbience(mode: 'wind' | 'fire' | null) {
    if (this.ambienceMode === mode) return
    this.ambienceMode = mode
    this.syncAmbience()
  }

  private syncAmbience() {
    if (this.ambience && this.context) {
      const now = this.context.currentTime
      const { source, gain } = this.ambience
      gain.gain.setTargetAtTime(0, now, .06)
      source.stop(now + .24)
    }
    this.ambience = undefined
    const mode = this.ambienceMode
    if (!mode || this.muted || !this.context || !this.noise || !this.master) return
    const source = this.context.createBufferSource()
    source.buffer = this.noise
    source.loop = true
    source.playbackRate.value = mode === 'wind' ? 0.6 : 1
    const filter = this.context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = mode === 'wind' ? 170 : 420
    const gain = this.context.createGain()
    gain.gain.value = 0
    gain.gain.setTargetAtTime(mode === 'wind' ? 0.1 : 0.075, this.context.currentTime, .075)
    source.connect(filter).connect(gain).connect(this.master)
    source.start()
    this.ambience = { source, gain }
  }

  play(effect: Effect) {
    if (this.muted || document.hidden || !this.context || !this.noise || !this.master) return
    if (effect === 'correct' || effect === 'miss') {
      this.playAnswer(effect === 'correct', this.context, this.master)
      return
    }
    const [frequency, duration, volume] = profiles[effect]
    const time = this.context.currentTime
    const source = this.context.createBufferSource()
    source.buffer = this.noise
    const filter = this.context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    const gain = this.context.createGain()
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(volume, time + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration)
    source.connect(filter).connect(gain).connect(this.master)
    source.start(time, Math.random(), duration)
  }

  private playAnswer(correct: boolean, context: AudioContext, output: GainNode) {
    const time = context.currentTime
    const tones = correct
      ? [{ pitch: 740, end: 740, delay: 0, length: 0.14 }, { pitch: 1110, end: 1110, delay: 0.095, length: 0.21 }]
      : [{ pitch: 305, end: 230, delay: 0, length: 0.105 }, { pitch: 220, end: 145, delay: 0.084, length: 0.16 }]

    for (const { pitch, end, delay, length } of tones) {
      const start = time + delay
      const oscillator = context.createOscillator()
      oscillator.type = correct ? 'sine' : 'triangle'
      oscillator.frequency.setValueAtTime(pitch, start)
      oscillator.frequency.exponentialRampToValueAtTime(end, start + length)
      const envelope = context.createGain()
      envelope.gain.setValueAtTime(0.001, start)
      envelope.gain.exponentialRampToValueAtTime(correct ? 0.22 : 0.17, start + 0.012)
      envelope.gain.exponentialRampToValueAtTime(0.001, start + length)
      oscillator.connect(envelope).connect(output)
      oscillator.start(start)
      oscillator.stop(start + length)
    }
  }

  dispose() {
    this.setAmbience(null)
    if (this.context) void this.context.close().catch(() => {})
  }
}
