-- Imron Yuksalish (imron-yuksalish.uz)
-- 13-bosqich: 100% Admin statistikasi, O'qituvchi fan statistikasi va Top 100 Reyting tizimi
-- Bu kodni Supabase Dashboard -> SQL Editor ga qo'yib 1 marta "Run" tugmasini bosing.

-- 1. Xavfsizlik funksiyasi: foydalanuvchi shu fanning biriktirilgan o'qituvchisi yoki adminmi?
create or replace function public.is_assigned_teacher(p_course_slug text)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select
    public.is_admin()
    or (
      exists (
        select 1 from public.profiles
        where id = auth.uid() and role = 'teacher'
      )
      and exists (
        select 1 from public.course_teachers
        where course_slug = p_course_slug
          and lower(coalesce(teacher_email, '')) = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
    );
$$;

-- 2. O'qituvchi va Admin qo'lda qo'shadigan/o'chiradigan reyting ballari jadvali
create table if not exists public.leaderboard_adjustments (
  id uuid primary key default gen_random_uuid(),
  course_slug text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  points int not null default 0,
  reason text,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (course_slug, user_id)
);

alter table public.leaderboard_adjustments enable row level security;

drop policy if exists "Anyone can view leaderboard adjustments" on public.leaderboard_adjustments;
create policy "Anyone can view leaderboard adjustments"
  on public.leaderboard_adjustments for select
  using (true);

drop policy if exists "Assigned teacher or admin can insert points" on public.leaderboard_adjustments;
create policy "Assigned teacher or admin can insert points"
  on public.leaderboard_adjustments for insert
  to authenticated
  with check (public.is_assigned_teacher(course_slug));

drop policy if exists "Assigned teacher or admin can update points" on public.leaderboard_adjustments;
create policy "Assigned teacher or admin can update points"
  on public.leaderboard_adjustments for update
  to authenticated
  using (public.is_assigned_teacher(course_slug))
  with check (public.is_assigned_teacher(course_slug));

drop policy if exists "Assigned teacher or admin can delete points" on public.leaderboard_adjustments;
create policy "Assigned teacher or admin can delete points"
  on public.leaderboard_adjustments for delete
  to authenticated
  using (public.is_assigned_teacher(course_slug));

grant select on public.leaderboard_adjustments to anon, authenticated;
grant insert, update, delete on public.leaderboard_adjustments to authenticated;

-- 3. Ommaviy Top 100 Reyting funksiyasi (shaxsiy email/telefonni hech qachon chiqarmaydi!)
create or replace function public.get_course_leaderboard(p_course_slug text default null)
returns table (
  user_id uuid,
  student_name text,
  lessons_done bigint,
  homeworks_done bigint,
  exam_points bigint,
  teacher_points bigint,
  teacher_reason text,
  total_points bigint
)
language sql
stable
security definer
set search_path = public
as $$
  with
  lp as (
    select lp.user_id, count(*)::bigint as cnt
    from public.lesson_progress lp
    where p_course_slug is null or lp.course_slug = p_course_slug
    group by lp.user_id
  ),
  hw as (
    select
      hw.user_id,
      count(*)::bigint as cnt,
      sum(case when hw.status = 'checked' then 30 else 20 end)::bigint as pts
    from public.homework_submissions hw
    where p_course_slug is null or hw.course_slug = p_course_slug
    group by hw.user_id
  ),
  ex as (
    select
      ex.user_id,
      coalesce(sum(ex.percent), 0)::bigint as pts
    from public.exam_results ex
    where p_course_slug is null or ex.course_slug = p_course_slug
    group by ex.user_id
  ),
  adj as (
    select
      la.user_id,
      coalesce(sum(la.points), 0)::bigint as pts,
      max(la.reason) as reason
    from public.leaderboard_adjustments la
    where p_course_slug is null or la.course_slug = p_course_slug
    group by la.user_id
  ),
  active_users as (
    select user_id from lp
    union
    select user_id from hw
    union
    select user_id from ex
    union
    select user_id from adj
  )
  select
    au.user_id,
    coalesce(nullif(trim(p.full_name), ''), 'Faol o''quvchi') as student_name,
    coalesce(lp.cnt, 0)::bigint as lessons_done,
    coalesce(hw.cnt, 0)::bigint as homeworks_done,
    coalesce(ex.pts, 0)::bigint as exam_points,
    coalesce(adj.pts, 0)::bigint as teacher_points,
    adj.reason as teacher_reason,
    (
      coalesce(lp.cnt, 0) * 10
      + coalesce(hw.pts, 0)
      + coalesce(ex.pts, 0)
      + coalesce(adj.pts, 0)
    )::bigint as total_points
  from active_users au
  left join public.profiles p on p.id = au.user_id
  left join lp on lp.user_id = au.user_id
  left join hw on hw.user_id = au.user_id
  left join ex on ex.user_id = au.user_id
  left join adj on adj.user_id = au.user_id
  order by total_points desc, lessons_done desc, homeworks_done desc
  limit 100;
$$;

grant execute on function public.get_course_leaderboard(text) to anon, authenticated;

-- 4. Faqat shu fan o'qituvchisi va Admin uchun fan statistikasi va o'quvchilar ro'yxati
create or replace function public.get_course_staff_overview(p_course_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_enrolled bigint := 0;
  v_active bigint := 0;
  v_lessons_done bigint := 0;
  v_homeworks bigint := 0;
  v_students jsonb := '[]'::jsonb;
begin
  if not public.is_assigned_teacher(p_course_slug) then
    return jsonb_build_object('error', 'forbidden');
  end if;

  select count(distinct user_id) into v_enrolled
  from public.enrollments
  where course_slug = p_course_slug;

  select count(*) into v_lessons_done
  from public.lesson_progress
  where course_slug = p_course_slug;

  select count(*) into v_homeworks
  from public.homework_submissions
  where course_slug = p_course_slug;

  with course_users as (
    select user_id from public.enrollments where course_slug = p_course_slug
    union
    select user_id from public.lesson_progress where course_slug = p_course_slug
    union
    select user_id from public.homework_submissions where course_slug = p_course_slug
    union
    select user_id from public.leaderboard_adjustments where course_slug = p_course_slug
  )
  select
    count(*),
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'user_id', cu.user_id,
          'student_name', coalesce(nullif(trim(p.full_name), ''), 'O''quvchi')
        )
        order by coalesce(nullif(trim(p.full_name), ''), 'O''quvchi')
      ),
      '[]'::jsonb
    )
  into v_active, v_students
  from course_users cu
  left join public.profiles p on p.id = cu.user_id;

  return jsonb_build_object(
    'enrolled_count', v_enrolled,
    'active_students_count', v_active,
    'lessons_completed_count', v_lessons_done,
    'homeworks_count', v_homeworks,
    'students', v_students
  );
