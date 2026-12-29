import { useCallback, useEffect, useMemo, useState } from 'react'
import { attractionById } from '../data/attractions'
import { stations } from '../data/stations'

const STORAGE_KEY = 'bts-saved-places-v1'

function loadSavedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id) => Boolean(attractionById[id]))
  } catch {
    return []
  }
}

function initSavedState() {
  const stored = loadSavedIds()
  const params = new URLSearchParams(window.location.search)
  const shared = params.get('saved')
  if (!shared) return { ids: stored, imported: 0 }

  const incoming = shared
    .split(',')
    .map((item) => item.trim())
    .filter((id) => Boolean(attractionById[id]))
  if (!incoming.length) return { ids: stored, imported: 0 }

  const merged = Array.from(new Set([...stored, ...incoming]))
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
  } catch {
    // Ignore storage quota errors
  }
  return { ids: merged, imported: incoming.length }
}

export default function useSavedPlaces() {
  const [initial] = useState(initSavedState)
  const [savedIds, setSavedIds] = useState(initial.ids)
  const [importedCount, setImportedCount] = useState(initial.imported)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds))
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds])

  const savedSet = useMemo(() => new Set(savedIds), [savedIds])

  const isSaved = useCallback((id) => savedSet.has(id), [savedSet])

  const toggleSave = useCallback((id) => {
    setSavedIds((prev) => (
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    ))
  }, [])

  const clearAll = useCallback(() => {
    setSavedIds([])
    setImportedCount(0)
  }, [])

  // Group saved places by station in BTS schematic line order
  const groupedByStation = useMemo(() => {
    const map = new Map()
    savedIds.forEach((id) => {
      const place = attractionById[id]
      if (!place) return
      if (!map.has(place.stationId)) map.set(place.stationId, [])
      map.get(place.stationId).push(place)
    })

    return stations
      .filter((station) => map.has(station.id))
      .map((station) => ({
        station,
        places: map.get(station.id),
      }))
  }, [savedIds])

  return {
    savedIds,
    savedCount: savedIds.length,
    isSaved,
    toggleSave,
    clearAll,
    groupedByStation,
    importedCount,
    dismissImportedBanner: () => setImportedCount(0),
  }
}
