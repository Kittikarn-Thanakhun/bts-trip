import { placesNorth } from './placesNorth'
import { placesCentralEast } from './placesCentralEast'
import { placesSilomGold } from './placesSilomGold'
import { stations, stationById } from './stations'
import verifiedPhotos from './verifiedPhotoSources.json'

export const categories = [
  'All places',
  'Shopping',
  'Food',
  'Culture',
  'Entertainment',
  'Landmarks',
]

export const highlightTags = [
  'connected',
  'foodie',
  'photo',
  'free',
  'chill',
  'night',
  'culture',
  'shopping',
  'family',
]

export const popularStationIds = [
  'siam',
  'ari',
  'asok',
  'charoen-nakhon',
  'mo-chit',
  'thong-lo',
  'chong-nonsi',
  'saphan-taksin',
  'national-stadium',
]

// Safe deterministic hash so each place without a direct Commons photo gets a distinct atmosphere image
function hashString(str) {
  let hash = 0
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0
  }
  return Math.abs(hash)
}

const rawPlaces = [...placesNorth, ...placesCentralEast, ...placesSilomGold]
const placePhotoMap = verifiedPhotos.places ?? {}
const atmosphereMap = verifiedPhotos.atmosphere ?? {}

export const attractions = rawPlaces.map((place) => {
  const verified = placePhotoMap[place.id]
  const station = stationById[place.stationId]

  if (verified) {
    return {
      ...place,
      direct: place.accessType === 'direct',
      lineIds: station?.lineIds ?? ['sukhumvit'],
      image: verified.image,
      thumbnail: verified.thumbnail || verified.image,
      photoType: 'verified',
      imageCredit: verified.imageCredit,
      imageSource: verified.imageSource,
      imageLicenseUrl: verified.imageLicenseUrl,
    }
  }

  const pool = atmosphereMap[place.category] ?? atmosphereMap.Landmarks ?? []
  const picked = pool.length ? pool[hashString(place.id) % pool.length] : null

  return {
    ...place,
    direct: place.accessType === 'direct',
    lineIds: station?.lineIds ?? ['sukhumvit'],
    image: picked?.image ?? '',
    thumbnail: picked?.thumbnail || picked?.image || '',
    photoType: 'atmosphere',
    imageCredit: picked?.imageCredit ?? '',
    imageSource: picked?.imageSource ?? '',
    imageLicenseUrl: picked?.imageLicenseUrl ?? '',
  }
})

export const attractionById = Object.fromEntries(attractions.map((place) => [place.id, place]))

export const attractionsByStation = attractions.reduce((acc, place) => {
  if (!acc[place.stationId]) acc[place.stationId] = []
  acc[place.stationId].push(place)
  return acc
}, {})

export function getStationAttractions(stationId) {
  return attractionsByStation[stationId] ?? []
}

export const featuredAttractions = attractions.filter((place) => place.featured)

export const networkStats = {
  totalStations: stations.length,
  totalPlaces: attractions.length,
  verifiedPhotoCount: attractions.filter((place) => place.photoType === 'verified').length,
  coveredStations: Object.keys(attractionsByStation).length,
}
