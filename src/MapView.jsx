import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Footprints, MapPin, X } from 'lucide-react'

const VIEWBOX_WIDTH = 1000
const VIEWBOX_HEIGHT = 980

// Coordinates and label placements modeled after the Bangkok Mass Transit schematic map.
const STATION_LAYOUT = {
  // BTS Sukhumvit Line (North)
  'khu-khot': { x: 660, y: 55, label: 'right' },
  'yaek-kor-por-aor': { x: 636, y: 71, label: 'left' },
  'royal-thai-air-force-museum': { x: 612, y: 87, label: 'right' },
  'bhumibol-adulyadej-hospital': { x: 588, y: 103, label: 'right' },
  'saphan-mai': { x: 564, y: 119, label: 'right' },
  'sai-yud': { x: 540, y: 135, label: 'right' },
  'phahon-yothin-59': { x: 516, y: 151, label: 'right' },
  'wat-phra-sri-mahathat': { x: 496, y: 165, label: 'top-left', interchange: '#e56c9b' },
  '11th-infantry-regiment': { x: 496, y: 191, label: 'right' },
  'bang-bua': { x: 496, y: 215, label: 'right' },
  'royal-forest-department': { x: 496, y: 239, label: 'right' },
  'kasetsart-university': { x: 496, y: 263, label: 'right' },
  'sena-nikhom': { x: 496, y: 287, label: 'right' },
  'ratchayothin': { x: 496, y: 311, label: 'right' },
  'phahon-yothin-24': { x: 496, y: 335, label: 'right' },
  'ha-yaek-lat-phrao': { x: 496, y: 363, label: 'left', interchange: '#2b4c8c' },
  'mo-chit': { x: 496, y: 395, label: 'right', interchange: '#2b4c8c' },
  'saphan-khwai': { x: 496, y: 421, label: 'right' },
  'ari': { x: 496, y: 446, label: 'right' },
  'sanam-pao': { x: 496, y: 471, label: 'right' },
  'victory-monument': { x: 496, y: 496, label: 'left' },
  'phaya-thai': { x: 496, y: 521, label: 'left', interchange: '#8b2635' },
  'ratchathewi': { x: 496, y: 543, label: 'left' },
  'siam': { x: 496, y: 568, label: 'top-right', major: true },

  // BTS Sukhumvit Line (East & South)
  'chit-lom': { x: 530, y: 568, label: 'top' },
  'phloen-chit': { x: 564, y: 568, label: 'bottom' },
  'nana': { x: 596, y: 568, label: 'top' },
  'asok': { x: 628, y: 568, label: 'bottom-right', interchange: '#2b4c8c' },
  'phrom-phong': { x: 662, y: 568, label: 'top' },
  'thong-lo': { x: 686, y: 590, label: 'right' },
  'ekkamai': { x: 706, y: 610, label: 'right' },
  'phra-khanong': { x: 726, y: 630, label: 'right' },
  'on-nut': { x: 742, y: 650, label: 'right' },
  'bang-chak': { x: 742, y: 672, label: 'right' },
  'punnawithi': { x: 742, y: 694, label: 'right' },
  'udom-suk': { x: 742, y: 716, label: 'right' },
  'bang-na': { x: 742, y: 738, label: 'right' },
  'bearing': { x: 742, y: 760, label: 'right' },
  'samrong': { x: 742, y: 784, label: 'left', interchange: '#e5b822' },
  'pu-chao': { x: 742, y: 806, label: 'right' },
  'chang-erawan': { x: 742, y: 828, label: 'right' },
  'royal-thai-naval-academy': { x: 742, y: 850, label: 'right' },
  'pak-nam': { x: 742, y: 872, label: 'right' },
  'srinagarindra': { x: 742, y: 894, label: 'right' },
  'phraek-sa': { x: 742, y: 916, label: 'right' },
  'sai-luat': { x: 742, y: 938, label: 'right' },
  'kheha': { x: 764, y: 956, label: 'right' },

  // BTS Silom Line
  'national-stadium': { x: 442, y: 568, label: 'bottom-left' },
  'ratchadamri': { x: 496, y: 597, label: 'right' },
  'sala-daeng': { x: 496, y: 625, label: 'top-right', interchange: '#2b4c8c' },
  'chong-nonsi': { x: 496, y: 653, label: 'left', interchange: '#b5c438' },
  'saint-louis': { x: 496, y: 680, label: 'left' },
  'surasak': { x: 480, y: 704, label: 'right' },
  'saphan-taksin': { x: 460, y: 720, label: 'bottom-right' },
  'krung-thon-buri': { x: 405, y: 730, label: 'bottom', major: true },
  'wongwian-yai': { x: 368, y: 730, label: 'top' },
  'pho-nimit': { x: 331, y: 730, label: 'bottom' },
  'talat-phlu': { x: 294, y: 730, label: 'top', interchange: '#b5c438' },
  'wutthakat': { x: 258, y: 702, label: 'left' },
  'bang-wa': { x: 226, y: 672, label: 'bottom-left', interchange: '#2b4c8c' },

  // BTS Gold Line
  'charoen-nakhon': { x: 426, y: 704, label: 'left' },
  'khlong-san': { x: 416, y: 678, label: 'left' },
}

