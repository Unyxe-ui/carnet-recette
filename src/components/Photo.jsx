import React, { useState } from 'react'

// Photo d'une recette. Sans image, ou si le lien ne fonctionne plus,
// on affiche une couverture de remplacement avec l'initiale du titre.
export default function Photo({ recette, chargement = 'lazy' }) {
  const [erreur, setErreur] = useState(false)

  if (!recette.image || erreur) {
    return (
      <div className="photo photo-vide" data-categorie={recette.categorie} aria-hidden="true">
        <span>{recette.titre.charAt(0)}</span>
      </div>
    )
  }

  return (
    <img
      className="photo"
      src={recette.image}
      alt=""
      loading={chargement}
      decoding="async"
      onError={() => setErreur(true)}
    />
  )
}
