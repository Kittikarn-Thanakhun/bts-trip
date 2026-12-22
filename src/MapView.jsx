<<<<<<< HEAD
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ExternalLink, Footprints, Layers, MapPin, Minus, Plus, RotateCcw, X } from 'lucide-react'
import { attractions as defaultAttractions } from './data/attractions'
import { translateCategory } from './data/i18n'
import './MapView.css'

const VIEWBOX_W = 1200
const VIEWBOX_H = 1200
const MIN_SCALE = 0.72
const MAX_SCALE = 3.5

/**
 * Generates an SVG path string with rounded schematic corners for crisp transit-map geometry.
 */
function roundedSchematicPath(points, radius = 14) {
  if (!points || points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`
  if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`

  const parts = [`M ${points[0].x} ${points[0].y}`]
=======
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
>>>>>>> origin/main
  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = points[i - 1]
    const curr = points[i]
    const next = points[i + 1]

<<<<<<< HEAD
    const v1x = curr.x - prev.x
    const v1y = curr.y - prev.y
    const v2x = next.x - curr.x
    const v2y = next.y - curr.y
=======
    const v1x = prev.x - curr.x
    const v1y = prev.y - curr.y
    const v2x = next.x - curr.x
    const v2y = next.y - curr.y

>>>>>>> origin/main
    const len1 = Math.hypot(v1x, v1y)
    const len2 = Math.hypot(v2x, v2y)

    if (len1 < 0.01 || len2 < 0.01) {
<<<<<<< HEAD
      parts.push(`L ${curr.x} ${curr.y}`)
      continue
    }

    const r = Math.min(radius, len1 * 0.42, len2 * 0.42)
    const p1x = curr.x - (v1x / len1) * r
    const p1y = curr.y - (v1y / len1) * r
    const p2x = curr.x + (v2x / len2) * r
    const p2y = curr.y + (v2y / len2) * r

    parts.push(`L ${p1x.toFixed(1)} ${p1y.toFixed(1)}`)
    parts.push(`Q ${curr.x} ${curr.y} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`)
  }
  const last = points[points.length - 1]
  parts.push(`L ${last.x} ${last.y}`)
  return parts.join(' ')
}

/**
 * Schematic coordinates and explicit zero-overlap label placements for all 62 BTS stations.
 */
const BTS_LAYOUT = {
  // Sukhumvit North (N24 -> N1)
  'khu-khot': { x: 788, y: 56, lx: 804, ly: 59, anchor: 'start' },
  'yaek-kor-por-aor': { x: 724, y: 56, lx: 724, ly: 39, anchor: 'middle' },
  'royal-thai-air-force-museum': { x: 696, y: 84, lx: 712, ly: 87, anchor: 'start' },
  'bhumibol-adulyadej-hospital': { x: 675, y: 105, lx: 691, ly: 108, anchor: 'start' },
  'saphan-mai': { x: 654, y: 126, lx: 670, ly: 129, anchor: 'start' },
  'sai-yud': { x: 634, y: 146, lx: 650, ly: 149, anchor: 'start' },
  'phahon-yothin-59': { x: 614, y: 166, lx: 630, ly: 166, anchor: 'start' },
  'wat-phra-sri-mahathat': { x: 594, y: 186, lx: 584, ly: 162, anchor: 'end' },
  '11th-infantry-regiment': { x: 594, y: 222, lx: 610, ly: 225, anchor: 'start' },
  'bang-bua': { x: 594, y: 254, lx: 610, ly: 257, anchor: 'start' },
  'royal-forest-department': { x: 594, y: 286, lx: 610, ly: 289, anchor: 'start' },
  'kasetsart-university': { x: 594, y: 318, lx: 610, ly: 321, anchor: 'start' },
  'sena-nikhom': { x: 594, y: 350, lx: 610, ly: 353, anchor: 'start' },
  'ratchayothin': { x: 594, y: 382, lx: 610, ly: 385, anchor: 'start' },
  'phahon-yothin-24': { x: 594, y: 412, lx: 578, ly: 415, anchor: 'end' },
  'ha-yaek-lat-phrao': { x: 594, y: 448, lx: 576, ly: 451, anchor: 'end' },
  'mo-chit': { x: 594, y: 486, lx: 611, ly: 489, anchor: 'start' },
  'saphan-khwai': { x: 594, y: 518, lx: 610, ly: 521, anchor: 'start' },
  // Note: N6 Sena Ruam is rendered as a non-interactive pale schematic ghost at y=544
  'ari': { x: 594, y: 570, lx: 610, ly: 573, anchor: 'start' },
  'sanam-pao': { x: 594, y: 596, lx: 610, ly: 599, anchor: 'start' },
  'victory-monument': { x: 594, y: 622, lx: 610, ly: 625, anchor: 'start' },
  'phaya-thai': { x: 594, y: 650, lx: 576, ly: 653, anchor: 'end' },
  'ratchathewi': { x: 594, y: 678, lx: 576, ly: 681, anchor: 'end' },

  // Central Interchange (CEN)
  'siam': { x: 594, y: 706, lx: 574, ly: 695, anchor: 'end' },

  // Sukhumvit East & South (E1 -> E23)
  'chit-lom': { x: 644, y: 706, lx: 644, ly: 690, anchor: 'middle' },
  'phloen-chit': { x: 690, y: 706, lx: 690, ly: 690, anchor: 'middle' },
  'nana': { x: 736, y: 706, lx: 736, ly: 690, anchor: 'middle' },
  'asok': { x: 782, y: 706, lx: 770, ly: 727, anchor: 'end' },
  'phrom-phong': { x: 828, y: 706, lx: 828, ly: 690, anchor: 'middle' },
  'thong-lo': { x: 864, y: 722, lx: 879, ly: 722, anchor: 'start' },
  'ekkamai': { x: 882, y: 740, lx: 897, ly: 740, anchor: 'start' },
  'phra-khanong': { x: 900, y: 758, lx: 915, ly: 758, anchor: 'start' },
  'on-nut': { x: 918, y: 776, lx: 933, ly: 776, anchor: 'start' },
  'bang-chak': { x: 936, y: 794, lx: 951, ly: 794, anchor: 'start' },
  'punnawithi': { x: 942, y: 826, lx: 958, ly: 829, anchor: 'start' },
  'udom-suk': { x: 942, y: 856, lx: 958, ly: 859, anchor: 'start' },
  'bang-na': { x: 942, y: 886, lx: 958, ly: 889, anchor: 'start' },
  'bearing': { x: 942, y: 916, lx: 958, ly: 919, anchor: 'start' },
  'samrong': { x: 942, y: 946, lx: 924, ly: 949, anchor: 'end' },
  'pu-chao': { x: 942, y: 976, lx: 958, ly: 979, anchor: 'start' },
  'chang-erawan': { x: 942, y: 1006, lx: 958, ly: 1009, anchor: 'start' },
  'royal-thai-naval-academy': { x: 942, y: 1036, lx: 958, ly: 1039, anchor: 'start' },
  'pak-nam': { x: 942, y: 1066, lx: 958, ly: 1069, anchor: 'start' },
  'srinagarindra': { x: 942, y: 1096, lx: 958, ly: 1099, anchor: 'start' },
  'phraek-sa': { x: 942, y: 1126, lx: 958, ly: 1129, anchor: 'start' },
  'sai-luat': { x: 942, y: 1152, lx: 926, ly: 1155, anchor: 'end' },
  'kheha': { x: 976, y: 1166, lx: 976, ly: 1185, anchor: 'middle' },

  // Silom Line (W1, S1 -> S12)
  'national-stadium': { x: 532, y: 712, lx: 532, ly: 734, anchor: 'middle' },
  'ratchadamri': { x: 614, y: 742, lx: 630, ly: 745, anchor: 'start' },
  'sala-daeng': { x: 614, y: 776, lx: 598, ly: 779, anchor: 'end' },
  'chong-nonsi': { x: 614, y: 810, lx: 598, ly: 813, anchor: 'end' },
  'saint-louis': { x: 614, y: 844, lx: 598, ly: 847, anchor: 'end' },
  'surasak': { x: 588, y: 876, lx: 604, ly: 880, anchor: 'start' },
  'saphan-taksin': { x: 554, y: 904, lx: 564, ly: 924, anchor: 'start' },
  'krung-thon-buri': { x: 516, y: 904, lx: 498, ly: 889, anchor: 'end' },
  'wongwian-yai': { x: 458, y: 904, lx: 458, ly: 926, anchor: 'middle' },
  'pho-nimit': { x: 400, y: 904, lx: 400, ly: 926, anchor: 'middle' },
  'talat-phlu': { x: 342, y: 904, lx: 342, ly: 885, anchor: 'middle' },
  'wutthakat': { x: 292, y: 872, lx: 308, ly: 874, anchor: 'start' },
  'bang-wa': { x: 248, y: 828, lx: 248, ly: 848, anchor: 'middle' },

  // Gold Line (G2, G3)
  'charoen-nakhon': { x: 482, y: 840, lx: 466, ly: 842, anchor: 'end' },
  'khlong-san': { x: 448, y: 806, lx: 448, ly: 789, anchor: 'middle' },
}

