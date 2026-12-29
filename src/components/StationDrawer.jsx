import { useMemo, useState } from 'react'
import {
  Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp,
  Clock3, Footprints, Heart, Navigation, Share2, TrainFront,
} from 'lucide-react'
import { getStationAttractions } from '../data/attractions'
import { lines } from '../data/stations'
import { getAdjacentStations } from '../utils/routing'
import { buildShareUrl } from '../hooks/useUrlState'
import PlaceImage from './PlaceImage'

export default function StationDrawer({
  station,
  lang,
  t,
  isSaved,
  onToggleSave,
  onSelectStation,
  onSelectPlace,
  onSetOrigin,
  onSetDestination,
  mobileExpanded,
  onToggleMobileExpand,
}) {
  const [catFilter, setCatFilter] = useState('All places')
  const [copied, setCopied] = useState(false)

  const allPlaces = useMemo(() => (station ? getStationAttractions(station.id) : []), [station])
  const availableCategories = useMemo(() => {
    const set = new Set(allPlaces.map((p) => p.category))
    return ['All places', ...Array.from(set)]
  }, [allPlaces])

  const activeCategory = availableCategories.includes(catFilter) ? catFilter : 'All places'
  const visiblePlaces = useMemo(
    () => (activeCategory === 'All places' ? allPlaces : allPlaces.filter((p) => p.category === activeCategory)),
    [allPlaces, activeCategory],
  )

  const adjacent = useMemo(() => (station ? getAdjacentStations(station.id) : { prev: null, next: null }), [station])

  if (!station) return null

  const stationLines = station.lineIds.map((id) => lines.find((line) => line.id === id)).filter(Boolean)
  const primaryColor = stationLines[0]?.color ?? '#78b82a'
  const primaryName = lang === 'th' ? station.nameTh : station.name
  const secondaryName = lang === 'th' ? station.name : station.nameTh

  const handleShare = async () => {
    const url = buildShareUrl({ view: 'map', station: station.id, lang })
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.prompt(t.station.shareStation, url)
    }
  }

  return (
    <aside
      className={`station-drawer${mobileExpanded ? ' is-expanded' : ''}`}
      aria-label={primaryName}
    >
      <button
        type="button"
        className="mobile-sheet-handle"
        onClick={onToggleMobileExpand}
        aria-expanded={mobileExpanded}
        aria-label={mobileExpanded ? t.station.collapseSheet : t.station.expandSheet}
      >
        <span className="sheet-grabber" aria-hidden="true" />
        <span className="sheet-peek-row">
          <span className="sheet-peek-title">
            <span className="station-code-chip" style={{ backgroundColor: primaryColor }}>
              {station.code}
            </span>
            <strong>{primaryName}</strong>
            <small>· {t.station.placeCount(allPlaces.length)}</small>
          </span>
          <span className="sheet-peek-cta">
            {mobileExpanded ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </span>
        </span>
      </button>

      <div className="drawer-header">
        <div className="drawer-station-meta">
          <span className="station-code-chip large" style={{ backgroundColor: primaryColor }}>
            {station.code}
          </span>
          {stationLines.map((line) => (
            <span key={line.id} className="line-pill">
              <i style={{ backgroundColor: line.color }} />
              {t.lines[line.id] ?? line.name}
            </span>
          ))}
          {station.lineIds.length > 1 && (
            <span className="interchange-pill">{t.station.interchange}</span>
          )}
        </div>

        <div className="drawer-title-row">
          <div>
            <h2>{primaryName}</h2>
            <p className="drawer-subtitle">{secondaryName}</p>
          </div>
          <span className="drawer-count-pill">{t.station.placeCount(allPlaces.length)}</span>
        </div>

        <div className="drawer-quick-actions">
          <button type="button" className="quick-action-btn" onClick={() => onSetOrigin(station.id)}>
            <TrainFront size={13} />
            <span>{t.station.setOrigin}</span>
          </button>
          <button type="button" className="quick-action-btn is-accent" onClick={() => onSetDestination(station.id)}>
            <Navigation size={13} />
            <span>{t.station.setDestination}</span>
          </button>
          <button type="button" className="quick-action-btn icon-only" onClick={handleShare} title={t.station.shareStation}>
            {copied ? <Check size={14} /> : <Share2 size={14} />}
          </button>
        </div>

        {availableCategories.length > 2 && (
          <div className="drawer-cat-pills" role="group" aria-label={t.station.nearbyTitle}>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={activeCategory === cat ? 'is-active' : ''}
                onClick={() => setCatFilter(cat)}
              >
                {cat === 'All places' ? t.station.allCategories : (t.categories[cat] ?? cat)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="drawer-scroll">
        <div className="drawer-section-label">
          <span>{t.station.nearbyTitle}</span>
        </div>

        <div className="station-place-list">
          {visiblePlaces.map((place) => {
            const title = lang === 'th' ? place.nameTh : place.name
            const desc = lang === 'th' ? place.descriptionTh : place.description
            const exitText = lang === 'th' ? place.exitTh : place.exit
            const distanceText = lang === 'th' ? place.distanceTh : place.distance
            const hoursText = lang === 'th' ? place.hoursTh : place.hours
            const saved = isSaved(place.id)

            return (
              <article key={place.id} className="place-card-compact">
                <div
                  className="place-card-media"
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
                  title={saved ? t.station.savedPlace : t.station.savePlace}
                >
                  <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
                </button>

                <div className="place-card-body" onClick={() => onSelectPlace(place)}>
                  <h3>{title}</h3>
                  <p className="place-card-desc">{desc}</p>

                  <div className="place-card-facts">
                    <span>
                      <Footprints size={12} aria-hidden="true" />
                      <b>{exitText}</b> · {distanceText}
                    </span>
                    <span>
                      <Clock3 size={12} aria-hidden="true" />
                      {hoursText}
                    </span>
                  </div>

                  {place.tags?.length > 0 && (
                    <div className="place-card-tags">
                      {place.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className={`mini-tag tag-${tag}`}>
                          {t.tags[tag] ?? tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <div className="drawer-footer-nav">
        <button
          type="button"
          className="adj-station-btn"
          disabled={!adjacent.prev}
          onClick={() => adjacent.prev && onSelectStation(adjacent.prev.id)}
        >
          <ChevronLeft size={15} />
          <span>
            <small>{t.station.prevStation}</small>
            <strong>{adjacent.prev ? (lang === 'th' ? adjacent.prev.nameTh : adjacent.prev.name) : '—'}</strong>
          </span>
        </button>

        <button
          type="button"
          className="adj-station-btn is-next"
          disabled={!adjacent.next}
          onClick={() => adjacent.next && onSelectStation(adjacent.next.id)}
        >
          <span>
            <small>{t.station.nextStation}</small>
            <strong>{adjacent.next ? (lang === 'th' ? adjacent.next.nameTh : adjacent.next.name) : '—'}</strong>
          </span>
          <ChevronRight size={15} />
        </button>
      </div>
    </aside>
  )
}
