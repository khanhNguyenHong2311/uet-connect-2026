import { ArrowRight, Check, Compass, Flame, X } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { AudioManager } from '../audio'
import { AnswerBurst } from '../components/AnswerBurst'
import { Atmosphere } from '../components/Atmosphere'
import { Masthead } from '../components/Masthead'
import { assets } from '../data/assets'
import { goal, legs } from '../data/checkpoints'
import { questions } from '../data/questions'
import { moveAlongLeg, useJourneyCamera } from '../hooks/useJourneyCamera'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useSceneFocus } from '../hooks/useSceneFocus'
import '../styles/quiz.css'

interface Props {
  muted: boolean
  onToggleSound: () => void
  onEnd: () => void
  audio: AudioManager
}

export function QuizScene({ muted, onToggleSound, onEnd, audio }: Props) {
  const [completed, setCompleted] = useState(0)
  const [correct, setCorrect] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number | null>(null)
  const [misses, setMisses] = useState(0)
  const [shake, setShake] = useState(0)
  const locked = useRef(false)
  const cancelMove = useRef<(() => void) | undefined>(undefined)
  const frame = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const character = useRef<HTMLDivElement>(null)
  const shadow = useRef<HTMLDivElement>(null)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const paint = useJourneyCamera(frame, world, character, shadow)
  const arrived = completed === questions.length
  const question = questions[Math.min(completed, questions.length - 1)]
  const leg = legs[completed]

  useSceneFocus(arrived ? '#arrival-title' : '#quiz-question', completed)

  useLayoutEffect(() => { locked.current = false }, [completed])
  useEffect(() => () => cancelMove.current?.(), [])
  useEffect(() => {
    if (!arrived) return
    const timeout = window.setTimeout(onEnd, reduced ? 850 : 1850)
    return () => window.clearTimeout(timeout)
  }, [arrived, onEnd, reduced])

  useEffect(() => {
    const updateSound = () => audio.setAmbience(muted || document.hidden ? null : arrived ? 'fire' : 'wind')
    updateSound()
    document.addEventListener('visibilitychange', updateSound)
    return () => {
      document.removeEventListener('visibilitychange', updateSound)
      audio.setAmbience(null)
    }
  }, [audio, muted, arrived])

  const answer = useCallback((index: number) => {
    if (locked.current || arrived || index >= question.choices.length) return
    audio.setMuted(muted)
    if (index !== question.correctIndex) {
      setWrong(index)
      setMisses((value) => value + 1)
      setShake((value) => value + 1)
      audio.play('miss')
      return
    }

    locked.current = true
    setCorrect(index)
    setWrong(null)
    audio.play('correct')
    cancelMove.current = moveAlongLeg(completed, reduced, {
      paint,
      step: () => audio.play(completed === 2 ? 'ice' : completed === 3 ? 'wood' : 'step'),
      finish: () => {
        setCompleted(completed + 1)
        if (completed + 1 < questions.length) setCorrect(null)
        setMisses(0)
        cancelMove.current?.()
        cancelMove.current = undefined
      },
    })
  }, [arrived, completed, paint, question, reduced, audio, muted])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
      if (/^[1-4]$/.test(event.key)) answer(Number(event.key) - 1)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [answer])

  const feedback = correct !== null ? question.success : wrong !== null ? question.miss : 'Trả lời đúng để BYTE tiến lên.'

  return (
    <section className={`quiz-scene ${arrived ? 'at-goal' : ''}`}>
      <div className="journey-frame" ref={frame} data-testid="journey-frame">
        <div className="journey-world" ref={world}>
          <img className="trail-art" src={assets.trail} alt="" draggable={false} />
          <div className="fire-aura" style={{ left: `${goal[0]}%`, top: `${goal[1]}%` }} aria-hidden="true" />
          <div className="goal-item" style={{ left: `${goal[0]}%`, top: `${goal[1]}%` }}>
            <img src={assets.goal} alt="Điện thoại cạnh đống lửa" draggable={false} />
            {arrived && <button type="button" className="goal-hit" tabIndex={-1} onClick={onEnd} aria-label="Nhặt điện thoại cạnh đống lửa" />}
          </div>
          <div className="byte-shadow" ref={shadow} />
          <div className="byte-anchor" ref={character} data-testid="byte-anchor" role="img" aria-label="Gấu trắng BYTE đeo khăn đỏ và balo bo mạch">
            <div key={shake} className={shake ? 'byte-shiver' : undefined}>
              <div className="byte-stride" style={{ backgroundImage: `url(${assets.byteStride})` }} />
              <img className="byte-idle" src={assets.byteIdle} alt="" draggable={false} />
            </div>
          </div>
        </div>
        <div className="journey-mist" aria-hidden="true" />
        <Atmosphere />
        <div className="journey-fade" aria-hidden="true" />
        <Masthead muted={muted} onToggleSound={onToggleSound} />
        <div className="journey-caption">
          <span className="eyebrow"><Compass size={16} aria-hidden="true" /> Bắc Cực</span>
          <p>Đường qua thung lũng</p>
        </div>
      </div>

      <div className="quiz-panel">
        <div className="quiz-content">
          <div className="quiz-meta">
            <span className="eyebrow">{arrived ? 'Hoàn thành' : `Câu ${String(completed + 1).padStart(2, '0')} / ${String(questions.length).padStart(2, '0')}`}</span>
            <span className="leg-name">{arrived ? 'Đốm lửa' : leg.name}</span>
          </div>
          <div className="leg-progress" role="progressbar" aria-label="Số chặng đã vượt" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={completed}>
            {legs.map(({ name }, index) => <i key={name} className={index < completed ? 'done' : index === completed ? 'current' : ''} />)}
          </div>
          <div className="quiz-body">
            <div className="question-body" inert={arrived}>
              <h1 key={question.id} id="quiz-question" tabIndex={-1}>{question.prompt}</h1>
              <div className="choices">
                {question.choices.map((choice, index) => (
                  <button type="button" key={choice} disabled={correct !== null}
                    className={`choice ${correct === index ? 'choice-correct' : wrong === index ? 'choice-wrong' : ''}`}
                    onClick={() => answer(index)}>
                    <span className="choice-letter" aria-hidden="true">{'ABCD'[index]}</span>
                    <span>{choice}</span>
                    {correct === index && <Check size={17} aria-hidden="true" />}
                    {wrong === index && <X size={16} aria-hidden="true" />}
                    {correct === index && <AnswerBurst correct />}
                    {wrong === index && <AnswerBurst key={shake} correct={false} />}
                  </button>
                ))}
              </div>
              <p className={`quiz-feedback ${correct !== null ? 'success' : ''}`} role="status">
                {feedback}{wrong !== null && misses >= 2 && <span> Gợi ý: {question.hint}</span>}
              </p>
            </div>
            {arrived && (
              <div className="arrival">
                <h1 id="arrival-title" tabIndex={-1}>BYTE đã đến đích!</h1>
                <button type="button" className="dark-button" onClick={onEnd}><Flame size={18} aria-hidden="true" /> Nhặt điện thoại <ArrowRight size={18} aria-hidden="true" /></button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