const BTS_LINE_PATHS = {
  sukhumvit: [
    BTS_LAYOUT['khu-khot'],
    BTS_LAYOUT['yaek-kor-por-aor'],
    BTS_LAYOUT['wat-phra-sri-mahathat'],
    BTS_LAYOUT.siam,
    { x: 848, y: 706 },
    { x: 942, y: 800 },
    { x: 942, y: 1166 },
    BTS_LAYOUT.kheha,
  ],
  silom: [
    BTS_LAYOUT['national-stadium'],
    { x: 614, y: 712 },
    { x: 614, y: 850 },
    { x: 554, y: 904 },
    { x: 324, y: 904 },
    BTS_LAYOUT['bang-wa'],
  ],
  gold: [
    { x: 516, y: 884 },
    { x: 516, y: 874 },
    BTS_LAYOUT['charoen-nakhon'],
    BTS_LAYOUT['khlong-san'],
  ],
}

/**
 * Chao Phraya River & Khlongs matching the reference Bangkok schematic.
 */
const RIVER_POINTS = [
  { x: 204, y: 94 },
  { x: 204, y: 314 },
  { x: 368, y: 478 },
  { x: 368, y: 804 },
  { x: 512, y: 804 },
  { x: 554, y: 874 },
  { x: 554, y: 922 },
  { x: 626, y: 994 },
  { x: 712, y: 912 },
  { x: 764, y: 964 },
  { x: 678, y: 1022 },
  { x: 716, y: 1054 },
  { x: 856, y: 1054 },
  { x: 856, y: 1185 },
]

const CANAL_PATHS = [
  // Khlong Saen Saep (Pratunam -> Asok -> Ramkhamhaeng -> Bang Kapi -> Min Buri)
  [
    { x: 636, y: 696 },
    { x: 686, y: 662 },
    { x: 846, y: 662 },
    { x: 954, y: 554 },
    { x: 1072, y: 374 },
  ],
  // Khlong Phadung Krung Kasem
  [
    { x: 368, y: 604 },
    { x: 512, y: 604 },
    { x: 570, y: 662 },
    { x: 516, y: 744 },
    { x: 454, y: 744 },
  ],
  // Khlong Phasicharoen / West bank loop
  [
    { x: 112, y: 920 },
    { x: 238, y: 828 },
    { x: 344, y: 828 },
  ],
  // Nonthaburi western canal loop
  [
    { x: 204, y: 164 },
    { x: 150, y: 164 },
    { x: 150, y: 208 },
    { x: 204, y: 208 },
  ],
]

/**
 * Secondary transit networks from the reference image:
 * MRT Blue, MRT Purple, MRT Pink + Muang Thong Thani branch, MRT Yellow,
 * Airport Rail Link, SRT Dark & Light Red, SRT Commuter, and BRT.
 */
