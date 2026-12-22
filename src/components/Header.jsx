import { Moon, Sun, TrainFront } from 'lucide-react'

export default function Header({ lang, onLanguageChange, theme, onThemeToggle, onPlanClick, t }) {
  return (
    <header className="topbar">
      <a className="brand" href="#map" aria-label="BTS Around">
        <span className="brand-mark"><TrainFront size={20} /></span>
        <span>BTS <b>AROUND</b><small>{t('brandTagline')}</small></span>
      </a>
      <nav className="desktop-nav" aria-label="Main navigation">
        <a href="#map">{t('navMap')}</a>
        <a href="#discover">{t('navDiscover')}</a>
      </nav>
      <div className="topbar-actions">
        <div className="language-toggle" role="group" aria-label={t('language')}>
          {['th', 'en'].map((option) => (
            <button
              key={option}
              type="button"
              className={lang === option ? 'active' : ''}
              aria-pressed={lang === option}
              onClick={() => onLanguageChange(option)}
            >
              {option.toUpperCase()}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="theme-toggle"
          onClick={onThemeToggle}
          aria-label={theme === 'light' ? t('themeDark') : t('themeLight')}
          title={theme === 'light' ? t('themeSwitchToDark') : t('themeSwitchToLight')}
        >
          {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
        </button>
        <button type="button" className="header-plan-button" onClick={onPlanClick}>
          {t('navPlanner')}
        </button>
      </div>
    </header>
  )
}
