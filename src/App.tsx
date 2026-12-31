import { useCallback, useEffect, useRef, useState } from 'react'
import { AudioManager } from './audio'
import { assets } from './data/assets'
import { useMediaQuery } from './hooks/useMediaQuery'
import { MemoriesScene } from './scenes/MemoriesScene'
import { QuizScene } from './scenes/QuizScene'
import { RevealScene } from './scenes/RevealScene'
import { VideoScene } from './scenes/VideoScene'

const nextScene = { intro: 'quiz', quiz: 'twist', twist: 'memories', memories: 'reveal', reveal: 'intro' } as const
type Scene = keyof typeof nextScene
type Transition = 'blink' | 'spark'

export function App() {
  const [scene, setScene] = useState<Scene>('intro')
  const [veil, setVeil] = useState<Transition | null>(null)
  const [soundChoice, setSoundChoice] = useState<boolean | null>(null)
  const muted = soundChoice ?? scene !== 'quiz'
  const [tabHidden, setTabHidden] = useState(document.hidden)
  const [audio] = useState(() => new AudioManager())
  const timers = useRef<number[]>([])
  const transitioning = useRef(false)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')

  useEffect(() => {
    const updateVisibility = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      document.removeEventListener('visibilitychange', updateVisibility)
      timers.current.forEach(window.clearTimeout)
      audio.dispose()
    }
  }, [audio])

  useEffect(() => {
    if (scene !== 'intro') return
    const preload = window.setTimeout(() => {
      for (const url of [assets.trail, assets.byte, assets.byteStride, assets.goal]) {
        const image = new Image()
        image.src = url
      }
    }, 400)
    return () => window.clearTimeout(preload)
  }, [scene])

  const advance = useCallback(() => {
    if (transitioning.current) return
    if (reduced) {
      setScene(nextScene[scene])
      return
    }
    transitioning.current = true
    const style = scene === 'quiz' || scene === 'twist' ? 'spark' : 'blink'
    setVeil(style)
    if (scene === 'quiz') audio.play('transition')
    timers.current = [
      window.setTimeout(() => setScene(nextScene[scene]), 225),
      window.setTimeout(() => {
        setVeil(null)
        transitioning.current = false
        timers.current = []
      }, 480),
    ]
  }, [scene, reduced, audio])

  const onToggleSound = useCallback(() => {
    audio.setMuted(!muted)
    setSoundChoice(!muted)
  }, [audio, muted])

  const sound = { muted, onToggleSound }

  return (
    <main className={`experience ${tabHidden ? 'tab-hidden' : ''}`} data-scene={scene}>
      {(scene === 'intro' || scene === 'twist') && <VideoScene key={scene} scene={scene} onEnd={advance} {...sound} />}
      {scene === 'quiz' && <QuizScene audio={audio} onEnd={advance} {...sound} />}
      {scene === 'memories' && <MemoriesScene onEnd={advance} {...sound} />}
      {scene === 'reveal' && <RevealScene onReplay={advance} {...sound} />}
      {veil && <div className={`scene-veil veil-${veil}`} aria-hidden="true" />}
    </main>
  )
}
