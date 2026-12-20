-- Yuksalish Edu (yuksalishedu.uz)
-- To'liq Admin CMS + Chek orqali ruchnoy to'lov tasdiqlash jadvallari
-- Bu kodni Supabase Dashboard -> SQL Editor ga qo'yib 1 marta "Run" tugmasini bosing.

-- Yordamchi funksiya: faqat admin tekshiruvi
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 1. LESSONS jadvaliga dars tavsifi va uy vazifasi matnini qo'shish
alter table public.lessons
  add column if not exists description text,
  add column if not exists homework_prompt text;

-- 2. Kurs narxlari va tavsiflari (Admin paneldan o'zgartiriladi)
create table if not exists public.course_settings (
  course_slug text primary key,
  price_label text not null,
  short_desc text,
  updated_at timestamptz not null default now()
);

alter table public.course_settings enable row level security;

drop policy if exists "Anyone can view course settings" on public.course_settings;
create policy "Anyone can view course settings"
  on public.course_settings for select using (true);

drop policy if exists "Admins manage course settings" on public.course_settings;
create policy "Admins manage course settings"
  on public.course_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. To'lov karta rekvizitlari (Admin paneldan o'zgartiriladi)
create table if not exists public.payment_settings (
  id int primary key default 1 check (id = 1),
  card_number text not null default '8600 0000 0000 0000',
  card_holder text not null default 'YUKSALISH EDU',
  bank_name text not null default 'Uzcard / Humo',
  support_telegram text not null default '@yuksalishedu_uz',
  instructions text not null default 'Karta raqamiga to''lov qiling, chek skrinshotini yuklang va yuboring. Admin 15 daqiqa ichida kursingizni ochib beradi.',
  updated_at timestamptz not null default now()
);

alter table public.payment_settings enable row level security;

drop policy if exists "Anyone can view payment settings" on public.payment_settings;
create policy "Anyone can view payment settings"
  on public.payment_settings for select using (true);

drop policy if exists "Admins manage payment settings" on public.payment_settings;
create policy "Admins manage payment settings"
  on public.payment_settings for all
  using (public.is_admin())
  with check (public.is_admin());

insert into public.payment_settings (id) values (1) on conflict (id) do nothing;

-- 4. O'quvchilar yuborgan to'lov cheklari (Ruchnoy tasdiqlash)
create table if not exists public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  student_name text not null,
  student_email text not null,
  phone text not null,
  course_slug text not null,
  amount_label text not null,
  receipt_image text not null,
  note text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

alter table public.payment_requests enable row level security;

drop policy if exists "Students view own payment requests" on public.payment_requests;
create policy "Students view own payment requests"
  on public.payment_requests for select
  using (auth.uid() = user_id);

drop policy if exists "Students create own payment requests" on public.payment_requests;
create policy "Students create own payment requests"
  on public.payment_requests for insert
  with check (auth.uid() = user_id and status = 'pending');

drop policy if exists "Admins manage all payment requests" on public.payment_requests;
create policy "Admins manage all payment requests"
  on public.payment_requests for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Tasdiqlangan kurs kirish huquqlari (Enrollments)
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz not null default now(),
  unique (user_id, course_slug)
);

alter table public.enrollments enable row level security;

drop policy if exists "Students view own enrollments" on public.enrollments;
create policy "Students view own enrollments"
  on public.enrollments for select
  using (auth.uid() = user_id);

drop policy if exists "Admins manage enrollments" on public.enrollments;
create policy "Admins manage enrollments"
  on public.enrollments for all
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Jadval ruxsatlari (GRANT)
grant usage on schema public to anon, authenticated;
grant select on public.course_settings to anon, authenticated;
grant insert, update, delete on public.course_settings to authenticated;
grant select on public.payment_settings to anon, authenticated;
grant insert, update, delete on public.payment_settings to authenticated;
grant select, insert, update, delete on public.payment_requests to authenticated;
grant select, insert, update, delete on public.enrollments to authenticated;
