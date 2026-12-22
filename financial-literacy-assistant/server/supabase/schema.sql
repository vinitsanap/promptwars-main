-- Initial FinLite schema (applied to Supabase project `finlite`)

-- 1. Profiles table (mirrors auth.users with app-specific fields)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null default '',
  monthly_income numeric not null default 0,
  created_at timestamptz not null default now()
);

-- Automatically create a profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, email, monthly_income)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.email, ''),
    coalesce((new.raw_user_meta_data ->> 'monthly_income')::numeric, 0)
  )
  on conflict (id) do update
    set name = excluded.name,
        email = excluded.email,
        monthly_income = excluded.monthly_income;
  return new;
end;
$$;

-- Prevent direct RPC invocation of the trigger function
revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Transactions table
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  category text not null,
  description text not null,
  amount numeric not null check (amount >= 0),
  date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, date desc);

-- 3. Savings goals table
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  target_amount numeric not null check (target_amount > 0),
  current_amount numeric not null default 0 check (current_amount >= 0),
  deadline date not null,
  created_at timestamptz not null default now()
);

create index if not exists goals_user_idx on public.goals (user_id);

-- 4. Debts / liabilities table
create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lender text not null,
  principal numeric not null check (principal > 0),
  interest_rate numeric not null check (interest_rate >= 0),
  tenure_months integer not null check (tenure_months > 0),
  monthly_emi numeric not null check (monthly_emi >= 0),
  remaining_balance numeric not null check (remaining_balance >= 0),
  created_at timestamptz not null default now()
);

create index if not exists debts_user_idx on public.debts (user_id);

-- 5. AI chat messages table
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_user_created_idx
  on public.chat_messages (user_id, created_at asc);

-- 6. Explicit grants (authenticated users only; RLS enforces row ownership)
revoke all on public.profiles, public.transactions, public.goals, public.debts, public.chat_messages from anon;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.transactions, public.goals, public.debts, public.chat_messages to authenticated;

-- 7. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.goals enable row level security;
alter table public.debts enable row level security;
alter table public.chat_messages enable row level security;

-- Profiles policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Transactions policies
drop policy if exists "Users manage own transactions" on public.transactions;
create policy "Users view own transactions" on public.transactions
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users insert own transactions" on public.transactions
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users update own transactions" on public.transactions
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users delete own transactions" on public.transactions
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Goals policies
drop policy if exists "Users manage own goals" on public.goals;
create policy "Users view own goals" on public.goals
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users insert own goals" on public.goals
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users update own goals" on public.goals
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users delete own goals" on public.goals
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Debts policies
drop policy if exists "Users manage own debts" on public.debts;
create policy "Users view own debts" on public.debts
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users insert own debts" on public.debts
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users update own debts" on public.debts
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users delete own debts" on public.debts
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Chat messages policies
drop policy if exists "Users manage own chat messages" on public.chat_messages;
create policy "Users view own chat messages" on public.chat_messages
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users insert own chat messages" on public.chat_messages
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users update own chat messages" on public.chat_messages
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "Users delete own chat messages" on public.chat_messages
  for delete to authenticated
  using ((select auth.uid()) = user_id);
