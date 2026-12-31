import { ArrowRight, Pause, Play, RotateCcw, Snowflake } from 'lucide-react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Masthead } from '../components/Masthead'
import { assets } from '../data/assets'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useSceneFocus } from '../hooks/useSceneFocus'
import '../styles/video.css'

type VideoVariant = 'tall' | 'wide' | 'panoramic'

interface Props {
  scene: 'intro' | 'twist'
  muted: boolean
  onToggleSound: () => void
  onEnd: () => void
}

export function VideoScene({ scene, muted, onToggleSound, onEnd }: Props) {
  const tall = useMediaQuery('(orientation: portrait)')
  const panoramic = useMediaQuery('(min-aspect-ratio: 11/6)')
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  // Choose the closest landscape crop for the twist; leave the intro unchanged.
  const preferredVariant: VideoVariant = tall ? 'tall' : scene === 'twist' && panoramic ? 'panoramic' : 'wide'
  const [variant, setVariant] = useState<VideoVariant>(preferredVariant)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<'loading' | 'playing' | 'paused' | 'blocked' | 'error'>('loading')
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(8)
  const [fallbackStep, setFallbackStep] = useState(0)
  const video = useRef<HTMLVideoElement>(null)
  const resumeTime = useRef(0)
  const wantsPlay = useRef(!reduced)
  const finished = useRef(false)
  const intro = scene === 'intro'
  const introVariant = variant === 'tall' ? 'tall' : 'wide'
  const source = intro ? assets.intro[introVariant] : assets.twist[variant]
  const poster = intro ? assets.introPoster[introVariant] : assets.phone
  const complete = useEffectEvent(onEnd)

  useSceneFocus(intro ? '#intro-title' : '#twist-title')

  useEffect(() => {
    if (status !== 'error' && duration - time > 0.8) setVariant(preferredVariant)
  }, [preferredVariant, duration, time, status])

  useEffect(() => {
    const player = video.current
    if (!player) return
    let active = true
    let failed = false
    let timeout = 0
    const stopTimer = () => window.clearTimeout(timeout)

    const fail = () => {
      failed = true
      stopTimer()
      player.pause()
      setStatus('error')
    }

    const startTimer = () => {
      stopTimer()
      if (!document.hidden && !failed) timeout = window.setTimeout(fail, 12000)
    }

    const onMetadata = () => {
      if (Number.isFinite(player.duration)) setDuration(player.duration)
      if (resumeTime.current > 0) player.currentTime = Math.min(resumeTime.current, player.duration - 0.1)
      if (wantsPlay.current && !document.hidden) {
        void player.play().catch(() => {
          if (!active || player.error) return
          stopTimer()
          setStatus('blocked')
        })
      } else {
        stopTimer()
        setStatus('paused')
      }
    }

    const onPlaying = () => {
      stopTimer()
      if (!failed) setStatus('playing')
    }

    const onPause = () => {
      stopTimer()
      if (!failed && !player.ended && !finished.current) setStatus('paused')
    }

    const onTime = () => setTime(player.currentTime)
    const onEnded = () => {
      if (finished.current) return
      finished.current = true
      complete()
    }

    const onVisibility = () => {
      if (document.hidden) {
        player.pause()
        stopTimer()
      } else if (!failed && wantsPlay.current && !player.ended && !player.error && player.readyState > 0) {
        startTimer()
        void player.play().catch(() => {
          if (!active) return
          stopTimer()
          setStatus('blocked')
        })
      } else if (!failed && player.readyState === 0) {
        startTimer()
      }
    }

    setStatus('loading')
    player.addEventListener('loadedmetadata', onMetadata)
    player.addEventListener('playing', onPlaying)
    player.addEventListener('timeupdate', onTime)
    player.addEventListener('ended', onEnded)
    player.addEventListener('waiting', startTimer)
    player.addEventListener('pause', onPause)
    player.addEventListener('error', fail)
    document.addEventListener('visibilitychange', onVisibility)
    player.src = source
    player.load()
    startTimer()

    return () => {
      active = false
      stopTimer()
      if (player.readyState > 0 && !player.error) resumeTime.current = player.currentTime
      player.removeEventListener('loadedmetadata', onMetadata)
      player.removeEventListener('playing', onPlaying)
      player.removeEventListener('timeupdate', onTime)
      player.removeEventListener('ended', onEnded)
      player.removeEventListener('waiting', startTimer)
      player.removeEventListener('pause', onPause)
      player.removeEventListener('error', fail)
      document.removeEventListener('visibilitychange', onVisibility)
      player.pause()
      player.removeAttribute('src')
      player.load()
    }
  }, [source, attempt])

  useEffect(() => {
    const player = video.current
    if (muted && status === 'blocked' && wantsPlay.current && player) {
      void player.play().catch(() => {})
    }
  }, [muted, status])

  function togglePlayback() {
    const player = video.current
    if (!player) return
    if (!player.paused) {
      wantsPlay.current = false
      player.pause()
      setStatus('paused')
      return
    }
    wantsPlay.current = true
    void player.play().catch(() => {
      if (!player.error && !finished.current) setStatus('blocked')
    })
  }

  function skip() {
    if (finished.current) return
    finished.current = true
    video.current?.pause()
    onEnd()
  }

  function retry() {
    setFallbackStep(0)
    setVariant(preferredVariant)
    wantsPlay.current = true
    setAttempt((value) => value + 1)
  }

  return (
    <section className={`cinematic ${intro ? 'intro' : 'twist'} ${status === 'error' ? 'clip-failed' : ''}`} aria-label={intro ? 'Mở đầu' : 'Chiếc điện thoại'}>
      <div className="video-backdrop" style={{ backgroundImage: `url(${assets.trail})` }} />
      <video ref={video} className="cinematic-video" muted={muted} playsInline preload="auto" poster={poster} aria-label={intro ? 'BYTE tỉnh dậy giữa bão tuyết' : 'Chiếc điện thoại tan thành hạt sáng'} />
      {!intro && <h1 id="twist-title" className="sr-only" tabIndex={-1}>Chiếc điện thoại</h1>}
      {status === 'error' && !intro && <img className="clip-fallback-image" src={fallbackStep ? assets.reaction : assets.phone} alt={fallbackStep ? 'BYTE nhìn hai bàn tay trống rỗng' : 'BYTE vui mừng ôm điện thoại'} />}
      <div className="cinematic-shade" aria-hidden="true" />
      <Masthead muted={muted} onToggleSound={onToggleSound}>
        <button type="button" className="pill-button" onClick={skip}>Bỏ qua <ArrowRight size={15} aria-hidden="true" /></button>
      </Masthead>
      {intro && (
        <div className={`intro-type ${time > 4.9 && status === 'playing' ? 'intro-type-hidden' : ''}`}>
          <div className="eyebrow"><Snowflake size={15} aria-hidden="true" /> Chuyến phiêu lưu Bắc Cực</div>
          <h1 id="intro-title" tabIndex={-1}>Hành trình tìm lại<br /><em>hơi ấm.</em></h1>
        </div>
      )}
      {(status === 'blocked' || (intro && status === 'paused' && !wantsPlay.current)) && (
        <div className="video-message">
          <button type="button" className="light-button" onClick={togglePlayback}><Play size={19} aria-hidden="true" /> {intro ? 'Chạm để bắt đầu' : 'Phát đoạn phim'}</button>
        </div>
      )}
      {status === 'error' && (
        <div className="video-message" role="status">
          {intro ? <p>Đoạn phim chưa tải được.</p> : fallbackStep > 0 && <><strong>404 — iPhone Not Found.</strong><p>Nhưng đã tìm thấy những kỷ niệm vô giá.</p></>}
          <div className="video-message-actions">
            <button type="button" className="pill-button" onClick={retry}><RotateCcw size={16} aria-hidden="true" /> Thử lại</button>
            <button type="button" className="light-button" onClick={() => intro || fallbackStep ? skip() : setFallbackStep(1)}>Tiếp tục <ArrowRight size={17} aria-hidden="true" /></button>
          </div>
        </div>
      )}
      <div className="video-footer">
        <span className="video-label">{intro ? 'Mở đầu' : 'Chiếc điện thoại'}</span>
        {!intro && status !== 'error' && (
          <button type="button" className="icon-button playback" onClick={togglePlayback} aria-label={status === 'playing' ? 'Tạm dừng đoạn phim' : 'Phát đoạn phim'}>
            {status === 'playing' ? <Pause size={18} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
          </button>
        )}
      </div>
    </section>
  )
}
