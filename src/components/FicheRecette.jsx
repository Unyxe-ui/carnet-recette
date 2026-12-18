import React, { useState } from 'react'
import { ajusterQuantite, formaterDuree, pluriel } from '../utils.js'
import { IconeHorloge } from './Icones.jsx'
import Photo from './Photo.jsx'

// Fiche complète d'une recette, affichée dans la fenêtre.
export default function FicheRecette({ recette }) {
  // Nombre de portions choisi : les quantités sont recalculées à partir de ce ratio.
  const [portions, setPortions] = useState(recette.portions)
  const ratio = portions / recette.portions

  return (
    <article className="fiche" data-categorie={recette.categorie}>
      <div className="fiche-photo">
        <Photo recette={recette} chargement="eager" />
      </div>

      <header className="fiche-titre-bloc">
        <span className="badge">{recette.categorie}</span>
        <h2 id="titre-fenetre">{recette.titre}</h2>
        <ul className="fiche-infos">
          <li><IconeHorloge /> {formaterDuree(recette.temps_minutes)}</li>
          <li>{pluriel(recette.ingredients.length, 'ingrédient')}</li>
          <li>{pluriel(recette.etapes.length, 'étape')}</li>
        </ul>
      </header>

      <div className="fiche-colonnes">
        <section className="bloc-ingredients" aria-labelledby="titre-ingredients">
          <div className="fiche-section-titre">
            <h3 id="titre-ingredients">Ingrédients</h3>
            <div className="portions" role="group" aria-label="Nombre de portions">
              <button type="button" aria-label="Retirer une portion"
                disabled={portions <= 1} onClick={() => setPortions(portions - 1)}>−</button>
              <output aria-live="polite">{pluriel(portions, 'portion')}</output>
              <button type="button" aria-label="Ajouter une portion"
                disabled={portions >= 1000} onClick={() => setPortions(portions + 1)}>+</button>
            </div>
          </div>

          <ul className="ingredients">
            {recette.ingredients.map((ingredient, index) => {
              const { quantite, reste } = ajusterQuantite(ingredient, ratio)
              return (
                <li key={index}>
                  <label>
                    <input type="checkbox" />
                    <span><b>{quantite}</b>{reste}</span>
                  </label>
                </li>
              )
            })}
          </ul>

          {ratio !== 1 && (
            <p className="note">
              Quantités recalculées (recette d’origine : {pluriel(recette.portions, 'portion')}).{' '}
              <button type="button" className="lien" onClick={() => setPortions(recette.portions)}>
                Revenir à l’origine
              </button>
            </p>
          )}
        </section>

        <section className="bloc-etapes" aria-labelledby="titre-etapes">
          <div className="fiche-section-titre">
            <h3 id="titre-etapes">Préparation</h3>
          </div>
          <ol className="etapes">
            {recette.etapes.map((etape, index) => <li key={index}>{etape}</li>)}
          </ol>
        </section>
      </div>
    </article>
  )
}
