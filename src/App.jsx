import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownUp, ArrowUpRight, Clock3, MapPin, Moon, Search, Sun, TrainFront, X,
} from 'lucide-react'
import heroImage from './assets/hero-bangkok.jpg'
import { attractions, categories } from './data/attractions'
import { translations } from './data/i18n'
import { lineStations, lines, stationById, stations } from './data/stations'
import MapView from './MapView'
import './App.css'

function findRoute(originId, destinationId) {
  if (!originId || !destinationId) return null
  if (originId === destinationId) return { stationIds: [originId], lineIds: [], transfers: 0 }

  const adjacency = new Map(stations.map((station) => [station.id, new Set()]))
  Object.values(lineStations).forEach((sequence) => {
    sequence.forEach((id, index) => {
      if (index > 0) {
        adjacency.get(id).add(sequence[index - 1])
        adjacency.get(sequence[index - 1]).add(id)
      }
    })
  })

  const previous = new Map([[originId, null]])
  const queue = [originId]
  while (queue.length) {
    const current = queue.shift()
    if (current === destinationId) break
    for (const neighbor of adjacency.get(current)) {
      if (!previous.has(neighbor)) {
        previous.set(neighbor, current)
        queue.push(neighbor)
      }
    }
  }
  if (!previous.has(destinationId)) return null

  const stationIds = []
  for (let id = destinationId; id; id = previous.get(id)) stationIds.unshift(id)
  const lineIds = stationIds.slice(1).map((id, index) => {
    const before = stationById[stationIds[index]]
    const after = stationById[id]
    return before.lineIds.find((lineId) => after.lineIds.includes(lineId))
  })
  return {
    stationIds,
    lineIds,
    transfers: lineIds.filter((lineId, index) => index > 0 && lineId !== lineIds[index - 1]).length,
  }
}

