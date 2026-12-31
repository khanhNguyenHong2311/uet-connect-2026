import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { legs, stops, type Point } from '../data/checkpoints'

const imageRatio = 1672 / 941
type Pose = { stride: number; lean: number; stretch: number }

export function useJourneyCamera(
  frame: RefObject<HTMLDivElement | null>, world: RefObject<HTMLDivElement | null>,
  character: RefObject<HTMLDivElement | null>, shadow: RefObject<HTMLDivElement | null>,
) {
  const position = useRef<{ ground: Point; lift: number; pose?: Pose }>({ ground: stops[0], lift: 0 })
  const dimensions = useRef({ width: 0, worldWidth: 0 })

  const paint = useCallback((ground: Point, lift = 0, pose?: Pose) => {
    position.current = { ground, lift, pose }
    const [x, y] = ground
    const { width, worldWidth } = dimensions.current
    const margin = width * (0.32 + 0.1 * x / 100)
    const left = Math.min(worldWidth - width, Math.max(0, worldWidth * x / 100 - margin))
    world.current?.style.setProperty('--camera-x', `${-left}px`)
    frame.current?.style.setProperty('--mist-x', `${left * -.23}px`)
    if (character.current) {
      character.current.style.left = `${x}%`
      character.current.style.top = `${y - lift}%`
      character.current.style.setProperty('--stride-visible', pose ? '1' : '0')
      if (pose) {
        character.current.style.setProperty('--stride-x', `${pose.stride % 4 * 100 / 3}%`)
        character.current.style.setProperty('--stride-y', `${Math.floor(pose.stride / 4) * 50}%`)
        character.current.style.setProperty('--lean', `${pose.lean}deg`)
        character.current.style.setProperty('--stretch-x', String(1 - pose.stretch * 0.6))
        character.current.style.setProperty('--stretch-y', String(1 + pose.stretch))
      } else {
        character.current.style.removeProperty('--lean')
      }
    }
    if (shadow.current) {
      shadow.current.style.left = `${x}%`
      shadow.current.style.top = `${y}%`
      shadow.current.style.opacity = String(Math.max(0.25, 0.68 - lift * 0.09))
    }
  }, [frame, world, character, shadow])

  useLayoutEffect(() => {
    const target = frame.current
    const layer = world.current
    if (!target || !layer) return

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = target
      const worldWidth = width < 720
        ? Math.max(width * 1.95, Math.min(980, height * 2.25))
        : Math.max(width, height * 2.08)
      const worldHeight = worldWidth / imageRatio
      const top = height * 0.77 - worldHeight * 0.52
      dimensions.current = { width, worldWidth }
      layer.style.width = `${worldWidth}px`
      layer.style.top = `${top}px`
      paint(position.current.ground, position.current.lift, position.current.pose)
    }

    const observer = new ResizeObserver(resize)
    resize()
    observer.observe(target)
    return () => observer.disconnect()
  }, [frame, world, paint])

  return paint
}

export function moveAlongLeg(index: number, reduced: boolean, callbacks: {
  paint: (ground: Point, lift?: number, pose?: Pose) => void
  step: () => void
  finish: () => void
}) {
  const leg = legs[index]
  const points = [stops[index], ...leg.waypoints, stops[index + 1]]
  const distances = points.slice(1).map(([x, y], i) => (
    Math.hypot(x - points[i][0], (y - points[i][1]) / imageRatio)
  ))
  const total = distances.reduce((sum, length) => sum + length, 0)
  const leaping = index === 2
  const onBridge = index === 3
  const uphill = index === 1 || index === 4
  let frame = 0
  let lastTime: number | undefined
  let elapsed = 0
  let lastStep = -1

  function tick(timestamp: number) {
    if (lastTime !== undefined) elapsed += Math.min(timestamp - lastTime, 48)
    lastTime = timestamp
    const progress = (elapsed - 220) / leg.duration
    if (progress >= 1 || (reduced && elapsed >= 220)) {
      callbacks.paint(stops[index + 1])
      callbacks.finish()
      return
    }
    if (progress >= 0 && !reduced) {
      const eased = progress * progress * (3 - 2 * progress)
      let distance = eased * total
      let segment = 0
      while (segment < distances.length - 1 && distance > distances[segment]) {
        distance -= distances[segment]
        segment++
      }
      const fraction = distance / distances[segment]
      const [x0, y0] = points[segment]
      const [x1, y1] = points[segment + 1]
      const gait = eased * (onBridge ? 4.2 : uphill ? 3.6 : 3.2)
      const footfall = leaping ? segment + Number(fraction >= 0.9) - 1 : Math.floor(gait * 2)
      if (footfall !== lastStep) {
        callbacks.step()
        lastStep = footfall
      }

      const arc = 4 * fraction * (1 - fraction)
      const hop = Math.abs(Math.sin(gait * 2 * Math.PI))
      const bounce = leaping ? 0 : hop * (onBridge ? 0.72 : 0.52)
      const lean = leaping ? 13 * (0.5 - fraction) : (onBridge ? 8 : uphill && y1 < y0 ? 10 : 3) + Math.sin(gait * Math.PI * 2) * 3
      const stretch = leaping ? -0.11 + arc * 0.18 : -0.055 + bounce * 0.15
      const stride = leaping ? Math.round(fraction * 11) : Math.floor(gait * 12) % 12
      callbacks.paint(
        [x0 + (x1 - x0) * fraction, y0 + (y1 - y0) * fraction],
        arc * leg.arcs[segment] + bounce,
        { lean, stretch, stride },
      )
    }
    frame = requestAnimationFrame(tick)
  }

  function handleVisibility() {
    cancelAnimationFrame(frame)
    lastTime = undefined
    if (!document.hidden) frame = requestAnimationFrame(tick)
  }

  document.addEventListener('visibilitychange', handleVisibility)
  if (!document.hidden) frame = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(frame)
    document.removeEventListener('visibilitychange', handleVisibility)
  }
}
