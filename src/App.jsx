import React, { useEffect, useState } from 'react'
import { lire, demo } from './data.js'
import { CATEGORIES, normaliser, pluriel } from './utils.js'
import CarteRecette from './components/CarteRecette.jsx'
import Fenetre from './components/Fenetre.jsx'
import FicheRecette from './components/FicheRecette.jsx'
import FormulaireRecette from './components/FormulaireRecette.jsx'
import { IconePlus, IconeRecherche } from './components/Icones.jsx'

// Photo de l'accueil (Unsplash, licence libre).
const IMAGE_ACCUEIL = 'https://images.unsplash.com/photo-1683260644159-e8423e0fb44f?auto=format&fit=crop&w=2000&q=80'

export default function App() {
  const [recettes, setRecettes] = useState([])
  const [etat, setEtat] = useState('chargement') // 'chargement', 'ok' ou 'erreur'
  const [recherche, setRecherche] = useState('')
  const [filtre, setFiltre] = useState('Toutes')
  const [vue, setVue] = useState(null) // null, 'ajout' ou la recette ouverte

  function charger() {
    setEtat('chargement')
    lire()
      .then(liste => {
        setRecettes(liste)
        setEtat('ok')
      })
      .catch(() => setEtat('erreur'))
  }

  // Chargement des recettes au premier affichage.
  useEffect(charger, [])

  // 1. Recherche par titre, sans tenir compte des accents ni des majuscules.
  // 2. Filtre par catégorie.
  const trouvees = recettes.filter(r => normaliser(r.titre).includes(normaliser(recherche)))
  const visibles = trouvees.filter(r => filtre === 'Toutes' || r.categorie === filtre)
  const compter = categorie => trouvees.filter(r => categorie === 'Toutes' || r.categorie === categorie).length
  const filtreActif = recherche.trim() !== '' || filtre !== 'Toutes'
  const nombre = n => (etat === 'chargement' ? '–' : n)

  function toutAfficher() {
    setRecherche('')
    setFiltre('Toutes')
  }

  // Après un ajout, la recette renvoyée par la base rejoint la liste et s'affiche.
  // Les filtres sont remis à zéro pour qu'elle reste visible derrière la fenêtre.
  function apresAjout(nouvelle) {
    setRecettes(liste => [...liste, nouvelle])
    toutAfficher()
    setVue(nouvelle)
  }

  return (
    <>
      <a className="lien-evitement" href="#titre-liste">Aller aux recettes</a>

      <header className="entete">
        <div className="conteneur entete-ligne">
          <p className="logo">À table<span>&nbsp;!</span></p>
          <p className="mode" data-mode={demo ? 'demo' : 'partage'}
            title={demo ? 'Les ajouts restent dans ce navigateur.' : 'Les recettes sont enregistrées dans Supabase.'}>
            {demo ? 'Démo locale' : 'Carnet partagé'}
          </p>
          <button type="button" className="bouton bouton-principal" aria-label="Ajouter une recette"
            disabled={etat !== 'ok'} onClick={() => setVue('ajout')}>
            <IconePlus /> <span className="bouton-texte">Ajouter une recette</span>
          </button>
        </div>
      </header>

      <main>
        <section className="accueil" aria-labelledby="titre-page">
          <img className="accueil-photo" src={IMAGE_ACCUEIL} alt="" fetchpriority="high" />
          <div className="conteneur">
            <p className="surtitre">Carnet de recettes</p>
            <h1 id="titre-page">Mon carnet de recettes<span>.</span></h1>
            <p className="chapeau">
              Les recettes de la maison, de l’entrée au dessert. Cherche un plat, ouvre sa fiche,
              adapte les quantités… ou ajoute la tienne.
            </p>
            <div className="accueil-actions">
              <button type="button" className="bouton bouton-principal" disabled={etat !== 'ok'} onClick={() => setVue('ajout')}>
                <IconePlus /> Ajouter une recette
              </button>
              <a className="bouton bouton-secondaire" href="#titre-liste">Voir les recettes</a>
            </div>
            <ul className="chiffres">
              <li><strong>{nombre(recettes.length)}</strong> {recettes.length >= 2 ? 'recettes' : 'recette'}</li>
              {CATEGORIES.map(categorie => {
                const n = recettes.filter(r => r.categorie === categorie).length
                return (
                  <li key={categorie}>
                    <strong>{nombre(n)}</strong> {(n >= 2 ? `${categorie}s` : categorie).toLowerCase()}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        <section className="conteneur liste" aria-labelledby="titre-liste">
          <div className="outils" role="search">
            <label className="recherche">
              <IconeRecherche />
              <span className="visuellement-cache">Rechercher une recette par son titre</span>
              <input type="search" placeholder="Rechercher une recette…" value={recherche}
                onChange={event => setRecherche(event.target.value)} />
            </label>
            <div className="filtres" role="group" aria-label="Filtrer par catégorie">
              {['Toutes', ...CATEGORIES].map(categorie => (
                <button key={categorie} type="button" aria-pressed={filtre === categorie}
                  onClick={() => setFiltre(categorie)}>
                  {categorie === 'Toutes' ? 'Toutes' : `${categorie}s`}
                  <span className="compteur">{nombre(compter(categorie))}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="liste-entete">
            <h2 id="titre-liste" tabIndex={-1}>{filtre === 'Toutes' ? 'Toutes les recettes' : `${filtre}s`}</h2>
            {etat === 'ok' && (
              <p aria-live="polite">
                {pluriel(visibles.length, 'recette')}
                {recherche.trim() && ` pour « ${recherche.trim()} »`}
              </p>
            )}
            {etat === 'ok' && filtreActif && (
              <button type="button" className="lien" onClick={toutAfficher}>Tout afficher</button>
            )}
          </div>

          {etat === 'chargement' && (
            <ul className="grille" aria-label="Chargement des recettes…">
              {[1, 2, 3].map(n => (
                <li key={n} className="carte squelette">
                  <div className="carte-photo" />
                  <div className="carte-texte"><span /><span /></div>
                </li>
              ))}
            </ul>
          )}

          {etat === 'erreur' && (
            <div className="message" role="alert">
              <p className="message-titre">Impossible de charger les recettes.</p>
              <p>Vérifie la configuration Supabase (fichier .env) et ta connexion.</p>
              <button type="button" className="bouton bouton-principal" onClick={charger}>Réessayer</button>
            </div>
          )}

          {etat === 'ok' && visibles.length === 0 && (
            <div className="message">
              <p className="message-titre">{recettes.length ? 'Aucune recette ne correspond.' : 'Le carnet est vide.'}</p>
              <p>{recettes.length ? 'Essaie un autre mot ou une autre catégorie.' : 'Ajoute la première recette du carnet.'}</p>
              {filtreActif && <button type="button" className="bouton bouton-secondaire" onClick={toutAfficher}>Tout afficher</button>}
            </div>
          )}

          {etat === 'ok' && visibles.length > 0 && (
            <ul className="grille">
              {visibles.map((recette, index) => (
                <li key={recette.id} style={{ '--i': index }}>
                  <CarteRecette recette={recette} ouvrir={() => setVue(recette)} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="pied">
        <div className="conteneur">
          <p><span className="pied-logo">À table<span>&nbsp;!</span></span> — carnet de recettes avec React, Vite et Supabase.</p>
          <p>
            {demo ? 'Mode démo : les ajouts restent dans ce navigateur.' : 'Actualise la page pour voir les ajouts des autres.'}
            {' '}Photos : <a href="https://unsplash.com" target="_blank" rel="noreferrer">Unsplash</a>.
          </p>
        </div>
      </footer>

      {vue && (
        <Fenetre titreId="titre-fenetre" large={vue !== 'ajout'} fermer={() => setVue(null)}>
          {vue === 'ajout'
            ? <FormulaireRecette succes={apresAjout} annuler={() => setVue(null)} />
            : <FicheRecette recette={vue} />}
        </Fenetre>
      )}
    </>
  )
}
