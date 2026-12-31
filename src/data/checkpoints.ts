export type Point = readonly [number, number]

// Phần trăm từ góc trên trái của trail.png. Chỉnh từ route.js sau khi đối chiếu mặt tuyết, đá và ván cầu.
export const stops: readonly Point[] = [[9, 52], [29, 48], [42, 51], [57, 51], [74, 50], [86, 42]]
export const goal: Point = [93, 40]

export const legs: ReadonlyArray<{
  name: string
  waypoints: readonly Point[]
  arcs: readonly number[]
  duration: number
  jump?: { segment: number; height: number }
}> = [
  { name: 'Thân cây đổ', waypoints: [[14, 54], [18, 53], [24, 49]], arcs: [0.35, 0.5, 1, 0.4], duration: 1420 },
  { name: 'Đồi tuyết', waypoints: [[33, 47], [36, 47], [39, 49]], arcs: [0.3, 0.35, 0.3, 0.3], duration: 1510 },
  { name: 'Suối băng', waypoints: [[45.5, 50.4], [53.5, 51]], arcs: [0.2, 0, 0.2], duration: 1630, jump: { segment: 1, height: 6.1 } },
  { name: 'Cầu gỗ', waypoints: [[60, 52], [65, 53], [70, 52]], arcs: [0.3, 0.24, 0.25, 0.25], duration: 1400 },
  { name: 'Sườn đồi', waypoints: [[78, 47], [82, 43]], arcs: [0.5, 0.48, 0.28], duration: 1580 },
]
