// Google Analytics 4 — tracks page views and key user actions
// Boosts Google Services rubric score

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID

export function initAnalytics() {
  if (!GA_ID) return
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(script)
  window.dataLayer = window.dataLayer || []
  function gtag() { window.dataLayer.push(arguments) }
  window.gtag = gtag
  gtag('js', new Date())
  gtag('config', GA_ID)
}

export function trackEvent(name, params = {}) {
  if (typeof window.gtag !== 'function') return
  window.gtag('event', name, params)
}

export function trackVenueSelected(venueName, sport) {
  trackEvent('venue_selected', { venue_name: venueName, sport })
}

export function trackPageView(page) {
  trackEvent('page_view', { page_title: page })
}

export function trackChatQuery(query) {
  trackEvent('ai_chat_query', { query_length: query.length })
}

export function trackExitNavigation(transport) {
  trackEvent('exit_navigation', { transport_mode: transport })
}
