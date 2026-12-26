"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { COURSES } from "@/data/courses";
import {
  COURSE_CATEGORY_SUGGESTIONS,
  COURSE_EXAM_SUGGESTIONS,
  COURSE_LEVEL_SUGGESTIONS,
  fetchLiveCourses,
  mapStaticToLiveCourses,
  slugifyCourseName,
  type LiveCourse,
} from "@/lib/courses";
import { createClient } from "@/lib/supabase/client";
import {
  parseLessonMaterials,
  uploadLessonMaterialFile,
  type LessonMaterial,
} from "@/lib/materials";
import MaterialUploader from "@/components/MaterialUploader";
import StaffLeaderboardManager from "@/components/StaffLeaderboardManager";

interface PaymentRequestRow {
  id: string;
  user_id: string;
  student_name: string;
  student_email: string;
  phone: string;
  course_slug: string;
  amount_label: string;
  receipt_image: string;
  note: string | null;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  created_at: string;
}

interface LessonRow {
  id: string;
  course_slug: string;
  module_number: number;
  title: string;
  video_url: string | null;
  pdf_url: string | null;
  materials?: LessonMaterial[] | null;
  description: string | null;
  homework_prompt: string | null;
  created_at: string;
}

interface CourseTeacherRow {
  course_slug: string;
  teacher_name: string;
  teacher_role: string;
  teacher_bio: string | null;
  avatar_url: string | null;
  teacher_email: string | null;
}

