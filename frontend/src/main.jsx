import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { ParticleThemeProvider } from './context/ParticleThemeContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <ParticleThemeProvider>
        <App />
      </ParticleThemeProvider>
    </ThemeProvider>
  </React.StrictMode>,
)

// En desarrollo el service worker intercepta cada módulo de Vite y la página se siente trabada.
if ('serviceWorker' in navigator && import.meta.env.DEV) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => registration.unregister())
  })
}

// Registrar Service Worker para PWA
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then((registration) => {
        console.log('✅ Service Worker registrado:', registration.scope)
        
        // Verificar actualizaciones cada 1 hora
        setInterval(() => {
          registration.update()
        }, 3600000)
      })
      .catch((error) => {
        console.error('❌ Error al registrar Service Worker:', error)
      })
  })
}