// Secondary Bangkok transit lines rendered as subtle schematic context from the reference map.
const CONTEXT_LINES = [
  {
    id: 'mrt-pink',
    color: '#e56c9b',
    width: 3.5,
    points: [
      { x: 275, y: 255 }, { x: 220, y: 235 }, { x: 195, y: 165 },
      { x: 496, y: 165 }, { x: 830, y: 165 }, { x: 935, y: 270 }, { x: 945, y: 295 },
    ],
  },
  {
    id: 'mrt-pink-spur',
    color: '#e56c9b',
    width: 3,
    points: [{ x: 330, y: 165 }, { x: 330, y: 95 }],
  },
  {
    id: 'mrt-purple',
    color: '#8b3f93',
    width: 3.5,
    points: [
      { x: 35, y: 255 }, { x: 275, y: 255 }, { x: 355, y: 335 }, { x: 355, y: 415 },
    ],
  },
  {
    id: 'srt-dark-red',
    color: '#a6262e',
    width: 3,
    points: [{ x: 428, y: 55 }, { x: 428, y: 415 }],
  },
  {
    id: 'srt-light-red',
    color: '#c94a4a',
    width: 3,
    points: [
      { x: 180, y: 490 }, { x: 230, y: 490 }, { x: 300, y: 420 }, { x: 428, y: 415 },
    ],
  },
  {
    id: 'mrt-blue',
    color: '#2b4c8c',
    width: 3.5,
    points: [
      { x: 120, y: 672 }, { x: 270, y: 672 }, { x: 270, y: 495 },
      { x: 355, y: 415 }, { x: 428, y: 415 }, { x: 496, y: 395 },
      { x: 496, y: 363 }, { x: 555, y: 363 }, { x: 628, y: 436 },
      { x: 628, y: 625 }, { x: 435, y: 625 }, { x: 375, y: 600 },
      { x: 270, y: 625 }, { x: 270, y: 672 },
    ],
  },
  {
    id: 'arl',
    color: '#8b2635',
    width: 3.5,
    points: [
      { x: 496, y: 521 }, { x: 825, y: 521 }, { x: 950, y: 521 }, { x: 950, y: 565 },
    ],
  },
  {
    id: 'mrt-yellow',
    color: '#e5b822',
    width: 3.5,
    points: [
      { x: 530, y: 363 }, { x: 720, y: 363 }, { x: 825, y: 468 },
      { x: 825, y: 735 }, { x: 785, y: 775 }, { x: 742, y: 784 },
    ],
  },
  {
    id: 'brt',
    color: '#b5c438',
    width: 2.5,
    points: [
      { x: 496, y: 653 }, { x: 530, y: 685 }, { x: 530, y: 745 },
      { x: 460, y: 790 }, { x: 330, y: 790 }, { x: 294, y: 730 },
    ],
  },
]

const CHAO_PHRAYA_RIVER =
  'M 180 70 L 180 260 Q 180 285 210 310 L 290 375 Q 345 420 355 475 L 355 520 Q 355 545 338 568 Q 325 588 355 615 L 425 668 Q 445 688 445 715 Q 445 745 475 778 L 535 815 Q 560 825 580 792 Q 600 765 630 792 Q 660 825 655 885 L 625 960'

