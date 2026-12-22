import { ArrowUpRight, MapPin } from 'lucide-react'
import heroImage from '../assets/hero-bangkok.jpg'
import { stationById, stations } from '../data/stations'
import SearchBox from './SearchBox'

export default function HeroSection({ lang, onStationSelect, onSearchChoose, t }) {
  const featuredStation = stationById.siam
  const stationName = (station) => lang === 'th' ? station.nameTh : station.name

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="hero-copy">
        <span className="eyebrow"><span />{t('eyebrow')}</span>
        <h1 id="hero-title">
          {lang === 'th'
            ? <>ออกไปค้นพบ<br /><em>กรุงเทพฯ ในแบบคุณ</em></>
            : <>Find your next<br /><em>Bangkok</em> moment.</>}
        </h1>
        <p>{t('heroDescription')}</p>
        <SearchBox lang={lang} onChoose={onSearchChoose} t={t} />
        <div className="intro-stats" aria-label={`${linesCountLabel(lang, t)}: 3, ${t('stations')}: ${stations.length}`}>
          <div><strong>3</strong><span>{t('lines')}</span></div>
          <i />
          <div><strong>{stations.length}</strong><span>{t('stations')}</span></div>
          <i />
          <div><strong>∞</strong><span>{t('exploreWays')}</span></div>
        </div>
      </div>
      <button className="hero-image-card" type="button" onClick={() => onStationSelect(featuredStation.id)}>
        <img src={heroImage} alt={lang === 'th' ? 'ผู้โดยสารและชานชาลาสถานีรถไฟฟ้าสยาม' : 'The BTS platform at Siam station in Bangkok'} />
        <span className="hero-card-overlay">
          <small>{t('featuredStop')}</small>
          <strong>{stationName(featuredStation)} <span>· {featuredStation.code}</span></strong>
          <span className="hero-card-location"><MapPin size={14} />{lang === 'th' ? 'ใจกลางกรุงเทพฯ' : 'Central Bangkok'}<ArrowUpRight size={15} /></span>
        </span>
      </button>
    </section>
  )
}

function linesCountLabel(lang, t) {
  return lang === 'th' ? t('lines') : 'Network'
}
