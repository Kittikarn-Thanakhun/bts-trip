import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Layers, Maximize2, Minus, Plus, Sparkles } from 'lucide-react'
import { attractionsByStation, popularStationIds } from './data/attractions'
import { stationById } from './data/stations'

const VIEWBOX_WIDTH = 1000
const VIEWBOX_HEIGHT = 980
const MIN_ZOOM = 0.85
const MAX_ZOOM = 2.8

// Schematic coordinates modeled after the Bangkok Mass Transit network map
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
  'siam': { x: 496, y: 568, label: 'top-left', major: true },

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
      return { dx: -11, dy: 3, anchor: 'end' }
    case 'top':
      return { dx: 0, dy: -11, anchor: 'middle' }
    case 'bottom':
      return { dx: 0, dy: 16, anchor: 'middle' }
    case 'top-left':
      return { dx: -10, dy: -9, anchor: 'end' }
    case 'top-right':
      return { dx: 11, dy: -9, anchor: 'start' }
    case 'bottom-right':
      return { dx: 11, dy: 13, anchor: 'start' }
    case 'bottom-left':
      return { dx: -10, dy: 13, anchor: 'end' }
    case 'right':
    default:
      return { dx: 11, dy: 3, anchor: 'start' }
  }
}

function StationNode({
  station,
  layout,
  color,
  selected,
  onRoute,
  routeRole,
  placeCount,
  onSelect,
  lang,
}) {
  const { dx, dy, anchor } = getLabelProps(layout.label)
  const isInterchange = station.lineIds.length > 1 || Boolean(layout.interchange)
  const labelText = lang === 'th' ? station.nameTh : station.name
  const fontSize = layout.major || selected ? 10.2 : labelText.length > 22 ? 7.6 : 8.7

  return (
    <g
      className={`schematic-station${selected ? ' selected' : ''}${onRoute ? ' on-route' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`${labelText} (${station.code})`}
      onClick={(event) => {
        event.stopPropagation()
        onSelect(station.id)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(station.id)
        }
      }}
    >
      <title>{labelText} ({station.code}) · {placeCount}</title>
      {/* Generous invisible hit area for effortless tap/click */}
      <circle cx={layout.x} cy={layout.y} r="13" className="station-hit-target" />

      {selected && (
        <>
          <circle className="station-selection-pulse" cx={layout.x} cy={layout.y} r={14} />
          <circle className="station-selection-halo" cx={layout.x} cy={layout.y} r={isInterchange ? 10.5 : 8.8} />
        </>
      )}

      {isInterchange ? (
        <>
          <circle
            cx={layout.x}
            cy={layout.y}
            r={selected ? 6.8 : 5.8}
            fill="var(--map-bg)"
            stroke={selected ? 'var(--accent)' : layout.interchange ?? color}
            strokeWidth="2.4"
          />
          <circle
            cx={layout.x}
            cy={layout.y}
            r={2.5}
            fill={selected ? 'var(--accent)' : color}
          />
        </>
      ) : (
        <circle
          className="station-node"
          cx={layout.x}
          cy={layout.y}
          r={selected ? 5.6 : onRoute ? 4.8 : 4.2}
          fill={selected ? 'var(--accent)' : color}
        />
      )}

      {routeRole && (
        <g className={`route-endpoint-pin is-${routeRole}`} transform={`translate(${layout.x}, ${layout.y - 16})`}>
          <rect x="-9" y="-9" width="18" height="15" rx="5" />
          <text x="0" y="2" textAnchor="middle" fontSize="8.5" fontWeight="800">
            {routeRole === 'origin' ? 'A' : 'B'}
          </text>
        </g>
      )}

      <text
        x={layout.x + dx}
        y={layout.y + dy}
        textAnchor={anchor}
        fontSize={fontSize}
        className="station-label"
      >
        {labelText}
        {selected && placeCount > 0 ? ` (${placeCount})` : ''}
      </text>
    </g>
  )
}

export default function MapView({
  stations,
  lines,
  lineStations,
  activeLines,
  onToggleLine,
  selectedStationId,
  onSelectStation,
  routeStationIds = [],
  centerSignal = 0,
  lang = 'th',
  t,
}) {
  const [zoom, setZoom] = useState(1.36)
  const [pan, setPan] = useState({ x: 0, y: -95 })
  const [isPanning, setIsPanning] = useState(false)
  const [animateTransform, setAnimateTransform] = useState(false)
  const [showContextLines, setShowContextLines] = useState(true)

  const viewportRef = useRef(null)
  const pointersRef = useRef(new Map())
  const dragStateRef = useRef(null)
  const pinchStateRef = useRef(null)
  const zoomRef = useRef(zoom)
  const panRef = useRef(pan)

  useEffect(() => {
    zoomRef.current = zoom
    panRef.current = pan
  }, [zoom, pan])

  const clampZoom = (val) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(val.toFixed(2))))

  const centerOnStation = useCallback((stationId, targetZoom = null) => {
    const layout = STATION_LAYOUT[stationId]
    const viewport = viewportRef.current
    if (!layout || !viewport) return

    const rect = viewport.getBoundingClientRect()
    const baseScale = Math.min(rect.width / VIEWBOX_WIDTH, rect.height / VIEWBOX_HEIGHT)
    const nextZoom = targetZoom !== null ? clampZoom(targetZoom) : Math.max(zoomRef.current, 1.32)

    const offsetX = (VIEWBOX_WIDTH / 2 - layout.x) * baseScale * nextZoom
    const offsetY = (VIEWBOX_HEIGHT / 2 - layout.y) * baseScale * nextZoom

    setAnimateTransform(true)
    setZoom(nextZoom)
    setPan({ x: offsetX, y: offsetY })
  }, [])

  // Auto-center smoothly whenever a station is deliberately focused (search/explore/drawer nav/click)
  useEffect(() => {
    if (!selectedStationId || centerSignal === 0) return
    centerOnStation(selectedStationId)
  }, [selectedStationId, centerSignal, centerOnStation])

  // Native non-passive wheel listener for cursor-anchored smooth zoom
  useEffect(() => {
    const el = viewportRef.current
    if (!el) return undefined

    const handleWheel = (event) => {
      event.preventDefault()
      const rect = el.getBoundingClientRect()
      const cx = event.clientX - rect.left - rect.width / 2
      const cy = event.clientY - rect.top - rect.height / 2

      const prevZoom = zoomRef.current
      const factor = event.deltaY < 0 ? 1.14 : 0.88
      const nextZoom = clampZoom(prevZoom * factor)
      if (nextZoom === prevZoom) return

      const ratio = nextZoom / prevZoom
      const prevPan = panRef.current
      setAnimateTransform(false)
      setZoom(nextZoom)
      setPan({
        x: cx - (cx - prevPan.x) * ratio,
        y: cy - (cy - prevPan.y) * ratio,
      })
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  const handlePointerDown = (event) => {
    if (
      event.target.closest('.schematic-station')
      || event.target.closest('.map-top-overlay')
      || event.target.closest('.map-zoom-controls')
    ) {
      return
    }

    event.currentTarget.setPointerCapture?.(event.pointerId)
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    setAnimateTransform(false)

    if (pointersRef.current.size === 2) {
      const [p1, p2] = Array.from(pointersRef.current.values())
      pinchStateRef.current = {
        dist: Math.hypot(p2.x - p1.x, p2.y - p1.y),
        startZoom: zoomRef.current,
        startPan: { ...panRef.current },
        midX: (p1.x + p2.x) / 2,
        midY: (p1.y + p2.y) / 2,
      }
      dragStateRef.current = null
      return
    }

    dragStateRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: panRef.current.x,
      originY: panRef.current.y,
    }
    setIsPanning(true)
  }

  const handlePointerMove = (event) => {
    if (!pointersRef.current.has(event.pointerId)) return
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (pointersRef.current.size === 2 && pinchStateRef.current) {
      const [p1, p2] = Array.from(pointersRef.current.values())
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y)
      const scale = dist / Math.max(10, pinchStateRef.current.dist)
      const nextZoom = clampZoom(pinchStateRef.current.startZoom * scale)
      const midX = (p1.x + p2.x) / 2
      const midY = (p1.y + p2.y) / 2
      setZoom(nextZoom)
      setPan({
        x: pinchStateRef.current.startPan.x + (midX - pinchStateRef.current.midX),
        y: pinchStateRef.current.startPan.y + (midY - pinchStateRef.current.midY),
      })
      return
    }

    if (!dragStateRef.current) return
    setPan({
      x: dragStateRef.current.originX + (event.clientX - dragStateRef.current.startX),
      y: dragStateRef.current.originY + (event.clientY - dragStateRef.current.startY),
    })
  }

  const handlePointerUp = (event) => {
    pointersRef.current.delete(event.pointerId)
    if (pointersRef.current.size < 2) pinchStateRef.current = null
    if (pointersRef.current.size === 0) {
      dragStateRef.current = null
      setIsPanning(false)
    }
  }

  const resetView = () => {
    setAnimateTransform(true)
    setZoom(1.22)
    setPan({ x: 0, y: -55 })
  }

  const stepZoom = (delta) => {
    setAnimateTransform(true)
    setZoom((z) => clampZoom(z + delta))
  }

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

  const routeSet = useMemo(() => new Set(routeStationIds), [routeStationIds])
  const routeOrigin = routeStationIds.length > 1 ? routeStationIds[0] : null
  const routeDestination = routeStationIds.length > 1 ? routeStationIds[routeStationIds.length - 1] : null

  return (
    <div
      ref={viewportRef}
      className={`schematic-viewport${isPanning ? ' is-panning' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Top floating controls stack (never overlaps on narrow screens) */}
      <div className="map-top-overlay">
        <div className="map-floating-controls">
          <div className="map-line-chips" role="group" aria-label={t.map.legendHint}>
            {lines.map((line) => {
              const active = activeLines.includes(line.id)
              return (
                <button
                  key={line.id}
                  type="button"
                  className={`map-line-chip${active ? ' is-active' : ' is-muted'}`}
                  onClick={() => onToggleLine(line.id)}
                  aria-pressed={active}
                >
                  <i style={{ backgroundColor: line.color }} />
                  <span>{t.lines[line.id] ?? line.name}</span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            className={`map-context-chip${showContextLines ? ' is-active' : ''}`}
            onClick={() => setShowContextLines((v) => !v)}
            aria-pressed={showContextLines}
          >
            <Layers size={13} />
            <span>{t.map.contextLines}</span>
          </button>
        </div>

        {/* Popular station quick-jump pills */}
        <div className="map-popular-bar" aria-label={t.map.popularLabel}>
          <span className="popular-bar-label">
            <Sparkles size={12} />
            {t.map.popularLabel}
          </span>
          <div className="popular-chips-scroll">
            {popularStationIds.map((stId) => {
              const st = stationById[stId]
              if (!st) return null
              const isSelected = selectedStationId === stId
              return (
                <button
                  key={stId}
                  type="button"
                  className={`popular-chip${isSelected ? ' is-active' : ''}`}
                  onClick={() => {
                    onSelectStation(stId)
                    centerOnStation(stId, 1.48)
                  }}
                >
                  <b>{st.code.split(' ')[0]}</b>
                  <span>{lang === 'th' ? st.nameTh : st.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <svg
        className={`schematic-map${animateTransform ? ' is-animated' : ''}`}
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={t.map.ariaLabel}
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        <g className="river-layer" aria-hidden="true">
          <path d={CHAO_PHRAYA_RIVER} className="chao-phraya-river" />
        </g>

        {showContextLines && (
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
                opacity="0.28"
              />
            ))}
          </g>
        )}

        <g className="route-layer">
          {lines
            .filter((line) => activeLines.includes(line.id))
            .map((line) => (
              <path
                key={line.id}
                d={linePaths[line.id]}
                fill="none"
                stroke={line.color}
                strokeWidth={line.id === 'gold' ? 5.8 : 7}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="schematic-route"
                opacity={routePath ? 0.32 : 1}
              />
            ))}
          {routePath && (
            <>
              <path d={routePath} className="planned-route-glow" />
              <path d={routePath} className="planned-route" />
            </>
          )}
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
              const count = (attractionsByStation[station.id] ?? []).length
              const routeRole = station.id === routeOrigin
                ? 'origin'
                : station.id === routeDestination
                  ? 'destination'
                  : null
              return (
                <StationNode
                  key={station.id}
                  station={station}
                  layout={layout}
                  color={line?.color ?? '#78b82a'}
                  selected={station.id === selectedStationId}
                  onRoute={routeSet.has(station.id)}
                  routeRole={routeRole}
                  placeCount={count}
                  onSelect={(id) => {
                    onSelectStation(id)
                    centerOnStation(id)
                  }}
                  lang={lang}
                />
              )
            })}
        </g>
      </svg>

      {/* Subtle hint badge bottom-left (desktop) */}
      <div className="map-hint-pill" aria-hidden="true">
        <span>{t.map.tapHint}</span>
      </div>

      {/* Bottom-right zoom controls */}
      <div className="map-zoom-controls" aria-label="Map zoom controls">
        <button
          type="button"
          onClick={() => stepZoom(0.25)}
          disabled={zoom >= MAX_ZOOM}
          aria-label={t.map.zoomIn}
          title={t.map.zoomIn}
        >
          <Plus size={15} />
        </button>
        <span className="map-zoom-pct">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          onClick={() => stepZoom(-0.25)}
          disabled={zoom <= MIN_ZOOM}
          aria-label={t.map.zoomOut}
          title={t.map.zoomOut}
        >
          <Minus size={15} />
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label={t.map.reset}
          title={t.map.reset}
        >
          <Maximize2 size={14} />
        </button>
      </div>
    </div>
  )
}
