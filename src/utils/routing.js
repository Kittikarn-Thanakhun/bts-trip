import { lineStations, stationById } from '../data/stations'

const TRANSFER_PENALTY = 2
const adjacency = new Map(Object.keys(stationById).map((id) => [id, []]))

Object.entries(lineStations).forEach(([lineId, sequence]) => {
  sequence.forEach((stationId, index) => {
    if (index === 0) return
    const previousId = sequence[index - 1]
    adjacency.get(previousId)?.push({ stationId, lineId })
    adjacency.get(stationId)?.push({ stationId: previousId, lineId })
  })
})

export function findRoute(originId, destinationId) {
  if (!stationById[originId] || !stationById[destinationId]) return null
  if (originId === destinationId) {
    return { stationIds: [originId], lineIds: [], transfers: 0, minutes: 0 }
  }

  const distances = new Map()
  const previous = new Map()
  const queue = []

  for (const { lineId } of adjacency.get(originId)) {
    const state = `${originId}|${lineId}`
    if (!distances.has(state)) {
      distances.set(state, 0)
      queue.push({ stationId: originId, lineId, state, distance: 0 })
    }
  }

  let destinationState = null
  while (queue.length) {
    queue.sort((a, b) => a.distance - b.distance)
    const current = queue.shift()
    if (current.distance !== distances.get(current.state)) continue
    if (current.stationId === destinationId) {
      destinationState = current.state
      break
    }

    for (const edge of adjacency.get(current.stationId) ?? []) {
      const state = `${edge.stationId}|${edge.lineId}`
      const transfers = current.lineId === edge.lineId ? 0 : TRANSFER_PENALTY
      const distance = current.distance + 1 + transfers
      if (distance >= (distances.get(state) ?? Infinity)) continue
      distances.set(state, distance)
      previous.set(state, { state: current.state, stationId: current.stationId, lineId: edge.lineId })
      queue.push({ stationId: edge.stationId, lineId: edge.lineId, state, distance })
    }
  }

  if (!destinationState) return null

  const stationIds = []
  const lineIds = []
  let state = destinationState
  while (state) {
    const [stationId] = state.split('|')
    stationIds.unshift(stationId)
    const step = previous.get(state)
    if (!step) break
    lineIds.unshift(step.lineId)
    state = step.state
  }

  const transfers = lineIds.filter((lineId, index) => index > 0 && lineId !== lineIds[index - 1]).length
  const stops = stationIds.length - 1
  return { stationIds, lineIds, transfers, minutes: Math.max(3, stops * 2 + transfers * 5) }
}