const SECONDARY_LINES = [
  {
    id: 'srt-commuter',
    color: '#c9b3a8',
    width: 2.2,
    commuter: true,
    points: [
      { x: 456, y: 502 },
      { x: 520, y: 566 },
      { x: 520, y: 660 },
      { x: 556, y: 660 },
      { x: 1106, y: 660 },
    ],
    stations: [],
  },
  {
    id: 'srt-commuter-west',
    color: '#c9b3a8',
    width: 2.2,
    commuter: true,
    points: [
      { x: 200, y: 970 },
      { x: 294, y: 872 },
      { x: 376, y: 872 },
      { x: 454, y: 872 },
    ],
    stations: [],
  },
  {
    id: 'mrt-blue',
    name: 'MRT Blue Line',
    nameTh: 'สายสีน้ำเงิน',
    color: '#1e3c78',
    width: 5.5,
    points: [
      { x: 116, y: 814 },
      { x: 286, y: 814 },
      { x: 324, y: 822 },
      { x: 364, y: 822 },
      { x: 416, y: 776 },
      { x: 782, y: 776 },
      { x: 782, y: 526 },
      { x: 686, y: 430 },
      { x: 648, y: 430 },
      { x: 622, y: 448 },
      { x: 566, y: 486 },
      { x: 544, y: 502 },
      { x: 372, y: 502 },
      { x: 324, y: 550 },
      { x: 324, y: 822 },
    ],
    stations: [
      { name: 'Lak Song', nameTh: 'หลักสอง', x: 116, y: 814, lx: 116, ly: 832, anchor: 'middle' },
      { name: 'Bang Khae', nameTh: 'บางแค', x: 150, y: 814, lx: 150, ly: 800, anchor: 'middle' },
      { name: 'Phasi Charoen', nameTh: 'ภาษีเจริญ', x: 184, y: 814, lx: 184, ly: 832, anchor: 'middle' },
      { name: 'Phetkasem 48', nameTh: 'เพชรเกษม 48', x: 216, y: 814, lx: 216, ly: 800, anchor: 'middle' },
      { name: 'Bang Phai', nameTh: 'บางไผ่', x: 286, y: 814, lx: 286, ly: 800, anchor: 'middle' },
      { name: 'Tha Phra', nameTh: 'ท่าพระ', x: 324, y: 822, lx: 340, ly: 838, anchor: 'start' },
      { name: 'Itsaraphap', nameTh: 'อิสรภาพ', x: 364, y: 822, lx: 364, ly: 808, anchor: 'middle' },
      { name: 'Sanam Chai', nameTh: 'สนามไชย', x: 396, y: 794, lx: 410, ly: 801, anchor: 'start' },
      { name: 'Sam Yot', nameTh: 'สามยอด', x: 424, y: 776, lx: 424, ly: 763, anchor: 'middle' },
      { name: 'Wat Mangkon', nameTh: 'วัดมังกร', x: 464, y: 776, lx: 464, ly: 763, anchor: 'middle' },
      { name: 'Hua Lamphong', nameTh: 'หัวลำโพง', x: 506, y: 776, lx: 506, ly: 763, anchor: 'middle' },
      { name: 'Sam Yan', nameTh: 'สามย่าน', x: 548, y: 776, lx: 548, ly: 763, anchor: 'middle' },
      { name: 'Lumphini', nameTh: 'ลุมพินี', x: 686, y: 776, lx: 686, ly: 792, anchor: 'middle' },
      { name: 'Khlong Toei', nameTh: 'คลองเตย', x: 736, y: 776, lx: 736, ly: 792, anchor: 'middle' },
      { name: 'QSNCC', nameTh: 'ศูนย์ฯ สิริกิติ์', x: 782, y: 742, lx: 794, ly: 745, anchor: 'start' },
      { name: 'Phetchaburi', nameTh: 'เพชรบุรี', x: 782, y: 650, lx: 766, ly: 636, anchor: 'end' },
      { name: 'Phra Ram 9', nameTh: 'พระราม 9', x: 782, y: 604, lx: 794, ly: 607, anchor: 'start' },
      { name: 'Thailand Cultural Centre', nameTh: 'ศูนย์วัฒนธรรมฯ', x: 782, y: 564, lx: 794, ly: 567, anchor: 'start' },
      { name: 'Huai Khwang', nameTh: 'ห้วยขวาง', x: 782, y: 526, lx: 794, ly: 529, anchor: 'start' },
      { name: 'Sutthisan', nameTh: 'สุทธิสาร', x: 748, y: 492, lx: 762, ly: 492, anchor: 'start' },
      { name: 'Ratchadaphisek', nameTh: 'รัชดาภิเษก', x: 712, y: 456, lx: 726, ly: 456, anchor: 'start' },
      { name: 'Lat Phrao', nameTh: 'ลาดพร้าว', x: 652, y: 430, lx: 660, ly: 412, anchor: 'middle' },
      { name: 'Kamphaeng Phet', nameTh: 'กำแพงเพชร', x: 528, y: 502, lx: 528, ly: 520, anchor: 'middle' },
      { name: 'Bang Sue', nameTh: 'บางซื่อ', x: 456, y: 502, lx: 456, ly: 520, anchor: 'middle' },
      { name: 'Tao Poon', nameTh: 'เตาปูน', x: 416, y: 502, lx: 402, ly: 518, anchor: 'end' },
      { name: 'Bang Pho', nameTh: 'บางโพ', x: 372, y: 502, lx: 364, ly: 490, anchor: 'end' },
      { name: 'Bang O', nameTh: 'บางอ้อ', x: 346, y: 528, lx: 358, ly: 534, anchor: 'start' },
      { name: 'Bang Phlat', nameTh: 'บางพลัด', x: 324, y: 552, lx: 336, ly: 558, anchor: 'start' },
      { name: 'Sirindhorn', nameTh: 'สิรินธร', x: 324, y: 584, lx: 312, ly: 586, anchor: 'end' },
      { name: 'Bang Yi Khan', nameTh: 'บางยี่ขัน', x: 324, y: 626, lx: 312, ly: 628, anchor: 'end' },
      { name: 'Bang Khun Non', nameTh: 'บางขุนนนท์', x: 324, y: 668, lx: 312, ly: 670, anchor: 'end' },
      { name: 'Fai Chai', nameTh: 'ไฟฉาย', x: 324, y: 712, lx: 312, ly: 714, anchor: 'end' },
      { name: 'Charan 13', nameTh: 'จรัญฯ 13', x: 324, y: 756, lx: 312, ly: 758, anchor: 'end' },
    ],
  },
  {
    id: 'mrt-purple',
    name: 'MRT Purple Line',
    nameTh: 'สายสีม่วง',
    color: '#7f3f98',
    width: 5.5,
    points: [
      { x: 416, y: 502 },
      { x: 416, y: 382 },
      { x: 332, y: 298 },
      { x: 32, y: 298 },
      { x: 32, y: 236 },
    ],
    stations: [
      { name: 'Bang Son', nameTh: 'บางซ่อน', x: 416, y: 462, lx: 430, ly: 465, anchor: 'start' },
      { name: 'Wong Sawang', nameTh: 'วงศ์สว่าง', x: 416, y: 422, lx: 430, ly: 425, anchor: 'start' },
      { name: 'Yaek Tiwanon', nameTh: 'แยกติวานนท์', x: 416, y: 382, lx: 430, ly: 385, anchor: 'start' },
      { name: 'Ministry of Public Health', nameTh: 'กระทรวงสาธารณสุข', x: 374, y: 340, lx: 388, ly: 340, anchor: 'start' },
      { name: 'Nonthaburi Civic Center', nameTh: 'ศูนย์ราชการนนทบุรี', x: 332, y: 298, lx: 346, ly: 294, anchor: 'start' },
      { name: 'Bang Krasor', nameTh: 'บางกระสอ', x: 294, y: 298, lx: 294, ly: 315, anchor: 'middle' },
      { name: 'Yaek Nonthaburi 1', nameTh: 'แยกนนทบุรี 1', x: 256, y: 298, lx: 256, ly: 284, anchor: 'middle' },
      { name: 'Phra Nang Klao Bridge', nameTh: 'สะพานพระนั่งเกล้า', x: 218, y: 298, lx: 218, ly: 315, anchor: 'middle' },
      { name: 'Sai Ma', nameTh: 'ไทรม้า', x: 180, y: 298, lx: 180, ly: 284, anchor: 'middle' },
      { name: 'Bang Rak Noi Tha It', nameTh: 'บางรักน้อยท่าอิฐ', x: 144, y: 298, lx: 144, ly: 315, anchor: 'middle' },
      { name: 'Bang Rak Yai', nameTh: 'บางรักใหญ่', x: 112, y: 298, lx: 112, ly: 284, anchor: 'middle' },
      { name: 'Bang Phlu', nameTh: 'บางพลู', x: 82, y: 298, lx: 82, ly: 315, anchor: 'middle' },
      { name: 'Sam Yaek Bang Yai', nameTh: 'สามแยกบางใหญ่', x: 54, y: 298, lx: 54, ly: 284, anchor: 'middle' },
      { name: 'Talad Bang Yai', nameTh: 'ตลาดบางใหญ่', x: 32, y: 298, lx: 32, ly: 315, anchor: 'middle' },
      { name: 'Khlong Bang Phai', nameTh: 'คลองบางไผ่', x: 32, y: 236, lx: 44, ly: 238, anchor: 'start' },
    ],
  },
  {
    id: 'mrt-pink',
    name: 'MRT Pink Line',
    nameTh: 'สายสีชมพู',
    color: '#e04a89',
    width: 5,
    points: [
      { x: 332, y: 298 },
      { x: 252, y: 218 },
      { x: 252, y: 186 },
      { x: 904, y: 186 },
      { x: 1088, y: 370 },
    ],
    stations: [
      { code: 'PK02', name: 'Khae Rai', nameTh: 'แคราย', x: 304, y: 270, lx: 290, ly: 273, anchor: 'end' },
      { code: 'PK03', name: 'Sanambin Nam', nameTh: 'สนามบินน้ำ', x: 276, y: 242, lx: 262, ly: 245, anchor: 'end' },
      { code: 'PK04', name: 'Samakkhi', nameTh: 'สามัคคี', x: 252, y: 218, lx: 238, ly: 221, anchor: 'end' },
      { code: 'PK05', name: 'Royal Irrigation Dept.', nameTh: 'กรมชลประทาน', x: 252, y: 198, lx: 238, ly: 201, anchor: 'end' },
      { code: 'PK06', name: 'Yaek Pak Kret', nameTh: 'แยกปากเกร็ด', x: 252, y: 186, lx: 238, ly: 180, anchor: 'end' },
      { code: 'PK07', name: 'Pak Kret Bypass', nameTh: 'เลี่ยงเมืองปากเกร็ด', x: 288, y: 186, lx: 288, ly: 170, anchor: 'middle' },
      { code: 'PK08', name: 'Chaeng Watthana-Pak Kret 28', nameTh: 'แจ้งวัฒนะ-ปากเกร็ด 28', x: 324, y: 186, lx: 324, ly: 204, anchor: 'middle' },
      { code: 'PK09', name: 'Si Rat', nameTh: 'ศรีรัช', x: 360, y: 186, lx: 360, ly: 170, anchor: 'middle' },
      { code: 'PK10', name: 'Muang Thong Thani', nameTh: 'เมืองทองธานี', x: 396, y: 186, lx: 406, ly: 168, anchor: 'start' },
      { code: 'PK11', name: 'Chaeng Watthana 14', nameTh: 'แจ้งวัฒนะ 14', x: 438, y: 186, lx: 438, ly: 204, anchor: 'middle' },
      { code: 'PK12', name: 'Gov. Complex', nameTh: 'ศูนย์ราชการเฉลิมพระเกียรติ', x: 482, y: 186, lx: 482, ly: 168, anchor: 'middle' },
      { code: 'PK13', name: 'National Telecom', nameTh: 'โทรคมนาคมแห่งชาติ', x: 506, y: 186, lx: 506, ly: 216, anchor: 'end' },
      { code: 'PK14', name: 'Lak Si', nameTh: 'หลักสี่', x: 548, y: 186, lx: 548, ly: 204, anchor: 'middle', hideLabel: true },
      { code: 'PK15', name: 'Rajabhat Phranakhon', nameTh: 'ราชภัฏพระนคร', x: 570, y: 186, lx: 570, ly: 204, anchor: 'middle' },
      { code: 'PK17', name: 'Ram Inthra 3', nameTh: 'รามอินทรา 3', x: 646, y: 186, lx: 646, ly: 204, anchor: 'middle' },
      { code: 'PK18', name: 'Lat Pla Khao', nameTh: 'ลาดปลาเค้า', x: 688, y: 186, lx: 694, ly: 170, anchor: 'start' },
      { code: 'PK19', name: 'Ram Inthra Km.4', nameTh: 'รามอินทรา กม.4', x: 726, y: 186, lx: 726, ly: 204, anchor: 'middle' },
      { code: 'PK20', name: 'Maiyalap', nameTh: 'มัยลาภ', x: 756, y: 186, lx: 756, ly: 204, anchor: 'middle' },
      { code: 'PK21', name: 'Vatcharaphol', nameTh: 'วัชรพล', x: 794, y: 186, lx: 794, ly: 170, anchor: 'middle' },
      { code: 'PK22', name: 'Ram Inthra Km.6', nameTh: 'รามอินทรา กม.6', x: 832, y: 186, lx: 832, ly: 204, anchor: 'middle' },
      { code: 'PK23', name: 'Khu Bon', nameTh: 'คู้บอน', x: 870, y: 186, lx: 870, ly: 170, anchor: 'middle' },
      { code: 'PK24', name: 'Ram Inthra Km.9', nameTh: 'รามอินทรา กม.9', x: 904, y: 186, lx: 904, ly: 204, anchor: 'middle' },
      { code: 'PK25', name: 'Outer Ring Road', nameTh: 'วงแหวนรามอินทรา', x: 938, y: 220, lx: 952, ly: 220, anchor: 'start' },
      { code: 'PK26', name: 'Nopparat', nameTh: 'นพรัตน์', x: 968, y: 250, lx: 982, ly: 250, anchor: 'start' },
      { code: 'PK27', name: 'Bang Chan', nameTh: 'บางชัน', x: 998, y: 280, lx: 1012, ly: 280, anchor: 'start' },
      { code: 'PK28', name: 'Setthabutbamphen', nameTh: 'เศรษฐบุตรบำเพ็ญ', x: 1028, y: 310, lx: 1042, ly: 310, anchor: 'start' },
      { code: 'PK29', name: 'Min Buri Market', nameTh: 'ตลาดมีนบุรี', x: 1058, y: 340, lx: 1072, ly: 340, anchor: 'start' },
      { code: 'PK30', name: 'Min Buri', nameTh: 'มีนบุรี', x: 1088, y: 370, lx: 1102, ly: 373, anchor: 'start' },
    ],
  },
  {
    id: 'mrt-pink-mtt',
    name: 'Muang Thong Thani Link',
    nameTh: 'สายเมืองทองธานี',
    color: '#e04a89',
    width: 4.5,
    points: [
      { x: 396, y: 186 },
      { x: 396, y: 84 },
    ],
    stations: [
      { code: 'MT01', name: 'Impact Muang Thong Thani', nameTh: 'อิมแพ็ค เมืองทองธานี', x: 396, y: 132, lx: 382, ly: 135, anchor: 'end' },
      { code: 'MT02', name: 'Lake Muang Thong Thani', nameTh: 'ทะเลสาบเมืองทองธานี', x: 396, y: 84, lx: 382, ly: 87, anchor: 'end' },
    ],
  },
  {
    id: 'mrt-yellow',
    name: 'MRT Yellow Line',
    nameTh: 'สายสีเหลือง',
    color: '#f3c316',
    width: 5,
    points: [
      { x: 672, y: 430 },
      { x: 856, y: 430 },
      { x: 1044, y: 618 },
      { x: 1044, y: 946 },
      { x: 960, y: 946 },
    ],
    stations: [
      { code: 'YL01', name: 'Lat Phrao', nameTh: 'ลาดพร้าว', x: 672, y: 430, lx: 672, ly: 412, anchor: 'middle', hideLabel: true },
      { code: 'YL02', name: 'Phawana', nameTh: 'ภาวนา', x: 718, y: 430, lx: 718, ly: 412, anchor: 'middle' },
      { code: 'YL03', name: 'Chok Chai 4', nameTh: 'โชคชัย 4', x: 764, y: 430, lx: 764, ly: 412, anchor: 'middle' },
      { code: 'YL04', name: 'Lat Phrao 71', nameTh: 'ลาดพร้าว 71', x: 810, y: 430, lx: 810, ly: 448, anchor: 'middle' },
      { code: 'YL05', name: 'Lat Phrao 83', nameTh: 'ลาดพร้าว 83', x: 854, y: 430, lx: 854, ly: 412, anchor: 'middle' },
      { code: 'YL06', name: 'Mahat Thai', nameTh: 'มหาดไทย', x: 894, y: 468, lx: 908, ly: 468, anchor: 'start' },
      { code: 'YL07', name: 'Lat Phrao 101', nameTh: 'ลาดพร้าว 101', x: 930, y: 504, lx: 944, ly: 504, anchor: 'start' },
      { code: 'YL08', name: 'Bang Kapi', nameTh: 'บางกะปิ', x: 966, y: 540, lx: 980, ly: 540, anchor: 'start' },
      { code: 'YL09', name: 'Yaek Lam Sali', nameTh: 'แยกลำสาลี', x: 1002, y: 576, lx: 1016, ly: 576, anchor: 'start' },
      { code: 'YL10', name: 'Si Kritha', nameTh: 'ศรีกรีฑา', x: 1044, y: 618, lx: 1058, ly: 620, anchor: 'start' },
      { code: 'YL11', name: 'Hua Mak', nameTh: 'หัวหมาก', x: 1044, y: 650, lx: 1058, ly: 666, anchor: 'start' },
      { code: 'YL12', name: 'Kalantan', nameTh: 'กลันตัน', x: 1044, y: 690, lx: 1058, ly: 693, anchor: 'start' },
      { code: 'YL13', name: 'Si Nut', nameTh: 'ศรีนุช', x: 1044, y: 724, lx: 1058, ly: 727, anchor: 'start' },
      { code: 'YL14', name: 'Srinagarindra 38', nameTh: 'ศรีนครินทร์ 38', x: 1044, y: 758, lx: 1058, ly: 761, anchor: 'start' },
      { code: 'YL15', name: 'Suan Luang Rama IX', nameTh: 'สวนหลวง ร.9', x: 1044, y: 792, lx: 1058, ly: 795, anchor: 'start' },
      { code: 'YL16', name: 'Si Udom', nameTh: 'ศรีอุดม', x: 1044, y: 826, lx: 1058, ly: 829, anchor: 'start' },
      { code: 'YL17', name: 'Si Iam', nameTh: 'ศรีเอี่ยม', x: 1044, y: 860, lx: 1058, ly: 863, anchor: 'start' },
      { code: 'YL18', name: 'Si La Salle', nameTh: 'ศรีลาซาล', x: 1044, y: 894, lx: 1058, ly: 897, anchor: 'start' },
      { code: 'YL19', name: 'Si Bearing', nameTh: 'ศรีแบริ่ง', x: 1044, y: 924, lx: 1058, ly: 927, anchor: 'start' },
      { code: 'YL20', name: 'Si Dan', nameTh: 'ศรีด่าน', x: 1044, y: 946, lx: 1058, ly: 952, anchor: 'start' },
      { code: 'YL21', name: 'Si Thepha', nameTh: 'ศรีเทพา', x: 1014, y: 946, lx: 1014, ly: 930, anchor: 'middle' },
      { code: 'YL22', name: 'Thipphawan', nameTh: 'ทิพวัล', x: 986, y: 946, lx: 986, ly: 964, anchor: 'middle' },
      { code: 'YL23', name: 'Samrong', nameTh: 'สำโรง', x: 960, y: 946, lx: 960, ly: 932, anchor: 'middle', hideLabel: true },
    ],
  },
  {
    id: 'arl',
    name: 'Airport Rail Link',
    nameTh: 'แอร์พอร์ต เรล ลิงก์',
    color: '#6b1d35',
    width: 5,
    points: [
      { x: 594, y: 650 },
      { x: 1154, y: 650 },
      { x: 1154, y: 696 },
    ],
    stations: [
      { name: 'Ratchaprarop', nameTh: 'ราชปรารภ', x: 690, y: 650, lx: 690, ly: 636, anchor: 'middle' },
      { name: 'Makkasan', nameTh: 'มักกะสัน', x: 782, y: 650, lx: 794, ly: 666, anchor: 'start' },
      { name: 'Ramkhamhaeng', nameTh: 'รามคำแหง', x: 848, y: 650, lx: 848, ly: 668, anchor: 'middle' },
      { name: 'Ban Thap Chang', nameTh: 'บ้านทับช้าง', x: 1074, y: 650, lx: 1074, ly: 636, anchor: 'middle' },
      { name: 'Lat Krabang', nameTh: 'ลาดกระบัง', x: 1122, y: 650, lx: 1122, ly: 636, anchor: 'middle' },
      { name: 'Suvarnabhumi', nameTh: 'สุวรรณภูมิ', x: 1154, y: 696, lx: 1154, ly: 716, anchor: 'middle', airport: true },
    ],
  },
  {
    id: 'srt-dark-red',
    name: 'SRT Dark Red Line',
    nameTh: 'รถไฟชานเมืองสายสีแดงเข้ม',
    color: '#9e1b24',
    width: 5,
    points: [
      { x: 532, y: 42 },
      { x: 532, y: 502 },
      { x: 456, y: 502 },
    ],
    stations: [
      { name: 'Rangsit', nameTh: 'รังสิต', x: 532, y: 42, lx: 518, ly: 45, anchor: 'end' },
      { name: 'Lak Hok', nameTh: 'หลักหก', x: 532, y: 66, lx: 518, ly: 69, anchor: 'end' },
      { name: 'Don Mueang', nameTh: 'ดอนเมือง', x: 532, y: 96, lx: 518, ly: 99, anchor: 'end', airport: true },
      { name: 'Kan Kheha', nameTh: 'การเคหะ', x: 532, y: 128, lx: 518, ly: 131, anchor: 'end' },
      { name: 'Lak Si', nameTh: 'หลักสี่', x: 532, y: 186, lx: 522, ly: 199, anchor: 'end' },
      { name: 'Thung Song Hong', nameTh: 'ทุ่งสองห้อง', x: 532, y: 248, lx: 518, ly: 251, anchor: 'end' },
      { name: 'Bang Khen', nameTh: 'บางเขน', x: 532, y: 304, lx: 518, ly: 307, anchor: 'end' },
      { name: 'Wat Samian Nari', nameTh: 'วัดเสมียนนารี', x: 532, y: 360, lx: 518, ly: 363, anchor: 'end' },
      { name: 'Chatuchak', nameTh: 'จตุจักร', x: 532, y: 428, lx: 518, ly: 431, anchor: 'end' },
      { name: 'Krung Thep Aphiwat', nameTh: 'กรุงเทพอภิวัฒน์', x: 492, y: 502, lx: 492, ly: 486, anchor: 'middle' },
    ],
  },
  {
    id: 'srt-light-red',
    name: 'SRT Light Red Line',
    nameTh: 'รถไฟชานเมืองสายสีแดงอ่อน',
    color: '#c62828',
    width: 4.5,
    points: [
      { x: 522, y: 494 },
      { x: 522, y: 462 },
      { x: 366, y: 462 },
      { x: 246, y: 582 },
      { x: 188, y: 582 },
    ],
    stations: [
      { name: 'Bang Bamru', nameTh: 'บางบำหรุ', x: 318, y: 510, lx: 304, ly: 510, anchor: 'end' },
      { name: 'Taling Chan', nameTh: 'ตลิ่งชัน', x: 246, y: 582, lx: 246, ly: 598, anchor: 'middle' },
      { name: 'Bang Chimphli', nameTh: 'บางฉิมพลี', x: 188, y: 582, lx: 188, ly: 598, anchor: 'middle' },
    ],
  },
  {
    id: 'brt',
    name: 'BRT Sathorn–Ratchaphruek',
    nameTh: 'รถโดยสารด่วนพิเศษ BRT',
    color: '#c8d42e',
    width: 3,
    points: [
      { x: 638, y: 810 },
      { x: 646, y: 818 },
      { x: 646, y: 990 },
      { x: 604, y: 1024 },
      { x: 554, y: 976 },
      { x: 382, y: 976 },
      { x: 342, y: 924 },
    ],
    stations: [
      { name: 'Akhan Songkhro', nameTh: 'อาคารสงเคราะห์', x: 646, y: 840, lx: 656, ly: 842, anchor: 'start' },
      { name: 'Technic Krungthep', nameTh: 'เทคนิคกรุงเทพ', x: 646, y: 866, lx: 656, ly: 868, anchor: 'start' },
      { name: 'Thanon Chan', nameTh: 'ถนนจันทน์', x: 646, y: 892, lx: 656, ly: 894, anchor: 'start' },
      { name: 'Nararam 3', nameTh: 'นราราม 3', x: 646, y: 918, lx: 656, ly: 920, anchor: 'start' },
      { name: 'Wat Dan', nameTh: 'วัดด่าน', x: 646, y: 944, lx: 656, ly: 946, anchor: 'start' },
      { name: 'Wat Pariwat', nameTh: 'วัดปริวาส', x: 646, y: 970, lx: 656, ly: 972, anchor: 'start' },
      { name: 'Rama IX Bridge', nameTh: 'สะพานพระราม 9', x: 604, y: 1024, lx: 604, ly: 1040, anchor: 'middle' },
      { name: 'Charoen Rat', nameTh: 'เจริญราษฎร์', x: 510, y: 976, lx: 510, ly: 992, anchor: 'middle' },
    ],
  },
]

