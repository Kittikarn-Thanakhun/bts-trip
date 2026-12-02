import { useMemo, useState } from 'react'
import {
  ArrowDownUp, ArrowRight, ArrowUpRight, BusFront, Clock3, Compass,
  Footprints, MapPin, Menu, Navigation, Search, TrainFront, X,
} from 'lucide-react'
import { attractions, categories } from './data/attractions'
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

function SearchBox({ value, onChange, onChoose }) {
  const matches = useMemo(() => {
    const query = value.trim().toLowerCase()
    if (!query) return []
    const stationMatches = stations
      .filter((station) => `${station.name} ${station.nameTh} ${station.code}`.toLowerCase().includes(query))
      .slice(0, 4)
      .map((station) => ({ type: 'station', id: station.id, label: station.name, detail: station.code, stationId: station.id }))
    const attractionMatches = attractions
      .filter((place) => `${place.name} ${place.category}`.toLowerCase().includes(query))
      .slice(0, 4)
      .map((place) => ({ type: 'place', id: place.id, label: place.name, detail: `Near ${stationById[place.stationId].name}`, stationId: place.stationId, place }))
    return [...attractionMatches, ...stationMatches].slice(0, 6)
  }, [value])

  return (
    <div className="search-wrap">
      <Search size={19} aria-hidden="true" />
      <input
        aria-label="Search stations and attractions"
        placeholder="Search a station or a place..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && matches[0]) onChoose(matches[0])
          if (event.key === 'Escape') onChange('')
        }}
      />
      {value && <button className="clear-search" onClick={() => onChange('')} aria-label="Clear search"><X size={16} /></button>}
      {matches.length > 0 && (
        <div className="suggestions" role="listbox">
          {matches.map((match) => (
            <button key={`${match.type}-${match.id}`} role="option" onClick={() => onChoose(match)}>
              <span className="suggestion-icon">{match.type === 'place' ? <MapPin size={16} /> : <TrainFront size={16} />}</span>
              <span><strong>{match.label}</strong><small>{match.detail}</small></span>
              <ArrowUpRight size={15} className="suggestion-arrow" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function AttractionCard({ place, onSelect }) {
  const [imageFailed, setImageFailed] = useState(false)
  return (
    <article className="place-card">
      <button className="place-image-button" onClick={() => onSelect(place)} aria-label={`Show station guide for ${place.name}`}>
        {!imageFailed
          ? <img src={place.image} alt="" loading="lazy" onError={() => setImageFailed(true)} />
          : <span className="image-fallback"><MapPin size={22} /></span>}
        <span className={`place-type ${place.direct ? 'direct' : ''}`}>{place.direct ? 'Connected' : place.category}</span>
      </button>
      <div className="place-copy">
        <div className="place-title-row">
          <h3>{place.name}</h3>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name} Bangkok`)}`} target="_blank" rel="noreferrer" aria-label={`Open ${place.name} in Google Maps`}><ArrowUpRight size={16} /></a>
        </div>
        <p>{place.description}</p>
        <div className="place-distance"><Footprints size={14} /> {place.distance}<span>·</span>{place.category}</div>
      </div>
    </article>
  )
}

function StationDetails({ station, places, onSelectPlace }) {
  const stationLines = station.lineIds.map((id) => lines.find((line) => line.id === id))
  return (
    <div className="station-details">
      <div className="station-heading">
        <span className="station-code">{station.code}</span>
        <h2>{station.name}</h2>
        <p className="thai-name">{station.nameTh}</p>
        <div className="station-line-badges">
          {stationLines.map((line) => <span key={line.id}><i style={{ backgroundColor: line.color }} />{line.name}</span>)}
        </div>
      </div>
      <div className="nearby-heading">
        <div><h3>Worth a stop</h3><span>{places.length} {places.length === 1 ? 'place' : 'places'} nearby</span></div>
        <Compass size={18} />
      </div>
      {places.length
        ? <div className="place-list">{places.map((place) => <AttractionCard key={place.id} place={place} onSelect={onSelectPlace} />)}</div>
        : <div className="empty-places"><MapPin size={20} /><strong>Nothing curated here yet</strong><span>Try a nearby station or search for a place across the network.</span></div>}
      <p className="estimate-note">Walking distances are approximate; check locations and signs on arrival. Connected locations have direct station or skywalk access.</p>
    </div>
  )
}

function RoutePlanner({ origin, destination, setOrigin, setDestination, route, onStationSelect }) {
  const changeStation = (event, setter) => setter(event.target.value)
  const transferIndexes = route?.lineIds.reduce((indexes, lineId, index, lineIds) => {
    if (index > 0 && lineId !== lineIds[index - 1]) indexes.push(index)
    return indexes
  }, []) ?? []

  return (
    <div className="route-planner">
      <div className="route-selectors">
        <div className="route-inputs">
          <label><span className="route-dot origin-dot" />From
            <select value={origin} onChange={(event) => changeStation(event, setOrigin)}>{stations.map((station) => <option key={station.id} value={station.id}>{station.name}</option>)}</select>
          </label>
          <button className="swap-button" onClick={() => { setOrigin(destination); setDestination(origin) }} aria-label="Swap origin and destination"><ArrowDownUp size={16} /></button>
          <label><span className="route-dot destination-dot" />To
            <select value={destination} onChange={(event) => changeStation(event, setDestination)}>{stations.map((station) => <option key={station.id} value={station.id}>{station.name}</option>)}</select>
          </label>
        </div>
        <button className="show-route-button" onClick={() => onStationSelect(destination)}><Navigation size={16} /> Show route</button>
      </div>
      {route && (
        <div className="route-result">
          <div className="route-summary">
            <div><strong>{route.stationIds.length - 1}</strong><span>stops</span></div>
            <div><strong>{route.transfers}</strong><span>{route.transfers === 1 ? 'transfer' : 'transfers'}</span></div>
            <div><strong>{Math.max(3, (route.stationIds.length - 1) * 2 + route.transfers * 5)} min</strong><span>ride estimate</span></div>
          </div>
          <div className="route-station-list">
            {route.stationIds.map((id, index) => {
              const station = stationById[id]
              const line = route.lineIds[index] ? lines.find((item) => item.id === route.lineIds[index]) : lines.find((item) => station.lineIds.includes(item.id))
              return (
                <div className="route-station-row" key={`${id}-${index}`}>
                  <span className="route-timeline"><i style={{ backgroundColor: line?.color }} />{index < route.stationIds.length - 1 && <b style={{ backgroundColor: line?.color }} />}</span>
                  <button onClick={() => onStationSelect(id)}><strong>{station.name}</strong><small>{line?.name}</small></button>
                  {transferIndexes.includes(index) && <span className="transfer-tag">Change here</span>}
                </div>
              )
            })}
          </div>
          <p className="route-estimate"><Clock3 size={14} /> Ride time is a rough estimate; waiting and walking time are not included.</p>
        </div>
      )}
    </div>
  )
}

function App() {
  const [selectedStationId, setSelectedStationId] = useState('siam')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All places')
  const [activeTab, setActiveTab] = useState('explore')
  const [activeLines, setActiveLines] = useState(lines.map((line) => line.id))
  const [origin, setOrigin] = useState('asok')
  const [destination, setDestination] = useState('siam')
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false)

  const selectedStation = stationById[selectedStationId]
  const route = useMemo(() => findRoute(origin, destination), [origin, destination])
  const routeStationIds = activeTab === 'directions' ? route?.stationIds ?? [] : []
  const visiblePlaces = useMemo(() => attractions.filter((place) =>
    place.stationId === selectedStationId && (category === 'All places' || place.category === category),
  ), [selectedStationId, category])
  const chooseSearchResult = (result) => {
    setSelectedStationId(result.stationId)
    setSearch('')
    setMobilePanelOpen(true)
  }
  const chooseStation = (id) => {
    setSelectedStationId(id)
    setMobilePanelOpen(true)
  }
  const chooseAttraction = (place) => {
    setSelectedStationId(place.stationId)
  }
  const toggleLine = (id) => setActiveLines((current) =>
    current.includes(id) ? current.filter((lineId) => lineId !== id) : [...current, id],
  )

  return (
    <div className="app-shell min-h-screen">
      <header className="topbar">
        <a className="brand" href="#" aria-label="BTS Around home">
          <span className="brand-mark"><TrainFront size={20} /></span>
          <span>BTS <b>AROUND</b><small>BANGKOK, YOUR WAY</small></span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a className="active" href="#explore">Explore</a>
          <a href="#planner" onClick={() => setActiveTab('directions')}>Plan a trip</a>
          <a href="#about">About</a>
        </nav>
        <div className="topbar-right"><span><i /> Updated for today's exploring</span><button className="mobile-menu" onClick={() => setMobilePanelOpen((open) => !open)} aria-label="Toggle station panel"><Menu size={20} /></button></div>
      </header>

      <main>
        <section className="intro" id="explore">
          <div className="intro-copy">
            <span className="eyebrow"><span /> THE CITY, CONNECTED</span>
            <h1>Find your next<br /><em>Bangkok</em> moment.</h1>
            <p>Ride the BTS, find the good stuff. Explore stations and the places worth getting off for.</p>
          </div>
          <div className="intro-stats" aria-label="Network overview">
            <div><strong>3</strong><span>lines</span></div>
            <i />
            <div><strong>62</strong><span>stations</span></div>
            <i />
            <div><strong>∞</strong><span>ways to explore</span></div>
          </div>
        </section>

        <section className="workspace">
          <div className="map-column">
            <div className="map-toolbar">
              <SearchBox value={search} onChange={setSearch} onChoose={chooseSearchResult} />
              <button className={`tab-button ${activeTab === 'explore' ? 'selected' : ''}`} onClick={() => setActiveTab('explore')}><Compass size={16} /> Explore</button>
              <button className={`tab-button ${activeTab === 'directions' ? 'selected' : ''}`} onClick={() => setActiveTab('directions')}><ArrowRight size={16} /> Directions</button>
            </div>
            <div className="map-frame">
              <MapView
                stations={stations}
                lines={lines}
                lineStations={lineStations}
                activeLines={activeLines}
                selectedStationId={selectedStationId}
                onSelectStation={chooseStation}
                routeStationIds={routeStationIds}
              />
              <div className="line-legend">
                {lines.map((line) => (
                  <button key={line.id} onClick={() => toggleLine(line.id)} className={!activeLines.includes(line.id) ? 'muted' : ''}>
                    <i style={{ backgroundColor: line.color }} /> {line.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="map-bottom-row">
              <span><strong>{stations.length} stations</strong> across three BTS lines</span>
              <span><i className="map-dot selected-dot" /> Selected <i className="map-dot" /> Other stations</span>
            </div>
            <div className="quick-stations">
              <span>Popular stops</span>
              {['siam', 'asok', 'mo-chit', 'saphan-taksin', 'charoen-nakhon'].map((id) => (
                <button key={id} onClick={() => chooseStation(id)}>{stationById[id].name}<ArrowUpRight size={12} /></button>
              ))}
            </div>
          </div>

          <aside className={`side-panel ${mobilePanelOpen ? 'mobile-open' : ''}`}>
            <div className="panel-mobile-header">
              <span>Station guide</span><button onClick={() => setMobilePanelOpen(false)} aria-label="Close station guide"><X size={18} /></button>
            </div>
            <div className="panel-tabs">
              <button className={activeTab === 'explore' ? 'active' : ''} onClick={() => setActiveTab('explore')}><MapPin size={15} /> Station guide</button>
              <button className={activeTab === 'directions' ? 'active' : ''} onClick={() => setActiveTab('directions')}><BusFront size={15} /> Trip planner</button>
            </div>
            {activeTab === 'directions'
              ? <div id="planner"><RoutePlanner origin={origin} destination={destination} setOrigin={setOrigin} setDestination={setDestination} route={route} onStationSelect={chooseStation} /></div>
              : <StationDetails station={selectedStation} places={visiblePlaces} onSelectPlace={chooseAttraction} />}
          </aside>
        </section>

        <section className="discover-section">
          <div className="discover-header">
            <div><span className="eyebrow">MAKE A DAY OF IT</span><h2>Good things, close by.</h2><p>Hand-picked stops within easy reach of the BTS.</p></div>
            <a href="#explore">Explore the map <ArrowRight size={16} /></a>
          </div>
          <div className="category-row" role="group" aria-label="Filter attractions by category">
            {categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          <div className="discover-grid">
            {attractions.filter((place) => category === 'All places' || place.category === category).slice(0, 6).map((place) => (
              <button className="discover-card" key={place.id} onClick={() => { setSelectedStationId(place.stationId); chooseAttraction(place); setActiveTab('explore'); setMobilePanelOpen(true) }}>
                <img src={place.image} alt="" loading="lazy" />
                <span className="discover-card-tag">{place.category}</span>
                <span className="discover-card-copy"><strong>{place.name}</strong><small><MapPin size={12} /> Near {stationById[place.stationId].name}</small></span>
              </button>
            ))}
          </div>
        </section>

        <section className="route-callout" id="about">
          <div className="callout-icon"><TrainFront size={22} /></div>
          <div><strong>Make the city yours.</strong><p>Pick a station on the map or search a place to get started.</p></div>
          <button onClick={() => { setActiveTab('directions'); window.location.hash = 'planner' }}>Plan your journey <ArrowRight size={16} /></button>
        </section>
      </main>
      <footer>
        <span>© BTS AROUND <i>·</i> Made for curious city days.</span>
        <span>Station order is a curated snapshot; attraction walking distances are estimates.</span>
      </footer>
    </div>
  )
}

export default App
