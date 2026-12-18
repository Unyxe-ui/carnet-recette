import React, { useState } from 'react'
import { ajouter } from '../data.js'
import { CATEGORIES, estLienImage, lignes } from '../utils.js'

// Vérifie la recette avant l'envoi. Les règles sont les mêmes que dans la base
// (supabase.sql) : la base refuserait de toute façon une recette invalide.
export function verifierRecette(recette) {
  const erreurs = {}
  if (!recette.titre) erreurs.titre = 'Indique un titre pour la recette.'
  else if (recette.titre.length > 100) erreurs.titre = 'Le titre doit faire 100 caractères au maximum.'

  const { temps_minutes: temps, portions } = recette
  if (!Number.isInteger(temps) || temps < 1 || temps > 10080)
    erreurs.temps_minutes = 'Indique une durée en minutes, entre 1 et 10 080.'
  if (!Number.isInteger(portions) || portions < 1 || portions > 1000)
    erreurs.portions = 'Indique un nombre de portions entre 1 et 1 000.'

  if (!recette.ingredients.length) erreurs.ingredients = 'Ajoute au moins un ingrédient.'
  else if (recette.ingredients.length > 50) erreurs.ingredients = '50 ingrédients au maximum.'
  if (!recette.etapes.length) erreurs.etapes = 'Ajoute au moins une étape.'
  else if (recette.etapes.length > 50) erreurs.etapes = '50 étapes au maximum.'

  if (recette.image && (!estLienImage(recette.image) || recette.image.length > 500))
    erreurs.image = 'Le lien doit commencer par https:// (500 caractères au maximum).'
  return erreurs
}

// Libellé + champ + message d'aide ou d'erreur sous le champ.
function Champ({ nom, label, erreur, aide, children }) {
  return (
    <div className="champ">
      <label htmlFor={nom}>{label}</label>
      {children}
      {erreur
        ? <p className="champ-erreur" id={`${nom}-message`}>{erreur}</p>
        : aide && <p className="champ-aide" id={`${nom}-message`}>{aide}</p>}
    </div>
  )
}

export default function FormulaireRecette({ succes, annuler }) {
  const [erreurs, setErreurs] = useState({})
  const [erreurEnvoi, setErreurEnvoi] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [image, setImage] = useState('') // gardé dans l'état pour afficher l'aperçu

  // Attributs d'accessibilité communs : champ signalé invalide et relié à son message.
  const aria = nom => ({
    id: nom,
    name: nom,
    'aria-invalid': erreurs[nom] ? true : undefined,
    'aria-describedby': `${nom}-message`,
  })

  // Dès que l'on modifie un champ en erreur, son message disparaît.
  function modification(event) {
    const nom = event.target.name
    if (erreurs[nom]) setErreurs({ ...erreurs, [nom]: undefined })
  }

  async function envoyer(event) {
    event.preventDefault()
    const formulaire = event.currentTarget
    const champs = Object.fromEntries(new FormData(formulaire))
    const recette = {
      titre: champs.titre.trim(),
      categorie: champs.categorie,
      temps_minutes: Number(champs.temps_minutes),
      portions: Number(champs.portions),
      ingredients: lignes(champs.ingredients),
      etapes: lignes(champs.etapes),
      image: champs.image.trim() || null,
    }

    const nouvellesErreurs = verifierRecette(recette)
    setErreurs(nouvellesErreurs)
    const premierChampInvalide = Object.keys(nouvellesErreurs)[0]
    if (premierChampInvalide) return formulaire.elements[premierChampInvalide].focus()

    setErreurEnvoi('')
    setEnvoi(true)
    try {
      // La liste n'est mise à jour qu'avec la recette réellement enregistrée.
      succes(await ajouter(recette))
    } catch {
      setErreurEnvoi('Enregistrement impossible. Vérifie la connexion et les droits d’écriture.')
      setEnvoi(false)
    }
  }

  return (
    <form className="formulaire" onSubmit={envoyer} onChange={modification} noValidate>
      <div>
        <p className="surtitre">Nouvelle recette</p>
        <h2 id="titre-fenetre">Ajouter une recette</h2>
      </div>

      <Champ nom="titre" label="Titre" erreur={erreurs.titre}>
        <input {...aria('titre')} maxLength={100} autoComplete="off" placeholder="Ex. : Tarte aux pommes" data-focus />
      </Champ>

      <fieldset className="champ">
        <legend>Catégorie</legend>
        <div className="choix-categorie">
          {CATEGORIES.map((categorie, index) => (
            <label key={categorie}>
              <input type="radio" name="categorie" value={categorie} defaultChecked={index === 0} />
              <span data-categorie={categorie}>{categorie}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="champs-duo">
        <Champ nom="temps_minutes" label="Durée totale (min)" erreur={erreurs.temps_minutes}>
          <input {...aria('temps_minutes')} type="number" inputMode="numeric" min="1" max="10080" placeholder="30" />
        </Champ>
        <Champ nom="portions" label="Portions" erreur={erreurs.portions}>
          <input {...aria('portions')} type="number" inputMode="numeric" min="1" max="1000" placeholder="4" />
        </Champ>
      </div>

      <Champ nom="ingredients" label="Ingrédients" erreur={erreurs.ingredients}
        aide="Un ingrédient par ligne, quantité en premier : elle s’adaptera au nombre de portions.">
        <textarea {...aria('ingredients')} rows={5} maxLength={5000} placeholder={'250 g de farine\n3 œufs\n50 cl de lait'} />
      </Champ>

      <Champ nom="etapes" label="Préparation" erreur={erreurs.etapes} aide="Une étape par ligne.">
        <textarea {...aria('etapes')} rows={5} maxLength={10000}
          placeholder={'Mélanger la farine et les œufs.\nAjouter le lait petit à petit.'} />
      </Champ>

      <Champ nom="image" label="Photo (facultatif)" erreur={erreurs.image}
        aide="Lien d’une image en ligne (https://…). Sans photo, une couverture est créée automatiquement.">
        <div className="champ-image">
          <input {...aria('image')} type="url" inputMode="url" maxLength={500} placeholder="https://…"
            value={image} onChange={event => setImage(event.target.value)} />
          {estLienImage(image.trim()) && (
            <img className="apercu-image" src={image.trim()} alt="Aperçu de la photo"
              onLoad={event => { event.currentTarget.hidden = false }}
              onError={event => { event.currentTarget.hidden = true }} />
          )}
        </div>
      </Champ>

      {erreurEnvoi && <p className="alerte" role="alert">{erreurEnvoi}</p>}

      <div className="formulaire-actions">
        <button type="button" className="bouton bouton-secondaire" onClick={annuler}>Annuler</button>
        <button type="submit" className="bouton bouton-principal" disabled={envoi}>
          {envoi ? 'Enregistrement…' : 'Enregistrer la recette'}
        </button>
      </div>
    </form>
  )
}