export default function AdminDashboardClient() {
  const [status, setStatus] = useState<
    "loading" | "unauth" | "forbidden" | "allowed"
  >("loading");
  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [userRole, setUserRole] = useState("student");
  const [dbError, setDbError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<
    "cheklar" | "statistika" | "fanlar" | "narxlar" | "darslar" | "oqituvchilar"
  >("cheklar");
  const [toast, setToast] = useState<string | null>(null);

  // Live courses list (synced with Supabase public.courses)
  const [courses, setCourses] = useState<LiveCourse[]>(() =>
    mapStaticToLiveCourses()
  );

  // Tab: Courses / Subjects / Professions CRUD
  const [editingCourseSlug, setEditingCourseSlug] = useState<string | null>(
    null
  );
  const [courseNameInput, setCourseNameInput] = useState("");
  const [courseCategoryInput, setCourseCategoryInput] = useState("Kasb va soha");
  const [courseExamInput, setCourseExamInput] = useState("Kasbiy tayyorlov");
  const [courseLevelInput, setCourseLevelInput] = useState("Boshlang'ich");
  const [coursePriceInput, setCoursePriceInput] = useState("290 000 so'm");
  const [courseTitleInput, setCourseTitleInput] = useState("");
  const [courseShortDescInput, setCourseShortDescInput] = useState("");
  const [courseFullDescInput, setCourseFullDescInput] = useState("");
  const [courseOutcomesInput, setCourseOutcomesInput] = useState("");
  const [savingCourse, setSavingCourse] = useState(false);

  // Tab 1: Payment Requests
  const [requests, setRequests] = useState<PaymentRequestRow[]>([]);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  // Tab 2: Course Prices + Card Settings
  const [prices, setPrices] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const c of COURSES) initial[c.slug] = c.priceLabel;
    return initial;
  });
  const [cardNumber, setCardNumber] = useState("8600 0000 0000 0000");
  const [cardHolder, setCardHolder] = useState("IMRON YUKSALISH");
  const [bankName, setBankName] = useState("Uzcard / Humo");
  const [supportTelegram, setSupportTelegram] = useState("@imronyuksalish_uz");
  const [instructions, setInstructions] = useState(
    "Karta raqamiga to'lov qiling, chek skrinshotini yuklang va yuboring. Administrator tekshirib kursingizni ochib beradi."
  );
  const [savingSettings, setSavingSettings] = useState(false);

  // Tab 3: Lessons CMS
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonCourseSlug, setLessonCourseSlug] = useState(COURSES[0].slug);
  const [lessonModule, setLessonModule] = useState(1);
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonVideoUrl, setLessonVideoUrl] = useState("");
  const [lessonMaterials, setLessonMaterials] = useState<LessonMaterial[]>([]);
  const [lessonDesc, setLessonDesc] = useState("");
  const [lessonHomework, setLessonHomework] = useState("");
  const [savingLesson, setSavingLesson] = useState(false);

  // Tab 4: Teachers Management
  const [teachersMap, setTeachersMap] = useState<
    Record<string, CourseTeacherRow>
  >({});
  const [teacherCourseSlug, setTeacherCourseSlug] = useState(COURSES[0].slug);
  const [teacherName, setTeacherName] = useState(COURSES[0].teacher.name);
  const [teacherRoleText, setTeacherRoleText] = useState(
    COURSES[0].teacher.role
  );
  const [teacherBio, setTeacherBio] = useState(COURSES[0].teacher.bio);
  const [teacherAvatarUrl, setTeacherAvatarUrl] = useState(
    COURSES[0].teacher.avatar || ""
  );
  const [teacherEmailInput, setTeacherEmailInput] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingTeacher, setSavingTeacher] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setStatus("unauth");
      return;
    }

    async function loadAdminData() {
      const { data } = await supabase!.auth.getUser();
      if (!data.user) {
        setStatus("unauth");
        return;
      }

      setUserEmail(data.user.email ?? "");
      setUserId(data.user.id);

      const { data: profileRow, error } = await supabase!
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (error) {
        setDbError(error.message);
      }

      const role = profileRow?.role || "student";
      setUserRole(role);

      if (role !== "admin") {
        setStatus("forbidden");
        return;
      }

      setStatus("allowed");

      // Load live courses
      const liveCourses = await fetchLiveCourses();
      setCourses(liveCourses);
      if (liveCourses.length > 0) {
        setPrices((prev) => {
          const next = { ...prev };
          for (const c of liveCourses) {
            next[c.slug] = c.priceLabel;
          }
          return next;
        });
      }

      // Load payment requests
      const { data: reqData } = await supabase!
        .from("payment_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (reqData) setRequests(reqData as PaymentRequestRow[]);

      // Load course prices
      const { data: csData } = await supabase!
        .from("course_settings")
        .select("course_slug, price_label");
      if (csData && csData.length > 0) {
        setPrices((prev) => {
          const copy = { ...prev };
          for (const row of csData) copy[row.course_slug] = row.price_label;
          return copy;
        });
      }

      // Load payment card settings
      const { data: psRow } = await supabase!
        .from("payment_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();
      if (psRow) {
        setCardNumber(psRow.card_number);
        setCardHolder(psRow.card_holder);
        setBankName(psRow.bank_name);
        setSupportTelegram(psRow.support_telegram);
        setInstructions(psRow.instructions);
      }

      // Load lessons
      const { data: lessonData } = await supabase!
        .from("lessons")
        .select("*")
        .order("created_at", { ascending: false });
      if (lessonData) setLessons(lessonData as LessonRow[]);

      // Load course teachers
      const { data: teacherData } = await supabase!
        .from("course_teachers")
        .select("*");
      if (teacherData) {
        const map: Record<string, CourseTeacherRow> = {};
        for (const row of teacherData as CourseTeacherRow[]) {
          map[row.course_slug] = row;
        }
        setTeachersMap(map);
        const first = map[COURSES[0].slug];
        if (first) {
          setTeacherName(first.teacher_name);
          setTeacherRoleText(first.teacher_role);
          setTeacherBio(first.teacher_bio || "");
          setTeacherAvatarUrl(first.avatar_url || "");
          setTeacherEmailInput(first.teacher_email || "");
        }
      }
    }

    loadAdminData();
  }, []);

  function getCourseName(slug: string) {
    return (
      courses.find((c) => c.slug === slug)?.name ||
      COURSES.find((c) => c.slug === slug)?.name ||
      slug
    );
  }

  function startEditCourse(c: LiveCourse) {
    setEditingCourseSlug(c.slug);
    setCourseNameInput(c.name);
    setCourseCategoryInput(c.category);
    setCourseExamInput(c.examType);
    setCourseLevelInput(c.level);
    setCoursePriceInput(prices[c.slug] || c.priceLabel);
    setCourseTitleInput(c.title);
    setCourseShortDescInput(c.shortDesc);
    setCourseFullDescInput(c.fullDesc);
    setCourseOutcomesInput(c.outcomes.join("\n"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetCourseForm() {
    setEditingCourseSlug(null);
    setCourseNameInput("");
    setCourseCategoryInput("Kasb va soha");
    setCourseExamInput("Kasbiy tayyorlov");
    setCourseLevelInput("Boshlang'ich");
    setCoursePriceInput("290 000 so'm");
    setCourseTitleInput("");
    setCourseShortDescInput("");
    setCourseFullDescInput("");
    setCourseOutcomesInput("");
  }

  async function handleSaveCourse(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = courseNameInput.trim();
    if (!cleanName) return;

    const supabase = createClient();
    if (!supabase) return;

    const targetSlug =
      editingCourseSlug || slugifyCourseName(cleanName) || `kurs-${Date.now()}`;

    const outcomesArr = courseOutcomesInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      slug: targetSlug,
      name: cleanName,
      category: courseCategoryInput.trim() || "Kasb va soha",
      exam_type: courseExamInput.trim() || "Kasbiy tayyorlov",
      level: courseLevelInput.trim() || "Boshlang'ich",
      title: courseTitleInput.trim() || cleanName,
      short_desc:
        courseShortDescInput.trim() ||
        `${cleanName} yo'nalishi bo'yicha zamonaviy video darslar va amaliyot.`,
      full_desc:
        courseFullDescInput.trim() ||
        courseShortDescInput.trim() ||
        `${cleanName} yo'nalishida noldan professional darajagacha o'qitish kursi.`,
      price_label: coursePriceInput.trim() || "290 000 so'm",
      outcomes:
        outcomesArr.length > 0
          ? outcomesArr
          : [`${cleanName} bo'yicha nazariy va amaliy bilimlar`],
      updated_at: new Date().toISOString(),
    };

    setSavingCourse(true);
    const { error } = await supabase
      .from("courses")
      .upsert(payload, { onConflict: "slug" });

    if (error) {
      setSavingCourse(false);
      showToast(
        "Saqlashda xatolik (stage12_dynamic_courses.sql ni Run qilganingizni tekshiring): " +
          error.message
      );
      return;
    }

    // Also sync price to course_settings
    await supabase.from("course_settings").upsert(
      {
        course_slug: targetSlug,
        price_label: payload.price_label,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "course_slug" }
    );

    const refreshed = await fetchLiveCourses();
    setCourses(refreshed);
    setPrices((prev) => ({ ...prev, [targetSlug]: payload.price_label }));
    setSavingCourse(false);
    resetCourseForm();
    showToast(
      editingCourseSlug
        ? `✓ "${cleanName}" kursi yangilandi!`
        : `✓ Yangi "${cleanName}" kursi saytga qo'shildi!`
    );
  }

  async function handleDeleteCourse(slug: string, name: string) {
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from("courses").delete().eq("slug", slug);
    if (error) {
      showToast("O'chirishda xatolik: " + error.message);
      return;
    }
    const next = courses.filter((c) => c.slug !== slug);
    setCourses(next);
    if (editingCourseSlug === slug) resetCourseForm();
    showToast(`"${name}" kursi o'chirildi.`);
  }

  async function handleReviewPayment(
    req: PaymentRequestRow,
    newStatus: "approved" | "rejected"
  ) {
    const supabase = createClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("payment_requests")
      .update({
        status: newStatus,
        reviewed_at: new Date().toISOString(),
        admin_note:
          newStatus === "approved"
            ? "To'lov tasdiqlandi, kurs ochildi."
            : "Chek tasdiqlanmadi. Iltimos, qayta tekshiring.",
      })
      .eq("id", req.id);

    if (error) {
      showToast("Xatolik: " + error.message);
      return;
    }

    if (newStatus === "approved") {
      await supabase.from("enrollments").upsert(
        {
          user_id: req.user_id,
          course_slug: req.course_slug,
          approved_by: userId,
        },
        { onConflict: "user_id,course_slug" }
      );
    }

    setRequests((prev) =>
      prev.map((item) =>
        item.id === req.id ? { ...item, status: newStatus } : item
      )
    );
    showToast(
      newStatus === "approved"
        ? `✓ ${req.student_name} uchun ${getCourseName(req.course_slug)} kursi ochildi!`
        : `Chek rad etildi.`
    );
  }

  async function handleSavePricesAndCard(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;

    setSavingSettings(true);

    // Save all course prices
    const upserts = courses.map((c) => ({
      course_slug: c.slug,
      price_label: prices[c.slug] || c.priceLabel,
      updated_at: new Date().toISOString(),
    }));
    const { error: priceErr } = await supabase
      .from("course_settings")
      .upsert(upserts, { onConflict: "course_slug" });

    // Save card settings
    const { error: cardErr } = await supabase.from("payment_settings").upsert(
      {
        id: 1,
        card_number: cardNumber.trim(),
        card_holder: cardHolder.trim(),
        bank_name: bankName.trim(),
        support_telegram: supportTelegram.trim(),
        instructions: instructions.trim(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    setSavingSettings(false);

    if (priceErr || cardErr) {
      showToast(
        "Saqlashda xatolik (stage9_5_cms_payments.sql ni Run qilganingizni tekshiring): " +
          (priceErr?.message || cardErr?.message)
      );
      return;
    }

    showToast(
      "✓ Barcha kurs narxlari va to'lov karta rekvizitlari muvaffaqiyatli saqlandi!"
    );
  }

  async function handleSaveLesson(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!lessonTitle.trim()) return;
    const supabase = createClient();
    if (!supabase) return;

    setSavingLesson(true);

    const payload = {
      course_slug: lessonCourseSlug,
      module_number: lessonModule,
      title: lessonTitle.trim(),
      video_url: lessonVideoUrl.trim() || null,
      pdf_url: lessonMaterials[0]?.url || null,
      materials: lessonMaterials,
      description: lessonDesc.trim() || null,
      homework_prompt: lessonHomework.trim() || null,
    };

    if (editingLessonId) {
      const { data, error } = await supabase
        .from("lessons")
        .update(payload)
        .eq("id", editingLessonId)
        .select("*")
        .single();
      setSavingLesson(false);

      if (error) {
        showToast("Tahrirlashda xatolik: " + error.message);
        return;
      }
      if (data) {
        setLessons((prev) =>
          prev.map((l) => (l.id === editingLessonId ? (data as LessonRow) : l))
        );
      }
      resetLessonForm();
      showToast("✓ Dars muvaffaqiyatli yangilandi!");
    } else {
      const { data, error } = await supabase
        .from("lessons")
        .insert({ ...payload, created_by: userId })
        .select("*")
        .single();
      setSavingLesson(false);

      if (error) {
        showToast("Qo'shishda xatolik: " + error.message);
        return;
      }
      if (data) {
        setLessons((prev) => [data as LessonRow, ...prev]);
      }
      resetLessonForm();
      showToast("✓ Yangi video dars va uy vazifasi saytga qo'shildi!");
    }
  }

  function startEditLesson(l: LessonRow) {
    setEditingLessonId(l.id);
    setLessonCourseSlug(l.course_slug);
    setLessonModule(l.module_number);
    setLessonTitle(l.title);
    setLessonVideoUrl(l.video_url || "");
    setLessonMaterials(parseLessonMaterials(l.materials, l.pdf_url));
    setLessonDesc(l.description || "");
    setLessonHomework(l.homework_prompt || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetLessonForm() {
    setEditingLessonId(null);
    setLessonTitle("");
    setLessonVideoUrl("");
    setLessonMaterials([]);
    setLessonDesc("");
    setLessonHomework("");
  }

  async function handleDeleteLesson(id: string) {
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from("lessons").delete().eq("id", id);
    if (error) {
      showToast("O'chirishda xatolik: " + error.message);
      return;
    }
    setLessons((prev) => prev.filter((l) => l.id !== id));
    showToast("Dars o'chirildi.");
  }

  function selectTeacherCourse(slug: string) {
    setTeacherCourseSlug(slug);
    const saved = teachersMap[slug];
    const fallback = courses.find((c) => c.slug === slug);
    if (saved) {
      setTeacherName(saved.teacher_name);
      setTeacherRoleText(saved.teacher_role);
      setTeacherBio(saved.teacher_bio || "");
      setTeacherAvatarUrl(saved.avatar_url || "");
      setTeacherEmailInput(saved.teacher_email || "");
    } else if (fallback) {
      setTeacherName(fallback.teacher.name);
      setTeacherRoleText(fallback.teacher.role);
      setTeacherBio(fallback.teacher.bio);
      setTeacherAvatarUrl(fallback.teacher.avatar || "");
      setTeacherEmailInput("");
    }
  }

  async function handleTeacherAvatarUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    const res = await uploadLessonMaterialFile(file, "teachers");
    setUploadingAvatar(false);
    if (avatarInputRef.current) avatarInputRef.current.value = "";

    if (res.error) {
      showToast(res.error);
      return;
    }
    if (res.material?.url) {
      setTeacherAvatarUrl(res.material.url);
      showToast("✓ O'qituvchi surati yuklandi!");
    }
  }

  async function handleSaveTeacher(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!teacherName.trim()) return;
    const supabase = createClient();
    if (!supabase) return;

    setSavingTeacher(true);
    const cleanEmail = teacherEmailInput.trim().toLowerCase() || null;

    const payload = {
      course_slug: teacherCourseSlug,
      teacher_name: teacherName.trim(),
      teacher_role: teacherRoleText.trim() || "Fan o'qituvchisi",
      teacher_bio: teacherBio.trim() || null,
      avatar_url: teacherAvatarUrl.trim() || null,
      teacher_email: cleanEmail,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("course_teachers")
      .upsert(payload, { onConflict: "course_slug" });

    if (error) {
      setSavingTeacher(false);
      showToast(
        "O'qituvchini saqlashda xatolik (stage11_teachers_qa.sql ni Run qilganingizni tekshiring): " +
          error.message
      );
      return;
    }

    let roleMsg = "";
    if (cleanEmail) {
      const { data: rpcStatus } = await supabase.rpc(
        "promote_user_to_teacher",
        { target_email: cleanEmail }
      );
      if (rpcStatus === "promoted") {
        roleMsg = " O'qituvchi hisobiga 'teacher' huquqi avtomatik berildi!";
      } else if (rpcStatus === "not_found") {
        roleMsg =
          " Eslatma: bu email hali saytda ro'yxatdan o'tmagan — ro'yxatdan o'tgach yana 1 marta Saqlash bosing.";
      }
    }

    setTeachersMap((prev) => ({
      ...prev,
      [teacherCourseSlug]: {
        course_slug: teacherCourseSlug,
        teacher_name: payload.teacher_name,
        teacher_role: payload.teacher_role,
        teacher_bio: payload.teacher_bio,
        avatar_url: payload.avatar_url,
        teacher_email: payload.teacher_email,
      },
    }));
    setSavingTeacher(false);
    showToast(`✓ ${getCourseName(teacherCourseSlug)} o'qituvchisi saqlandi!${roleMsg}`);
  }

  if (status === "loading") {
    return (
      <main className="flex-1 flex items-center justify-center p-12 text-sm text-on-surface-variant">
        Administrator huquqlari tekshirilmoqda...
      </main>
    );
  }

  if (status === "unauth") {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-surface-lowest border border-outline-variant rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-primary">
            Administrator paneli
          </h1>
          <p className="text-sm text-on-surface-variant">
            Admin paneliga kirish uchun avval tizimga kiring.
          </p>
          <Link
            href="/kirish"
            className="inline-flex px-6 py-3 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue text-sm font-semibold"
          >
            Kirish sahifasiga o&apos;tish
          </Link>
        </div>
      </main>
    );
  }

  if (status === "forbidden") {
    return (
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-xl w-full bg-surface-lowest border border-outline-variant rounded-2xl p-8 space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-error-container text-error text-xs font-semibold">
            Kirish taqiqlangan • Faqat Administrator uchun
          </span>
          <h1 className="font-display text-2xl font-bold text-primary">
            Sizda Administrator (admin) roli yo&apos;q
          </h1>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Joriy hisobingiz: <strong>{userEmail}</strong> (Rol:{" "}
            <code>{userRole}</code>).
          </p>
          {dbError && (
            <p className="text-xs text-error bg-error-container p-3 rounded-lg">
              Baza xatosi: {dbError}
            </p>
          )}
          <Link
            href="/kabinet"
            className="inline-flex px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue text-sm font-semibold"
          >
            Shaxsiy kabinetga qaytish
          </Link>
        </div>
      </main>
    );
  }

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-6">
      {/* Header Banner */}
      <section className="cinema-banner text-on-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-success-container text-success text-xs font-semibold">
            ADMIN BOSHQARUV MARKAZI • imron-yuksalish.uz
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-2">
            Imron Yuksalish — To&apos;liq nazorat paneli
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Administrator: {userEmail} • Kod yozmasdan hamma narsani shu yerdan
            boshqaring.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/tolov"
            className="px-4 py-2 rounded-xl bg-surface-low border border-outline-variant text-on-surface hover:border-brand-secondary/50 text-sm font-semibold transition-colors"
          >
            To&apos;lov sahifasi ↗
          </Link>
          <Link
            href="/fanlar"
            className="btn-coral px-4 py-2 text-sm"
          >
            Fanlarni ko&apos;rish ↗
          </Link>
        </div>
      </section>

      {toast && (
        <div className="p-4 rounded-xl bg-success-container border border-success/30 text-success text-sm font-semibold">
          {toast}
        </div>
      )}

      {/* 3 MAIN TABS */}
      <div className="flex flex-wrap gap-2 border-b border-outline-variant pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("cheklar")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === "cheklar"
              ? "bg-primary text-on-primary"
              : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
          }`}
        >
          <span>To&apos;lov cheklari</span>
          {pendingCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-warning text-white text-xs font-bold">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("statistika")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "statistika"
              ? "bg-primary text-on-primary"
              : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
          }`}
        >
          Statistika va Top 100
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("fanlar")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "fanlar"
              ? "bg-primary text-on-primary"
              : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
          }`}
        >
          Fanlar va kurslar ({courses.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("narxlar")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "narxlar"
              ? "bg-primary text-on-primary"
              : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
          }`}
        >
          Kurs narxlari va Karta
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("darslar")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "darslar"
              ? "bg-primary text-on-primary"
              : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
          }`}
        >
          Darslar, mavzular va vazifalar ({lessons.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("oqituvchilar")}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "oqituvchilar"
              ? "bg-primary text-on-primary"
              : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
          }`}
        >
          O&apos;qituvchilar
        </button>
      </div>

      {/* TAB 1: RECEIPTS / MANUAL PAYMENT APPROVAL */}
      {activeTab === "cheklar" && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-primary">
              Kelgan to&apos;lov cheklari ({requests.length})
            </h2>
          </div>

          {requests.length === 0 ? (
            <div className="bg-surface-lowest border border-outline-variant rounded-2xl p-8 text-center text-sm text-on-surface-variant">
              Hali hech kim to&apos;lov cheki yubormagan. O&apos;quvchilar{" "}
              <Link href="/tolov" className="text-secondary font-semibold">
                /tolov
              </Link>{" "}
              sahifasidan chek yuborganida, bu yerda rasmi bilan chiqadi va 1
              bosishda tasdiqlaysiz.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {requests.map((req) => (
                <article
                  key={req.id}
                  className="bg-surface-lowest border border-outline-variant rounded-2xl p-5 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-base text-primary">
                        {req.student_name}
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        {req.phone} • {req.student_email}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${
                        req.status === "approved"
                          ? "bg-success-container text-success"
                          : req.status === "rejected"
                          ? "bg-error-container text-error"
                          : "bg-warning-container text-warning"
                      }`}
                    >
                      {req.status === "approved"
                        ? "✓ Tasdiqlangan"
                        : req.status === "rejected"
                        ? "✕ Rad etilgan"
                        : "⏳ Kutilmoqda"}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-surface-low text-sm flex justify-between">
                    <span className="font-semibold text-primary">
                      {getCourseName(req.course_slug)}
                    </span>
                    <span className="font-mono font-bold text-secondary">
                      {req.amount_label}
                    </span>
                  </div>

                  {req.note && (
                    <p className="text-xs text-on-surface-variant">
                      Izoh: {req.note}
                    </p>
                  )}

                  {/* Receipt Image Preview */}
                  <button
                    type="button"
                    onClick={() => setPreviewImg(req.receipt_image)}
                    className="rounded-xl overflow-hidden border border-outline-variant bg-surface-low cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={req.receipt_image}
                      alt="To'lov cheki"
                      className="w-full h-48 object-contain"
                    />
                  </button>

                  {req.status === "pending" && (
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleReviewPayment(req, "approved")}
                        className="flex-1 py-2.5 rounded-lg bg-success text-white hover:opacity-90 text-xs sm:text-sm font-semibold cursor-pointer"
                      >
                        ✓ Tasdiqlash (Kursni ochish)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewPayment(req, "rejected")}
                        className="px-4 py-2.5 rounded-lg bg-error-container text-error hover:bg-error hover:text-white text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                      >
                        ✕ Rad etish
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB: 100% PLATFORM ANALYTICS & TOP 100 LEADERBOARD */}
      {activeTab === "statistika" && (
        <StaffLeaderboardManager
          mode="admin"
          courses={courses}
          userId={userId}
        />
      )}

      {/* TAB: COURSES / SUBJECTS / PROFESSIONS CRUD */}
      {activeTab === "fanlar" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-primary">
                {editingCourseSlug
                  ? "Fan / kursni tahrirlash"
                  : "Yangi fan, kasb yoki kurs qo'shish"}
              </h2>
              {editingCourseSlug && (
                <button
                  type="button"
                  onClick={resetCourseForm}
                  className="text-xs font-semibold text-secondary cursor-pointer"
                >
                  Bekor qilish
                </button>
              )}
            </div>

            <form onSubmit={handleSaveCourse} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Fan, kasb yoki kurs nomi
                </label>
                <input
                  type="text"
                  required
                  value={courseNameInput}
                  onChange={(e) => setCourseNameInput(e.target.value)}
                  placeholder="Masalan: Grafik dizayn, Python dasturlash, Buxgalteriya, Kimyo..."
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-primary">
                    Yo&apos;nalish (kategoriya)
                  </label>
                  <input
                    type="text"
                    list="course-category-list"
                    value={courseCategoryInput}
                    onChange={(e) => setCourseCategoryInput(e.target.value)}
                    placeholder="Masalan: IT va dasturlash"
                    className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                  />
                  <datalist id="course-category-list">
                    {COURSE_CATEGORY_SUGGESTIONS.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-primary">
                    Maqsad / tur
                  </label>
                  <input
                    type="text"
                    list="course-exam-list"
                    value={courseExamInput}
                    onChange={(e) => setCourseExamInput(e.target.value)}
                    placeholder="Masalan: Kasbiy tayyorlov"
                    className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                  />
                  <datalist id="course-exam-list">
                    {COURSE_EXAM_SUGGESTIONS.map((ex) => (
                      <option key={ex} value={ex} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-primary">
                    Daraja
                  </label>
                  <input
                    type="text"
                    list="course-level-list"
                    value={courseLevelInput}
                    onChange={(e) => setCourseLevelInput(e.target.value)}
                    placeholder="Boshlang'ich"
                    className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                  />
                  <datalist id="course-level-list">
                    {COURSE_LEVEL_SUGGESTIONS.map((lv) => (
                      <option key={lv} value={lv} />
                    ))}
                  </datalist>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-primary">
                    Kurs narxi
                  </label>
                  <input
                    type="text"
                    required
                    value={coursePriceInput}
                    onChange={(e) => setCoursePriceInput(e.target.value)}
                    placeholder="290 000 so'm"
                    className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Kurs katta sarlavhasi
                </label>
                <input
                  type="text"
                  value={courseTitleInput}
                  onChange={(e) => setCourseTitleInput(e.target.value)}
                  placeholder="Masalan: Grafik dizayn: Photoshop va Illustrator noldan"
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Qisqacha tavsif (katalog kartasida ko&apos;rinadi)
                </label>
                <textarea
                  rows={2}
                  value={courseShortDescInput}
                  onChange={(e) => setCourseShortDescInput(e.target.value)}
                  placeholder="Kurs haqida 1-2 jumlalik qisqa ma'lumot..."
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  To&apos;liq tavsif (kurs ichki sahifasida ko&apos;rinadi)
                </label>
                <textarea
                  rows={3}
                  value={courseFullDescInput}
                  onChange={(e) => setCourseFullDescInput(e.target.value)}
                  placeholder="Kurs kimga mo'ljallangan va qanday natija beradi..."
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Nimalarni o&apos;rganasiz? (har birini yangi qatordan yozing)
                </label>
                <textarea
                  rows={3}
                  value={courseOutcomesInput}
                  onChange={(e) => setCourseOutcomesInput(e.target.value)}
                  placeholder={"Logo va banner tayyorlash\nSMM dizayn asoslari\nReal buyurtmalar bilan ishlash"}
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingCourse}
                className="py-3 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-60 text-sm font-semibold cursor-pointer transition-colors"
              >
                {savingCourse
                  ? "Saqlanmoqda..."
                  : editingCourseSlug
                  ? "O'zgarishlarni saqlash"
                  : "+ Yangi fan / kursni saytga qo'shish"}
              </button>
            </form>
          </section>

          <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-xl font-bold text-primary">
              Saytdagi barcha fanlar va kurslar ({courses.length})
            </h2>

            <div className="flex flex-col gap-3 max-h-[680px] overflow-y-auto">
              {courses.map((c) => (
                <div
                  key={c.slug}
                  className="p-4 rounded-xl bg-surface-low border border-outline-variant flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-secondary">
                      {c.category} • {c.examType}
                    </span>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/kurslar/${c.slug}`}
                        className="text-xs font-semibold text-primary hover:text-secondary"
                      >
                        Ko&apos;rish ↗
                      </Link>
                      <button
                        type="button"
                        onClick={() => startEditCourse(c)}
                        className="text-xs font-semibold text-primary hover:text-secondary cursor-pointer"
                      >
                        Tahrirlash
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(c.slug, c.name)}
                        className="text-xs font-semibold text-error hover:underline cursor-pointer"
                      >
                        O&apos;chirish
                      </button>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-display font-bold text-base text-primary">
                      {c.name}
                    </p>
                    <span className="font-mono text-xs font-semibold text-secondary">
                      {prices[c.slug] || c.priceLabel}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant line-clamp-2">
                    {c.shortDesc}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: COURSE PRICES & CARD SETTINGS */}
      {activeTab === "narxlar" && (
        <form
          onSubmit={handleSavePricesAndCard}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-xl font-bold text-primary">
              Barcha fanlar va kurslar narxlarini tahrirlash
            </h2>
            <p className="text-xs text-on-surface-variant">
              Bu yerda o&apos;zgartirgan narxlaringiz saytdagi Fanlar katalogi va
              To&apos;lov sahifasida darhol yangilanadi.
            </p>
            <div className="flex flex-col gap-3">
              {courses.map((c) => (
                <div
                  key={c.slug}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-surface-low border border-outline-variant"
                >
                  <label
                    htmlFor={`price-${c.slug}`}
                    className="text-sm font-semibold text-primary"
                  >
                    {c.name}
                  </label>
                  <input
                    id={`price-${c.slug}`}
                    type="text"
                    value={prices[c.slug] || ""}
                    onChange={(e) =>
                      setPrices((prev) => ({
                        ...prev,
                        [c.slug]: e.target.value,
                      }))
                    }
                    className="sm:w-48 px-3 py-2 rounded-lg border border-outline-variant bg-surface-lowest text-sm font-mono text-primary"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-xl font-bold text-primary">
              To&apos;lov qabul qiluvchi karta sozlamalari
            </h2>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Karta raqami (Humo / Uzcard)
                </label>
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm font-mono"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Karta egasi ismi
                </label>
                <input
                  type="text"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-primary">
                    Karta turi
                  </label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-primary">
                    Yordam Telegram
                  </label>
                  <input
                    type="text"
                    value={supportTelegram}
                    onChange={(e) => setSupportTelegram(e.target.value)}
                    className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  O&apos;quvchilar uchun to&apos;lov yo&apos;riqnomasi
                </label>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="mt-2 py-3 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-60 text-sm font-semibold cursor-pointer transition-colors"
              >
                {savingSettings
                  ? "Saqlanmoqda..."
                  : "Narxlar va karta sozlamalarini saqlash"}
              </button>
            </div>
          </section>
        </form>
      )}

      {/* TAB 3: LESSONS, TOPICS & HOMEWORK CMS */}
      {activeTab === "darslar" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-primary">
                {editingLessonId
                  ? "Darsni tahrirlash"
                  : "Yangi video dars va vazifa qo'shish"}
              </h2>
              {editingLessonId && (
                <button
                  type="button"
                  onClick={resetLessonForm}
                  className="text-xs font-semibold text-secondary cursor-pointer"
                >
                  Bekor qilish
                </button>
              )}
            </div>

            <form onSubmit={handleSaveLesson} className="flex flex-col gap-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label className="text-xs font-semibold text-primary">
                    Fan
                  </label>
                  <select
                    value={lessonCourseSlug}
                    onChange={(e) => setLessonCourseSlug(e.target.value)}
                    className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                  >
                    {courses.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-primary">
                    Modul raqami (istalgan son)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    required
                    value={lessonModule}
                    onChange={(e) =>
                      setLessonModule(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Dars mavzusi nomi
                </label>
                <input
                  type="text"
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="Masalan: 1.1. Kvadrat tenglamalar"
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Video havolasi (YouTube / youtu.be / Vimeo)
                </label>
                <input
                  type="url"
                  value={lessonVideoUrl}
                  onChange={(e) => setLessonVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <MaterialUploader
                courseSlug={lessonCourseSlug}
                materials={lessonMaterials}
                onChange={setLessonMaterials}
              />

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Dars qisqacha tavsifi
                </label>
                <textarea
                  rows={2}
                  value={lessonDesc}
                  onChange={(e) => setLessonDesc(e.target.value)}
                  placeholder="Bu darsda o'quvchi nimalarni o'rganadi..."
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Uy vazifasi topshirig&apos;i
                </label>
                <textarea
                  rows={2}
                  value={lessonHomework}
                  onChange={(e) => setLessonHomework(e.target.value)}
                  placeholder="Masalan: Darslikdan 12–18-misollarni ishlab javobini yozing..."
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingLesson}
                className="py-3 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-60 text-sm font-semibold cursor-pointer transition-colors"
              >
                {savingLesson
                  ? "Saqlanmoqda..."
                  : editingLessonId
                  ? "O'zgarishlarni saqlash"
                  : "Darsni saytga qo'shish"}
              </button>
            </form>
          </section>

          <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-xl font-bold text-primary">
              Saytdagi barcha video darslar ({lessons.length})
            </h2>

            {lessons.length === 0 ? (
              <p className="text-sm text-on-surface-variant">
                Hali video dars qo&apos;shilmagan.
              </p>
            ) : (
              <div className="flex flex-col gap-3 max-h-[540px] overflow-y-auto">
                {lessons.map((l) => (
                  <div
                    key={l.id}
                    className="p-4 rounded-xl bg-surface-low border border-outline-variant flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-secondary">
                        {getCourseName(l.course_slug)} • {l.module_number}-modul
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditLesson(l)}
                          className="text-xs font-semibold text-primary hover:text-secondary cursor-pointer"
                        >
                          Tahrirlash
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLesson(l.id)}
                          className="text-xs font-semibold text-error hover:underline cursor-pointer"
                        >
                          O&apos;chirish
                        </button>
                      </div>
                    </div>
                    <p className="font-display font-bold text-sm text-primary">
                      {l.title}
                    </p>
                    {parseLessonMaterials(l.materials, l.pdf_url).length > 0 && (
                      <p className="text-xs text-secondary font-medium">
                        📎 {parseLessonMaterials(l.materials, l.pdf_url).length} ta
                        fayl biriktirilgan
                      </p>
                    )}
                    {l.homework_prompt && (
                      <p className="text-xs text-on-surface-variant">
                        Vazifa: {l.homework_prompt}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: TEACHERS PROFILES & SUBJECT ASSIGNMENT */}
      {activeTab === "oqituvchilar" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-xl font-bold text-primary">
              O&apos;qituvchi ma&apos;lumotlari va surati
            </h2>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Bu yerda kiritgan o&apos;qituvchi surati va ma&apos;lumoti kurs
              sahifasida darhol ko&apos;rinadi. Emailini ham yozsangiz, u{" "}
              <Link href="/oqituvchi" className="text-secondary underline">
                O&apos;qituvchi paneli
              </Link>{" "}
              orqali o&apos;z fanining vazifalarini tekshirib, savollarga javob
              bera oladi.
            </p>

            <form
              onSubmit={handleSaveTeacher}
              className="flex flex-col gap-3.5"
            >
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Qaysi fan o&apos;qituvchisi?
                </label>
                <select
                  value={teacherCourseSlug}
                  onChange={(e) => selectTeacherCourse(e.target.value)}
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                >
                  {courses.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Portrait Upload */}
              <div className="flex items-center gap-4 p-3.5 rounded-xl bg-surface-low border border-outline-variant">
                {teacherAvatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={teacherAvatarUrl}
                    alt={teacherName || "O'qituvchi"}
                    className="w-16 h-16 rounded-full object-cover border border-outline-variant shrink-0 bg-surface-lowest"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center font-display font-bold text-lg shrink-0">
                    {(teacherName || "O'Q").slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-60 text-xs font-semibold cursor-pointer self-start transition-colors"
                  >
                    {uploadingAvatar
                      ? "Surat yuklanmoqda..."
                      : "Surat yuklash (JPG / PNG)"}
                  </button>
                  <p className="text-[11px] text-on-surface-variant">
                    Kompyuter yoki telefondan o&apos;qituvchi rasmini tanlang
                  </p>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleTeacherAvatarUpload}
                    className="hidden"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  O&apos;qituvchi ism-familiyasi
                </label>
                <input
                  type="text"
                  required
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="Masalan: Dilnoza Ostonova"
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  Lavozimi / unvoni
                </label>
                <input
                  type="text"
                  required
                  value={teacherRoleText}
                  onChange={(e) => setTeacherRoleText(e.target.value)}
                  placeholder="Masalan: Oliy toifali matematika o'qituvchisi"
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  O&apos;qituvchi haqida qisqacha ma&apos;lumot
                </label>
                <textarea
                  rows={3}
                  value={teacherBio}
                  onChange={(e) => setTeacherBio(e.target.value)}
                  placeholder="Tajribasi, yutuqlari va o'qitish uslubi haqida qisqacha yozing..."
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-primary">
                  O&apos;qituvchining saytdagi emaili (panelga kirishi uchun)
                </label>
                <input
                  type="email"
                  value={teacherEmailInput}
                  onChange={(e) => setTeacherEmailInput(e.target.value)}
                  placeholder="oqituvchi@gmail.com"
                  className="px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface text-sm"
                />
                <span className="text-[11px] text-on-surface-variant">
                  O&apos;qituvchi saytda shu email bilan ro&apos;yxatdan
                  o&apos;tgan bo&apos;lsa, unga avtomatik O&apos;qituvchi paneli
                  ochiladi.
                </span>
              </div>

              <button
                type="submit"
                disabled={savingTeacher}
                className="py-3 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-60 text-sm font-semibold cursor-pointer transition-colors"
              >
                {savingTeacher
                  ? "Saqlanmoqda..."
                  : "O'qituvchi ma'lumotlarini saqlash"}
              </button>
            </form>
          </section>

          <section className="lg:col-span-6 bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-xl font-bold text-primary">
              Fanlarga biriktirilgan o&apos;qituvchilar
            </h2>

            <div className="flex flex-col gap-3">
              {courses.map((c) => {
                const saved = teachersMap[c.slug];
                const name = saved?.teacher_name || c.teacher.name;
                const role = saved?.teacher_role || c.teacher.role;
                const avatar = saved?.avatar_url || c.teacher.avatar;
                const email = saved?.teacher_email;

                return (
                  <div
                    key={c.slug}
                    className="p-4 rounded-xl bg-surface-low border border-outline-variant flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {avatar ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={avatar}
                          alt={name}
                          className="w-12 h-12 rounded-full object-cover border border-outline-variant shrink-0 bg-surface-lowest"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center font-display font-bold text-sm shrink-0">
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="text-[11px] font-semibold text-secondary block">
                          {c.name}
                        </span>
                        <p className="font-display font-bold text-sm text-primary truncate">
                          {name}
                        </p>
                        <p className="text-xs text-on-surface-variant truncate">
                          {role}
                        </p>
                        {email && (
                          <p className="text-[11px] text-success font-medium truncate">
                            ✓ Biriktirilgan: {email}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => selectTeacherCourse(c.slug)}
                      className="px-3 py-1.5 rounded-lg bg-surface-lowest border border-outline-variant text-xs font-semibold text-primary hover:text-secondary cursor-pointer shrink-0"
                    >
                      Tahrirlash
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Fullscreen Receipt Preview Modal */}
      {previewImg && (
        <div
          onClick={() => setPreviewImg(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="max-w-2xl w-full bg-surface-lowest rounded-2xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <strong className="text-sm text-primary">
                To&apos;lov cheki (Katta ko&apos;rinish)
              </strong>
              <button
                type="button"
                onClick={() => setPreviewImg(null)}
                className="px-3 py-1 rounded-lg bg-surface-low text-xs font-semibold text-primary cursor-pointer"
              >
                Yopish ✕
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImg}
              alt="Katta chek rasmi"
              className="w-full max-h-[75vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </main>
  );
}
