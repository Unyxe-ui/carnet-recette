-- À exécuter une seule fois dans le SQL Editor d'un projet Supabase neuf.
-- Crée la table, active la sécurité (RLS) puis importe les cinq recettes fournies.
begin;
create table public.recettes (
  id integer generated always as identity primary key,
  titre text not null check (length(btrim(titre)) between 1 and 100),
  categorie text not null check (categorie in ('Entrée','Plat','Dessert')),
  temps_minutes integer not null check (temps_minutes between 1 and 10080),
  portions integer not null check (portions between 1 and 1000),
  -- L'ajout est public : on limite aussi la taille des listes, pour qu'un appel direct
  -- à l'API (sans passer par le formulaire) ne puisse pas envoyer des données énormes.
  ingredients text[] not null check (
    cardinality(ingredients) between 1 and 50 and length(array_to_string(ingredients, '')) <= 5000
  ),
  etapes text[] not null check (
    cardinality(etapes) between 1 and 50 and length(array_to_string(etapes, '')) <= 10000
  ),
  -- Photo facultative : uniquement un lien https (pas de javascript:, pas de http non chiffré).
  image text check (image is null or (image ~ '^https://' and length(image) <= 500))
);

-- Sécurité : lecture et ajout ouverts à tous, aucune modification ni suppression.
alter table public.recettes enable row level security;
revoke all on public.recettes from public, anon, authenticated;
grant select, insert on public.recettes to anon, authenticated;
grant usage on sequence public.recettes_id_seq to anon, authenticated;
create policy lecture on public.recettes for select to anon, authenticated using (true);
create policy ajout on public.recettes for insert to anon, authenticated with check (true);

-- Import des cinq recettes fournies (mêmes données que src/recettes.json).
insert into public.recettes (titre,categorie,temps_minutes,portions,ingredients,etapes,image)
select titre,categorie,temps_minutes,portions,ingredients,etapes,image
from jsonb_to_recordset($data$
[
  {
    "id": 1,
    "titre": "Crêpes",
    "categorie": "Dessert",
    "temps_minutes": 30,
    "portions": 4,
    "ingredients": ["250 g de farine", "50 cl de lait", "3 œufs", "1 pincée de sel"],
    "etapes": ["Mélanger la farine et les œufs.", "Ajouter le lait petit à petit.", "Cuire chaque crêpe à la poêle."],
    "image": "https://images.unsplash.com/photo-1656057205408-4a0a62cf2dfb?auto=format&fit=crop&w=1200&q=80"
  },
  {
    "id": 2,
    "titre": "Soupe de potiron",
    "categorie": "Entrée",
    "temps_minutes": 45,
    "portions": 6,
    "ingredients": ["1,2 kg de potiron", "1 oignon", "20 cl de crème"],
    "etapes": ["Couper le potiron et l'oignon.", "Cuire 30 minutes dans l'eau.", "Mixer avec la crème."],
    "image": "https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?auto=format&fit=crop&w=1200&q=80"
  },
  {
    "id": 3,
    "titre": "Salade grecque",
    "categorie": "Entrée",
    "temps_minutes": 15,
    "portions": 2,
    "ingredients": ["3 tomates", "1 concombre", "150 g de feta", "Olives noires"],
    "etapes": ["Couper les légumes en morceaux.", "Ajouter la feta et les olives."],
    "image": "https://images.unsplash.com/photo-1778449532114-430396ada55b?auto=format&fit=crop&w=1200&q=80"
  },
  {
    "id": 4,
    "titre": "Gratin dauphinois",
    "categorie": "Plat",
    "temps_minutes": 80,
    "portions": 6,
    "ingredients": ["1 kg de pommes de terre", "50 cl de crème", "1 gousse d'ail"],
    "etapes": ["Couper les pommes de terre en fines tranches.", "Les mettre dans un plat et verser la crème.", "Cuire 1 heure au four à 180 °C."],
    "image": "https://images.unsplash.com/photo-1645453014403-4ad5170a386c?auto=format&fit=crop&w=1200&q=80"
  },
  {
    "id": 5,
    "titre": "Cookies au chocolat",
    "categorie": "Dessert",
    "temps_minutes": 27,
    "portions": 12,
    "ingredients": ["125 g de beurre", "100 g de sucre", "200 g de farine", "100 g de chocolat"],
    "etapes": ["Mélanger tous les ingrédients.", "Former des petites boules.", "Cuire 12 minutes au four à 180 °C."],
    "image": "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=1200&q=80"
  }
]
$data$::jsonb) as r(id int,titre text,categorie text,temps_minutes int,portions int,ingredients text[],etapes text[],image text)
order by id;
commit;
