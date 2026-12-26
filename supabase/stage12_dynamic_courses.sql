-- Imron Yuksalish (imron-yuksalish.uz)
-- 12-bosqich: Fanlar, kasblar va kurslarni Admin paneldan to'liq qo'shish/tahrirlash/o'chirish
-- Bu kodni Supabase Dashboard -> SQL Editor ga qo'yib 1 marta "Run" tugmasini bosing.

create table if not exists public.courses (
  slug text primary key,
  name text not null,
  category text not null default 'Kasb va soha',
  exam_type text not null default 'Kasbiy tayyorlov',
  level text not null default 'Boshlang''ich',
  title text not null,
  short_desc text not null,
  full_desc text not null,
  price_label text not null default '290 000 so''m',
  outcomes text[] not null default '{}',
  sort_order int not null default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.courses enable row level security;

drop policy if exists "Anyone can view courses" on public.courses;
create policy "Anyone can view courses"
  on public.courses for select
  using (true);

drop policy if exists "Admins manage courses" on public.courses;
create policy "Admins manage courses"
  on public.courses for all
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.courses to anon, authenticated;
grant insert, update, delete on public.courses to authenticated;

-- Mavjud 6 ta fanni boshlang'ich sifatida bazaga qo'shish (keyin Admin paneldan istalgancha tahrirlash yoki o'chirish mumkin)
insert into public.courses (slug, name, category, exam_type, level, title, short_desc, full_desc, price_label, outcomes, sort_order)
values
  (
    'matematika',
    'Matematika',
    'Aniq fanlar',
    'Abituriyent (DTM)',
    'Chuqurlashtirilgan',
    'Matematika: DTM va Milliy sertifikatga mukammal tayyorgarlik',
    'Algebra, geometriya, funksiyalar va DTM / Milliy sertifikat masalalarini bosqichma-bosqich yechish.',
    'Noldan boshlab murakkab parametrli tenglamalar, stereometriya va Milliy sertifikat masalalarigacha — tizimli video kurs va interaktiv testlar to''plami.',
    '290 000 so''m',
    array['Algebraik ifodalar, tenglamalar va tengsizliklarni tez yechish usullari', 'Trigonometriya, logarifmik va ko''rsatkichli funksiyalar to''liq tahlili', 'Planimetriya va stereometriya masalalarini chizma orqali tushunish', 'DTM va Milliy sertifikat testlarini vaqt ichida xatosiz ishlash'],
    1
  ),
  (
    'fizika',
    'Fizika',
    'Aniq fanlar',
    'Milliy sertifikat',
    'O''rta',
    'Fizika: Mexanikadan kvant fizikasigacha amaliy kurs',
    'Mexanika, elektr, optika va termodinamika mavzulari real misollar va laboratoriya chizmalari bilan.',
    'Fizika qonunlarini yodlash emas, tushunib qo''llashga qaratilgan zamonaviy kurs.',
    '290 000 so''m',
    array['Kinematika, dinamika va saqlanish qonunlarini amaliy masalalarda qo''llash', 'Molekulyar fizika va termodinamika grafiklarini o''qish', 'Elektr zanjirlari, magnit maydon va optika masalalarini yechish', 'Milliy sertifikat testlari bo''yicha yuqori natija olish'],
    2
  ),
  (
    'ona-tili-va-adabiyot',
    'Ona tili va adabiyot',
    'Gumanitar fanlar',
    'Abituriyent (DTM)',
    'Boshlang''ich',
    'Ona tili va adabiyot: Grammatika, tahlil va esse mahorati',
    'Fonetika, morfologiya, sintaksis, adabiyot nazariyasi va Milliy sertifikat esse yozish metodikasi.',
    'O''zbek tili qoidalari, badiiy asarlar tahlili va yuqori balli esse yozish sirlari.',
    '240 000 so''m',
    array['Fonetika, leksikologiya, morfologiya va sintaksis qoidalarini mukammal bilish', 'Badiiy asarlar mazmuni va obrazlar tahlilini tez eslab qolish', 'Milliy sertifikat uchun yuqori balli esse yozish tuzilmasi', 'Imlo va tinish belgilari xatolaridan xoli yozish'],
    3
  ),
  (
    'tarix',
    'Tarix',
    'Gumanitar fanlar',
    'Abituriyent (DTM)',
    'O''rta',
    'Tarix: O''zbekiston va jahon tarixi xronologik tizimda',
    'Eng qadimgi davrdan bugungacha bo''lgan barcha muhim sanalar, shaxslar va xarita tahlili.',
    'Tarixiy voqealarni sabab-oqibat zanjiri va vizual xronologiya yordamida oson eslab qolish kursi.',
    '240 000 so''m',
    array['O''zbekiston va jahon tarixidagi asosiy sanalarni oson yodda saqlash', 'Tarixiy xaritalar va manbalar bilan ishlash ko''nikmasi', 'Sulolalar, shaxslar va islohotlarni taqqoslash', 'DTM va Milliy sertifikat testlarini tez yechish'],
    4
  ),
  (
    'rus-tili',
    'Rus tili',
    'Tillar',
    'Maktab va Talabalar',
    'Boshlang''ich',
    'Rus tili: Noldan erkin muloqot va grammatikagacha',
    'Kundalik so''zlashuv, kelishiklar tizimi, to''g''ri talaffuz va amaliy suhbat darslari.',
    'Rus tilida erkin gapirish, to''g''ri yozish va tushunish uchun amaliy kurs.',
    '250 000 so''m',
    array['Rus tili kelishiklari va zamonlarini amalda to''g''ri qo''llash', 'Kundalik, o''qish va ish muhitida erkin muloqot qilish', 'Matnlarni tushunish va ravon talaffuz shakllantirish', 'Grammatik xatolarsiz yozish'],
    5
  ),
  (
    'ingliz-tili',
    'Ingliz tili',
    'Tillar',
    'Milliy sertifikat',
    'O''rta',
    'Ingliz tili: General English, CEFR va IELTS asoslari',
    'Grammar, Reading, Listening, Writing va Speaking ko''nikmalarini tizimli rivojlantirish.',
    'Ingliz tilida erkin muloqot qilish, CEFR B2/C1 va IELTS imtihonlariga tayyorlanish uchun zamonaviy kurs.',
    '320 000 so''m',
    array['Ingliz tili grammatikasini tizimli va amaliy o''zlashtirish', 'Reading va Listening topshiriqlarida tezkor strategiyalar', 'Writing va Speaking bo''limlarida yuqori ball olish usullari', 'CEFR va IELTS sinov imtihonlariga to''liq tayyor bo''lish'],
    6
  )
on conflict (slug) do nothing;