function roundedSchematicPath(points, radius = 10) {
  if (!points.length) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`
  if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`

  let path = `M ${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = points[i - 1]
    const curr = points[i]
    const next = points[i + 1]

    const v1x = prev.x - curr.x
    const v1y = prev.y - curr.y
    const v2x = next.x - curr.x
    const v2y = next.y - curr.y

    const len1 = Math.hypot(v1x, v1y)
    const len2 = Math.hypot(v2x, v2y)

    if (len1 < 0.01 || len2 < 0.01) {
      path += ` L ${curr.x} ${curr.y}`
      continue
    }

    const r = Math.min(radius, len1 * 0.4, len2 * 0.4)
    const p1x = curr.x + (v1x / len1) * r
    const p1y = curr.y + (v1y / len1) * r
    const p2x = curr.x + (v2x / len2) * r
    const p2y = curr.y + (v2y / len2) * r

    path += ` L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${curr.x} ${curr.y} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`
  }

  const last = points[points.length - 1]
  path += ` L ${last.x} ${last.y}`
  return path
}

function getLabelProps(placement) {
  switch (placement) {
    case 'left':
      return { dx: -9, dy: 3, anchor: 'end' }
    case 'top':
      return { dx: 0, dy: -9, anchor: 'middle' }
    case 'bottom':
      return { dx: 0, dy: 14, anchor: 'middle' }
    case 'top-left':
      return { dx: -9, dy: -8, anchor: 'end' }
    case 'top-right':
      return { dx: 9, dy: -8, anchor: 'start' }
    case 'bottom-right':
      return { dx: 9, dy: 12, anchor: 'start' }
    case 'bottom-left':
      return { dx: -9, dy: 12, anchor: 'end' }
    case 'right':
    default:
      return { dx: 9, dy: 3, anchor: 'start' }
  }
}

function StationNode({ station, layout, color, selected, onSelect, lang }) {
  const { dx, dy, anchor } = getLabelProps(layout.label)
  const isInterchange = station.lineIds.length > 1 || Boolean(layout.interchange)
  const labelText = lang === 'th' ? station.nameTh : station.name
  const fontSize = layout.major ? 10 : labelText.length > 22 ? 7.5 : 8.5

  return (
    <g
      className={`schematic-station${selected ? ' selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`${labelText} (${station.code})`}
      onClick={() => onSelect(station.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(station.id)
        }
      }}
    >
      <title>{labelText} ({station.code})</title>
      {selected && (
        <circle
          className="station-selection-halo"
          cx={layout.x}
          cy={layout.y}
          r={isInterchange ? 10.5 : 8.5}
        />
      )}
      {isInterchange ? (
        <>
          <circle
            cx={layout.x}
            cy={layout.y}
            r={selected ? 6.5 : 5.5}
            fill="var(--map-bg)"
            stroke={selected ? 'var(--accent)' : layout.interchange ?? color}
            strokeWidth="2.2"
          />
          <circle
            cx={layout.x}
            cy={layout.y}
            r={2.3}
            fill={selected ? 'var(--accent)' : color}
          />
        </>
      ) : (
        <circle
          className="station-node"
          cx={layout.x}
          cy={layout.y}
          r={selected ? 5 : 3.6}
          fill={selected ? 'var(--accent)' : color}
        />
      )}
      <text
        x={layout.x + dx}
        y={layout.y + dy}
        textAnchor={anchor}
        fontSize={fontSize}
        className="station-label"
      >
        {labelText}
      </text>
    </g>
  )
}