/**
 * Iconic transit interchange badges (M, ARL, B) matching the Bangkok schematic.
 */
const INTERCHANGE_BADGES = [
  { x: 594, y: 186, type: 'pill-pk', label: 'PK16', color: '#e04a89', offset: { dx: 18, dy: 0 } },
  { x: 652, y: 430, type: 'M', color: '#1e3c78', title: 'MRT Lat Phrao' },
  { x: 622, y: 448, type: 'M', color: '#1e3c78', title: 'MRT Phahon Yothin' },
  { x: 566, y: 486, type: 'M', color: '#1e3c78', title: 'MRT Chatuchak Park' },
  { x: 620, y: 650, type: 'ARL', color: '#6b1d35', title: 'Airport Rail Link Phaya Thai' },
  { x: 782, y: 682, type: 'M', color: '#1e3c78', title: 'MRT Sukhumvit' },
  { x: 960, y: 946, type: 'pill-yl', label: 'YL23', color: '#f3c316', offset: { dx: 0, dy: 0 } },
  { x: 638, y: 776, type: 'M', color: '#1e3c78', title: 'MRT Si Lom' },
  { x: 638, y: 810, type: 'B', color: '#c8d42e', title: 'BRT Sathorn' },
  { x: 342, y: 924, type: 'B', color: '#c8d42e', title: 'BRT Ratchaphruek' },
  { x: 248, y: 810, type: 'M', color: '#1e3c78', title: 'MRT Bang Wa' },
  { x: 332, y: 280, type: 'M', color: '#7f3f98', title: 'MRT Nonthaburi Civic Center' },
  { x: 416, y: 520, type: 'M', color: '#1e3c78', title: 'MRT Tao Poon' },
  { x: 782, y: 650, type: 'ARL', color: '#6b1d35', title: 'ARL Makkasan / MRT Phetchaburi', offset: { dx: -16, dy: 0 } },
]

