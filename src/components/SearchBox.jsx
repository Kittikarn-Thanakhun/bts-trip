import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, MapPin, Search, TrainFront, X } from 'lucide-react'
import { attractions } from '../data/attractions'
import { stationById, stations } from '../data/stations'

export default function SearchBox({ lang, onChoose, t }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const listId = useId()
  const matches = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase()
    if (!searchTerm) return []
    const stationMatches = stations
      .filter((station) => `${station.name} ${station.nameTh} ${station.code}`.toLocaleLowerCase().includes(searchTerm))
      .slice(0, 4)
      .map((station) => ({
        type: 'station',
        id: station.id,
        stationId: station.id,
        label: lang === 'th' ? station.nameTh : station.name,
        detail: station.code,
      }))
    const attractionMatches = attractions
      .filter((place) => `${place.name} ${place.nameTh} ${place.category} ${place.categoryTh}`.toLocaleLowerCase().includes(searchTerm))
      .slice(0, 4)
      .map((place) => ({
        type: 'place',
        id: place.id,
        stationId: place.stationId,
        label: lang === 'th' ? place.nameTh : place.name,
        detail: `${t('near')} ${lang === 'th' ? stationById[place.stationId].nameTh : stationById[place.stationId].name}`,
      }))
    return [...attractionMatches, ...stationMatches].slice(0, 6)
  }, [lang, query, t])

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [])

  const choose = (item) => {
    onChoose(item)
    setQuery('')
    setOpen(false)
    setActiveIndex(-1)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown' && matches.length) {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) => (index + 1) % matches.length)
    } else if (event.key === 'ArrowUp' && matches.length) {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) => (index <= 0 ? matches.length - 1 : index - 1))
    } else if (event.key === 'Enter' && matches[activeIndex >= 0 ? activeIndex : 0]) {
      event.preventDefault()
      choose(matches[activeIndex >= 0 ? activeIndex : 0])
    } else if (event.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
    }
  }

  const expanded = open && Boolean(query.trim())
  const activeDescendant = activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined

  return (
    <div className="search-wrap" ref={rootRef}>
      <Search size={19} aria-hidden="true" />
      <input
        role="combobox"
        aria-label={t('searchLabel')}
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={activeDescendant}
        placeholder={t('searchPlaceholder')}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setActiveIndex(-1)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
      />
      {query && (
        <button
          type="button"
          className="clear-search"
          onClick={() => { setQuery(''); setOpen(false); setActiveIndex(-1) }}
          aria-label={t('close')}
        >
          <X size={16} />
        </button>
      )}
      {expanded && (
        <div className="suggestions">
          {matches.length ? (
            <ul id={listId} role="listbox" aria-label={t('searchLabel')}>
              {matches.map((match, index) => (
                <li key={`${match.type}-${match.id}`}>
                  <button
                    id={`${listId}-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={index === activeIndex}
                    className={index === activeIndex ? 'active' : ''}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(match)}
                  >
                    <span className="suggestion-icon">{match.type === 'place' ? <MapPin size={16} /> : <TrainFront size={16} />}</span>
                    <span><strong>{match.label}</strong><small>{match.detail}</small></span>
                    <ArrowUpRight size={15} className="suggestion-arrow" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div id={listId} role="listbox">
              <p className="search-empty" role="option" aria-disabled="true">{t('noResults')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
