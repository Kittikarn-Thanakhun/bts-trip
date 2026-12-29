import { useEffect } from 'react'
import {
  Clock3, ExternalLink, Footprints, Heart, Map as MapIcon,
  Navigation, ShieldCheck, Sparkles, TrainFront, X,
} from 'lucide-react'
import { lines, stationById } from '../data/stations'
import PlaceImage from './PlaceImage'

export default function PlaceDetailModal({
  place,
  lang,
  t,
  isSaved,
  onToggleSave,
  onPlanRouteTo,
  onFocusStation,
  onClose,
}) {
  useEffect(() => {
    if (!place) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [place, onClose])

  if (!place) return null

  const station = stationById[place.stationId]
  const stationLines = station?.lineIds.map((id) => lines.find((line) => line.id === id)).filter(Boolean) ?? []
  const title = lang === 'th' ? place.nameTh : place.name
  const secondaryTitle = lang === 'th' ? place.name : place.nameTh
  const description = lang === 'th' ? place.descriptionTh : place.description
  const exitText = lang === 'th' ? place.exitTh : place.exit
  const distanceText = lang === 'th' ? place.distanceTh : place.distance
  const hoursText = lang === 'th' ? place.hoursTh : place.hours
  const stationName = lang === 'th' ? station?.nameTh : station?.name
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.mapQuery || `${place.name} Bangkok`)}`

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="place-modal">
        <div className="place-modal-hero">
          <PlaceImage
            src={place.image}
            alt={title}
            category={place.category}
            className="place-modal-photo"
            eager
          />
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label={t.modal.close}
          >
            <X size={18} />
          </button>

          <button
            type="button"
            className={`modal-save-fab${isSaved ? ' is-saved' : ''}`}
            onClick={() => onToggleSave(place.id)}
            aria-label={isSaved ? t.station.savedPlace : t.station.savePlace}
          >
            <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? t.station.savedPlace : t.station.savePlace}</span>
          </button>

          <div className="place-modal-photo-meta">
            <span className={`photo-kind-pill ${place.photoType === 'verified' ? 'is-verified' : 'is-atmosphere'}`}>
              {place.photoType === 'verified' ? <ShieldCheck size={12} /> : <Sparkles size={12} />}
              {place.photoType === 'verified' ? t.modal.verifiedPhoto : t.modal.atmospherePhoto}
            </span>
            {place.imageCredit && (
              <a
                href={place.imageSource || '#'}
                target="_blank"
                rel="noreferrer"
                className="photo-credit-link"
              >
                {t.modal.photoCredit}: {place.imageCredit}
              </a>
            )}
          </div>
        </div>

        <div className="place-modal-body">
          <div className="place-modal-top-badges">
            <span className="category-badge">{t.categories[place.category] ?? place.category}</span>
            {station && (
              <span className="station-inline-pill">
                <i style={{ backgroundColor: stationLines[0]?.color ?? '#78b82a' }} />
                <b>{station.code}</b> {stationName}
              </span>
            )}
          </div>

          <h2 className="place-modal-title">{title}</h2>
          <p className="place-modal-subtitle">{secondaryTitle}</p>
          <p className="place-modal-desc">{description}</p>

          {place.tags?.length > 0 && (
            <div className="tag-row">
              {place.tags.map((tag) => (
                <span key={tag} className={`highlight-tag tag-${tag}`}>
                  #{t.tags[tag] ?? tag}
                </span>
              ))}
            </div>
          )}

          <div className="place-info-grid">
            <div className="place-info-box">
              <div className="place-info-icon">
                <Footprints size={17} />
              </div>
              <div>
                <small>{t.modal.accessTitle}</small>
                <strong>{exitText}</strong>
                <span>{distanceText}</span>
              </div>
            </div>

            <div className="place-info-box">
              <div className="place-info-icon">
                <Clock3 size={17} />
              </div>
              <div>
                <small>{t.modal.hoursTitle}</small>
                <strong>{hoursText}</strong>
                <span>
                  {place.accessType === 'direct'
                    ? t.station.directBadge
                    : place.accessType === 'walk'
                      ? t.station.walkBadge
                      : t.station.transitBadge}
                </span>
              </div>
            </div>
          </div>

          <div className="place-modal-actions">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
            >
              <Navigation size={15} />
              <span>{t.modal.openGoogleMaps}</span>
              <ExternalLink size={13} />
            </a>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                onPlanRouteTo(place.stationId)
                onClose()
              }}
            >
              <TrainFront size={15} />
              <span>{t.modal.planRouteHere}</span>
            </button>

            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                onFocusStation(place.stationId)
                onClose()
              }}
            >
              <MapIcon size={15} />
              <span>{t.modal.focusOnMap}</span>
            </button>
          </div>

          <p className="place-modal-note">{t.modal.disclaimer}</p>
        </div>
      </div>
    </div>
  )
}
