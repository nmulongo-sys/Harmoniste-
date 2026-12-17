-- Classement partagé du mode karaoké (page « Chanter par-dessus »).
-- À exécuter une fois dans l'éditeur SQL de Supabase (projet de harmo_avis).
-- Lecture et ajout ouverts à la clé publique ; ni modification ni suppression depuis les pages.
create table if not exists public.harmo_karaoke (
  id bigint generated always as identity primary key,
  cree timestamptz not null default now(),
  pseudo text not null check (char_length(pseudo) between 1 and 12),
  avatar text check (char_length(avatar) <= 20),
  chanson text not null check (char_length(chanson) <= 60),
  plan text not null check (char_length(plan) <= 30),
  piste text not null check (char_length(piste) <= 20),
  niveau text not null check (char_length(niveau) <= 30),
  score integer not null check (score between 0 and 100000),
  ecart_median integer check (ecart_median between 0 and 1000)
);
alter table public.harmo_karaoke enable row level security;
create policy harmo_karaoke_lire on public.harmo_karaoke for select to anon, authenticated using (true);
create policy harmo_karaoke_ajouter on public.harmo_karaoke for insert to anon, authenticated with check (true);
create index if not exists harmo_karaoke_classement on public.harmo_karaoke (chanson, score desc);
