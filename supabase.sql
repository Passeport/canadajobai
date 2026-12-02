-- Profils et CV
create table public.cvs (
  user_id uuid primary key references auth.users(id) on delete cascade,
  form jsonb not null,
  cv jsonb not null,
  jour date not null default current_date,
  essais int not null default 1,
  updated_at timestamptz not null default now()
);

-- Paiements (un paiement réussi = 30 jours d'abonnement)
create table public.payments (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null,
  amount int not null,
  notch_reference text,
  status text not null default 'pending',
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- Entreprises contactées (vous les ajoutez à la main)
create table public.applications (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  entreprise text not null,
  poste text,
  ville text,
  type text not null check (type in ('offre', 'spontanee')),
  communaute_rurale boolean not null default false,
  sent_at date not null default current_date
);

-- Sécurité : chaque client ne peut LIRE que ses propres lignes.
-- Seul le serveur (clé secrète) peut écrire.
alter table public.cvs enable row level security;
alter table public.payments enable row level security;
alter table public.applications enable row level security;

create policy "lire mon cv" on public.cvs for select using (auth.uid() = user_id);
create policy "lire mes paiements" on public.payments for select using (auth.uid() = user_id);
create policy "lire mes candidatures" on public.applications for select using (auth.uid() = user_id);

grant select on public.cvs, public.payments, public.applications to authenticated;
grant all on public.cvs, public.payments, public.applications to service_role;
