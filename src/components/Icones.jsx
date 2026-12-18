import React from 'react'

// Petites icônes SVG dessinées au trait. Elles prennent la couleur du texte (currentColor).
const attributs = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: 'false',
}

export const IconeHorloge = () => (
  <svg {...attributs}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
)

export const IconePortions = () => (
  <svg {...attributs}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.4c1.8.8 3 2.7 3 5.6" />
  </svg>
)

export const IconeRecherche = () => (
  <svg {...attributs}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
)

export const IconePlus = () => (
  <svg {...attributs}><path d="M12 5v14M5 12h14" /></svg>
)
