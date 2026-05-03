import { LANE_COUNT, CANVAS_WIDTH, GROUND_Y } from './constants'

export function getLaneX(lane: number): number {
  const laneWidth = CANVAS_WIDTH / LANE_COUNT
  return laneWidth * lane + laneWidth / 2
}

export function checkCollision(
  obj1: { x: number; y: number; width: number; height: number },
  obj2: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    obj1.x < obj2.x + obj2.width &&
    obj1.x + obj1.width > obj2.x &&
    obj1.y < obj2.y + obj2.height &&
    obj1.y + obj1.height > obj2.y
  )
}

export function getRandomLane(): number {
  return Math.floor(Math.random() * LANE_COUNT)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}
