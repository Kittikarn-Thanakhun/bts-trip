import { useMemo, useState } from 'react'
import { ArrowRight, MapPin } from 'lucide-react'
import { attractions, categories } from '../data/attractions'
import { stationById } from '../data/stations'
import { translateCategory } from '../data/i18n'

function DiscoverCard({ place, lang, onSelect, t }) {
  const [imageFailed, setImageFailed] = useState(false)
  const station = stationById[place.stationId]
  return (
    <div className="discover-card-wrap">
      <button className="discover-card" type="button" onClick={() => onSelect(place)}>
        {!imageFailed && place.image
          ? <img src={place.image} srcSet={place.srcSet} sizes="(max-width: 600px) 48vw, 33vw" alt="" loading="lazy" onError={() => setImageFailed(true)} />
          : <span className="discover-image-fallback"><MapPin size={24} /></span>}
        <span className="discover-card-tag">{translateCategory(lang, place.category)}</span>
        <span className="discover-card-copy">
          <strong>{lang === 'th' ? place.nameTh : place.name}</strong>
          <small><MapPin size={13} />{t('near')} {lang === 'th' ? station.nameTh : station.name}</small>
        </span>
      </button>
      {(place.imageSource || place.imageSearchUrl) && (
        <span className="discover-image-links">
          <a
            className="discover-image-link"
            href={place.imageSource || place.imageSearchUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
            aria-label={place.imageCredit
              ? `${lang === 'th' ? 'ที่มาภาพ' : 'Photo credit'}: ${place.imageCredit}`
              : `${lang === 'th' ? 'ค้นหาภาพที่ตรวจสอบแหล่งได้' : 'Find a sourced photo'}: ${place.name}`}
          >
            {place.imageCredit
              ? `${lang === 'th' ? 'ภาพ' : 'Photo'}: ${place.imageCredit}`
              : lang === 'th' ? 'ค้นหารูปภาพ' : 'Find photo'}
          </a>
          {place.imageLicenseUrl && (
            <a
              className="discover-image-license"
              href={place.imageLicenseUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => event.stopPropagation()}
              aria-label={`${lang === 'th' ? 'ดูใบอนุญาตภาพ' : 'View photo license'}: ${place.imageCredit}`}
            >
              {lang === 'th' ? 'สัญญาอนุญาต' : 'License'}
            </a>
          )}
        </span>
      )}
    </div>
  )
}

export default function DiscoverSection({ lang, onSelectPlace, t }) {
  const [category, setCategory] = useState('All places')
  const [showAll, setShowAll] = useState(false)
  const filteredPlaces = useMemo(
    () => attractions.filter((place) => category === 'All places' || place.category === category),
    [category],
  )
  const visiblePlaces = showAll ? filteredPlaces : filteredPlaces.slice(0, 6)

  return (
    <section className="discover-section" id="discover">
      <div className="discover-header">
        <div><span className="eyebrow">{t('discoverEyebrow')}</span><h2>{t('discoverTitle')}</h2><p>{t('discoverDescription')}</p></div>
        {filteredPlaces.length > 6 && (
          <button type="button" className="text-link" onClick={() => setShowAll((value) => !value)}>
            {showAll ? t('showLess') : t('viewAll')} <ArrowRight size={16} />
          </button>
        )}
      </div>
      <div className="category-row" role="group" aria-label={t('categoryLabel')}>
        {categories.map((item) => (
          <button key={item} type="button" className={category === item ? 'active' : ''} aria-pressed={category === item} onClick={() => { setCategory(item); setShowAll(false) }}>
            {translateCategory(lang, item)}
          </button>
        ))}
      </div>
      <div className="discover-grid">
        {visiblePlaces.map((place) => <DiscoverCard key={place.id} place={place} lang={lang} onSelect={onSelectPlace} t={t} />)}
      </div>
    </section>
  )
}