/**
 * Human-readable interchange transfer tags shown in the station popup.
 */
const STATION_TRANSFERS = {
  'wat-phra-sri-mahathat': [{ label: 'MRT Pink (PK16)', labelTh: 'MRT สายสีชมพู (PK16)', color: '#e04a89' }],
  'ha-yaek-lat-phrao': [{ label: 'MRT Blue (Phahon Yothin)', labelTh: 'MRT สายสีน้ำเงิน (พหลโยธิน)', color: '#1e3c78' }],
  'mo-chit': [{ label: 'MRT Blue (Chatuchak Park)', labelTh: 'MRT สายสีน้ำเงิน (สวนจตุจักร)', color: '#1e3c78' }],
  'phaya-thai': [{ label: 'Airport Rail Link', labelTh: 'แอร์พอร์ต เรล ลิงก์', color: '#6b1d35' }],
  'asok': [{ label: 'MRT Blue (Sukhumvit)', labelTh: 'MRT สายสีน้ำเงิน (สุขุมวิท)', color: '#1e3c78' }],
  'samrong': [{ label: 'MRT Yellow (YL23)', labelTh: 'MRT สายสีเหลือง (YL23)', color: '#d4a600' }],
  'sala-daeng': [{ label: 'MRT Blue (Si Lom)', labelTh: 'MRT สายสีน้ำเงิน (สีลม)', color: '#1e3c78' }],
  'chong-nonsi': [{ label: 'BRT (Sathorn)', labelTh: 'BRT (สาทร)', color: '#9ba816' }],
  'saphan-taksin': [{ label: 'Chao Phraya Express Boat', labelTh: 'เรือด่วนเจ้าพระยา', color: '#4587b8' }],
  'charoen-nakhon': [{ label: 'ICONSIAM Pier', labelTh: 'ท่าเรือไอคอนสยาม', color: '#4587b8' }],
  'talat-phlu': [{ label: 'BRT (Ratchaphruek)', labelTh: 'BRT (ราชพฤกษ์)', color: '#9ba816' }],
  'bang-wa': [{ label: 'MRT Blue (Bang Wa)', labelTh: 'MRT สายสีน้ำเงิน (บางหว้า)', color: '#1e3c78' }],
}

