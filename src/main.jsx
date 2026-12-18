import React from 'react'
import { createRoot } from 'react-dom/client'

// Polices hébergées dans le projet (aucun appel à Google Fonts)
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/fraunces/opsz-italic.css'
import '@fontsource-variable/figtree'
import './style.css'

import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
