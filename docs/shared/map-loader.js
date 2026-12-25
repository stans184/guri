// Leaflet lazy loader + coordinate helpers shared by Drive & Trip maps
const LEAFLET_CSS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_JS = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

let leafletPromise = null;

export function decodeNaverRoute(route) {
  if (!route) return null;
  const parts = String(route).split(',');
  if (parts.length !== 2) return null;
  const [lng, lat] = parts.map(token => {
    let value = 0;
    for (const c of token) value = value * 62 + DIGITS.indexOf(c);
    return (value - 2000000000) / 10000000;
  });
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

export function coordsOf(place) {
  if (Array.isArray(place?.coords) && place.coords.length === 2) {
    return { lat: place.coords[0], lng: place.coords[1] };
  }
  if (place?.lat && place?.lng) return { lat: place.lat, lng: place.lng };
  if (place?.route) return decodeNaverRoute(place.route);
  return null;
}

export function haversineKm(a, b) {
  if (!a || !b) return Infinity;
  const R = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLng = (b.lng - a.lng) * Math.PI / 180;
  const s1 = Math.sin(dLat / 2), s2 = Math.sin(dLng / 2);
  const h = s1 * s1 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * s2 * s2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    if (!document.querySelector('link[data-leaflet-css]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS;
      link.dataset.leafletCss = '1';
      document.head.append(link);
    }
    const script = document.createElement('script');
    script.src = LEAFLET_JS;
    script.async = true;
    script.onload = () => window.L ? resolve(window.L) : reject(new Error('Leaflet failed'));
    script.onerror = () => { leafletPromise = null; reject(new Error('Leaflet load error')); };
    document.head.append(script);
  });
  return leafletPromise;
}

export function addBaseTiles(L, map) {
  // OpenStreetMap shows Korean place names clearly; subtle warm tint is applied via CSS
  return L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap'
  }).addTo(map);
}
