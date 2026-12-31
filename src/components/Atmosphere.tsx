import type { CSSProperties } from 'react'

type ParticleStyle = CSSProperties & Record<`--${string}`, string | number>

export function Atmosphere({ kind = 'snow' }: { kind?: 'snow' | 'embers' }) {
  const count = kind === 'snow' ? 30 : 20
  return (
    <div className={`atmosphere ${kind}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const style: ParticleStyle = {
          '--x': `${(i * 37.17 + 5) % 100}%`, '--y': `${(i * 16.13) % 100}%`,
          '--size': `${2 + (i % 5) * 0.8}px`, '--period': `${7 + (i % 7) * 1.8}s`,
          '--delay': `${-(i * 1.41)}s`, '--alpha': 0.25 + (i % 5) * 0.12,
        }
        return <i key={i} style={style} />
      })}
    </div>
  )
}
