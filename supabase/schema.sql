-- Run this in Supabase → SQL Editor

-- User credits table
create table public.user_credits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  balance integer not null default 0,
  total_used integer not null default 0,
  updated_at timestamptz default now()
);

-- Subscription table
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  stripe_subscription_id text,
  stripe_customer_id text,
  status text not null default 'inactive', -- active | inactive | canceled
  current_period_end timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Analysis history
create table public.analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  doc_type text,
  doc_subtype text,
  pages_count integer not null default 1,
  result jsonb,
  created_at timestamptz default now()
);

-- Row Level Security
alter table public.user_credits enable row level security;
alter table public.subscriptions enable row level security;
alter table public.analyses enable row level security;

create policy "Users see own credits"
  on public.user_credits for select using (auth.uid() = user_id);

create policy "Users see own subscription"
  on public.subscriptions for select using (auth.uid() = user_id);

create policy "Users see own analyses"
  on public.analyses for select using (auth.uid() = user_id);

create policy "Users insert own analyses"
  on public.analyses for insert with check (auth.uid() = user_id);

-- Function: initialise credits for new user (1 free analysis)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.user_credits (user_id, balance)
  values (new.id, 1);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
