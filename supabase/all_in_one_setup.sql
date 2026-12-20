-- Ostonovalar Akademiyasi (ostonovalar.uz) — BARCHA JADVALLARNI BIRDA YARATISH
-- Buni Supabase SQL Editor ga qo'yib 1 marta "Run" tugmasini bosing.

-- 1. PROFILES jadvali
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  target_group text not null default 'Abituriyent',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own non-role fields" on public.profiles;
create policy "Users can update own non-role fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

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

-- Avval ro'yxatdan o'tgan foydalanuvchilarni profiles jadvaliga qo'shish
insert into public.profiles (id, full_name, role, target_group)
select
  id,
  coalesce(raw_user_meta_data ->> 'full_name', email, 'Foydalanuvchi'),
  'student',
  coalesce(raw_user_meta_data ->> 'target_group', 'Abituriyent')
from auth.users
on conflict (id) do nothing;

-- Sizning hisobingizni ADMIN qilish
update public.profiles
set role = 'admin'
where id = 'be70e198-979f-4836-b45e-05f4f13b8678';

-- 2. Yordamchi funksiya (teacher yoki admin tekshiruvi)
create or replace function public.is_teacher_or_admin()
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
      and role in ('teacher', 'admin')
  );
$$;

-- 3. LESSONS jadvali
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_slug text not null,
  module_number int not null default 1,
  title text not null,
  video_url text,
  pdf_url text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.lessons enable row level security;

drop policy if exists "Anyone can view lessons" on public.lessons;
create policy "Anyone can view lessons"
  on public.lessons for select using (true);

drop policy if exists "Teachers and admins can manage lessons" on public.lessons;
create policy "Teachers and admins can manage lessons"
  on public.lessons for all
  using (public.is_teacher_or_admin())
  with check (public.is_teacher_or_admin());

-- 4. LESSON_PROGRESS jadvali
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  lesson_key text not null,
  completed_at timestamptz not null default now(),
  unique (user_id, course_slug, lesson_key)
);

alter table public.lesson_progress enable row level security;

drop policy if exists "Users manage own progress" on public.lesson_progress;
create policy "Users manage own progress"
  on public.lesson_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. HOMEWORK_SUBMISSIONS jadvali
create table if not exists public.homework_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  student_name text not null,
  course_slug text not null,
  lesson_key text not null,
  lesson_title text not null,
  answer_text text not null,
  submitted_at timestamptz not null default now()
);

alter table public.homework_submissions enable row level security;

drop policy if exists "Students manage own homework" on public.homework_submissions;
create policy "Students manage own homework"
  on public.homework_submissions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Teachers view all homework" on public.homework_submissions;
create policy "Teachers view all homework"
  on public.homework_submissions for select
  using (public.is_teacher_or_admin());

-- 6. EXAM_RESULTS jadvali
create table if not exists public.exam_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  subject_name text not null,
  correct_count int not null,
  total_count int not null,
  percent int not null,
  grade text not null,
  taken_at timestamptz not null default now()
);

alter table public.exam_results enable row level security;

drop policy if exists "Users manage own exam results" on public.exam_results;
create policy "Users manage own exam results"
  on public.exam_results for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Teachers view all exam results" on public.exam_results;
create policy "Teachers view all exam results"
  on public.exam_results for select
  using (public.is_teacher_or_admin());

-- 7. Jadval ruxsatlari (GRANT) — RLS qoidalari bilan birga ishlashi uchun shart
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select on public.lessons to anon, authenticated;
grant insert, update, delete on public.lessons to authenticated;
grant select, insert, update, delete on public.lesson_progress to authenticated;
grant select, insert, update, delete on public.homework_submissions to authenticated;
grant select, insert, update, delete on public.exam_results to authenticated;
