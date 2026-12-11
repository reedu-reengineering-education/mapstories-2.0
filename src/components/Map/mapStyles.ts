import type { StoryBasemap } from '@prisma/client'

const mapTilerKey = encodeURIComponent(
  process.env.NEXT_PUBLIC_MAPTILER_KEY || '',
)

export const MAP_STYLES = {
  streets: {
    label: 'Straßenkarte',
    url: 'mapbox://styles/mapbox/streets-v12',
  },
  hybrid: {
    label: 'Satellit mit Beschriftung',
    url: `https://api.maptiler.com/maps/hybrid/style.json?key=${mapTilerKey}`,
  },
  light: {
    label: 'Helle Karte',
    url: 'mapbox://styles/mapbox/light-v11',
  },
  // These styles are validated against the installed Mapbox GL renderer.
  // Some v4 variants require MapLibre-only properties and multiple sprites.
  darkmatter: {
    label: 'Dunkle Karte',
    url: `https://api.maptiler.com/maps/darkmatter/style.json?key=${mapTilerKey}`,
  },
  pastel: {
    label: 'Pastellkarte',
    url: `https://api.maptiler.com/maps/pastel/style.json?key=${mapTilerKey}`,
  },
  outdoor: {
    label: 'Outdoor-Karte',
    url: `https://api.maptiler.com/maps/outdoor/style.json?key=${mapTilerKey}`,
  },
  topo: {
    label: 'Topografische Karte',
    url: `https://api.maptiler.com/maps/topo/style.json?key=${mapTilerKey}`,
  },
  landscape: {
    label: 'Landschaftskarte',
    url: `https://api.maptiler.com/maps/landscape-v4/style.json?key=${mapTilerKey}`,
  },
  dataviz: {
    label: 'Datenvisualisierung',
    url: `https://api.maptiler.com/maps/dataviz-v4/style.json?key=${mapTilerKey}`,
  },
  datavizDark: {
    label: 'Datenvisualisierung – Dunkel',
    url: `https://api.maptiler.com/maps/dataviz-v4-dark/style.json?key=${mapTilerKey}`,
  },
  winter: {
    label: 'Winterkarte',
    url: `https://api.maptiler.com/maps/winter/style.json?key=${mapTilerKey}`,
  },
  openstreetmap: {
    label: 'OpenStreetMap',
    url: `https://api.maptiler.com/maps/openstreetmap/style.json?key=${mapTilerKey}`,
  },
} as const satisfies Record<StoryBasemap, { label: string; url: string }>

export type MapStyleName = keyof typeof MAP_STYLES

export const MAP_STYLE_ENTRIES = Object.entries(MAP_STYLES) as [
  MapStyleName,
  (typeof MAP_STYLES)[MapStyleName],
][]

export const DEFAULT_MAP_STYLE = MAP_STYLE_ENTRIES[0][0]
