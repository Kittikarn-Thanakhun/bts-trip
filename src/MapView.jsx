import { useEffect, useMemo, useRef, useState } from 'react'

const MAP_HEIGHT = 790

function smoothPath(points) {
  if (!points.length) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`
    const previous = points[index - 1]
    const beforePrevious = points[index - 2] ?? previous
    const next = points[index + 1] ?? point
    const control1 = {
      x: previous.x + (point.x - beforePrevious.x) / 6,
      y: previous.y + (point.y - beforePrevious.y) / 6,
    }
    const control2 = {
      x: point.x - (next.x - previous.x) / 6,
      y: point.y - (next.y - previous.y) / 6,
    }
    return `${path} C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${point.x} ${point.y}`
  }, '')
}

function stationPosition(lineId, index, width, stationId) {
  if (stationId === 'siam') {
    return { x: width * 0.5, y: 38 + 23 * 15.3 }
  }
  if (stationId === 'krung-thon-buri') {
    return { x: width * 0.5, y: 38 + 23 * 15.3 + 7 * 24.7 }
  }

  if (lineId === 'sukhumvit') {
    const middle = 23
    const progress = index <= middle
      ? index / middle
      : (index - middle) / (46 - middle)
    const startX = index <= middle ? 0.68 : 0.5
    const endX = index <= middle ? 0.5 : 0.69
    const sway = Math.sin(index * 0.72) * 7
    return { x: width * (startX + (endX - startX) * progress) + sway, y: 38 + index * 15.3 }
  }

  if (lineId === 'silom') {
    const xPositions = [0.34, 0.5, 0.45, 0.4, 0.35, 0.31, 0.28, 0.29, 0.5, 0.46, 0.42, 0.38, 0.34, 0.3]
    return { x: width * xPositions[index], y: 38 + 23 * 15.3 + (index - 1) * 24.7 }
  }

  const goldY = 38 + 23 * 15.3 + 7 * 24.7
  const goldX = [0.5, 0.42, 0.45]
  return { x: width * goldX[index], y: goldY + index * 25 }
}

function RouteLine({ line, points }) {
  return (
    <path
      d={smoothPath(points)}
      fill="none"
      stroke={line.color}
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="schematic-route"
    />
  )
}

function StationNode({ station, position, color, selected, onSelect, width }) {
  const isSukhumvit = station.lineIds.includes('sukhumvit')
  const isGold = station.lineIds.includes('gold')
  const labelOnRight = station.id !== 'krung-thon-buri'
    && (station.lineIds.length > 1 || isGold || (isSukhumvit && station.name.length <= 22))
  const anchor = labelOnRight ? 'start' : 'end'
  const labelX = position.x + (labelOnRight ? 11 : -11)
  const labelSize = station.name.length > 22
    ? (width < 420 ? 7 : 8)
    : width < 420 && isGold ? 8 : 9.5

  return (
    <g
      className={`schematic-station${selected ? ' selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`Select ${station.name} station`}
      onClick={() => onSelect(station.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(station.id)
        }
      }}
    >
      <title>{station.name} ({station.code})</title>
      {selected && <circle className="station-selection-halo" cx={position.x} cy={position.y} r="9" />}
      <circle className="station-node" cx={position.x} cy={position.y} r={selected ? 5 : 3.5} fill={selected ? '#234a36' : color} />
      <text
        x={labelX}
        y={position.y + 3.2}
        textAnchor={anchor}
        fontSize={labelSize}
        className="station-label"
      >
        {station.name}
      </text>
    </g>
  )
}

export default function MapView({
  stations, lines, lineStations, activeLines, selectedStationId, onSelectStation, routeStationIds,
}) {
  const svgRef = useRef(null)
  const [width, setWidth] = useState(760)

  useEffect(() => {
    const svg = svgRef.current
    const container = svg?.parentElement
    if (!container) return undefined

    const updateWidth = () => setWidth(Math.max(320, container.clientWidth))
    updateWidth()
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [])

  const linePoints = useMemo(() => Object.fromEntries(lines.map((line) => [
    line.id,
    lineStations[line.id].map((id, index) => ({
      ...stationPosition(line.id, index, width, id),
      id,
    })),
  ])), [lines, lineStations, width])

  const stationPositions = useMemo(() => {
    const positions = {}
    lines.forEach((line) => {
      linePoints[line.id].forEach((point) => {
        if (!positions[point.id]) positions[point.id] = point
      })
    })
    return positions
  }, [linePoints, lines])

  const routePoints = routeStationIds.map((id) => stationPositions[id]).filter(Boolean)

  return (
    <svg
      ref={svgRef}
      className="schematic-map"
      viewBox={`0 0 ${width} ${MAP_HEIGHT}`}
      role="group"
      aria-label="Interactive schematic map of BTS routes and stations"
    >
      <g className="route-layer">
        {lines.filter((line) => activeLines.includes(line.id)).map((line) => (
          <RouteLine key={line.id} line={line} points={linePoints[line.id]} />
        ))}
        {routePoints.length > 1 && (
          <path d={smoothPath(routePoints)} className="planned-route" />
        )}
      </g>
      <g className="station-layer">
        {stations
          .filter((station) => station.lineIds.some((lineId) => activeLines.includes(lineId)))
          .map((station) => {
            const line = lines.find((item) => station.lineIds.includes(item.id) && activeLines.includes(item.id))
            return (
              <StationNode
                key={station.id}
                station={station}
                position={stationPositions[station.id]}
                color={line?.color ?? '#78b82a'}
                selected={station.id === selectedStationId}
                onSelect={onSelectStation}
                width={width}
              />
            )
          })}
      </g>
    </svg>
  )
}
