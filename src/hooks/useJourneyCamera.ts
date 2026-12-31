import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'
import { legs, stops, type Point } from '../data/checkpoints'

const imageRatio = 1672 / 941
const columns = 8
const rows = 10
const startFrames = 15
const runFrames = 24
const jumpFrames = 16
const brakeFrames = 24
const motionStart = 1
const runStart = motionStart + startFrames
const jumpStart = runStart + runFrames
const brakeStart = jumpStart + jumpFrames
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

function groundSlopes(points: readonly Point[]) {
  const grades = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]))
  return points.map((_, i) => {
    if (i === 0 || i === points.length - 1) return 0
    const before = grades[i - 1]
    const after = grades[i]
    return before * after > 0 ? 2 * before * after / (before + after) : 0
  })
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
  const slopes = groundSlopes(points)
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
  const anticipation = 105
  const settleDuration = 320
  const startEnd = .17
  const brakeBegin = .80
  const brakeAtArrival = .64
  const runningFrom = smoothStep(startEnd) * total
  const runningUntil = smoothStep(brakeBegin) * total
  const cycles = Math.max(2, Math.round((runningUntil - runningFrom) / (onBridge ? 4.5 : 5.4)))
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
      const crouch = smoothStep(elapsed / anticipation)
      callbacks.paint(stops[index], 0, {
        index: motionStart + Math.round(4 * crouch), lean: 4 * crouch, stretch: -.04 * crouch,
      })
    } else if (!reduced && progress >= 1) {
      const t = settleTime / settleDuration
      const recoil = Math.sin(t * Math.PI) * (1 - t)
      callbacks.paint(destination, 0, {
        index: brakeStart + Math.round((brakeAtArrival + (1 - brakeAtArrival) * t) * (brakeFrames - 1)),
        lean: -2.2 * recoil,
        stretch: -.018 * recoil,
      })
    } else if (!reduced) {
      const traveled = smoothStep(progress) * total
      let distance = traveled
      let segment = 0
      while (segment < distances.length - 1 && distance > distances[segment]) {
        distance -= distances[segment]
        segment++
      }
      const fraction = distance / distances[segment]
      const [x0, y0] = points[segment]
      const [x1, y1] = points[segment + 1]
      const running = progress >= startEnd && progress < brakeBegin
      const gait = (traveled - runningFrom) / (runningUntil - runningFrom) * cycles
      const segmentStart = traveled - distance
      const jumpFrom = Math.max(segmentStart, runningFrom)
      const jumpUntil = Math.min(segmentStart + distances[segment], runningUntil)
      const jumping = running && leaping
      const jump = jumping ? (traveled - jumpFrom) / (jumpUntil - jumpFrom) : 0
      const footfall = jumping ? segment + Number(jump >= .92) - 1 : Math.floor(gait * 2)
      if (running && footfall !== lastStep) {
        callbacks.step()
        lastStep = footfall
      }

      const launch = smoothStep(progress / startEnd)
      const braking = smoothStep((progress - brakeBegin) / (1 - brakeBegin))
      if (braking >= .51 && lastStep !== -2) {
        callbacks.step()
        lastStep = -2
      }
      const energy = launch * (1 - braking)
      const strideWave = running ? Math.sin(2 * Math.PI * gait) : 0
      const arc = jumping ? Math.sin(Math.PI * jump) ** 2 : 0
      const bounce = jumping ? 0 : strideWave ** 2 * .56 * energy
      const terrainLift = leaping ? 0 : Math.sin(Math.PI * fraction) ** 2 * energy
      const runningLean = onBridge ? 8 : uphill ? 9 : 6
      const lean = (runningLean + (jumping ? 8 * Math.sin(2 * Math.PI * jump) : strideWave * 3)) * energy
        + 4 * (1 - launch) - 3 * Math.sin(Math.PI * braking)
      const stretch = .045 * arc + bounce * .047 - .04 * (1 - launch)
      let poseIndex: number
      if (progress < startEnd) {
        poseIndex = motionStart + Math.round(4 + launch * (startFrames - 5))
      } else if (progress >= brakeBegin) {
        poseIndex = brakeStart + Math.round(braking * brakeAtArrival * (brakeFrames - 1))
      } else if (jumping) {
        poseIndex = jumpStart + Math.round(Math.max(0, Math.min(1, jump)) * (jumpFrames - 1))
      } else {
        poseIndex = runStart + Math.round(gait * runFrames) % runFrames
      }
      const dx = x1 - x0
      const tangentWeight = fraction * (1 - fraction) * dx
      const groundY = y0 + (y1 - y0) * smoothStep(fraction)
        + tangentWeight * ((1 - fraction) * slopes[segment] - fraction * slopes[segment + 1])
      callbacks.paint(
        [x0 + dx * fraction, groundY],
        (arc + terrainLift) * leg.arcs[segment] + bounce,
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