export default function MapView({
  stations,
  lines,
  lineStations,
  activeLines,
  selectedStationId,
  onSelectStation,
  popupStationId,
  onPopupStationChange,
  routeStationIds,
  attractions = [],
  lang = 'en',
  t,
}) {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [popupPos, setPopupPos] = useState(null)
  const dragRef = useRef(null)
  const viewportRef = useRef(null)
  const svgRef = useRef(null)

  const popupStation = useMemo(() => {
    const found = stations.find((station) => station.id === popupStationId)
    if (!found) return null
    return found.lineIds.some((lineId) => activeLines.includes(lineId)) ? found : null
  }, [stations, popupStationId, activeLines])

  const popupPlaces = useMemo(
    () => (popupStationId ? attractions.filter((place) => place.stationId === popupStationId) : []),
    [attractions, popupStationId],
  )

  useEffect(() => {
    if (!popupStationId) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onPopupStationChange(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [popupStationId, onPopupStationChange])

  useLayoutEffect(() => {
    const updatePopupPosition = () => {
      if (!popupStationId || !svgRef.current || !viewportRef.current) {
        setPopupPos(null)
        return
      }
      const layout = STATION_LAYOUT[popupStationId]
      const ctm = svgRef.current.getScreenCTM()
      if (!layout || !ctm) {
        setPopupPos(null)
        return
      }
      const rect = viewportRef.current.getBoundingClientRect()
      const point = svgRef.current.createSVGPoint()
      point.x = layout.x
      point.y = layout.y
      const screenPoint = point.matrixTransform(ctm)
      const localX = screenPoint.x - rect.left
      const localY = screenPoint.y - rect.top

      const cardWidth = Math.min(340, rect.width - 24)
      const cardHeight = 290
      const preferLeft = localX > rect.width * 0.58
      const rawLeft = preferLeft ? localX - cardWidth - 16 : localX + 16
      const rawTop = localY - 32

      setPopupPos({
        left: Math.max(12, Math.min(rawLeft, rect.width - cardWidth - 12)),
        top: Math.max(12, Math.min(rawTop, rect.height - cardHeight - 12)),
      })
    }

    updatePopupPosition()
    window.addEventListener('resize', updatePopupPosition)
    return () => window.removeEventListener('resize', updatePopupPosition)
  }, [popupStationId, zoom, pan])

  const linePaths = useMemo(() => Object.fromEntries(
    lines.map((line) => {
      const points = lineStations[line.id]
        .map((id) => STATION_LAYOUT[id])
        .filter(Boolean)
      return [line.id, roundedSchematicPath(points, 12)]
    }),
  ), [lines, lineStations])

  const routePath = useMemo(() => {
    const points = routeStationIds.map((id) => STATION_LAYOUT[id]).filter(Boolean)
    return points.length > 1 ? roundedSchematicPath(points, 12) : ''
  }, [routeStationIds])

  const handleStationSelect = (id) => {
    onSelectStation(id)
    onPopupStationChange(id)
  }

  const handlePointerDown = (event) => {
    if (
      event.target.closest('.schematic-station')
      || event.target.closest('.station-popup')
      || event.target.closest('.map-zoom-controls')
      || event.target.closest('.planner-popover')
      || event.target.closest('.planner-toggle-btn')
    ) {
      return
    }
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    }
  }

  const handlePointerMove = (event) => {
    if (!dragRef.current) return
    const dx = event.clientX - dragRef.current.startX
    const dy = event.clientY - dragRef.current.startY
    if (Math.hypot(dx, dy) > 3) dragRef.current.moved = true
    setPan({
      x: dragRef.current.originX + dx,
      y: dragRef.current.originY + dy,
    })
  }

  const handlePointerUp = () => {
    if (dragRef.current && !dragRef.current.moved) {
      onPopupStationChange(null)
    }
    dragRef.current = null
  }

  const resetView = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  return (
    <div
      ref={viewportRef}
      className="schematic-viewport"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => { dragRef.current = null }}
    >
      <svg
        ref={svgRef}
        className="schematic-map"
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label="Interactive schematic map of BTS routes and stations"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        <g className="river-layer" aria-hidden="true">
          <path d={CHAO_PHRAYA_RIVER} className="chao-phraya-river" />
        </g>

        <g className="context-network-layer" aria-hidden="true">
          {CONTEXT_LINES.map((line) => (
            <path
              key={line.id}
              d={roundedSchematicPath(line.points, 12)}
              fill="none"
              stroke={line.color}
              strokeWidth={line.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.34"
            />
          ))}
        </g>

        <g className="route-layer">
          {lines
            .filter((line) => activeLines.includes(line.id))
            .map((line) => (
              <path
                key={line.id}
                d={linePaths[line.id]}
                fill="none"
                stroke={line.color}
                strokeWidth={line.id === 'gold' ? 5.5 : 6.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="schematic-route"
              />
            ))}
          {routePath && <path d={routePath} className="planned-route" />}
        </g>

        <g className="station-layer">
          {stations
            .filter((station) => station.lineIds.some((lineId) => activeLines.includes(lineId)))
            .map((station) => {
              const layout = STATION_LAYOUT[station.id]
              if (!layout) return null
              const line = lines.find(
                (item) => station.lineIds.includes(item.id) && activeLines.includes(item.id),
              )
              return (
                <StationNode
                  key={station.id}
                  station={station}
                  layout={layout}
                  color={line?.color ?? '#78b82a'}
                  selected={station.id === selectedStationId}
                  onSelect={handleStationSelect}
                  lang={lang}
                />
              )
            })}
        </g>
      </svg>

      {popupStation && popupPos && (
        <div
          className="station-popup"
          role="dialog"
          aria-label={lang === 'th' ? popupStation.nameTh : popupStation.name}
          style={{ left: `${popupPos.left}px`, top: `${popupPos.top}px` }}
        >
          <div className="station-popup-header">
            <div>
              <div className="station-popup-badges">
                <span className="station-popup-code">{popupStation.code}</span>
                {popupStation.lineIds.map((lineId) => {
                  const line = lines.find((item) => item.id === lineId)
                  return line ? (
                    <span key={line.id} className="station-popup-line">
                      <i style={{ backgroundColor: line.color }} />
                      {t?.lines?.[line.id] ?? line.name}
                    </span>
                  ) : null
                })}
              </div>
              <h4>{lang === 'th' ? popupStation.nameTh : popupStation.name}</h4>
              <p>{lang === 'th' ? popupStation.name : popupStation.nameTh}</p>
            </div>
            <button
              type="button"
              className="station-popup-close"
              onClick={() => onPopupStationChange(null)}
              aria-label={t?.map?.closePopup ?? 'Close station popup'}
            >
              <X size={14} />
            </button>
          </div>

          <div className="station-popup-body">
            {popupPlaces.length > 0 ? (
              <ul className="station-popup-list">
                {popupPlaces.map((place) => {
                  const placeTitle = lang === 'th' ? place.nameTh : place.name
                  const placeDesc = lang === 'th' ? place.descriptionTh : place.description
                  const placeDist = lang === 'th' ? place.distanceTh : place.distance
                  return (
                    <li key={place.id} className="station-popup-item">
                      {place.image && (
                        <img
                          className="station-popup-thumb"
                          src={place.image}
                          alt={placeTitle}
                          loading="lazy"
                        />
                      )}
                      <div className="station-popup-item-content">
                        <div className="station-popup-item-top">
                          <strong>{placeTitle}</strong>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name} Bangkok`)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="station-popup-maplink"
                            aria-label={`${placeTitle} — ${t?.station?.openMaps ?? 'Open in Google Maps'}`}
                          >
                            <ArrowUpRight size={13} />
                          </a>
                        </div>
                        <p className="station-popup-desc">{placeDesc}</p>
                        <div className="station-popup-meta">
                          <span className={`station-popup-tag${place.direct ? ' direct' : ''}`}>
                            {place.direct
                              ? (t?.station?.connected ?? 'Connected')
                              : (t?.categories?.[place.category] ?? place.category)}
                          </span>
                          <span className="station-popup-distance">
                            <Footprints size={11} aria-hidden="true" />
                            <span>{placeDist}</span>
                          </span>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="station-popup-empty">
                <MapPin size={14} aria-hidden="true" />
                <span>{t?.map?.emptyPopup ?? 'No curated attractions listed near this station yet.'}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="map-zoom-controls" aria-label="Map zoom controls">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.25).toFixed(2)))}
          aria-label={t?.map?.zoomIn ?? 'Zoom in'}
        >
          +
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.25).toFixed(2)))}
          aria-label={t?.map?.zoomOut ?? 'Zoom out'}
        >
          −
        </button>
        {(zoom !== 1 || pan.x !== 0 || pan.y !== 0) && (
          <button type="button" onClick={resetView} aria-label={t?.map?.reset ?? 'Reset'}>
            {t?.map?.reset ?? 'Reset'}
          </button>
        )}
      </div>
    </div>
  )
}
