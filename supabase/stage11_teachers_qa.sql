-- Imron Yuksalish (imron-yuksalish.uz)
-- 11-bosqich: O'qituvchilar profili, vazifalarni tekshirish va dars izohlari (savol-javob)
-- Bu kodni Supabase Dashboard -> SQL Editor ga qo'yib 1 marta "Run" tugmasini bosing.

-- Yordamchi funksiya: admin yoki o'qituvchi tekshiruvi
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
      and role in ('admin', 'teacher')
  );
$$;

-- 1. O'qituvchilar profili jadvali (Admin paneldan boshqariladi, kurs sahifasida ko'rinadi)
create table if not exists public.course_teachers (
  course_slug text primary key,
  teacher_name text not null,
  teacher_role text not null,
  teacher_bio text,
  avatar_url text,
  teacher_email text,
  updated_at timestamptz not null default now()
);

alter table public.course_teachers enable row level security;

drop policy if exists "Anyone can view course teachers" on public.course_teachers;
create policy "Anyone can view course teachers"
  on public.course_teachers for select
  using (true);

drop policy if exists "Admins manage course teachers" on public.course_teachers;
create policy "Admins manage course teachers"
  on public.course_teachers for all
  using (public.is_admin())
  with check (public.is_admin());

-- Admin email orqali foydalanuvchiga avtomatik 'teacher' roli berishi uchun xavfsiz funksiya
create or replace function public.promote_user_to_teacher(target_email text)
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid;
  v_role text;
begin
  if not public.is_admin() then
    return 'forbidden';
  end if;

  if target_email is null or trim(target_email) = '' then
    return 'empty';
  end if;

  select id into v_user_id
  from auth.users
  where lower(email) = lower(trim(target_email))
  limit 1;

  if v_user_id is null then
    return 'not_found';
  end if;

  select role into v_role from public.profiles where id = v_user_id;

  if v_role = 'admin' then
    return 'already_admin';
  end if;

  insert into public.profiles (id, role)
  values (v_user_id, 'teacher')
  on conflict (id) do update set role = 'teacher';

  return 'promoted';
end;
$$;

grant execute on function public.promote_user_to_teacher(text) to authenticated;

-- 2. Uy vazifalarini tekshirish va baholash ustunlari
alter table public.homework_submissions
  add column if not exists teacher_feedback text,
  add column if not exists score text,
  add column if not exists status text not null default 'pending',
  add column if not exists reviewed_at timestamptz;

drop policy if exists "Teachers and admins can view all homeworks" on public.homework_submissions;
create policy "Teachers and admins can view all homeworks"
  on public.homework_submissions for select
  using (public.is_teacher_or_admin() or auth.uid() = user_id);

drop policy if exists "Teachers and admins can grade homeworks" on public.homework_submissions;
create policy "Teachers and admins can grade homeworks"
  on public.homework_submissions for update
  using (public.is_teacher_or_admin())
  with check (public.is_teacher_or_admin());

-- 3. Dars izohlari / Savol-javob jadvali
create table if not exists public.lesson_comments (
  id uuid primary key default gen_random_uuid(),
  course_slug text not null,
  lesson_key text not null,
  lesson_title text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  student_name text not null,
  question_text text not null,
  teacher_reply text,
  replied_by_name text,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.lesson_comments enable row level security;

drop policy if exists "Anyone can read lesson comments" on public.lesson_comments;
create policy "Anyone can read lesson comments"
  on public.lesson_comments for select
  using (true);

drop policy if exists "Authenticated users can ask questions" on public.lesson_comments;
create policy "Authenticated users can ask questions"
  on public.lesson_comments for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Teachers and admins can reply to comments" on public.lesson_comments;
create policy "Teachers and admins can reply to comments"
  on public.lesson_comments for update
  using (public.is_teacher_or_admin())
  with check (public.is_teacher_or_admin());

drop policy if exists "Teachers and admins can delete comments" on public.lesson_comments;
create policy "Teachers and admins can delete comments"
  on public.lesson_comments for delete
  using (public.is_teacher_or_admin());

-- 4. Jadval ruxsatlari (GRANT)
grant select on public.course_teachers to anon, authenticated;
grant insert, update, delete on public.course_teachers to authenticated;
grant select, insert, update on public.homework_submissions to authenticated;
grant select on public.lesson_comments to anon, authenticated;
grant insert, update, delete on public.lesson_comments to authenticated;
