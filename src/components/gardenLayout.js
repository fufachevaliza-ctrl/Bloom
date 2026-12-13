export const GARDEN_SURFACE = {
  centerX: 600,
  topY: 94,
  middleY: 352,
  bottomY: 610,
  halfWidth: 480,
}

export const PLANTING_SAFE_INSET = 96

const RAW_GARDEN_SLOTS = [
  { x: 600, y: 420, scale: 1 },
  { x: 405, y: 350, scale: 0.88 },
  { x: 795, y: 350, scale: 0.88 },
  { x: 460, y: 480, scale: 0.96 },
  { x: 740, y: 480, scale: 0.96 },
  { x: 600, y: 255, scale: 0.78 },
]

export const TASK_FLOWER_POSITIONS = [
  [-42, -8],
  [38, -5],
  [-20, 9],
  [18, 12],
  [-58, 12],
  [56, 14],
  [-4, 24],
  [72, 2],
  [-74, 0],
  [34, 26],
  [-38, 29],
  [-4, 36],
]

export function getSurfaceHalfWidth(y) {
  const { topY, middleY, bottomY, halfWidth } = GARDEN_SURFACE

  if (y < topY || y > bottomY) return 0
  if (y <= middleY) return halfWidth * ((y - topY) / (middleY - topY))
  return halfWidth * ((bottomY - y) / (bottomY - middleY))
}

export function getSurfaceBounds(y, inset = 0) {
  const availableHalfWidth = Math.max(0, getSurfaceHalfWidth(y) - inset)

  return {
    minX: GARDEN_SURFACE.centerX - availableHalfWidth,
    maxX: GARDEN_SURFACE.centerX + availableHalfWidth,
  }
}

export function isPointInsideSurface(x, y, inset = 0) {
  if (y < GARDEN_SURFACE.topY + inset || y > GARDEN_SURFACE.bottomY - inset) {
    return false
  }

  const { minX, maxX } = getSurfaceBounds(y, inset)
  return x >= minX && x <= maxX
}

export function clampSlotToSurface(slot, inset = PLANTING_SAFE_INSET) {
  const safeY = Math.min(
    GARDEN_SURFACE.bottomY - inset,
    Math.max(GARDEN_SURFACE.topY + inset, slot.y),
  )
  const { minX, maxX } = getSurfaceBounds(safeY, inset)

  return {
    ...slot,
    x: Math.min(maxX, Math.max(minX, slot.x)),
    y: safeY,
  }
}

export const GARDEN_SLOTS = RAW_GARDEN_SLOTS.map((slot) => clampSlotToSurface(slot))

export function clampPointToSurface(point, inset = 12) {
  const safeY = Math.min(
    GARDEN_SURFACE.bottomY - inset,
    Math.max(GARDEN_SURFACE.topY + inset, point.y),
  )
  const { minX, maxX } = getSurfaceBounds(safeY, inset)

  return {
    x: Math.min(maxX, Math.max(minX, point.x)),
    y: safeY,
  }
}

export function getTaskFlowerPoint(slot, index) {
  const [offsetX, offsetY] = TASK_FLOWER_POSITIONS[index % TASK_FLOWER_POSITIONS.length]
  const ring = Math.floor(index / TASK_FLOWER_POSITIONS.length)

  return clampPointToSurface({
    x: slot.x + (offsetX + (ring % 2 ? 8 : -8) * ring) * slot.scale,
    y: slot.y + (offsetY + ring * 12) * slot.scale,
  })
}

export function getTaskFlowerLocalPosition(slot, index) {
  const point = getTaskFlowerPoint(slot, index)

  return {
    x: (point.x - slot.x) / slot.scale,
    y: (point.y - slot.y) / slot.scale,
  }
}
