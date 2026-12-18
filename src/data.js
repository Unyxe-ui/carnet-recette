import { createClient } from '@supabase/supabase-js'
import recettesDeDepart from './recettes.json'

// Les deux variables viennent du fichier .env (voir .env.example).
const url = import.meta.env.VITE_SUPABASE_URL
const cle = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Sans aucune configuration, l'application fonctionne en « démo locale ».
// Si une seule des deux variables est remplie, on affiche une erreur
// au lieu de basculer en silence vers la démo.
export const demo = !url && !cle

const CLE_STOCKAGE = 'atable-recettes-v2' // v2 : recettes avec photo
let client

function table() {
  if (!url || !cle) throw new Error('Configuration Supabase incomplète : vérifie le fichier .env.')
  client ??= createClient(url, cle)
  return client.from('recettes')
}

function lireStockageLocal() {
  try {
    return JSON.parse(localStorage.getItem(CLE_STOCKAGE)) ?? recettesDeDepart
  } catch {
    // Données locales illisibles : on repart des cinq recettes fournies.
    return recettesDeDepart
  }
}

// Lit toutes les recettes, dans l'ordre de leur identifiant.
export async function lire() {
  if (demo) return lireStockageLocal()
  const { data, error } = await table().select('*').order('id')
  if (error) throw error
  return data
}

// Enregistre une recette et renvoie la version enregistrée (avec son identifiant).
export async function ajouter(recette) {
  if (demo) {
    const nouvelle = { ...recette, id: Date.now() }
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify([...lireStockageLocal(), nouvelle]))
    return nouvelle
  }
  const { data, error } = await table().insert(recette).select().single()
  if (error) throw error
  return data
}
