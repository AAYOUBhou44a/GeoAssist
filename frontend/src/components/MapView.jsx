import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

if (L.Icon?.Default?.prototype) {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl:
      'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
}

function ClickHandler({ onSelect }) {
  useMapEvents({
    click: (event) => onSelect?.([event.latlng.lng, event.latlng.lat]),
  });
  return null;
}

export default function MapView({
  location,
  markers = [],
  onSelect,
  height = 320,
}) {
  const validLocation =
    location?.type === 'Point' &&
    Array.isArray(location.coordinates) &&
    location.coordinates.length === 2 &&
    location.coordinates.every(Number.isFinite);
  const validMarkers = markers.filter(
    (marker) =>
      marker.location?.type === 'Point' &&
      Array.isArray(marker.location.coordinates) &&
      marker.location.coordinates.length === 2 &&
      marker.location.coordinates.every(Number.isFinite)
  );
  const first = validLocation
    ? location.coordinates
    : validMarkers[0]?.location.coordinates || [-7.5898, 33.5731];
  const center = [first[1], first[0]];
  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height, width: '100%' }}
      scrollWheelZoom
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {onSelect && <ClickHandler onSelect={onSelect} />}
      {validLocation && (
        <Marker position={[location.coordinates[1], location.coordinates[0]]} />
      )}
      {validMarkers.map((marker) => (
        <Marker
          key={marker._id}
          position={[
            marker.location.coordinates[1],
            marker.location.coordinates[0],
          ]}
        >
          <Popup>{marker.titre || marker.nom}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
