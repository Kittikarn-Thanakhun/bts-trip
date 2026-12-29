import { useCallback, useEffect, useRef, useState } from 'react'
import { stationById } from '../data/stations'

const VALID_VIEWS = new Set(['map', 'explore', 'planner', 'saved'])

const DEFAULTS = {
  view: 'map',
  station: 'siam',
  from: 'asok',
  to: 'charoen-nakhon',
  place: '',
  lang: 'th',
}

function readUrlState() {
  const params = new URLSearchParams(window.location.search)
  const savedLang = localStorage.getItem('bts-lang')
  const langParam = params.get('lang')
  const viewParam = params.get('view')
  const stationParam = params.get('station')
  const fromParam = params.get('from')
  const toParam = params.get('to')

  return {
    view: VALID_VIEWS.has(viewParam) ? viewParam : DEFAULTS.view,
    station: stationParam && stationById[stationParam] ? stationParam : DEFAULTS.station,
    from: fromParam && stationById[fromParam] ? fromParam : DEFAULTS.from,
    to: toParam && stationById[toParam] ? toParam : DEFAULTS.to,
    place: params.get('place') || '',
    lang: langParam === 'en' || langParam === 'th'
      ? langParam
      : (savedLang === 'en' ? 'en' : DEFAULTS.lang),
  }
}

function writeUrlState(state, method = 'replaceState') {
  const params = new URLSearchParams(window.location.search)
  params.delete('saved')
  Object.entries(state).forEach(([key, value]) => {
    if (value && value !== DEFAULTS[key]) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
  })
  const query = params.toString()
  const url = `${window.location.pathname}${query ? `?${query}` : ''}`
  window.history[method]({}, '', url)
}

export default function useUrlState() {
  const [urlState, setUrlStateValue] = useState(readUrlState)
  const stateRef = useRef(urlState)

  useEffect(() => {
    const handlePopState = () => {
      const next = readUrlState()
      stateRef.current = next
      setUrlStateValue(next)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const setUrlState = useCallback((updates, { push = false } = {}) => {
    const next = { ...stateRef.current, ...updates }
    stateRef.current = next
    writeUrlState(next, push ? 'pushState' : 'replaceState')
    setUrlStateValue(next)
  }, [])

  useEffect(() => {
    document.documentElement.lang = urlState.lang
    localStorage.setItem('bts-lang', urlState.lang)
  }, [urlState.lang])

  return [urlState, setUrlState]
}

export function buildShareUrl(paramsObj) {
  const url = new URL(window.location.origin + window.location.pathname)
  Object.entries(paramsObj).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value)
  })
  return url.toString()
}