end;
$$;

grant execute on function public.get_course_staff_overview(text) to authenticated;

-- 5. Faqat Admin uchun 100% platforma statistikasi (barcha fanlar va barcha o'quvchilar)
create or replace function public.get_admin_platform_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_total_users bigint := 0;
  v_total_teachers bigint := 0;
  v_total_enrollments bigint := 0;
  v_total_lessons_done bigint := 0;
  v_total_homeworks bigint := 0;
  v_by_course jsonb := '[]'::jsonb;
  v_all_students jsonb := '[]'::jsonb;
begin
  if not public.is_admin() then
    return jsonb_build_object('error', 'forbidden');
  end if;

  select count(*) into v_total_users from public.profiles;
  select count(*) into v_total_teachers from public.profiles where role = 'teacher';
  select count(*) into v_total_enrollments from public.enrollments;
  select count(*) into v_total_lessons_done from public.lesson_progress;
  select count(*) into v_total_homeworks from public.homework_submissions;

  with all_slugs as (
    select slug as course_slug from public.courses
    union
    select distinct course_slug from public.enrollments
    union
    select distinct course_slug from public.lesson_progress
    union
    select distinct course_slug from public.homework_submissions
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'course_slug', s.course_slug,
        'enrolled_count', (select count(distinct user_id) from public.enrollments e where e.course_slug = s.course_slug),
        'active_count', (
          select count(distinct u) from (
            select user_id as u from public.enrollments e where e.course_slug = s.course_slug
            union
            select user_id as u from public.lesson_progress lp where lp.course_slug = s.course_slug
            union
            select user_id as u from public.homework_submissions hw where hw.course_slug = s.course_slug
          ) t
        ),
        'homeworks_count', (select count(*) from public.homework_submissions hw where hw.course_slug = s.course_slug)
      )
    ),
    '[]'::jsonb
  )
  into v_by_course
  from all_slugs s;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'user_id', p.id,
        'student_name', coalesce(nullif(trim(p.full_name), ''), 'O''quvchi'),
        'role', coalesce(p.role, 'student')
      )
      order by coalesce(nullif(trim(p.full_name), ''), 'O''quvchi')
    ),
    '[]'::jsonb
  )
  into v_all_students
  from public.profiles p;

  return jsonb_build_object(
    'total_users', v_total_users,
    'total_teachers', v_total_teachers,
    'total_enrollments', v_total_enrollments,
    'total_lessons_done', v_total_lessons_done,
    'total_homeworks', v_total_homeworks,
    'by_course', v_by_course,
    'all_students', v_all_students
  );
end;
$$;

grant execute on function public.get_admin_platform_overview() to authenticated;

notify pgrst, 'reload schema';
