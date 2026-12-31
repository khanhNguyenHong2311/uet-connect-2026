import { ArrowUpRight, CalendarDays, MapPin, RotateCcw, Share2, Snowflake } from 'lucide-react'
import { useState } from 'react'
import { Atmosphere } from '../components/Atmosphere'
import { Masthead } from '../components/Masthead'
import { assets } from '../data/assets'
import { eventConfig } from '../data/eventConfig'
import { useSceneFocus } from '../hooks/useSceneFocus'
import '../styles/reveal.css'

interface Props {
  muted: boolean
  onToggleSound: () => void
  onReplay: () => void
}

export function RevealScene({ muted, onToggleSound, onReplay }: Props) {
  const [shareMessage, setShareMessage] = useState('')
  const [manualLink, setManualLink] = useState(false)
  const url = window.location.href
  useSceneFocus('#reveal-title')

  async function share() {
    setShareMessage('')
    setManualLink(false)
    try {
      if (navigator.share) {
        await navigator.share({ title: 'BYTE — Hành trình tìm lại hơi ấm', url })
        return
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareMessage('Đã sao chép liên kết.')
    } catch {
      setManualLink(true)
      setShareMessage('Chọn và sao chép liên kết bên dưới.')
    }
  }

  return (
    <section className={`reveal-scene ${eventConfig.keyVisual ? 'official-visual' : ''}`}>
      <div className="reveal-landscape" style={{ backgroundImage: `url(${eventConfig.keyVisual ?? assets.trail})` }} aria-hidden="true" />
      <div className="reveal-tint" aria-hidden="true" />
      {!eventConfig.keyVisual && <div className="aurora" aria-hidden="true" />}
      <Atmosphere kind="embers" />
      <Masthead muted={muted} onToggleSound={onToggleSound} />

      <div className="reveal-content">
        {eventConfig.organizerLogo
          ? <img className="organizer-logo" src={eventConfig.organizerLogo} alt={eventConfig.organizerLogoAlt} />
          : <span className="reveal-symbol" aria-hidden="true"><Snowflake size={33} strokeWidth={1.25} /></span>}
        <span className="eyebrow">Hẹn gặp bạn tại hội trại</span>
        <h1 id="reveal-title" tabIndex={-1}>{eventConfig.name}<em>.</em></h1>
        <p className="reveal-message">Bắc Cực đã đủ lạnh rồi.<br />Còn thiếu bạn để nơi này ấm lên.</p>
        {(eventConfig.date || eventConfig.venue) && (
          <div className="event-details">
            {eventConfig.date && <span><CalendarDays size={17} aria-hidden="true" /> {eventConfig.date}</span>}
            {eventConfig.venue && <span><MapPin size={17} aria-hidden="true" /> {eventConfig.venue}</span>}
          </div>
        )}
        {eventConfig.registrationUrl
          ? <a className="light-button registration" href={eventConfig.registrationUrl}>Đăng ký tham gia <ArrowUpRight size={18} aria-hidden="true" /></a>
          : <p className="registration-status">Thông tin đăng ký sẽ được cập nhật.</p>}
        <div className="reveal-actions">
          <button type="button" className="light-button" onClick={() => void share()}><Share2 size={17} aria-hidden="true" /> Chia sẻ</button>
          <button type="button" className="pill-button" onClick={onReplay}><RotateCcw size={17} aria-hidden="true" /> Chơi lại</button>
        </div>
        <div className="share-result">
          <span role="status">{shareMessage}</span>
          {manualLink && <input aria-label="Liên kết để chia sẻ" readOnly value={url} onFocus={(event) => event.currentTarget.select()} />}
        </div>
      </div>
    </section>
  )
}
