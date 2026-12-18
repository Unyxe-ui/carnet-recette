// Petites fonctions utilitaires, indépendantes de React.

export const CATEGORIES = ['Entrée', 'Plat', 'Dessert']

// « Crêpes » → « crepes » : pour comparer sans accents ni majuscules.
export const normaliser = texte =>
  texte.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/\p{M}/gu, '').trim()

// Découpe le contenu d'un champ en lignes non vides.
export const lignes = texte => texte.split('\n').map(ligne => ligne.trim()).filter(Boolean)

// pluriel(1, 'portion') → « 1 portion » ; pluriel(4, 'portion') → « 4 portions »
export const pluriel = (nombre, mot) => `${nombre.toLocaleString('fr-FR')} ${mot}${nombre >= 2 ? 's' : ''}`

// 45 → « 45 min » ; 80 → « 1 h 20 » ; 120 → « 2 h »
export function formaterDuree(minutes) {
  if (minutes < 60) return `${minutes} min`
  const heures = Math.floor(minutes / 60)
  const reste = minutes % 60
  return reste ? `${heures} h ${String(reste).padStart(2, '0')}` : `${heures} h`
}

// Un lien de photo accepté : il commence par https:// et ne contient pas d'espace.
export const estLienImage = texte => /^https:\/\/\S+$/.test(texte)

// Adapte la quantité placée au début d'un ingrédient au nombre de portions.
// « 250 g de farine » avec un ratio de 1,5 → { quantite: '375', reste: ' g de farine' }
// Sans nombre au début (« Olives noires »), le texte reste tel quel.
export function ajusterQuantite(ingredient, ratio) {
  const morceaux = ingredient.match(/^(\d+(?:[.,]\d+)?)(.*)$/)
  if (!morceaux) return { quantite: '', reste: ingredient }
  const nombre = Number(morceaux[1].replace(',', '.')) * ratio
  const arrondi = nombre >= 10 ? Math.round(nombre) : Math.round(nombre * 10) / 10
  return { quantite: arrondi.toLocaleString('fr-FR'), reste: morceaux[2] }
}
