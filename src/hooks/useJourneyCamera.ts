import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { legs, stops, type Point } from '../data/checkpoints'

const imageRatio = 1672 / 941

export function useJourneyCamera(
  frame: RefObject<HTMLDivElement | null>, world: RefObject<HTMLDivElement | null>,
  character: RefObject<HTMLDivElement | null>, shadow: RefObject<HTMLDivElement | null>,
) {
  const position = useRef<{ ground: Point; lift: number }>({ ground: stops[0], lift: 0 })
  const dimensions = useRef({ width: 0, worldWidth: 0 })

  const paint = useCallback((ground: Point, lift = 0, lean = 0) => {
    position.current = { ground, lift }
    const [x, y] = ground
    const { width, worldWidth } = dimensions.current
    const margin = width * (0.32 + 0.1 * x / 100)
    const left = Math.min(worldWidth - width, Math.max(0, worldWidth * x / 100 - margin))
    world.current?.style.setProperty('--camera-x', `${-left}px`)
    frame.current?.style.setProperty('--mist-x', `${left * -.23}px`)
    if (character.current) {
      character.current.style.left = `${x}%`
      character.current.style.top = `${y - lift}%`
      character.current.style.setProperty('--lean', `${lean}deg`)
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
      paint(position.current.ground, position.current.lift)
    }

    const observer = new ResizeObserver(resize)
    resize()
    observer.observe(target)
    return () => observer.disconnect()
  }, [frame, world, paint])

  return paint
}

export function moveAlongLeg(index: number, reduced: boolean, callbacks: {
  paint: (ground: Point, lift?: number, lean?: number) => void
  step: () => void
  finish: () => void
}) {
  const leg = legs[index]
  const points = [stops[index], ...leg.waypoints, stops[index + 1]]
  const distances = points.slice(1).map(([x, y], i) => (
    Math.hypot(x - points[i][0], (y - points[i][1]) / imageRatio)
  ))
  const total = distances.reduce((sum, length) => sum + length, 0)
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
      const footfall = Math.floor(progress * (index === 2 ? 3 : 6))
      if (footfall !== lastStep) {
        callbacks.step()
        lastStep = footfall
      }
      const bounce = index === 2 ? 0 : Math.abs(Math.sin(progress * 6 * Math.PI)) * 0.5
      const lift = 4 * leg.arcs[segment] * fraction * (1 - fraction) + bounce
      callbacks.paint([x0 + (x1 - x0) * fraction, y0 + (y1 - y0) * fraction], lift, index === 4 ? 5 : 2)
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
