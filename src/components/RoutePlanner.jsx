import { useEffect, useState } from 'react'
import { ArrowDownUp, Clock3, Navigation, X } from 'lucide-react'
import { lines, stationById, stations } from '../data/stations'

export default function RoutePlanner({
  isOpen,
  origin,
  destination,
  setOrigin,
  setDestination,
  route,
  lang,
  onStationSelect,
  onShowRoute,
  onClose,
  t,
}) {
  const [isMobileDialog, setIsMobileDialog] = useState(
    () => window.matchMedia('(max-width: 700px)').matches,
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 700px)')
    const updateDialogMode = () => setIsMobileDialog(mediaQuery.matches)
    mediaQuery.addEventListener('change', updateDialogMode)
    return () => mediaQuery.removeEventListener('change', updateDialogMode)
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null
  const stationName = (station) => lang === 'th' ? station.nameTh : station.name
  const transferIndexes = route?.lineIds.reduce((indexes, lineId, index, lineIds) => {
    if (index > 0 && lineId !== lineIds[index - 1]) indexes.push(index)
    return indexes
  }, []) ?? []

  return (
    <div className="planner-layer" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="planner-popover" role="dialog" aria-label={t('routeDialogLabel')} aria-modal={isMobileDialog ? 'true' : undefined}>
        <div className="planner-heading">
          <div><span className="eyebrow">{t('navPlanner')}</span><h2>{t('routeDialogLabel')}</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label={t('closePlanner')}><X size={18} /></button>
        </div>
        <div className="route-inputs">
          <label><span className="route-dot origin-dot" />{t('from')}
            <select value={origin} onChange={(event) => setOrigin(event.target.value)}>
              {stations.map((station) => <option key={station.id} value={station.id}>{stationName(station)}</option>)}
            </select>
          </label>
          <button type="button" className="swap-button" onClick={() => { setOrigin(destination); setDestination(origin) }} aria-label={t('swap')}><ArrowDownUp size={16} /></button>
          <label><span className="route-dot destination-dot" />{t('to')}
            <select value={destination} onChange={(event) => setDestination(event.target.value)}>
              {stations.map((station) => <option key={station.id} value={station.id}>{stationName(station)}</option>)}
            </select>
          </label>
        </div>
        <button type="button" className="show-route-button" onClick={() => { onStationSelect(destination); onShowRoute(); onClose() }}>
          <Navigation size={16} />{t('showRoute')}
        </button>
        {route && (
          <div className="route-result">
            <div className="route-summary">
              <div><strong>{route.stationIds.length - 1}</strong><span>{t('stops')}</span></div>
              <div><strong>{route.transfers}</strong><span>{route.transfers === 1 ? t('transfer') : t('transfers')}</span></div>
              <div><strong>{route.minutes} {t('minutes')}</strong><span>{t('estimate')}</span></div>
            </div>
            <div className="route-station-list">
              {route.stationIds.map((id, index) => {
                const station = stationById[id]
                const lineId = index > 0 ? route.lineIds[index - 1] : route.lineIds[0] ?? station.lineIds[0]
                const line = lines.find((item) => item.id === lineId)
                return (
                  <div className="route-station-row" key={`${id}-${index}`}>
                    <span className="route-timeline"><i style={{ backgroundColor: line?.color }} />{index < route.stationIds.length - 1 && <b style={{ backgroundColor: line?.color }} />}</span>
                    <button type="button" onClick={() => onStationSelect(id)}><strong>{stationName(station)}</strong><small>{lang === 'th' ? line?.nameTh : line?.name}</small></button>
                    {transferIndexes.includes(index) && <span className="transfer-tag">{t('changeHere')}</span>}
                  </div>
                )
              })}
            </div>
            <p className="route-estimate"><Clock3 size={14} />{t('rideEstimateNote')}</p>
          </div>
        )}
      </section>
    </div>
  )
}
