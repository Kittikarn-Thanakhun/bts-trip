import { useState } from 'react'
import {
  Check, Compass, Footprints, Heart, Map as MapIcon,
  Navigation, Share2, Trash2, X,
} from 'lucide-react'
import { lines } from '../data/stations'
import { buildShareUrl } from '../hooks/useUrlState'
import PlaceImage from './PlaceImage'

export default function SavedTripView({
  savedIds,
  groupedByStation,
  importedCount,
  onDismissImported,
  onToggleSave,
  onClearAll,
  onSelectPlace,
  onPlanRouteTo,
  onFocusStation,
  onGoExplore,
  onGoMap,
  lang,
  t,
}) {
  const [copied, setCopied] = useState(false)

  const handleShareTrip = async () => {
    const url = buildShareUrl({ view: 'saved', saved: savedIds.join(','), lang })
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt(t.saved.shareTrip, url)
    }
  }

  return (
    <section className="saved-page" aria-label={t.saved.title}>
      <div className="saved-header">
        <div>
          <h1>{t.saved.title}</h1>
          <p>{t.saved.subtitle}</p>
        </div>

        {savedIds.length > 0 && (
          <div className="saved-header-actions">
            <span className="saved-summary-pill">
              {t.saved.countLabel(savedIds.length, groupedByStation.length)}
            </span>
            <button type="button" className="btn-primary" onClick={handleShareTrip}>
              {copied ? <Check size={15} /> : <Share2 size={15} />}
              <span>{copied ? t.saved.copiedTrip : t.saved.shareTrip}</span>
            </button>
            <button type="button" className="btn-ghost is-danger" onClick={onClearAll}>
              <Trash2 size={14} />
              <span>{t.saved.clearAll}</span>
            </button>
          </div>
        )}
      </div>

      {importedCount > 0 && (
        <div className="imported-banner">
          <span>{t.saved.importedBanner(importedCount)}</span>
          <button type="button" onClick={onDismissImported} aria-label={t.modal.close}>
            <X size={14} />
          </button>
        </div>
      )}

      {groupedByStation.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon">
            <Heart size={28} strokeWidth={1.6} />
          </div>
          <h3>{t.saved.emptyTitle}</h3>
          <p>{t.saved.emptyBody}</p>
          <div className="empty-state-actions">
            <button type="button" className="btn-primary" onClick={onGoExplore}>
              <Compass size={15} />
              <span>{t.saved.browseExplore}</span>
            </button>
            <button type="button" className="btn-secondary" onClick={onGoMap}>
              <MapIcon size={15} />
              <span>{t.saved.backToMap}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="saved-station-groups">
          {groupedByStation.map(({ station, places }) => {
            const stationLine = lines.find((l) => l.id === station.lineIds[0])
            const stationName = lang === 'th' ? station.nameTh : station.name

            return (
              <section key={station.id} className="saved-station-group">
                <div className="saved-group-head">
                  <div className="saved-group-title">
                    <span
                      className="station-code-chip"
                      style={{ backgroundColor: stationLine?.color ?? '#78b82a' }}
                    >
                      {station.code}
                    </span>
                    <div>
                      <h2>{stationName}</h2>
                      <small>
                        {t.lines[stationLine?.id] ?? stationLine?.name} · {t.station.placeCount(places.length)}
                      </small>
                    </div>
                  </div>

                  <div className="saved-group-actions">
                    <button
                      type="button"
                      className="quick-action-btn is-accent"
                      onClick={() => onPlanRouteTo(station.id)}
                    >
                      <Navigation size={13} />
                      <span>{t.saved.routeToHere}</span>
                    </button>
                    <button
                      type="button"
                      className="quick-action-btn"
                      onClick={() => onFocusStation(station.id)}
                    >
                      <MapIcon size={13} />
                      <span>{t.saved.showOnMap}</span>
                    </button>
                  </div>
                </div>

                <div className="saved-places-grid">
                  {places.map((place) => {
                    const title = lang === 'th' ? place.nameTh : place.name
                    const exitText = lang === 'th' ? place.exitTh : place.exit
                    const distText = lang === 'th' ? place.distanceTh : place.distance
                    return (
                      <article key={place.id} className="saved-place-card">
                        <button
                          type="button"
                          className="saved-place-main"
                          onClick={() => onSelectPlace(place)}
                        >
                          <PlaceImage
                            src={place.thumbnail || place.image}
                            alt={title}
                            category={place.category}
                            className="saved-place-thumb"
                          />
                          <div className="saved-place-info">
                            <span className="saved-place-cat">
                              {t.categories[place.category] ?? place.category}
                            </span>
                            <strong>{title}</strong>
                            <small>
                              <Footprints size={11} />
                              {exitText} · {distText}
                            </small>
                          </div>
                        </button>
                        <button
                          type="button"
                          className="saved-remove-btn"
                          onClick={() => onToggleSave(place.id)}
                          aria-label={t.saved.remove}
                          title={t.saved.remove}
                        >
                          <X size={15} />
                        </button>
                      </article>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </section>
  )
}