function getStationCodeLabel(station) {
  return station.code.replace(' / G1', '')
}

/**
 * Builds a schematic route path following bends between consecutive route stations.
 */
function buildRouteOverlayPoints(routeStationIds) {
  if (!routeStationIds || routeStationIds.length < 2) return []
  const points = []
  const cornerRules = [
    ['yaek-kor-por-aor', 'royal-thai-air-force-museum'],
    ['phrom-phong', 'thong-lo', { x: 848, y: 706 }],
    ['bang-chak', 'punnawithi', { x: 942, y: 800 }],
    ['sai-luat', 'kheha', { x: 942, y: 1166 }],
    ['siam', 'ratchadamri', { x: 614, y: 712 }],
    ['saint-louis', 'surasak', { x: 614, y: 850 }],
    ['talat-phlu', 'wutthakat', { x: 324, y: 904 }],
    ['krung-thon-buri', 'charoen-nakhon', { x: 516, y: 874 }],
  ]

  for (let i = 0; i < routeStationIds.length; i += 1) {
    const id = routeStationIds[i]
    const pos = BTS_LAYOUT[id]
    if (!pos) continue
    if (i > 0) {
      const prevId = routeStationIds[i - 1]
      const rule = cornerRules.find(
        ([a, b]) => (a === prevId && b === id) || (b === prevId && a === id),
      )
      if (rule && rule[2]) {
        points.push(rule[2])
      }
    }
    points.push({ x: pos.x, y: pos.y })
  }
  return points
}

function RiverLayer({ lang }) {
  return (
    <g className="water-layer" aria-hidden="true">
      {CANAL_PATHS.map((pts, index) => (
        <path
          key={`canal-${index}`}
          d={roundedSchematicPath(pts, 12)}
          className="canal-water"
          strokeWidth={6}
        />
      ))}
      <path
        d={roundedSchematicPath(RIVER_POINTS, 22)}
        className="river-water"
        strokeWidth={18}
      />
      <text
        x="292"
        y="402"
        transform="rotate(45 292 402)"
        textAnchor="middle"
        className="water-label"
      >
        {lang === 'th' ? 'แม่น้ำเจ้าพระยา' : 'Chao Phraya River'}
      </text>
    </g>
  )
}

function SecondaryLinesLayer({ lang }) {
  return (
    <g className="secondary-layer" aria-hidden="true">
      {SECONDARY_LINES.map((secLine) => (
        <g key={secLine.id}>
          <path
            d={roundedSchematicPath(secLine.points, 12)}
            stroke={secLine.color}
            strokeWidth={secLine.width}
            className={`secondary-route${secLine.commuter ? ' is-commuter' : ''}`}
          />
          {secLine.stations.map((st, idx) => (
            <g key={`${secLine.id}-${st.name}-${idx}`}>
              {st.code ? (
                <g className="secondary-code-pill">
                  <circle
                    cx={st.x}
                    cy={st.y}
                    r={6.8}
                    fill="var(--map-bg)"
                    stroke={secLine.color}
                    strokeWidth={1.7}
                  />
                  <text x={st.x} y={st.y + 1.8} textAnchor="middle" fill="var(--text)">
                    {st.code}
                  </text>
                </g>
              ) : (
                <circle
                  cx={st.x}
                  cy={st.y}
                  r={3.1}
                  stroke={secLine.color}
                  className="secondary-station-dot"
                />
              )}
              {st.airport && (
                <text
                  x={st.x + (st.x > 800 ? 13 : 11)}
                  y={st.y + 3}
                  fontSize="8.5"
                  fill="#2979b9"
                >
                  ✈
                </text>
              )}
              {!st.hideLabel && (
                <text
                  x={st.lx}
                  y={st.ly}
                  textAnchor={st.anchor}
                  className="secondary-label"
                >
                  {lang === 'th' ? st.nameTh : st.name}
                </text>
              )}
            </g>
          ))}
        </g>
      ))}
    </g>
  )
}

function InterchangeBadgesLayer({ showSecondary }) {
  return (
    <g className="interchange-layer" aria-hidden="true">
      {INTERCHANGE_BADGES.map((badge, index) => {
        if (!showSecondary && !badge.type.startsWith('pill')) return null
        const bx = badge.x + (badge.offset?.dx ?? 0)
        const by = badge.y + (badge.offset?.dy ?? 0)

        if (badge.type === 'pill-pk' || badge.type === 'pill-yl') {
          return (
            <g key={`badge-${index}`} className="interchange-badge">
              <circle
                cx={bx}
                cy={by}
                r={7.5}
                fill="var(--map-bg)"
                stroke={badge.color}
                strokeWidth={2}
              />
              <text
                x={bx}
                y={by + 2.2}
                textAnchor="middle"
                fontSize="5.8"
                fontWeight="700"
                fill="var(--text)"
              >
                {badge.label}
              </text>
            </g>
          )
        }

        const textLabel = badge.type === 'ARL' ? 'A' : badge.type
        return (
          <g key={`badge-${index}`} className="interchange-badge">
            <circle
              cx={bx}
              cy={by}
              r={7.5}
              fill="var(--map-bg)"
              stroke={badge.color}
              strokeWidth={2}
            />
            <text
              x={bx}
              y={by + 2.7}
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="700"
              fill={badge.color}
            >
              {textLabel}
            </text>
          </g>
        )
      })}
    </g>
  )
}

function BtsStationNode({ station, pos, lineColor, selected, lang, onSelect }) {
  const displayName = lang === 'th' ? station.nameTh : station.name
  const isSiam = station.id === 'siam'
  const isKtb = station.id === 'krung-thon-buri'
=======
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
>>>>>>> origin/main

  return (
    <g
      className={`schematic-station${selected ? ' selected' : ''}`}
      role="button"
      tabIndex={0}
<<<<<<< HEAD
      aria-pressed={selected}
      aria-label={`${lang === 'th' ? station.nameTh : station.name} (${station.code})`}
      onClick={(event) => {
        event.stopPropagation()
        onSelect(station.id)
      }}
=======
      aria-label={`${labelText} (${station.code})`}
      onClick={() => onSelect(station.id)}
>>>>>>> origin/main
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(station.id)
        }
      }}
    >
