import { Snowflake, Volume2, VolumeX } from 'lucide-react'
import type { ReactNode } from 'react'

interface Props {
  muted: boolean
  onToggleSound: () => void
  children?: ReactNode
}

export function Masthead({ muted, onToggleSound, children }: Props) {
  return (
    <header className="masthead">
      <div className="wordmark" aria-label="BYTE, UET Connect">
        <span className="wordmark-symbol"><Snowflake size={21} strokeWidth={1.65} aria-hidden="true" /></span>
        <span><strong>BYTE<span>.</span></strong><small>UET CONNECT</small></span>
      </div>
      <div className="scene-controls">
        <button className="icon-button" type="button" onClick={onToggleSound} aria-pressed={!muted} aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}>
          {muted ? <VolumeX size={19} aria-hidden="true" /> : <Volume2 size={19} aria-hidden="true" />}
        </button>
        {children}
      </div>
    </header>
  )
}
