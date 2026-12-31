import { ArrowLeft, ArrowRight, Expand, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Atmosphere } from '../components/Atmosphere'
import { Masthead } from '../components/Masthead'
import { assets } from '../data/assets'
import { memories, type MemoryPhoto } from '../data/memories'
import { useSceneFocus } from '../hooks/useSceneFocus'
import '../styles/memories.css'

interface Props {
  muted: boolean
  onToggleSound: () => void
  onEnd: () => void
}

export function MemoriesScene({ muted, onToggleSound, onEnd }: Props) {
  const [index, setIndex] = useState(0)
  const [photo, setPhoto] = useState<MemoryPhoto | null>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const chapter = memories[index]
  const isLast = index === memories.length - 1
  useSceneFocus('#memory-title', index)

  useEffect(() => {
    if (photo && !dialog.current?.open) dialog.current?.showModal()
  }, [photo])

  function changeChapter(direction: number) {
    setIndex((current) => Math.min(memories.length - 1, Math.max(0, current + direction)))
  }

  return (
    <section className={`memories-scene memory-${chapter.theme}`} aria-label="Ký ức UET Connect">
      <div className="memory-landscape" style={{ backgroundImage: `url(${assets.trail})` }} aria-hidden="true" />
      <div className="memory-tint" aria-hidden="true" />
      <div className="aurora" aria-hidden="true" />
      <Atmosphere kind="embers" />
      <Masthead muted={muted} onToggleSound={onToggleSound}>
        <button type="button" className="pill-button" onClick={onEnd}>Đến lời mời <ArrowRight size={15} aria-hidden="true" /></button>
      </Masthead>

      <div className="memories-content">
        <div className="memory-story" key={chapter.title} onTouchStart={(event) => {
          const touch = event.touches[0]
          touchStart.current = { x: touch.clientX, y: touch.clientY }
        }} onTouchEnd={(event) => {
          const start = touchStart.current
          touchStart.current = null
          if (!start || photo) return
          const touch = event.changedTouches[0]
          const delta = start.x - touch.clientX
          if (Math.abs(delta) > 55 && Math.abs(delta) > Math.abs(start.y - touch.clientY) * 1.35) changeChapter(Math.sign(delta))
        }} onTouchCancel={() => { touchStart.current = null }}>
          <div className="memory-copy">
            <span className="eyebrow"><Sparkles size={15} aria-hidden="true" /> Ký ức {String(index + 1).padStart(2, '0')} / 03</span>
            <h1 id="memory-title" tabIndex={-1}>{chapter.title}<em>.</em></h1>
            <p>{chapter.description}</p>
          </div>
          <div className="photo-fan">
            {chapter.photos.map((item) => (
              <button type="button" className="memory-photo" key={item.src} aria-label={`Xem ảnh: ${item.alt}`} onClick={(event) => {
                opener.current = event.currentTarget
                setPhoto(item)
              }}>
                <span className="photo-tape" aria-hidden="true" />
                <img src={item.src} alt="" style={{ objectPosition: 'position' in item ? item.position : undefined }} />
                <span className="photo-caption">{item.year} <Expand size={14} aria-hidden="true" /></span>
              </button>
            ))}
          </div>
        </div>

        <div className="memory-navigation">
          <button type="button" className="icon-button" disabled={index === 0} aria-label="Ký ức trước" onClick={() => changeChapter(-1)}><ArrowLeft size={19} aria-hidden="true" /></button>
          <div className="memory-pagination" aria-label="Các chương ký ức">
            {memories.map((item, i) => <button type="button" key={item.title} aria-label={item.title} aria-current={i === index ? 'step' : undefined} onClick={() => setIndex(i)}><i /></button>)}
          </div>
          <button type="button" className="dark-button" onClick={() => isLast ? onEnd() : changeChapter(1)}>
            {isLast ? 'Xem lời mời' : 'Ký ức tiếp theo'} <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog ref={dialog} className="photo-dialog" aria-label="Ảnh kỷ niệm" onClose={() => {
        setPhoto(null)
        opener.current?.focus()
      }} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}>
        {photo && (
          <figure>
            <button type="button" className="icon-button close-photo" aria-label="Đóng ảnh" autoFocus onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>
            <img src={photo.src} alt={photo.alt} />
            <figcaption>{photo.alt} <span>UET Connect {photo.year}</span></figcaption>
          </figure>
        )}
      </dialog>
    </section>
  )
}
