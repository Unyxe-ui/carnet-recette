import React, { useEffect, useRef } from 'react'

// Fenêtre modale basée sur l'élément HTML <dialog> : le navigateur gère
// le fond sombre, la touche Échap et le maintien du focus dans la fenêtre.
export default function Fenetre({ titreId, large = false, fermer, children }) {
  const ref = useRef(null)
  // Élément qui avait le focus avant l'ouverture (la carte cliquée, par exemple).
  const elementPrecedent = useRef(document.activeElement)

  useEffect(() => {
    const dialogue = ref.current
    if (!dialogue.open) dialogue.showModal()
    // Place le curseur sur le champ marqué data-focus (le titre du formulaire, par exemple).
    dialogue.querySelector('[data-focus]')?.focus()
    // À la fermeture, le focus revient sur cet élément.
    return () => elementPrecedent.current?.focus()
  }, [])

  // Un clic sur le fond sombre, en dehors du contenu, ferme la fenêtre.
  function clicFond(event) {
    if (event.target === event.currentTarget) fermer()
  }

  return (
    <dialog
      ref={ref}
      className={large ? 'fenetre fenetre-large' : 'fenetre'}
      aria-labelledby={titreId}
      onClose={fermer}
      onClick={clicFond}
    >
      <div className="fenetre-barre">
        <button type="button" className="fenetre-fermer" aria-label="Fermer" onClick={fermer}>
          ×
        </button>
      </div>
      {children}
    </dialog>
  )
}
