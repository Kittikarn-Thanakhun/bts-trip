import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDownUp, ArrowRight, ChevronDown, Clock3, Coins,
  Footprints, Heart, Info, MapPin, Search, TrainFront,
} from 'lucide-react'
import { getStationAttractions } from '../data/attractions'
import { lines, stationById, stations } from '../data/stations'
import PlaceImage from './PlaceImage'

function StationCombobox({ label, dotClass, value, onChange, lang, t }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef(null)
  const inputRef = useRef(null)

  const selected = stationById[value]
  const selectedLine = selected ? lines.find((l) => l.id === selected.lineIds[0]) : null

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [])

  const filteredStations = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return stations
    return stations.filter((s) => `${s.code} ${s.name} ${s.nameTh}`.toLowerCase().includes(q))
  }, [query])

  return (
    <div className="station-combobox" ref={ref}>
      <span className="combobox-label">
        <span className={`route-dot ${dotClass}`} />
        {label}
      </span>
      <button
        type="button"
        className={`combobox-trigger${open ? ' is-open' : ''}`}
        onClick={() => {
          setOpen((v) => !v)
          setTimeout(() => inputRef.current?.focus(), 20)
        }}
        aria-expanded={open}
      >
        <span className="combobox-code" style={{ backgroundColor: selectedLine?.color ?? '#78b82a' }}>
          {selected?.code.split(' ')[0]}
        </span>
        <span className="combobox-value">
          <strong>{lang === 'th' ? selected?.nameTh : selected?.name}</strong>
          <small>{lang === 'th' ? selected?.name : selected?.nameTh}</small>
        </span>
        <ChevronDown size={15} className="combobox-chevron" />
      </button>

      {open && (
        <div className="combobox-popover">
          <div className="combobox-search">
            <Search size={14} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              placeholder={t.planner.searchStationPlaceholder}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="combobox-list" role="listbox">
            {filteredStations.map((st) => {
              const line = lines.find((l) => l.id === st.lineIds[0])
              const isSelected = st.id === value
              return (
                <button
                  key={st.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`combobox-item${isSelected ? ' is-selected' : ''}`}
                  onClick={() => {
                    onChange(st.id)
                    setOpen(false)
                    setQuery('')
                  }}
                >
                  <span className="combobox-code small" style={{ backgroundColor: line?.color ?? '#78b82a' }}>
                    {st.code.split(' ')[0]}
                  </span>
                  <span>
                    <strong>{lang === 'th' ? st.nameTh : st.name}</strong>
                    <small>{lang === 'th' ? st.name : st.nameTh}</small>
                  </span>
                </button>
              )
            })}
            {filteredStations.length === 0 && (
              <div className="combobox-empty">{t.search.noResults}</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function RoutePlanner({
  origin,
  destination,
  onChangeOrigin,
  onChangeDestination,
  route,
  onSelectStation,
  onSelectPlace,
  isSaved,
  onToggleSave,
  lang,
  t,
}) {
  const transferIndexes = useMemo(() => (
    route?.lineIds.reduce((indexes, lineId, index, lineIds) => {
      if (index > 0 && lineId !== lineIds[index - 1]) indexes.push(index)
      return indexes
    }, []) ?? []
  ), [route])

  const destinationStation = stationById[destination]
  const destinationPlaces = useMemo(
    () => (destination ? getStationAttractions(destination) : []),
    [destination],
  )

  return (
    <aside className="planner-drawer" aria-label={t.planner.title}>
      <div className="planner-drawer-header">
        <div className="planner-heading">
          <span className="planner-badge">
            <TrainFront size={14} />
            {t.planner.title}
          </span>
          <p>{t.planner.subtitle}</p>
        </div>

        <div className="planner-selectors">
          <StationCombobox
            label={t.planner.from}
            dotClass="is-origin"
            value={origin}
            onChange={onChangeOrigin}
            lang={lang}
            t={t}
          />

          <button
            type="button"
            className="planner-swap-btn"
            onClick={() => {
              onChangeOrigin(destination)
              onChangeDestination(origin)
            }}
            aria-label={t.planner.swap}
            title={t.planner.swap}
          >
            <ArrowDownUp size={15} />
          </button>

          <StationCombobox
            label={t.planner.to}
            dotClass="is-destination"
            value={destination}
            onChange={onChangeDestination}
            lang={lang}
            t={t}
          />
        </div>
      </div>

      <div className="planner-scroll">
        {route && route.stationIds.length <= 1 ? (
          <div className="planner-same-notice">
            <Info size={16} />
            <span>{t.planner.sameStation}</span>
          </div>
        ) : route ? (
          <>
            <div className="planner-kpi-grid">
              <div className="planner-kpi">
                <strong>{route.stationIds.length - 1}</strong>
                <span>{t.planner.stops}</span>
              </div>
              <div className="planner-kpi">
                <strong>{route.transfers}</strong>
                <span>{route.transfers === 1 ? t.planner.transfer : t.planner.transfers}</span>
              </div>
              <div className="planner-kpi">
                <strong>~{route.minutes} <small>{t.planner.min}</small></strong>
                <span>{t.planner.estTime}</span>
              </div>
              <div className="planner-kpi is-fare">
                <strong>
                  <Coins size={13} /> ~{route.fare?.total ?? 0} <small>{t.planner.baht}</small>
                </strong>
                <span>{t.planner.estFare}</span>
              </div>
            </div>

            {route.fare?.includesGold && (
              <div className="planner-gold-chip">{t.planner.goldNote}</div>
            )}

            <div className="planner-section-title">{t.planner.routeTimeline}</div>
            <div className="planner-timeline">
              {route.stationIds.map((id, index) => {
                const st = stationById[id]
                const legLineId = route.lineIds[index] ?? route.lineIds[index - 1] ?? st.lineIds[0]
                const line = lines.find((item) => item.id === legLineId)
                const isFirst = index === 0
                const isLast = index === route.stationIds.length - 1
                const isTransfer = transferIndexes.includes(index)

                return (
                  <div
                    key={`${id}-${index}`}
                    className={`timeline-row${isFirst ? ' is-first' : ''}${isLast ? ' is-last' : ''}${isTransfer ? ' is-transfer' : ''}`}
                  >
                    <span className="timeline-track">
                      <i
                        className="timeline-dot"
                        style={{
                          borderColor: line?.color ?? '#78b82a',
                          backgroundColor: isFirst || isLast ? (line?.color ?? '#78b82a') : 'var(--surface)',
                        }}
                      />
                      {!isLast && (
                        <b className="timeline-line" style={{ backgroundColor: line?.color ?? '#78b82a' }} />
                      )}
                    </span>

                    <button
                      type="button"
                      className="timeline-station-btn"
                      onClick={() => onSelectStation(id)}
                    >
                      <span className="timeline-code">{st.code.split(' ')[0]}</span>
                      <span className="timeline-name">
                        <strong>{lang === 'th' ? st.nameTh : st.name}</strong>
                        <small>{t.lines[line?.id] ?? line?.name}</small>
                      </span>
                      {isTransfer && (
                        <span className="transfer-badge">{t.planner.changeHere}</span>
                      )}
                    </button>
                  </div>
                )
              })}
            </div>

            <p className="planner-disclaimer">
              <Clock3 size={13} />
              <span>{t.planner.note}</span>
            </p>
          </>
        ) : null}

        {destinationPlaces.length > 0 && (
          <div className="planner-dest-places">
            <div className="planner-dest-head">
              <div>
                <span className="planner-section-title" style={{ margin: 0 }}>
                  {t.planner.destinationSpots}
                </span>
                <small>
                  <MapPin size={12} />
                  {lang === 'th' ? destinationStation?.nameTh : destinationStation?.name}
                </small>
              </div>
              <button
                type="button"
                className="text-action-btn"
                onClick={() => onSelectStation(destination)}
              >
                {t.planner.viewAllStation}
                <ArrowRight size={13} />
              </button>
            </div>

            <div className="planner-dest-list">
              {destinationPlaces.slice(0, 3).map((place) => {
                const title = lang === 'th' ? place.nameTh : place.name
                const exitText = lang === 'th' ? place.exitTh : place.exit
                const saved = isSaved(place.id)
                return (
                  <div key={place.id} className="planner-place-mini">
                    <button
                      type="button"
                      className="planner-place-mini-main"
                      onClick={() => onSelectPlace(place)}
                    >
                      <PlaceImage
                        src={place.thumbnail || place.image}
                        alt={title}
                        category={place.category}
                        className="planner-mini-img"
                      />
                      <span className="planner-mini-info">
                        <strong>{title}</strong>
                        <small>
                          <Footprints size={11} />
                          {exitText} · {lang === 'th' ? place.distanceTh : place.distance}
                        </small>
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`mini-heart-btn${saved ? ' is-saved' : ''}`}
                      onClick={() => onToggleSave(place.id)}
                      aria-label={saved ? t.station.savedPlace : t.station.savePlace}
                    >
                      <Heart size={14} fill={saved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