function SearchBox({ value, onChange, onChoose, lang, t }) {
  const matches = useMemo(() => {
    const query = value.trim().toLowerCase()
    if (!query) return []
    const stationMatches = stations
      .filter((station) => `${station.name} ${station.nameTh} ${station.code}`.toLowerCase().includes(query))
      .slice(0, 4)
      .map((station) => ({
        type: 'station',
        id: station.id,
        label: lang === 'th' ? station.nameTh : station.name,
        detail: `${station.code} · ${lang === 'th' ? station.name : station.nameTh}`,
        stationId: station.id,
      }))
    const attractionMatches = attractions
      .filter((place) => `${place.name} ${place.nameTh} ${place.category}`.toLowerCase().includes(query))
      .slice(0, 4)
      .map((place) => {
        const st = stationById[place.stationId]
        return {
          type: 'place',
          id: place.id,
          label: lang === 'th' ? place.nameTh : place.name,
          detail: `${t.search.near} ${lang === 'th' ? st.nameTh : st.name}`,
          stationId: place.stationId,
        }
      })
    return [...attractionMatches, ...stationMatches].slice(0, 6)
  }, [value, lang, t])

  return (
    <div className="search-wrap">
      <Search size={18} aria-hidden="true" className="search-icon" />
      <input
        aria-label={t.search.ariaLabel}
        placeholder={t.search.placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && matches[0]) onChoose(matches[0])
          if (event.key === 'Escape') onChange('')
        }}
      />
      {value && (
        <button
          type="button"
          className="clear-search"
          onClick={() => onChange('')}
          aria-label={t.search.clear}
        >
          <X size={15} />
        </button>
      )}
      {matches.length > 0 && (
        <div className="suggestions" role="listbox">
          {matches.map((match) => (
            <button
              type="button"
              key={`${match.type}-${match.id}`}
              role="option"
              onClick={() => onChoose(match)}
            >
              <span className="suggestion-icon">
                {match.type === 'place' ? <MapPin size={15} /> : <TrainFront size={15} />}
              </span>
              <span>
                <strong>{match.label}</strong>
                <small>{match.detail}</small>
              </span>
              <ArrowUpRight size={15} className="suggestion-arrow" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function RoutePlanner({ origin, destination, setOrigin, setDestination, route, onStationSelect, onClose, lang, t }) {
  const transferIndexes = route?.lineIds.reduce((indexes, lineId, index, lineIds) => {
    if (index > 0 && lineId !== lineIds[index - 1]) indexes.push(index)
    return indexes
  }, []) ?? []

  return (
    <div className="planner-popover" role="dialog" aria-label={t.tabs.planner}>
      <div className="planner-popover-header">
        <span>
          <TrainFront size={15} />
          {t.tabs.planner}
        </span>
        <button type="button" onClick={onClose} aria-label="Close">
          <X size={15} />
        </button>
      </div>

      <div className="planner-popover-body">
        <div className="route-inputs">
          <label>
            <span className="route-dot origin-dot" />
            <span className="route-label-text">{t.planner.from}</span>
            <select value={origin} onChange={(event) => setOrigin(event.target.value)}>
              {stations.map((station) => (
                <option key={station.id} value={station.id}>
                  {station.code} · {lang === 'th' ? station.nameTh : station.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="swap-button"
            onClick={() => {
              setOrigin(destination)
              setDestination(origin)
            }}
            aria-label={t.planner.swap}
          >
            <ArrowDownUp size={15} />
          </button>

          <label>
            <span className="route-dot destination-dot" />
            <span className="route-label-text">{t.planner.to}</span>
            <select value={destination} onChange={(event) => setDestination(event.target.value)}>
              {stations.map((station) => (
                <option key={station.id} value={station.id}>
                  {station.code} · {lang === 'th' ? station.nameTh : station.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {route && (
          <div className="route-result">
            <div className="route-summary">
              <div>
                <strong>{route.stationIds.length - 1}</strong>
                <span>{t.planner.stops}</span>
              </div>
              <div>
                <strong>{route.transfers}</strong>
                <span>{route.transfers === 1 ? t.planner.transfer : t.planner.transfers}</span>
              </div>
              <div>
                <strong>{Math.max(3, (route.stationIds.length - 1) * 2 + route.transfers * 5)} {t.planner.min}</strong>
                <span>{t.planner.estTime}</span>
              </div>
            </div>

            <div className="route-station-list">
              {route.stationIds.map((id, index) => {
                const station = stationById[id]
                const line = route.lineIds[index]
                  ? lines.find((item) => item.id === route.lineIds[index])
                  : lines.find((item) => station.lineIds.includes(item.id))
                return (
                  <div className="route-station-row" key={`${id}-${index}`}>
                    <span className="route-timeline">
                      <i style={{ backgroundColor: line?.color }} />
                      {index < route.stationIds.length - 1 && <b style={{ backgroundColor: line?.color }} />}
                    </span>
                    <button type="button" onClick={() => onStationSelect(id)}>
                      <strong>{lang === 'th' ? station.nameTh : station.name}</strong>
                      <small>{t.lines[line?.id] ?? line?.name}</small>
                    </button>
                    {transferIndexes.includes(index) && (
                      <span className="transfer-tag">{t.planner.changeHere}</span>
                    )}
                  </div>
                )
              })}
            </div>

            <p className="route-estimate">
              <Clock3 size={13} aria-hidden="true" />
              <span>{t.planner.note}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('bts-lang') || 'en')
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('bts-theme')
    if (saved) return saved
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const [selectedStationId, setSelectedStationId] = useState('siam')
  const [popupStationId, setPopupStationId] = useState(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All places')
  const [plannerOpen, setPlannerOpen] = useState(false)
  const [activeLines, setActiveLines] = useState(() => lines.map((line) => line.id))
  const [origin, setOrigin] = useState('asok')
  const [destination, setDestination] = useState('siam')

  const t = translations[lang] ?? translations.en

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('lang', lang)
    localStorage.setItem('bts-theme', theme)
    localStorage.setItem('bts-lang', lang)
  }, [theme, lang])

  const route = useMemo(() => findRoute(origin, destination), [origin, destination])
  const routeStationIds = plannerOpen ? route?.stationIds ?? [] : []

  const filteredDiscover = useMemo(
    () => attractions.filter((place) => category === 'All places' || place.category === category).slice(0, 6),
    [category],
  )

  const focusStationOnMap = (stationId) => {
    setSelectedStationId(stationId)
    setPopupStationId(stationId)
    document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const chooseSearchResult = (result) => {
    setSearch('')
    focusStationOnMap(result.stationId)
  }

  const toggleLine = (id) => setActiveLines((current) => (
    current.includes(id)
      ? (current.length > 1 ? current.filter((lineId) => lineId !== id) : current)
      : [...current, id]
  ))

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#top" aria-label="BTS Around home">
            <span className="brand-mark"><TrainFront size={19} /></span>
            <span>
              BTS <b>AROUND</b>
              <small>{t.brandSub}</small>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#workspace">{t.nav.map}</a>
            <a href="#discover">{t.nav.discover}</a>
            <a href="#workspace" onClick={() => setPlannerOpen(true)}>{t.nav.planner}</a>
          </nav>

          <div className="topbar-actions">
            <div className="lang-switch" role="group" aria-label={t.langSwitch}>
              <button
                type="button"
                className={lang === 'th' ? 'active' : ''}
                onClick={() => setLang('th')}
              >
                TH
              </button>
              <button
                type="button"
                className={lang === 'en' ? 'active' : ''}
                onClick={() => setLang('en')}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? t.theme.toLight : t.theme.toDark}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="page-container">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              {t.hero.eyebrow}
            </span>
            <h1>
              {t.hero.titleStart}
              <br />
              <em>{t.hero.titleAccent}</em>
            </h1>
            <p className="hero-subtitle">{t.hero.subtitle}</p>

            <div className="hero-search">
              <SearchBox value={search} onChange={setSearch} onChoose={chooseSearchResult} lang={lang} t={t} />
            </div>

            <div className="hero-stats" aria-label="Network overview">
              <div>
                <strong>{t.hero.linesCount}</strong>
                <span>{t.hero.linesLabel}</span>
              </div>
              <i />
              <div>
                <strong>{t.hero.stationsCount}</strong>
                <span>{t.hero.stationsLabel}</span>
              </div>
              <i />
              <div>
                <strong>{t.hero.placesCount}</strong>
                <span>{t.hero.placesLabel}</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <img src={heroImage} alt="Bangkok BTS Skytrain and city skyline" />
            <button
              type="button"
              className="hero-visual-badge"
              onClick={() => focusStationOnMap('siam')}
            >
              <div>
                <small>{t.hero.featuredLabel}</small>
                <strong>{t.hero.featuredStation}</strong>
                <span>{t.hero.featuredPlace}</span>
              </div>
              <ArrowUpRight size={17} />
            </button>
          </div>
        </section>

        <section className="workspace" id="workspace">
          <div className="map-frame">
            <MapView
              stations={stations}
              lines={lines}
              lineStations={lineStations}
              activeLines={activeLines}
              selectedStationId={selectedStationId}
              onSelectStation={setSelectedStationId}
              popupStationId={popupStationId}
              onPopupStationChange={setPopupStationId}
              routeStationIds={routeStationIds}
              attractions={attractions}
              lang={lang}
              t={t}
            />

            <div className="line-legend" aria-label={t.map.legendHint}>
              {lines.map((line) => (
                <button
                  type="button"
                  key={line.id}
                  onClick={() => toggleLine(line.id)}
                  className={!activeLines.includes(line.id) ? 'muted' : ''}
                >
                  <i style={{ backgroundColor: line.color }} />
                  <span>{t.lines[line.id] ?? line.name}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`planner-toggle-btn${plannerOpen ? ' active' : ''}`}
              onClick={() => setPlannerOpen((open) => !open)}
            >
              <TrainFront size={15} />
              <span>{t.tabs.planner}</span>
            </button>

            {plannerOpen && (
              <RoutePlanner
                origin={origin}
                destination={destination}
                setOrigin={setOrigin}
                setDestination={setDestination}
                route={route}
                onStationSelect={focusStationOnMap}
                onClose={() => setPlannerOpen(false)}
                lang={lang}
                t={t}
              />
            )}
          </div>
        </section>

        <section className="discover-section" id="discover">
          <div className="discover-header">
            <div>
              <span className="eyebrow">{t.discover.eyebrow}</span>
              <h2>{t.discover.title}</h2>
              <p>{t.discover.subtitle}</p>
            </div>
            <a href="#workspace" className="discover-back-link">
              {t.discover.exploreMap}
              <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="category-row" role="group" aria-label="Categories">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? 'active' : ''}
                onClick={() => setCategory(item)}
              >
                {t.categories[item] ?? item}
              </button>
            ))}
          </div>

          <div className="discover-grid">
            {filteredDiscover.map((place) => {
              const st = stationById[place.stationId]
              const title = lang === 'th' ? place.nameTh : place.name
              const stationName = lang === 'th' ? st.nameTh : st.name
              const distance = lang === 'th' ? place.distanceTh : place.distance
              return (
                <button
                  type="button"
                  className="discover-card"
                  key={place.id}
                  onClick={() => focusStationOnMap(place.stationId)}
                >
                  <img src={place.image} alt={title} loading="lazy" />
                  <span className="discover-card-tag">{t.categories[place.category] ?? place.category}</span>
                  <span className="discover-card-copy">
                    <strong>{title}</strong>
                    <small>
                      <MapPin size={12} />
                      {t.discover.nearPrefix} {stationName} · {distance}
                    </small>
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>{t.footer.copy}</span>
        <span>{t.footer.disclaimer}</span>
      </footer>
    </div>
  )
}

export default App
