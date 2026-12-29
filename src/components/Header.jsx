import { Compass, Heart, Map as MapIcon, Moon, Route, Sun, TrainFront } from 'lucide-react'
import SearchBox from './SearchBox'

export default function Header({
  activeView,
  onChangeView,
  savedCount,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  onSelectStation,
  onSelectPlace,
  t,
}) {
  const navItems = [
    { id: 'map', label: t.nav.map, icon: MapIcon },
    { id: 'explore', label: t.nav.explore, icon: Compass },
    { id: 'planner', label: t.nav.planner, icon: Route },
    { id: 'saved', label: t.nav.saved, icon: Heart, badge: savedCount },
  ]

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onChangeView('map')}
          aria-label="BTS Around"
        >
          <span className="brand-emblem">
            <TrainFront size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <span className="brand-name">BTS <b>AROUND</b></span>
            <small>{t.brandSub}</small>
          </span>
        </button>

        <div className="header-search-slot">
          <SearchBox
            onSelectStation={onSelectStation}
            onSelectPlace={onSelectPlace}
            lang={lang}
            t={t}
          />
        </div>

        <nav className="header-tabs" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeView === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`header-tab${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onChangeView(item.id)}
              >
                <Icon size={15} />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="tab-badge">{item.badge}</span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="header-controls">
          <div className="lang-pill" role="group" aria-label={t.langSwitch}>
            <button
              type="button"
              className={lang === 'th' ? 'is-active' : ''}
              onClick={() => onToggleLang('th')}
            >
              TH
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'is-active' : ''}
              onClick={() => onToggleLang('en')}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.theme.toLight : t.theme.toDark}
            title={theme === 'dark' ? t.theme.toLight : t.theme.toDark}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </header>
  )
}
