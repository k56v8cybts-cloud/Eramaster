import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import { IS_APP } from '@/lib/plattform'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)

// Installations-Angebot des Browsers aufheben, damit die Einstellungen es später auslösen können
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  window.__installPrompt = event
  window.dispatchEvent(new Event('eramaster-installable'))
})

// Offline-Fähigkeit: Service Worker nur in der gebauten Version registrieren
if (import.meta.env.PROD && !IS_APP && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