<<<<<<< HEAD
      <title>{`${station.name} / ${station.nameTh} (${station.code})`}</title>

      {isSiam ? (
        <>
          <rect
            x={pos.x - 16}
            y={pos.y - 6}
            width={32}
            height={20}
            rx={10}
            className="station-hit-target"
          />
          {selected && (
            <rect
              x={pos.x - 16}
              y={pos.y - 5}
              width={32}
              height={20}
              rx={10}
              className="station-selection-halo"
            />
          )}
          <rect
            x={pos.x - 13}
            y={pos.y - 2}
            width={26}
            height={14}
            rx={7}
            stroke="#007a4d"
            className="station-badge-bg"
          />
          <text x={pos.x} y={pos.y + 7.5} textAnchor="middle" className="station-code-text">
            CEN
          </text>
        </>
      ) : isKtb ? (
        <>
          <rect
            x={pos.x - 12}
            y={pos.y - 30}
            width={24}
            height={42}
            rx={12}
            className="station-hit-target"
          />
          {selected && (
            <rect
              x={pos.x - 12}
              y={pos.y - 31}
              width={24}
              height={42}
              rx={12}
              className="station-selection-halo"
            />
          )}
          <rect
            x={pos.x - 9.5}
            y={pos.y - 28.5}
            width={19}
            height={37}
            rx={9.5}
            fill="var(--map-bg)"
            stroke="var(--map-border)"
            strokeWidth={1.2}
          />
          <circle
            cx={pos.x}
            cy={pos.y - 19.5}
            r={7.5}
            stroke="#c69a35"
            className="station-badge-bg"
          />
          <text x={pos.x} y={pos.y - 17.2} textAnchor="middle" className="station-code-text">
            G1
          </text>
          <circle
            cx={pos.x}
            cy={pos.y}
            r={7.5}
            stroke="#007a4d"
            className="station-badge-bg"
          />
          <text x={pos.x} y={pos.y + 2.3} textAnchor="middle" className="station-code-text">
            S7
          </text>
        </>
      ) : (
        <>
          <circle cx={pos.x} cy={pos.y} r={14} className="station-hit-target" />
          {selected && (
            <circle cx={pos.x} cy={pos.y} r={11.5} className="station-selection-halo" />
          )}
          <circle
            cx={pos.x}
            cy={pos.y}
            r={8.2}
            stroke={lineColor}
            className="station-badge-bg"
          />
          <text x={pos.x} y={pos.y + 2.2} textAnchor="middle" className="station-code-text">
            {getStationCodeLabel(station)}
          </text>
        </>
      )}

      <text x={pos.lx} y={pos.ly} textAnchor={pos.anchor} className="station-label">
        {displayName}
=======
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
>>>>>>> origin/main
      </text>
    </g>
  )
}

