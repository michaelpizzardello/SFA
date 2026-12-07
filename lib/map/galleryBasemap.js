import {
  CenteredTextSymbolizer,
  leafletLayer,
  LineLabelSymbolizer,
  LineSymbolizer,
  Padding,
  PolygonSymbolizer
} from 'protomaps-leaflet'

const mainRoads = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary'])
const localRoads = new Set(['residential', 'unclassified', 'living_street', 'pedestrian'])
const parkKinds = new Set(['park', 'forest', 'wood', 'grass', 'garden', 'recreation_ground', 'nature_reserve'])
const placeKinds = new Set(['city', 'town', 'suburb'])
const isMainRoad = (_, feature) => mainRoads.has(feature.props.kind)

export function createGalleryBasemap() {
  const water = '#cddfe4'
  const green = new PolygonSymbolizer({ fill: '#e0e8dd' })
  const roadLabel = new LineLabelSymbolizer({
    font: '11px Arial', fill: '#626d72', stroke: '#ffffff', width: 2, repeatDistance: 380
  })

  return leafletLayer({
    url: 'https://vector.openstreetmap.org/shortbread_v1/{z}/{x}/{y}.mvt',
    maxDataZoom: 14,
    maxZoom: 19,
    backgroundColor: '#f3f1ed',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    paintRules: [
      ...['land', 'sites'].map(dataLayer => ({
        dataLayer, symbolizer: green, filter: (_, feature) => parkKinds.has(feature.props.kind)
      })),
      ...['ocean', 'water_polygons'].map(dataLayer => ({
        dataLayer, symbolizer: new PolygonSymbolizer({ fill: water })
      })),
      { dataLayer: 'water_lines', symbolizer: new LineSymbolizer({ color: water, width: 1.4 }) },
      {
        dataLayer: 'buildings', minzoom: 16,
        symbolizer: new PolygonSymbolizer({ fill: '#e7e4de' })
      },
      {
        dataLayer: 'streets', minzoom: 13,
        filter: (_, feature) => localRoads.has(feature.props.kind),
        symbolizer: new LineSymbolizer({ color: '#ffffff', width: z => Math.max(1, (z - 12) * 1.3) })
      },
      {
        dataLayer: 'streets', filter: isMainRoad,
        symbolizer: new LineSymbolizer({ color: '#d6d1c8', width: z => Math.max(1.6, (z - 10) * 1.25) })
      },
      {
        dataLayer: 'streets', filter: isMainRoad,
        symbolizer: new LineSymbolizer({ color: '#fffdf8', width: z => Math.max(0.8, (z - 10) * 1.25 - 1.4) })
      }
    ],
    labelRules: [
      {
        dataLayer: 'place_labels', maxzoom: 15,
        filter: (_, feature) => placeKinds.has(feature.props.kind),
        symbolizer: new Padding(12, new CenteredTextSymbolizer({
          font: '12px Arial', fill: '#626d72', stroke: '#f7f7f4', width: 2
        }))
      },
      { dataLayer: 'street_labels', minzoom: 14, filter: isMainRoad, symbolizer: roadLabel },
      {
        dataLayer: 'street_labels', minzoom: 16,
        filter: (_, feature) => localRoads.has(feature.props.kind), symbolizer: roadLabel
      }
    ]
  })
}
