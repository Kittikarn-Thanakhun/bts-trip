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

// Core Green Line stations (original concession zone: N8 Mo Chit -> E9 On Nut, W1 National Stadium -> S8 Wongwian Yai)
const CORE_GREEN_STATIONS = new Set([
  'mo-chit', 'saphan-khwai', 'ari', 'sanam-pao', 'victory-monument', 'phaya-thai', 'ratchathewi',
  'siam', 'chit-lom', 'phloen-chit', 'nana', 'asok', 'phrom-phong', 'thong-lo', 'ekkamai',
  'phra-khanong', 'on-nut',
  'national-stadium', 'ratchadamri', 'sala-daeng', 'chong-nonsi', 'saint-louis', 'surasak',
  'saphan-taksin', 'krung-thon-buri', 'wongwian-yai',
])

const CORE_FARE_BY_STOPS = [17, 17, 25, 28, 32, 35, 40, 43, 47]
const EXTENSION_FLAT_ADDON = 15
const GREEN_LINE_MAX_FARE = 62
const GOLD_LINE_FLAT_FARE = 16

export function estimateBtsFare(route) {
  if (!route || route.stationIds.length <= 1) {
    return { total: 0, includesGold: false }
  }

  const usesGold = route.lineIds.includes('gold')
  const greenEdges = route.lineIds.filter((id) => id === 'sukhumvit' || id === 'silom')

  let greenFare = 0
  if (greenEdges.length > 0) {
    const greenStations = route.stationIds.filter((id, idx) => {
      if (idx === 0) return route.lineIds[0] !== 'gold'
      return route.lineIds[idx - 1] !== 'gold' || route.lineIds[idx] !== 'gold'
    })

    const hasCore = greenStations.some((id) => CORE_GREEN_STATIONS.has(id))
    const hasExtension = greenStations.some((id) => !CORE_GREEN_STATIONS.has(id))

    if (hasCore) {
      let coreStops = 0
      for (let i = 0; i < route.lineIds.length; i += 1) {
        if (route.lineIds[i] === 'gold') continue
        const a = route.stationIds[i]
        const b = route.stationIds[i + 1]
        if (CORE_GREEN_STATIONS.has(a) && CORE_GREEN_STATIONS.has(b)) {
          coreStops += 1
        }
      }
      const coreBase = CORE_FARE_BY_STOPS[Math.min(coreStops, CORE_FARE_BY_STOPS.length - 1)]
      greenFare = hasExtension ? Math.min(GREEN_LINE_MAX_FARE, coreBase + EXTENSION_FLAT_ADDON) : coreBase
    } else {
      // Extension-only ride
      greenFare = EXTENSION_FLAT_ADDON
    }
  }

  const goldFare = usesGold ? GOLD_LINE_FLAT_FARE : 0
  return {
    total: greenFare + goldFare,
    greenFare,
    goldFare,
    includesGold: usesGold,
  }
}

export function findRoute(originId, destinationId) {
  if (!stationById[originId] || !stationById[destinationId]) return null
  if (originId === destinationId) {
    return {
      stationIds: [originId],
      lineIds: [],
      transfers: 0,
      minutes: 0,
      fare: { total: 0, includesGold: false },
    }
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
  const minutes = Math.max(3, stops * 2 + transfers * 5)
  const route = { stationIds, lineIds, transfers, minutes }
  route.fare = estimateBtsFare(route)
  return route
}

export function getAdjacentStations(stationId) {
  const station = stationById[stationId]
  if (!station) return { prev: null, next: null }
  const primaryLine = station.lineIds[0]
  const seq = lineStations[primaryLine] ?? []
  const idx = seq.indexOf(stationId)
  return {
    prev: idx > 0 ? stationById[seq[idx - 1]] : null,
    next: idx >= 0 && idx < seq.length - 1 ? stationById[seq[idx + 1]] : null,
  }
}
