import React from 'react'
import { formaterDuree, pluriel } from '../utils.js'
import { IconeHorloge, IconePortions } from './Icones.jsx'
import Photo from './Photo.jsx'

// Carte affichée dans la grille. Toute la carte est cliquable grâce au bouton du titre,
// étiré sur la carte en CSS (.carte-lien::after).
export default function CarteRecette({ recette, ouvrir }) {
  return (
    <article className="carte" data-categorie={recette.categorie}>
      <div className="carte-photo">
        <Photo recette={recette} />
        <span className="badge">{recette.categorie}</span>
      </div>

      <div className="carte-texte">
        <p className="carte-categorie">{recette.categorie}</p>
        <h3>
          <button type="button" className="carte-lien" onClick={ouvrir}>
            {recette.titre}
          </button>
        </h3>
        <p className="carte-infos">
          <span><IconeHorloge /> {formaterDuree(recette.temps_minutes)}</span>
          <span><IconePortions /> {pluriel(recette.portions, 'portion')}</span>
        </p>
      </div>
    </article>
  )
}
