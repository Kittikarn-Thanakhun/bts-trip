import { useMemo, useState } from 'react'
import {
  Clock3, Footprints, Heart, MapPin, RotateCcw, Search, SlidersHorizontal, X,
} from 'lucide-react'
import { attractions, categories, networkStats } from '../data/attractions'
import { lines, stationById, stations } from '../data/stations'
import PlaceImage from './PlaceImage'

const PAGE_SIZE = 24

export default function ExploreView({
  lang,
  t,
  isSaved,
  onToggleSave,
  onSelectPlace,
  onFocusStation,
}) {
  const [query, setQuery] = useState('')
  const [selectedLine, setSelectedLine] = useState('all')
  const [selectedStation, setSelectedStation] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('All places')
  const [onlyDirect, setOnlyDirect] = useState(false)
  const [sortBy, setSortBy] = useState('featured')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const stationOptions = useMemo(() => {
    if (selectedLine === 'all') return stations
    return stations.filter((s) => s.lineIds.includes(selectedLine))
  }, [selectedLine])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = attractions.filter((place) => {
      if (selectedCategory !== 'All places' && place.category !== selectedCategory) return false
      if (selectedLine !== 'all' && !place.lineIds.includes(selectedLine)) return false
      if (selectedStation !== 'all' && place.stationId !== selectedStation) return false
      if (onlyDirect && place.accessType === 'transit') return false
      if (q) {
        const st = stationById[place.stationId]
        const hay = `${place.name} ${place.nameTh} ${place.description} ${place.descriptionTh} ${st?.name ?? ''} ${st?.nameTh ?? ''} ${st?.code ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (sortBy === 'featured') {
      return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    }
    if (sortBy === 'name') {
      return [...list].sort((a, b) => (lang === 'th'
        ? a.nameTh.localeCompare(b.nameTh, 'th')
        : a.name.localeCompare(b.name, 'en')))
    }
    return list
  }, [query, selectedLine, selectedStation, selectedCategory, onlyDirect, sortBy, lang])

  const visiblePlaces = filtered.slice(0, visibleCount)
  const remaining = Math.max(0, filtered.length - visiblePlaces.length)

  const hasFilters = query || selectedLine !== 'all' || selectedStation !== 'all'
    || selectedCategory !== 'All places' || onlyDirect

  const resetFilters = () => {
    setQuery('')
    setSelectedLine('all')
    setSelectedStation('all')
    setSelectedCategory('All places')
    setOnlyDirect(false)
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <section className="explore-page" aria-label={t.explore.title}>
      <div className="explore-hero-strip">
        <div>
          <h1>{t.explore.title}</h1>
          <p>{t.explore.subtitle(networkStats.totalPlaces, networkStats.totalStations)}</p>
        </div>
        <div className="explore-stats-pills">
          <span><b>{networkStats.totalStations}</b> {lang === 'th' ? 'สถานี' : 'Stations'}</span>
          <span><b>{networkStats.totalPlaces}</b> {lang === 'th' ? 'สถานที่' : 'Places'}</span>
          <span><b>3</b> {lang === 'th' ? 'สาย BTS' : 'BTS Lines'}</span>
        </div>
      </div>

      <div className="explore-filter-bar">
        <div className="explore-filter-row">
          <div className="explore-search-input">
            <Search size={15} />
            <input
              type="search"
              value={query}
              placeholder={t.explore.searchPlaceholder}
              onChange={(e) => {
                setQuery(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label={t.search.clear}>
                <X size={14} />
              </button>
            )}
          </div>

          <select
            className="filter-select"
            value={selectedLine}
            aria-label={t.explore.allLines}
            onChange={(e) => {
              setSelectedLine(e.target.value)
              setSelectedStation('all')
              setVisibleCount(PAGE_SIZE)
            }}
          >
            <option value="all">{t.explore.allLines}</option>
            {lines.map((line) => (
              <option key={line.id} value={line.id}>{t.lines[line.id] ?? line.name}</option>
            ))}
          </select>

          <select
            className="filter-select"
            value={selectedStation}
            aria-label={t.explore.allStations}
            onChange={(e) => {
              setSelectedStation(e.target.value)
              setVisibleCount(PAGE_SIZE)
            }}
          >
            <option value="all">{t.explore.allStations}</option>
            {stationOptions.map((st) => (
              <option key={st.id} value={st.id}>
                {st.code} · {lang === 'th' ? st.nameTh : st.name}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={sortBy}
            aria-label={t.explore.sortLabel}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="featured">{t.explore.sortFeatured}</option>
            <option value="line">{t.explore.sortLine}</option>
            <option value="name">{t.explore.sortName}</option>
          </select>
        </div>

        <div className="explore-cats-row">
          <div className="explore-cat-pills" role="group">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={selectedCategory === cat ? 'is-active' : ''}
                onClick={() => {
                  setSelectedCategory(cat)
                  setVisibleCount(PAGE_SIZE)
                }}
              >
                {t.categories[cat] ?? cat}
              </button>
            ))}
          </div>

          <div className="explore-right-toggles">
            <button
              type="button"
              className={`toggle-chip${onlyDirect ? ' is-active' : ''}`}
              onClick={() => {
                setOnlyDirect((v) => !v)
                setVisibleCount(PAGE_SIZE)
              }}
            >
              <SlidersHorizontal size={13} />
              <span>{t.explore.onlyDirect}</span>
            </button>

            {hasFilters && (
              <button type="button" className="reset-chip" onClick={resetFilters}>
                <RotateCcw size={13} />
                <span>{t.explore.resetFilters}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="explore-meta-bar">
        <span>{t.explore.resultsCount(visiblePlaces.length, filtered.length)}</span>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state-card">
          <h3>{t.explore.emptyTitle}</h3>
          <p>{t.explore.emptyBody}</p>
          <button type="button" className="btn-primary" onClick={resetFilters}>
            <RotateCcw size={15} />
            <span>{t.explore.resetFilters}</span>
          </button>
        </div>
      ) : (
        <>
          <div className="explore-grid">
            {visiblePlaces.map((place) => {
              const st = stationById[place.stationId]
              const line = lines.find((l) => l.id === st?.lineIds[0])
              const title = lang === 'th' ? place.nameTh : place.name
              const desc = lang === 'th' ? place.descriptionTh : place.description
              const stationName = lang === 'th' ? st?.nameTh : st?.name
              const exitText = lang === 'th' ? place.exitTh : place.exit
              const hoursText = lang === 'th' ? place.hoursTh : place.hours
              const saved = isSaved(place.id)

              return (
                <article key={place.id} className="explore-card">
                  <div
                    className="explore-card-media"
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectPlace(place)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        onSelectPlace(place)
                      }
                    }}
                  >
                    <PlaceImage
                      src={place.thumbnail || place.image}
                      alt={title}
                      category={place.category}
                    />
                    <span className="card-cat-badge">
                      {t.categories[place.category] ?? place.category}
                    </span>
                    {place.accessType === 'direct' && (
                      <span className="card-direct-badge">{t.station.directBadge}</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className={`card-save-btn${saved ? ' is-saved' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleSave(place.id)
                    }}
                    aria-label={saved ? t.station.savedPlace : t.station.savePlace}
                  >
                    <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
                  </button>

                  <div className="explore-card-body">
                    <button
                      type="button"
                      className="explore-station-chip"
                      onClick={() => onFocusStation(place.stationId)}
                    >
                      <i style={{ backgroundColor: line?.color ?? '#78b82a' }} />
                      <b>{st?.code.split(' ')[0]}</b>
                      <span>{t.explore.nearPrefix} {stationName}</span>
                    </button>

                    <h3 onClick={() => onSelectPlace(place)}>{title}</h3>
                    <p className="explore-card-desc" onClick={() => onSelectPlace(place)}>
                      {desc}
                    </p>

                    <div className="explore-card-footer">
                      <span>
                        <Footprints size={12} />
                        {exitText}
                      </span>
                      <span>
                        <Clock3 size={12} />
                        {hoursText}
                      </span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {remaining > 0 && (
            <div className="explore-load-more">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                <MapPin size={15} />
                <span>{t.explore.loadMore(remaining)}</span>
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
