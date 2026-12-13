import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({ iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png', iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png' })

function ClickHandler({ onSelect }) {
  useMapEvents({ click: event => onSelect?.([event.latlng.lng, event.latlng.lat]) })
  return null
}

export default function MapView({ location, markers = [], onSelect, height = 320 }) {
  const first = location?.coordinates || markers[0]?.location?.coordinates || [-7.5898, 33.5731]
  const center = [first[1], first[0]]
  return <MapContainer center={center} zoom={13} style={{ height, width: '100%' }} scrollWheelZoom>
    <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {onSelect && <ClickHandler onSelect={onSelect} />}
    {location && <Marker position={[location.coordinates[1], location.coordinates[0]]} />}
    {markers.map(marker => marker.location?.coordinates && <Marker key={marker._id} position={[marker.location.coordinates[1], marker.location.coordinates[0]]}><Popup>{marker.titre || marker.nom}</Popup></Marker>)}
  </MapContainer>
}