function PopupAttractionCard({ place, lang, tr }) {
  const [imageFailed, setImageFailed] = useState(false)
  const placeName = lang === 'th' ? place.nameTh : place.name
  const placeDescription = lang === 'th' ? place.descriptionTh : place.description
  const placeDistance = lang === 'th' ? place.distanceTh : place.distance
  const mapsQuery = place.lat && place.lng
    ? `${place.lat},${place.lng}`
    : place.mapQuery ?? `${place.name}, Thailand`
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`

  return (
    <div className="map-popup-place">
      <div className="map-popup-thumb">
        {!imageFailed && place.image ? (
          <img
            src={place.thumbnail ?? place.image}
            srcSet={place.srcSet}
            sizes="76px"
            alt={placeName}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <MapPin size={18} />
        )}
        <span className={`map-popup-place-tag${place.direct ? ' is-direct' : ''}`}>
          {place.direct ? tr('connected', lang === 'th' ? 'เชื่อมต่อโดยตรง' : 'Connected') : translateCategory(lang, place.category)}
        </span>
      </div>

      <div className="map-popup-place-info">
        <div className="map-popup-place-head">
          <strong>{placeName}</strong>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="map-popup-maps-link"
            aria-label={`${tr('openMaps', lang === 'th' ? 'เปิด Google Maps' : 'Open Google Maps')}: ${placeName}`}
          >
            {tr('maps', lang === 'th' ? 'แผนที่' : 'Maps')}
            <ExternalLink size={10} />
          </a>
        </div>
        <p className="map-popup-place-desc">{placeDescription}</p>
        <div className="map-popup-place-dist">
          <Footprints size={11} />
          <span>{placeDistance}</span>
        </div>
        {(place.imageSource || place.imageSearchUrl) && (
          <div className="map-popup-image-links">
            <a className="map-popup-image-link" href={place.imageSource || place.imageSearchUrl} target="_blank" rel="noreferrer">
              {place.imageCredit
                ? `${lang === 'th' ? 'ที่มาภาพ' : 'Photo'}: ${place.imageCredit}`
                : lang === 'th' ? 'ค้นหารูปภาพที่ตรวจสอบแหล่งได้' : 'Find a sourced photo'}
            </a>
            {place.imageLicenseUrl && (
              <a className="map-popup-image-link" href={place.imageLicenseUrl} target="_blank" rel="noreferrer">
                {lang === 'th' ? 'สัญญาอนุญาตภาพ' : 'Photo license'}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function StationPopup({ station, lines, attractions, lang, tr, onClose }) {
  if (!station) return null

  const stationLines = station.lineIds
    .map((id) => lines.find((line) => line.id === id))
    .filter(Boolean)
  const transfers = STATION_TRANSFERS[station.id] ?? []
  const places = attractions.filter((place) => place.stationId === station.id)
  const stationMapsUrl = `https://www.google.com/maps/search/?api=1&query=${station.lat},${station.lng}`
  const stationName = lang === 'th' ? station.nameTh : station.name
  const secondaryName = lang === 'th' ? station.name : station.nameTh

  return (
    <div
      className="map-station-popup"
      role="dialog"
      aria-label={`${stationName} ${tr('stationDetails', lang === 'th' ? 'รายละเอียดสถานี' : 'station details')}`}
      onClick={(event) => event.stopPropagation()}
    >
      <div className="map-popup-header">
        <div className="map-popup-title-block">
          <div className="map-popup-badges">
            {stationLines.map((line) => (
              <span
                key={line.id}
                className="map-popup-code"
                style={{ backgroundColor: line.color, color: line.id === 'silom' ? '#ffffff' : '#173022' }}
              >
                {station.code} · {lang === 'th' ? line.nameTh : line.name}
              </span>
            ))}
            {transfers.map((xfer) => (
              <span
                key={xfer.label}
                className="map-popup-transfer"
                style={{ borderColor: xfer.color }}
              >
                {lang === 'th' ? xfer.labelTh : xfer.label}
              </span>
            ))}
          </div>
          <h3>{stationName}</h3>
          <p className="map-popup-sub">{secondaryName}</p>
        </div>

        <button
          type="button"
          className="map-popup-close"
          onClick={onClose}
          aria-label={tr('closePopup', lang === 'th' ? 'ปิดหน้าต่างสถานี' : 'Close station popup')}
        >
          <X size={15} />
        </button>
      </div>

      <div className="map-popup-body">
        {places.length > 0 ? (
          places.map((place) => (
            <PopupAttractionCard key={place.id} place={place} lang={lang} tr={tr} />
          ))
        ) : (
          <div className="map-popup-empty">
            <span>
              {tr(
                'noPlacesYet',
                lang === 'th'
                  ? 'ยังไม่มีสถานที่แนะนำใกล้สถานีนี้'
                  : 'No curated spots listed here yet.',
              )}
            </span>
            <a
              href={stationMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="map-popup-station-link"
            >
              {tr('openMaps', lang === 'th' ? 'เปิด Google Maps' : 'Google Maps')}
              <ExternalLink size={11} />
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

export default function MapView({
<<<<<<< HEAD
  stations = [],
  lines = [],
  lineStations = {},
  activeLines = [],
=======
  stations,
  lines,
  lineStations,
  activeLines,
>>>>>>> origin/main
  selectedStationId,
  onSelectStation,
  popupStationId,
  onPopupStationChange,
<<<<<<< HEAD
  routeStationIds = [],
  attractions = defaultAttractions,
  lang = 'en',
  t,
}) {
  const containerRef = useRef(null)
  const svgRef = useRef(null)
  const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, origTx: 0, origTy: 0 })

  const [showSecondary, setShowSecondary] = useState(true)
  const [internalPopupId, setInternalPopupId] = useState(null)
  const [isPanning, setIsPanning] = useState(false)
  const [transform, setTransform] = useState({ scale: 1, tx: 0, ty: 0 })
  const [containerWidth, setContainerWidth] = useState(0)

  const isControlledPopup = popupStationId !== undefined
  const activePopupId = isControlledPopup ? popupStationId : internalPopupId

  const setPopupId = useCallback(
    (nextId) => {
      if (isControlledPopup) {
        onPopupStationChange?.(nextId)
      } else {
        setInternalPopupId(nextId)
        onPopupStationChange?.(nextId)
      }
    },
    [isControlledPopup, onPopupStationChange],
  )

  const tr = useCallback(
    (key, fallback) => {
      if (typeof t === 'function') return t(key) || fallback
      if (t && typeof t === 'object' && key in t) return t[key]
      return fallback
    },
    [t],
  )

  const stationMap = useMemo(
    () => Object.fromEntries(stations.map((station) => [station.id, station])),
    [stations],
  )

  const popupStation = activePopupId ? stationMap[activePopupId] : null

  const routeOverlayPoints = useMemo(
    () => buildRouteOverlayPoints(routeStationIds),
    [routeStationIds],
  )

  const clampScale = (nextScale) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale))

  const zoomAtCenter = useCallback((factor) => {
    setTransform((prev) => {
      const nextScale = clampScale(prev.scale * factor)
      const ratio = nextScale / prev.scale
      const cx = VIEWBOX_W / 2
      const cy = VIEWBOX_H / 2
      return {
        scale: nextScale,
        tx: cx - (cx - prev.tx) * ratio,
        ty: cy - (cy - prev.ty) * ratio,
      }
    })
  }, [])

  const resetView = useCallback(() => {
    setTransform({ scale: 1, tx: 0, ty: 0 })
  }, [])

  const handleWheel = useCallback((event) => {
    if (!svgRef.current) return
    event.preventDefault()
    const rect = svgRef.current.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const scaleFactor = Math.min(rect.width / VIEWBOX_W, rect.height / VIEWBOX_H)
    const offsetX = (rect.width - VIEWBOX_W * scaleFactor) / 2
    const offsetY = (rect.height - VIEWBOX_H * scaleFactor) / 2
    const svgX = (event.clientX - rect.left - offsetX) / scaleFactor
    const svgY = (event.clientY - rect.top - offsetY) / scaleFactor

    const zoomFactor = event.deltaY < 0 ? 1.14 : 0.88
    setTransform((prev) => {
      const nextScale = clampScale(prev.scale * zoomFactor)
      const ratio = nextScale / prev.scale
      return {
        scale: nextScale,
        tx: svgX - (svgX - prev.tx) * ratio,
        ty: svgY - (svgY - prev.ty) * ratio,
      }
    })
  }, [])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return undefined
    svg.addEventListener('wheel', handleWheel, { passive: false })
    return () => svg.removeEventListener('wheel', handleWheel)
  }, [handleWheel])

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width)
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && activePopupId) {
        setPopupId(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activePopupId, setPopupId])

  const handlePointerDown = (event) => {
    if (event.button !== 0) return
    if (event.target.closest('.schematic-station')) return
    dragRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
      origTx: transform.tx,
      origTy: transform.ty,
    }
    setIsPanning(true)
  }

  const handlePointerMove = (event) => {
    if (!dragRef.current.active || !svgRef.current) return
    const dxPx = event.clientX - dragRef.current.startX
    const dyPx = event.clientY - dragRef.current.startY
    if (Math.hypot(dxPx, dyPx) > 4) {
      dragRef.current.moved = true
    }

    const rect = svgRef.current.getBoundingClientRect()
    const scaleFactor = Math.min(rect.width / VIEWBOX_W, rect.height / VIEWBOX_H) || 1
    setTransform((prev) => ({
      ...prev,
      tx: dragRef.current.origTx + dxPx / scaleFactor,
      ty: dragRef.current.origTy + dyPx / scaleFactor,
    }))
  }

  const handlePointerUp = () => {
    if (dragRef.current.active && !dragRef.current.moved && activePopupId) {
      setPopupId(null)
    }
    dragRef.current.active = false
    setIsPanning(false)
  }

  const handleStationSelect = useCallback(
    (stationId) => {
      onSelectStation?.(stationId)
      setPopupId(stationId)
    },
    [onSelectStation, setPopupId],
  )

  const visibleStations = useMemo(
    () =>
      stations.filter(
        (station) =>
          BTS_LAYOUT[station.id] &&
          station.lineIds.some((lineId) => activeLines.includes(lineId)),
      ),
    [stations, activeLines],
  )

  return (
    <div
      ref={containerRef}
      className="map-view-root"
      style={{ '--map-gutter': `${Math.max(8, Math.min(14, containerWidth * 0.012))}px` }}
    >
      <div className="map-layer-bar">
        <button
          type="button"
          className={`map-chip-btn${showSecondary ? ' is-active' : ''}`}
          onClick={() => setShowSecondary((prev) => !prev)}
          aria-pressed={showSecondary}
        >
          <Layers size={13} />
          <span>
            {showSecondary
              ? tr('allTransit', lang === 'th' ? 'เส้นทางเชื่อมต่อ: เปิด' : 'Connecting lines')
              : tr('btsOnly', lang === 'th' ? 'เฉพาะ BTS' : 'BTS only')}
          </span>
        </button>
      </div>

      <div className="map-zoom-controls" role="group" aria-label={tr('mapZoomControls', lang === 'th' ? 'ควบคุมการซูมแผนที่' : 'Map zoom controls')}>
        <button
          type="button"
          onClick={() => zoomAtCenter(1.22)}
          disabled={transform.scale >= MAX_SCALE}
          aria-label={tr('zoomIn', lang === 'th' ? 'ซูมเข้า' : 'Zoom in')}
          title={tr('zoomIn', 'Zoom in')}
        >
          <Plus size={14} />
        </button>
        <span className="map-zoom-level">{Math.round(transform.scale * 100)}%</span>
        <button
          type="button"
          onClick={() => zoomAtCenter(0.82)}
          disabled={transform.scale <= MIN_SCALE}
          aria-label={tr('zoomOut', lang === 'th' ? 'ซูมออก' : 'Zoom out')}
          title={tr('zoomOut', 'Zoom out')}
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label={tr('resetZoom', lang === 'th' ? 'รีเซ็ตมุมมอง' : 'Reset view')}
          title={tr('resetZoom', 'Reset view')}
        >
          <RotateCcw size={13} />
        </button>
      </div>

      <svg
        ref={svgRef}
        className={`schematic-map${isPanning ? ' is-panning' : ''}`}
        viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label={tr('mapTitle', 'Interactive schematic map of Bangkok BTS and connecting transit lines')}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <g transform={`translate(${transform.tx} ${transform.ty}) scale(${transform.scale})`}>
          <RiverLayer lang={lang} />

          {showSecondary && <SecondaryLinesLayer lang={lang} />}

          <g className="route-layer">
            {lines
              .filter((line) => activeLines.includes(line.id) && BTS_LINE_PATHS[line.id])
              .map((line) => {
                const isGold = line.id === 'gold'
                const hasAny = (lineStations[line.id]?.length ?? 0) > 0
                if (!hasAny) return null
                return (
                  <path
                    key={line.id}
                    d={roundedSchematicPath(BTS_LINE_PATHS[line.id], 14)}
                    stroke={line.color}
                    strokeWidth={isGold ? 5.5 : 8}
                    className="schematic-route"
                  />
                )
              })}

            {routeOverlayPoints.length > 1 && (
              <path
                d={roundedSchematicPath(routeOverlayPoints, 14)}
                className="planned-route"
              />
            )}
          </g>

          {/* Future N6 Sena Ruam pale schematic ghost marker as shown on official map */}
          {activeLines.includes('sukhumvit') && (
            <g className="ghost-station" aria-hidden="true">
              <circle
                cx={594}
                cy={544}
                r={7.5}
                fill="var(--map-bg)"
                stroke="#cbd4cc"
                strokeWidth={1.6}
                strokeDasharray="2 2"
              />
              <text x={594} y={546} textAnchor="middle" fontSize="5.8" fontWeight="700" fill="#a8b4aa">
                N6
              </text>
              <text x={610} y={547} textAnchor="start" fontSize="7.4" fill="#a8b4aa">
                {lang === 'th' ? 'เสนาร่วม' : 'Sena Ruam'}
              </text>
            </g>
          )}

          <InterchangeBadgesLayer showSecondary={showSecondary} />

          <g className="station-layer">
            {visibleStations.map((station) => {
              const pos = BTS_LAYOUT[station.id]
              const activeLine =
                lines.find(
                  (item) => station.lineIds.includes(item.id) && activeLines.includes(item.id),
                ) ?? lines[0]

              return (
                <BtsStationNode
                  key={station.id}
                  station={station}
                  pos={pos}
                  lineColor={activeLine?.color ?? '#78b82a'}
                  selected={station.id === selectedStationId}
                  lang={lang}
                  onSelect={handleStationSelect}
                />
              )
            })}
          </g>
        </g>
      </svg>

      <StationPopup
        station={popupStation}
        lines={lines}
        attractions={attractions}
        lang={lang}
        tr={tr}
        onClose={() => setPopupId(null)}
      />
=======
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
>>>>>>> origin/main
    </div>
  )
}
