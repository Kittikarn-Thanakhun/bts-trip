import { Compass, Heart, Map as MapIcon, Route } from 'lucide-react'

export default function MobileNavBar({ activeView, onChangeView, savedCount, t }) {
  const items = [
    { id: 'map', label: t.nav.mapShort, icon: MapIcon },
    { id: 'explore', label: t.nav.exploreShort, icon: Compass },
    { id: 'planner', label: t.nav.plannerShort, icon: Route },
    { id: 'saved', label: t.nav.savedShort, icon: Heart, badge: savedCount },
  ]

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {items.map((item) => {
        const Icon = item.icon
        const isActive = activeView === item.id
        return (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-item${isActive ? ' is-active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onChangeView(item.id)}
          >
            <span className="mobile-nav-icon">
              <Icon size={19} />
              {item.badge > 0 && <span className="mobile-nav-badge">{item.badge}</span>}
            </span>
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
