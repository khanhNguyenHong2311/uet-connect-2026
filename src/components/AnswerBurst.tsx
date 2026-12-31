import { Sparkle } from 'lucide-react'
import type { CSSProperties } from 'react'

const stars = [
  [-35, -23, -40], [-20, -36, 36], [0, -45, 70], [25, -34, -54],
  [36, -19, 50], [37, 5, 98], [20, 21, -60], [-29, 12, -94],
] as const
const flecks = [[-15, -11, -20], [11, -17, 38], [19, 4, 46], [-13, 11, -58]] as const

export function AnswerBurst({ correct }: { correct: boolean }) {
  return (
    <span className={`answer-burst ${correct ? 'burst-correct' : 'burst-wrong'}`} aria-hidden="true">
      {(correct ? stars : flecks).map(([x, y, turn], index) => (
        <span key={x} style={{ '--dx': `${x}px`, '--dy': `${y}px`, '--turn': `${turn}deg` } as CSSProperties}>
          {correct && index % 2 === 0 ? <Sparkle size={13} fill="currentColor" /> : <i />}
        </span>
      ))}
    </span>
  )
}
