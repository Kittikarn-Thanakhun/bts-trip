import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, Compass, TrainFront } from 'lucide-react'
import { lineStations, lines, stationById, stations } from './data/stations'
import { translate } from './data/i18n'
import { findRoute } from './utils/routing'
import useUrlState from './hooks/useUrlState'
import Header from './components/Header'
import HeroSection from './components/HeroSection'
import RoutePlanner from './components/RoutePlanner'
import DiscoverSection from './components/DiscoverSection'
import MapView from './MapView'
import './App.css'

export default function App() {
  const [urlState, setUrlState] = useUrlState()
  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem('bts-around-theme')
    return savedTheme === 'dark' ? 'dark' : 'light'
  })
  const [activeLines, setActiveLines] = useState(() => lines.map((line) => line.id))
  const [popupStationId, setPopupStationId] = useState(null)
  const [plannerOpen, setPlannerOpen] = useState(false)
  const [routeVisible, setRouteVisible] = useState(false)
  const lang = urlState.lang
  const t = useCallback((key) => translate(lang, key), [lang])
  const selectedStation = stationById[urlState.station] ?? stations[0]
  const route = useMemo(() => findRoute(urlState.from, urlState.to), [urlState.from, urlState.to])
  const routeStationIds = routeVisible ? route?.stationIds ?? [] : []

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('bts-around-theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#131a16' : '#f5f7f3',
    )
  }, [theme])

  const openPlanner = () => setPlannerOpen(true)
  const selectStation = (stationId) => {
    if (!stationById[stationId]) return
    setUrlState({ station: stationId })
    setPopupStationId(stationId)
  }
  const selectSearchResult = (result) => {
    selectStation(result.stationId)
    document.getElementById('map')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const toggleLine = (lineId) => {
    if (!activeLines.includes(lineId)) {
      setActiveLines([...activeLines, lineId])
      return
    }
    if (activeLines.length === 1) return
    const nextLines = activeLines.filter((id) => id !== lineId)
    setActiveLines(nextLines)
    const popupStation = stationById[popupStationId]
    if (popupStation && !popupStation.lineIds.some((id) => nextLines.includes(id))) {
      setPopupStationId(null)
    }
  }
  const selectPlace = (place) => {
    selectStation(place.stationId)
    document.getElementById('map')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const setOrigin = (stationId) => {
    setUrlState({ from: stationId })
    setRouteVisible(false)
  }
  const setDestination = (stationId) => {
    setUrlState({ to: stationId })
    setRouteVisible(false)
  }

  return (
    <div className="app-shell">
      <Header
        lang={lang}
        onLanguageChange={(nextLang) => setUrlState({ lang: nextLang })}
        theme={theme}
        onThemeToggle={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}
        onPlanClick={openPlanner}
        t={t}
      />
      <main>
        <HeroSection lang={lang} onStationSelect={selectStation} onSearchChoose={selectSearchResult} t={t} />

        <section className="map-section" id="map" aria-labelledby="map-title">
          <div className="section-heading map-section-heading">
            <div>
              <span className="eyebrow">{t('navMap')}</span>
              <h2 id="map-title">{t('mapTitle')}</h2>
              <p>{t('mapDescription')}</p>
            </div>
            <button type="button" className="planner-trigger" onClick={openPlanner} aria-expanded={plannerOpen}>
              <Compass size={17} />{t('openPlanner')}<ArrowRight size={16} />
            </button>
          </div>
          <div className="map-frame">
            <MapView
              stations={stations}
              lines={lines}
              lineStations={lineStations}
              activeLines={activeLines}
              selectedStationId={selectedStation.id}
              onSelectStation={selectStation}
              popupStationId={popupStationId}
              onPopupStationChange={setPopupStationId}
              routeStationIds={routeStationIds}
              lang={lang}
              t={t}
            />
            <RoutePlanner
              isOpen={plannerOpen}
              origin={urlState.from}
              destination={urlState.to}
              setOrigin={setOrigin}
              setDestination={setDestination}
              route={route}
              lang={lang}
              onStationSelect={selectStation}
              onShowRoute={() => setRouteVisible(true)}
              onClose={() => setPlannerOpen(false)}
              t={t}
            />
          </div>
          <div className="map-toolbar">
            <div className="line-legend" role="group" aria-label={t('connectingLines')}>
              {lines.map((line) => (
                <button
                  type="button"
                  key={line.id}
                  aria-pressed={activeLines.includes(line.id)}
                  className={!activeLines.includes(line.id) ? 'muted' : ''}
                  onClick={() => toggleLine(line.id)}
                >
                  <i style={{ backgroundColor: line.color }} />{lang === 'th' ? line.nameTh : line.name}
                </button>
              ))}
            </div>
            <span className="map-legend-status"><i className="selected-marker" />{t('selected')} <i />{t('otherStations')}</span>
          </div>
          <div className="selected-station-note" aria-live="polite">
            <span className="selected-station-code">{selectedStation.code}</span>
            <strong>{lang === 'th' ? selectedStation.nameTh : selectedStation.name}</strong>
            <span>{selectedStation.nameTh}</span>
            <a href={`https://www.google.com/maps/search/?api=1&query=${selectedStation.lat},${selectedStation.lng}`} target="_blank" rel="noreferrer">
              {t('openMaps')} <ArrowRight size={14} />
            </a>
          </div>
        </section>

        <DiscoverSection lang={lang} onSelectPlace={selectPlace} t={t} />

        <section className="route-callout">
          <div className="callout-icon"><TrainFront size={22} /></div>
          <div><strong>{lang === 'th' ? 'ออกไปใช้เมืองในแบบของคุณ' : 'Make the city yours.'}</strong><p>{lang === 'th' ? 'เลือกสถานีบนแผนที่หรือค้นหาสถานที่เพื่อเริ่มต้น' : 'Pick a station on the map or search a place to get started.'}</p></div>
          <button type="button" onClick={openPlanner}>{t('openPlanner')} <ArrowRight size={16} /></button>
        </section>
      </main>
      <footer>
        <span>© BTS AROUND <i>·</i> {t('footerTagline')}</span>
        <span>{t('footerNote')}</span>
      </footer>
      <div className="sr-only" aria-live="polite">{t('selected')}: {lang === 'th' ? selectedStation.nameTh : selectedStation.name}</div>
    </div>
  )
}
