import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, MapPin, Search, TrainFront, X } from 'lucide-react'
import { attractions, attractionsByStation } from '../data/attractions'
import { lines, stationById, stations } from '../data/stations'

export default function SearchBox({ onSelectStation, onSelectPlace, lang, t }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const wrapRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', handleClickOutside)
    return () => document.removeEventListener('pointerdown', handleClickOutside)
  }, [])

  const { stationMatches, placeMatches, flatResults } = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { stationMatches: [], placeMatches: [], flatResults: [] }

    const sMatches = stations
      .filter((st) => `${st.code} ${st.name} ${st.nameTh}`.toLowerCase().includes(q))
      .slice(0, 4)
      .map((st) => {
        const line = lines.find((l) => l.id === st.lineIds[0])
        const count = (attractionsByStation[st.id] ?? []).length
        return {
          type: 'station',
          id: st.id,
          stationId: st.id,
          code: st.code,
          color: line?.color ?? '#78b82a',
          label: lang === 'th' ? st.nameTh : st.name,
          detail: `${lang === 'th' ? st.name : st.nameTh} · ${count} ${t.search.placesCount}`,
        }
      })

    const pMatches = attractions
      .filter((place) => {
        const st = stationById[place.stationId]
        const hay = `${place.name} ${place.nameTh} ${place.descriptionTh} ${place.category} ${st?.name ?? ''} ${st?.nameTh ?? ''}`.toLowerCase()
        return hay.includes(q)
      })
      .slice(0, 5)
      .map((place) => {
        const st = stationById[place.stationId]
        return {
          type: 'place',
          id: place.id,
          place,
          stationId: place.stationId,
          thumbnail: place.thumbnail || place.image,
          label: lang === 'th' ? place.nameTh : place.name,
          detail: `${t.search.near} ${lang === 'th' ? st?.nameTh : st?.name} (${st?.code})`,
        }
      })

    return {
      stationMatches: sMatches,
      placeMatches: pMatches,
      flatResults: [...sMatches, ...pMatches],
    }
  }, [query, lang, t])

  const handleChoose = (item) => {
    setQuery('')
    setOpen(false)
    if (item.type === 'station') {
      onSelectStation(item.stationId)
    } else {
      onSelectPlace(item.place)
    }
  }

  const handleKeyDown = (event) => {
    if (!open || flatResults.length === 0) {
      if (event.key === 'Escape') {
        setQuery('')
        setOpen(false)
      }
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((prev) => (prev + 1) % flatResults.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((prev) => (prev - 1 + flatResults.length) % flatResults.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      handleChoose(flatResults[activeIndex] ?? flatResults[0])
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  const hasQuery = query.trim().length > 0

  return (
    <div className="omni-search" ref={wrapRef}>
      <Search size={16} className="omni-search-icon" aria-hidden="true" />
      <input
        type="search"
        value={query}
        placeholder={t.search.placeholder}
        aria-label={t.search.ariaLabel}
        aria-expanded={open && hasQuery}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
          setActiveIndex(0)
        }}
        onKeyDown={handleKeyDown}
      />
      {hasQuery && (
        <button
          type="button"
          className="omni-search-clear"
          onClick={() => {
            setQuery('')
            setOpen(false)
          }}
          aria-label={t.search.clear}
        >
          <X size={14} />
        </button>
      )}

      {open && hasQuery && (
        <div className="omni-dropdown" role="listbox">
          {flatResults.length === 0 ? (
            <div className="omni-empty">{t.search.noResults}</div>
          ) : (
            <>
              {stationMatches.length > 0 && (
                <div className="omni-group">
                  <div className="omni-group-label">{t.search.stationsGroup}</div>
                  {stationMatches.map((item, idx) => (
                    <button
                      key={`st-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={activeIndex === idx}
                      className={`omni-option${activeIndex === idx ? ' is-active' : ''}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleChoose(item)}
                    >
                      <span className="omni-station-badge" style={{ backgroundColor: item.color }}>
                        {item.code.split(' ')[0]}
                      </span>
                      <span className="omni-option-text">
                        <strong>{item.label}</strong>
                        <small>{item.detail}</small>
                      </span>
                      <TrainFront size={14} className="omni-option-trailing" />
                    </button>
                  ))}
                </div>
              )}

              {placeMatches.length > 0 && (
                <div className="omni-group">
                  <div className="omni-group-label">{t.search.placesGroup}</div>
                  {placeMatches.map((item, pIdx) => {
                    const globalIdx = stationMatches.length + pIdx
                    return (
                      <button
                        key={`pl-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={activeIndex === globalIdx}
                        className={`omni-option${activeIndex === globalIdx ? ' is-active' : ''}`}
                        onMouseEnter={() => setActiveIndex(globalIdx)}
                        onClick={() => handleChoose(item)}
                      >
                        {item.thumbnail ? (
                          <img
                            src={item.thumbnail}
                            alt=""
                            className="omni-place-thumb"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="omni-place-icon"><MapPin size={14} /></span>
                        )}
                        <span className="omni-option-text">
                          <strong>{item.label}</strong>
                          <small>{item.detail}</small>
                        </span>
                        <ArrowUpRight size={14} className="omni-option-trailing" />
                      </button>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
