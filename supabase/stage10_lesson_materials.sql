-- Imron Yuksalish (imron-yuksalish.uz)
-- Dars materiallari (PDF, Word, Excel, rasm, kitob, vazifa va javoblar) uchun Supabase Storage va baza yangilanishi
-- Bu kodni Supabase Dashboard -> SQL Editor ga qo'yib 1 marta "Run" tugmasini bosing.

-- 1. LESSONS jadvaliga ko'p fayllarni saqlash uchun "materials" ustunini qo'shish
alter table public.lessons
  add column if not exists materials jsonb not null default '[]'::jsonb;

-- 2. Fayllarni saqlash uchun "lesson-materials" (50 MB gacha, barcha formatlar) omborini yaratish
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-materials', 'lesson-materials', true, 52428800, null)
on conflict (id) do update
set public = true,
    file_size_limit = 52428800,
    allowed_mime_types = null;

-- 3. Ruxsat qoidalari (RLS):
-- Hamma o'quvchilar yuklangan dars fayllarini ko'ra oladi va yuklab oladi
drop policy if exists "Anyone can view lesson materials" on storage.objects;
create policy "Anyone can view lesson materials"
  on storage.objects for select
  using (bucket_id = 'lesson-materials');

-- Faqat Admin va O'qituvchilar fayl yuklay oladi
drop policy if exists "Teachers and admins can upload lesson materials" on storage.objects;
create policy "Teachers and admins can upload lesson materials"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'lesson-materials'
    and exists (
      select 1 from public.profiles
      where id = auth.uid()
        and role in ('admin', 'teacher')
    )
  );

-- Faqat Admin va O'qituvchilar faylni yangilay oladi
drop policy if exists "Teachers and admins can update lesson materials" on storage.objects;
create policy "Teachers and admins can update lesson materials"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'lesson-materials'
    and exists (
      select 1 from public.profiles
      where id = auth.uid()
        and role in ('admin', 'teacher')
    )
  );

-- Faqat Admin va O'qituvchilar faylni o'chira oladi
drop policy if exists "Teachers and admins can delete lesson materials" on storage.objects;
create policy "Teachers and admins can delete lesson materials"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'lesson-materials'
    and exists (
      select 1 from public.profiles
      where id = auth.uid()
        and role in ('admin', 'teacher')
    )
  );
