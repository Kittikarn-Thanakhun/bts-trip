import { useCallback, useEffect, useMemo, useState } from 'react'
import ExploreView from './components/ExploreView'
import Header from './components/Header'
import MobileNavBar from './components/MobileNavBar'
import PlaceDetailModal from './components/PlaceDetailModal'
import RoutePlanner from './components/RoutePlanner'
import SavedTripView from './components/SavedTripView'
import StationDrawer from './components/StationDrawer'
import { attractionById } from './data/attractions'
import { translations } from './data/i18n'
import { lineStations, lines, stationById, stations } from './data/stations'
import useSavedPlaces from './hooks/useSavedPlaces'
import useUrlState from './hooks/useUrlState'
import MapView from './MapView'
import { findRoute } from './utils/routing'
import './App.css'

function App() {
  const [urlState, setUrlState] = useUrlState()
  const {
    savedIds,
    savedCount,
    isSaved,
    toggleSave,
    clearAll,
    groupedByStation,
    importedCount,
    dismissImportedBanner,
  } = useSavedPlaces()

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('bts-theme')
    if (saved === 'dark' || saved === 'light') return saved
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  const [activeLines, setActiveLines] = useState(() => lines.map((line) => line.id))
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(false)
  const [centerSignal, setCenterSignal] = useState(0)

  const { view, station: selectedStationId, from: origin, to: destination, place: activePlaceId, lang } = urlState
  const t = translations[lang] ?? translations.th

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('bts-theme', theme)
  }, [theme])

  const selectedStation = stationById[selectedStationId] ?? stationById.siam
  const activePlace = activePlaceId ? attractionById[activePlaceId] ?? null : null

  const route = useMemo(() => findRoute(origin, destination), [origin, destination])
  const routeStationIds = view === 'planner' ? (route?.stationIds ?? []) : []

  const ensureStationVisible = useCallback((stationId) => {
    const st = stationById[stationId]
    if (!st) return
    setActiveLines((current) => {
      if (st.lineIds.some((id) => current.includes(id))) return current
      return [...current, st.lineIds[0]]
    })
  }, [])

  const handleSelectStation = useCallback((stationId, { switchToMap = false, expandMobile = true } = {}) => {
    ensureStationVisible(stationId)
    setUrlState(switchToMap ? { view: 'map', station: stationId } : { station: stationId }, { push: switchToMap })
    setCenterSignal((n) => n + 1)
    if (expandMobile) setMobileSheetExpanded(true)
  }, [ensureStationVisible, setUrlState])

  const handleOpenPlace = useCallback((place) => {
    if (!place) return
    ensureStationVisible(place.stationId)
    setUrlState({ station: place.stationId, place: place.id }, { push: true })
  }, [ensureStationVisible, setUrlState])

  const handleClosePlace = useCallback(() => {
    setUrlState({ place: '' })
  }, [setUrlState])

  const handleSetOrigin = useCallback((stationId) => {
    ensureStationVisible(stationId)
    setUrlState({ view: 'planner', from: stationId, station: stationId }, { push: true })
    setCenterSignal((n) => n + 1)
  }, [ensureStationVisible, setUrlState])

  const handleSetDestination = useCallback((stationId) => {
    ensureStationVisible(stationId)
    setUrlState({ view: 'planner', to: stationId, station: stationId }, { push: true })
    setCenterSignal((n) => n + 1)
  }, [ensureStationVisible, setUrlState])

  const handleToggleLine = useCallback((id) => {
    setActiveLines((current) => (
      current.includes(id)
        ? (current.length > 1 ? current.filter((lineId) => lineId !== id) : current)
        : [...current, id]
    ))
  }, [])

  const isSplitWorkspace = view === 'map' || view === 'planner'

  return (
    <div className={`app-shell view-${view}`}>
      <Header
        activeView={view}
        onChangeView={(nextView) => {
          setUrlState({ view: nextView }, { push: true })
          if (nextView === 'map') setMobileSheetExpanded(false)
        }}
        savedCount={savedCount}
        lang={lang}
        onToggleLang={(nextLang) => setUrlState({ lang: nextLang })}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onSelectStation={(stId) => handleSelectStation(stId, { switchToMap: true, expandMobile: true })}
        onSelectPlace={handleOpenPlace}
        t={t}
      />

      <main className={`app-main${isSplitWorkspace ? ' is-split' : ' is-scroll'}`}>
        {isSplitWorkspace && (
          <div className={`split-workspace${view === 'planner' ? ' is-planner' : ''}`}>
            <section className="map-stage" aria-label={t.map.ariaLabel}>
              <MapView
                stations={stations}
                lines={lines}
                lineStations={lineStations}
                activeLines={activeLines}
                onToggleLine={handleToggleLine}
                selectedStationId={selectedStationId}
                onSelectStation={(stId) => handleSelectStation(stId, { expandMobile: true })}
                routeStationIds={routeStationIds}
                centerSignal={centerSignal}
                lang={lang}
                t={t}
              />
            </section>

            {view === 'map' ? (
              <StationDrawer
                station={selectedStation}
                lang={lang}
                t={t}
                isSaved={isSaved}
                onToggleSave={toggleSave}
                onSelectStation={(stId) => handleSelectStation(stId, { expandMobile: true })}
                onSelectPlace={handleOpenPlace}
                onSetOrigin={handleSetOrigin}
                onSetDestination={handleSetDestination}
                mobileExpanded={mobileSheetExpanded}
                onToggleMobileExpand={() => setMobileSheetExpanded((v) => !v)}
              />
            ) : (
              <RoutePlanner
                origin={origin}
                destination={destination}
                onChangeOrigin={(stId) => setUrlState({ from: stId, station: stId })}
                onChangeDestination={(stId) => setUrlState({ to: stId, station: stId })}
                route={route}
                onSelectStation={(stId) => handleSelectStation(stId, { switchToMap: true, expandMobile: true })}
                onSelectPlace={handleOpenPlace}
                isSaved={isSaved}
                onToggleSave={toggleSave}
                lang={lang}
                t={t}
              />
            )}
          </div>
        )}

        {view === 'explore' && (
          <ExploreView
            lang={lang}
            t={t}
            isSaved={isSaved}
            onToggleSave={toggleSave}
            onSelectPlace={handleOpenPlace}
            onFocusStation={(stId) => handleSelectStation(stId, { switchToMap: true, expandMobile: true })}
          />
        )}

        {view === 'saved' && (
          <SavedTripView
            savedIds={savedIds}
            groupedByStation={groupedByStation}
            importedCount={importedCount}
            onDismissImported={dismissImportedBanner}
            onToggleSave={toggleSave}
            onClearAll={clearAll}
            onSelectPlace={handleOpenPlace}
            onPlanRouteTo={handleSetDestination}
            onFocusStation={(stId) => handleSelectStation(stId, { switchToMap: true, expandMobile: true })}
            onGoExplore={() => setUrlState({ view: 'explore' }, { push: true })}
            onGoMap={() => setUrlState({ view: 'map' }, { push: true })}
            lang={lang}
            t={t}
          />
        )}
      </main>

      <MobileNavBar
        activeView={view}
        onChangeView={(nextView) => {
          setUrlState({ view: nextView }, { push: true })
          if (nextView === 'map') setMobileSheetExpanded(false)
        }}
        savedCount={savedCount}
        t={t}
      />

      <PlaceDetailModal
        place={activePlace}
        lang={lang}
        t={t}
        isSaved={activePlace ? isSaved(activePlace.id) : false}
        onToggleSave={toggleSave}
        onPlanRouteTo={handleSetDestination}
        onFocusStation={(stId) => handleSelectStation(stId, { switchToMap: true, expandMobile: true })}
        onClose={handleClosePlace}
      />
    </div>
  )
}

export default App
