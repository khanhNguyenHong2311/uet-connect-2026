import { ArrowLeft, ArrowRight, Expand, Sparkles, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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

const photoRatio = (photo: MemoryPhoto) => photo.ratio ?? 1.5

function arrangePhotos(photos: MemoryPhoto[]) {
  const landscape = photos.filter((photo) => photoRatio(photo) >= 1)
  const portraits = photos.filter((photo) => photoRatio(photo) < 1)
  const columns = portraits.length === 0 ? [landscape.slice(0, 2), landscape.slice(2)]
    : portraits.length === 1 ? [landscape.slice(0, 1), landscape.slice(1), portraits]
      : [landscape, ...portraits.map((photo) => [photo])]
  return columns.filter((column) => column.length)
}

export function MemoriesScene({ muted, onToggleSound, onEnd }: Props) {
  const [index, setIndex] = useState(0)
  const [photoIndex, setPhotoIndex] = useState<number | null>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const chapter = memories[index]
  const columns = chapter.layout === 'feature'
    ? [chapter.photos.slice(0, 1), chapter.photos.slice(1)]
    : arrangePhotos(chapter.photos)
  const galleryPhotos = columns.flat()
  const photo = photoIndex === null ? null : galleryPhotos[photoIndex]
  const isLast = index === memories.length - 1
  useSceneFocus('#memory-title', index)

  useLayoutEffect(() => { window.scrollTo(0, 0) }, [index])

  useEffect(() => {
    if (photo && !dialog.current?.open) dialog.current?.showModal()
  }, [photo])

  function changeChapter(direction: number) {
    setIndex((current) => Math.min(memories.length - 1, Math.max(0, current + direction)))
  }

  function changePhoto(direction: number) {
    setPhotoIndex((current) => current === null ? current
      : Math.min(chapter.photos.length - 1, Math.max(0, current + direction)))
  }

  return (
    <section className={`memories-scene memory-${chapter.theme}`} aria-label="Ký ức UET Connect">
      <div className="memory-landscape" style={{ backgroundImage: `url(${assets.trail})` }} aria-hidden="true" />
      <div className="memory-tint" aria-hidden="true" />
      <div className="aurora" aria-hidden="true" />
      <Atmosphere kind="embers" />
      <Masthead muted={muted} onToggleSound={onToggleSound} />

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
            <span className="eyebrow"><Sparkles size={15} aria-hidden="true" /> Ký ức {index + 1} / {memories.length}</span>
            <h1 id="memory-title" tabIndex={-1}>{chapter.title}<em>.</em></h1>
            <p>{chapter.description}</p>
          </div>
          <div className="memory-gallery" data-layout={chapter.layout}>
            {columns.map((column) => (
              <div className="memory-column" key={column[0].src} style={{
                flexGrow: 1 / column.reduce((height, item) => height + 1 / photoRatio(item), 0),
              }}>
                {column.map((item) => (
                  <button type="button" className={`memory-photo${photoRatio(item) < 1 ? ' memory-portrait' : ''}`} key={item.src}
                    aria-label={`Xem ảnh: ${item.alt}`} onClick={(event) => {
                      opener.current = event.currentTarget
                      setPhotoIndex(galleryPhotos.indexOf(item))
                    }}>
                    <span className="photo-tape" aria-hidden="true" />
                    <img src={item.src} alt="" />
                    <span className="photo-caption"><strong>{item.label}</strong><span>{item.year} <Expand size={14} aria-hidden="true" /></span></span>
                  </button>
                ))}
              </div>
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

      <dialog ref={dialog} className="photo-dialog" aria-label="Ảnh kỷ niệm" onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          changePhoto(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }} onClose={() => {
        setPhotoIndex(null)
        opener.current?.focus()
      }} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}>
        {photo && photoIndex !== null && (
          <figure>
            <button type="button" className="icon-button close-photo" aria-label="Đóng ảnh" autoFocus onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>
            <img src={photo.src} alt={photo.alt} />
            <figcaption>{photo.alt} <span>UET Connect {photo.year}</span></figcaption>
            <div className="photo-controls">
              <button type="button" className="icon-button" aria-label="Ảnh trước" disabled={photoIndex === 0} onClick={() => changePhoto(-1)}><ArrowLeft size={16} aria-hidden="true" /></button>
              <span>{photoIndex + 1} / {chapter.photos.length}</span>
              <button type="button" className="icon-button" aria-label="Ảnh tiếp theo" disabled={photoIndex === chapter.photos.length - 1} onClick={() => changePhoto(1)}><ArrowRight size={16} aria-hidden="true" /></button>
            </div>
          </figure>
        )}
      </dialog>
    </section>
  )
}
