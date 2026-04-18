// Injects the Google Maps script at runtime using the Vite env var
const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
if (key) {
  const script = document.createElement('script')
  script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places&callback=__initGoogleMaps`
  script.async = true
  script.defer = true
  document.head.appendChild(script)
} else {
  console.warn('[QueueZero] No Google Maps API key found — Maps features disabled.')
}
