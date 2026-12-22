import { useCallback, useEffect, useRef, useState } from 'react'

const DEFAULTS = { station: 'siam', from: 'asok', to: 'siam', lang: 'th' }

function readUrlState() {
  const params = new URLSearchParams(window.location.search)
  const lang = params.get('lang')
  return {
    station: params.get('station') || DEFAULTS.station,
    from: params.get('from') || DEFAULTS.from,
    to: params.get('to') || DEFAULTS.to,
    lang: lang === 'en' ? 'en' : 'th',
  }
}

function writeUrlState(state, method) {
  const params = new URLSearchParams(window.location.search)
  Object.entries(state).forEach(([key, value]) => {
    if (value && value !== DEFAULTS[key]) params.set(key, value)
    else params.delete(key)
  })
  const query = params.toString()
  const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
  window.history[method]({}, '', url)
}

export default function useUrlState() {
  const [urlState, setUrlStateValue] = useState(readUrlState)
  const urlStateRef = useRef(urlState)

  useEffect(() => {
    const handlePopState = () => {
      const next = readUrlState()
      urlStateRef.current = next
      setUrlStateValue(next)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const setUrlState = useCallback((updates) => {
    const next = { ...urlStateRef.current, ...updates }
    urlStateRef.current = next
    writeUrlState(next, 'pushState')
    setUrlStateValue(next)
  }, [])

  useEffect(() => {
    document.documentElement.lang = urlState.lang
  }, [urlState.lang])

  return [urlState, setUrlState]
}
