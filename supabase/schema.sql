-- Ostonovalar Akademiyasi (ostonovalar.uz)
-- 4-bosqich: Foydalanuvchi profillari va Rollar nazorati (RBAC + RLS)
-- Bu kodni Supabase Dashboard -> SQL Editor bo'limiga qo'yib "Run" tugmasini bosing.

-- 1. Foydalanuvchi profillari jadvali
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  target_group text not null default 'Abituriyent',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Row Level Security (RLS) ni yoqish — har bir foydalanuvchi faqat o'z ma'lumotini ko'radi
alter table public.profiles enable row level security;

-- Foydalanuvchi faqat o'z profilini o'qiy oladi
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

-- Foydalanuvchi faqat o'z ismi va yo'nalishini yangilay oladi (o'z rolini admin qilib o'zgartira olmaydi!)
drop policy if exists "Users can update own non-role fields" on public.profiles;
create policy "Users can update own non-role fields"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- 3. Yangi foydalanuvchi ro'yxatdan o'tganda avtomatik 'student' profilini yaratish
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, target_group)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'Foydalanuvchi'),
    'student',
    coalesce(new.raw_user_meta_data ->> 'target_group', 'Abituriyent')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_user();
