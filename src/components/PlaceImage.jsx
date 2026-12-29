import { useEffect, useState } from 'react'
import { Building2, Compass, Landmark, ShoppingBag, Sparkles, Utensils } from 'lucide-react'

const CATEGORY_META = {
  Shopping: { icon: ShoppingBag, tone: 'tone-shopping' },
  Food: { icon: Utensils, tone: 'tone-food' },
  Culture: { icon: Landmark, tone: 'tone-culture' },
  Entertainment: { icon: Sparkles, tone: 'tone-entertainment' },
  Landmarks: { icon: Compass, tone: 'tone-landmarks' },
}

function getAlternateWikimediaUrl(url) {
  if (!url) return null
  if (url.includes('upload.wikimedia.org')) {
    return url.replace('upload.wikimedia.org', 'thumb.wikimedia.org')
  }
  if (url.includes('thumb.wikimedia.org')) {
    return url.replace('thumb.wikimedia.org', 'upload.wikimedia.org')
  }
  return null
}

function PlaceImageInner({ src, alt, category, className, eager }) {
  const [currentSrc, setCurrentSrc] = useState(src)
  const [retried, setRetried] = useState(false)
  const [status, setStatus] = useState(src ? 'loading' : 'error')

  useEffect(() => {
    if (status !== 'retrying') return undefined
    const altUrl = getAlternateWikimediaUrl(src)
    if (!altUrl) {
      const timer = setTimeout(() => setStatus('error'), 0)
      return () => clearTimeout(timer)
    }
    const jitter = 450 + Math.floor(Math.random() * 550)
    const timer = setTimeout(() => {
      setCurrentSrc(altUrl)
      setRetried(true)
      setStatus('loading')
    }, jitter)
    return () => clearTimeout(timer)
  }, [status, src])

  const meta = CATEGORY_META[category] ?? { icon: Building2, tone: 'tone-landmarks' }
  const FallbackIcon = meta.icon

  if (!currentSrc || status === 'error') {
    return (
      <div className={`place-image-fallback ${meta.tone} ${className}`} role="img" aria-label={alt}>
        <FallbackIcon size={28} strokeWidth={1.6} aria-hidden="true" />
      </div>
    )
  }

  return (
    <div className={`place-image-wrap ${status === 'loaded' ? 'is-loaded' : 'is-loading'} ${className}`}>
      {status !== 'loaded' && <span className="place-image-shimmer" aria-hidden="true" />}
      {status !== 'retrying' && (
        <img
          src={currentSrc}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setStatus('loaded')}
          onError={() => {
            if (!retried && getAlternateWikimediaUrl(src)) {
              setStatus('retrying')
            } else {
              setStatus('error')
            }
          }}
        />
      )}
    </div>
  )
}

export default function PlaceImage({
  src,
  alt,
  category = 'Landmarks',
  className = '',
  eager = false,
}) {
  return (
    <PlaceImageInner
      key={src || 'empty'}
      src={src}
      alt={alt}
      category={category}
      className={className}
      eager={eager}
    />
  )
}
