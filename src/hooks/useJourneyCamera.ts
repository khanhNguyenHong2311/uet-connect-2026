import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { legs, stops, type Point } from '../data/checkpoints'

const imageRatio = 1672 / 941
const columns = 8
const rows = 6
const runFrames = 24
const jumpFrames = 12
const settleFrames = 12
const restPose = { index: 0, lean: 0, stretch: 0 }
type Pose = typeof restPose

function smoothStep(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function cameraOffset(value: number, max: number) {
  if (max <= 0) return 0
  const edge = Math.min(62, max / 2)
  const soften = (distance: number) => {
    const t = Math.max(0, distance / edge)
    return edge * t * t * (2 - t)
  }
  if (value < edge) return soften(value)
  if (value > max - edge) return max - soften(max - value)
  return value
}

export function useJourneyCamera(
  frame: RefObject<HTMLDivElement | null>, world: RefObject<HTMLDivElement | null>,
  character: RefObject<HTMLDivElement | null>, shadow: RefObject<HTMLDivElement | null>,
) {
  const position = useRef<{ ground: Point; lift: number; pose?: Pose }>({ ground: stops[0], lift: 0 })
  const dimensions = useRef({ width: 0, worldWidth: 0 })

  const paint = useCallback((ground: Point, lift = 0, pose = restPose) => {
    position.current = { ground, lift, pose }
    const [x, y] = ground
    const { width, worldWidth } = dimensions.current
    const margin = width * (0.32 + 0.1 * x / 100)
    const left = cameraOffset(worldWidth * x / 100 - margin, worldWidth - width)
    world.current?.style.setProperty('--camera-x', `${-left}px`)
    frame.current?.style.setProperty('--mist-x', `${left * -.23}px`)
    if (character.current) {
      character.current.style.left = `${x}%`
      character.current.style.top = `${y - lift}%`
      character.current.style.setProperty('--pose-x', `${pose.index % columns * 100 / (columns - 1)}%`)
      character.current.style.setProperty('--pose-y', `${Math.floor(pose.index / columns) * 100 / (rows - 1)}%`)
      character.current.style.setProperty('--lean', `${pose.lean}deg`)
      character.current.style.setProperty('--stretch-x', String(1 - pose.stretch * 0.55))
      character.current.style.setProperty('--stretch-y', String(1 + pose.stretch))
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
  const anticipation = 145
  const settleDuration = 310
  const destination = stops[index + 1]

  function tick(timestamp: number) {
    if (lastTime !== undefined) elapsed += Math.min(timestamp - lastTime, 48)
    lastTime = timestamp
    const progress = (elapsed - anticipation) / leg.duration
    const settleTime = elapsed - anticipation - leg.duration
    if (settleTime >= settleDuration || (reduced && elapsed >= anticipation)) {
      callbacks.paint(destination)
      callbacks.finish()
      return
    }
    if (!reduced && progress < 0) {
      const crouch = Math.sin(Math.PI * elapsed / anticipation)
      callbacks.paint(stops[index], 0, { index: 0, lean: 5 * crouch, stretch: -.075 * crouch })
    } else if (!reduced && progress >= 1) {
      const t = settleTime / settleDuration
      const recoil = Math.sin(t * 2 * Math.PI) * (1 - t) ** 2
      callbacks.paint(destination, 0, {
        index: runFrames + jumpFrames + Math.round(t * (settleFrames - 1)),
        lean: -5 * recoil,
        stretch: -.055 * recoil,
      })
    } else if (!reduced) {
      const eased = smoothStep(progress)
      let distance = eased * total
      let segment = 0
      while (segment < distances.length - 1 && distance > distances[segment]) {
        distance -= distances[segment]
        segment++
      }
      const fraction = distance / distances[segment]
      const [x0, y0] = points[segment]
      const [x1, y1] = points[segment + 1]
      const gait = eased * (onBridge ? 4 : 3)
      const footfall = leaping ? segment + Number(fraction >= 0.9) - 1 : Math.floor(gait * 2)
      if (footfall !== lastStep) {
        callbacks.step()
        lastStep = footfall
      }

      const arc = Math.sin(Math.PI * fraction) ** 2
      const strideWave = Math.sin(gait * 2 * Math.PI)
      const energy = smoothStep(progress / .13) * smoothStep((1 - progress) / .17)
      const bounce = leaping ? 0 : strideWave ** 2 * (onBridge ? .87 : .68) * energy
      const lean = leaping
        ? 12 * Math.sin(2 * Math.PI * fraction) * energy
        : ((onBridge ? 9 : uphill ? 11 : 5) + 4 * strideWave) * energy
      const stretch = leaping ? .085 * arc : (-.05 + bounce * .15) * energy
      const poseIndex = leaping
        ? runFrames + Math.round(fraction * (jumpFrames - 1))
        : Math.round(gait * runFrames) % runFrames
      callbacks.paint(
        [x0 + (x1 - x0) * fraction, y0 + (y1 - y0) * smoothStep(fraction)],
        arc * leg.arcs[segment] + bounce,
        { lean, stretch, index: poseIndex },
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
