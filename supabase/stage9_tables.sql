-- Ostonovalar Akademiyasi (ostonovalar.uz)
-- 9-bosqich: Haqiqiy Video darslar, O'zlashtirish, Uy vazifalari va Imtihon natijalari jadvallari
-- Bu kodni Supabase Dashboard -> SQL Editor bo'limiga qo'yib "Run" tugmasini bosing.

-- Yordamchi funksiya: foydalanuvchi teacher yoki admin ekanini tekshiradi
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

-- 1. O'qituvchilar qo'shadigan video darslar jadvali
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

-- Hamma o'quvchilar darslarni ko'ra oladi
drop policy if exists "Anyone can view lessons" on public.lessons;
create policy "Anyone can view lessons"
  on public.lessons for select
  using (true);

-- Faqat teacher va admin dars qo'sha oladi / tahrirlay oladi / o'chira oladi
drop policy if exists "Teachers and admins can manage lessons" on public.lessons;
create policy "Teachers and admins can manage lessons"
  on public.lessons for all
  using (public.is_teacher_or_admin())
  with check (public.is_teacher_or_admin());

-- 2. O'quvchi tugatgan darslar (Progress)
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

-- 3. Uy vazifalari topshiriqlari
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

-- O'quvchi o'z uy vazifasini ko'radi va topshiradi
drop policy if exists "Students manage own homework" on public.homework_submissions;
create policy "Students manage own homework"
  on public.homework_submissions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- O'qituvchi va Admin barcha o'quvchilar uy vazifalarini ko'ra oladi
drop policy if exists "Teachers view all homework" on public.homework_submissions;
create policy "Teachers view all homework"
  on public.homework_submissions for select
  using (public.is_teacher_or_admin());

-- 4. Imtihon natijalari jadvali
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
