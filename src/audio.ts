type Effect = 'correct' | 'miss' | 'step' | 'ice' | 'wood' | 'transition'

// Shaped noise supplies foley and ambience between the supplied video clips.
const profiles = {
  correct: [2900, 0.09, 0.14], miss: [250, 0.13, 0.11], step: [850, 0.13, 0.14],
  ice: [2500, 0.13, 0.13], wood: [470, 0.08, 0.16], transition: [1450, 0.38, 0.16],
} satisfies Record<Effect, [number, number, number]>

export class AudioManager {
  private context: AudioContext | undefined
  private master: GainNode | undefined
  private noise: AudioBuffer | undefined
  private ambience: AudioBufferSourceNode | undefined
  private muted = true

  setMuted(muted: boolean) {
    this.muted = muted
    if (!muted) this.start()
    if (this.context && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.65, this.context.currentTime, 0.04)
    }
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
    this.ambience?.stop()
    this.ambience = undefined
    if (!mode || this.muted || !this.context || !this.noise || !this.master) return
    const source = this.context.createBufferSource()
    source.buffer = this.noise
    source.loop = true
    source.playbackRate.value = mode === 'wind' ? 0.6 : 1
    const filter = this.context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = mode === 'wind' ? 170 : 420
    const gain = this.context.createGain()
    gain.gain.value = mode === 'wind' ? 0.1 : 0.075
    source.connect(filter).connect(gain).connect(this.master)
    source.start()
    this.ambience = source
  }

  play(effect: Effect) {
    if (this.muted || document.hidden || !this.context || !this.noise || !this.master) return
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

  dispose() {
    this.setAmbience(null)
    if (this.context) void this.context.close().catch(() => {})
  }
}
