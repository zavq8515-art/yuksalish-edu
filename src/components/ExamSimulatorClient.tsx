"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SUBJECT_EXAMS, type SubjectExam } from "@/data/exams";
import { createClient } from "@/lib/supabase/client";

interface SavedExamResult {
  id: string;
  subjectName: string;
  slug: string;
  correctCount: number;
  totalCount: number;
  percent: number;
  grade: string;
  date: string;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

function getGrade(percent: number): string {
  if (percent >= 90) return "A+";
  if (percent >= 80) return "A";
  if (percent >= 70) return "B+";
  if (percent >= 60) return "B";
  return "Qayta urinib ko'ring";
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function ExamSimulatorClient() {
  const [activeExam, setActiveExam] = useState<SubjectExam | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [history, setHistory] = useState<SavedExamResult[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ostonovalar_exam_results");
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch {
      // ignore
    }

    const supabase = createClient();
    if (!supabase) return;

    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: rows } = await supabase
        .from("exam_results")
        .select(
          "id, course_slug, subject_name, correct_count, total_count, percent, grade, taken_at"
        )
        .eq("user_id", data.user.id)
        .order("taken_at", { ascending: false })
        .limit(10);

      if (rows && rows.length > 0) {
        setHistory(
          rows.map((r) => ({
            id: r.id,
            slug: r.course_slug,
            subjectName: r.subject_name,
            correctCount: r.correct_count,
            totalCount: r.total_count,
            percent: r.percent,
            grade: r.grade,
            date: new Date(r.taken_at).toLocaleDateString("uz-UZ"),
          }))
        );
      }
    });
  }, []);

  // Live countdown timer
  useEffect(() => {
    if (!activeExam || isFinished) return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeExam, isFinished, secondsLeft]);

  function startExam(exam: SubjectExam) {
    setActiveExam(exam);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(exam.durationMinutes * 60);
    setIsFinished(false);
  }

  function selectAnswer(questionId: string, optionIdx: number) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  }

  function finishExam() {
    if (!activeExam || isFinished) return;
    setIsFinished(true);

    const correctCount = activeExam.questions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
    const totalCount = activeExam.questions.length;
    const percent = Math.round((correctCount / totalCount) * 100);
    const grade = getGrade(percent);

    const newRecord: SavedExamResult = {
      id: `${activeExam.slug}-${Date.now()}`,
      subjectName: activeExam.subjectName,
      slug: activeExam.slug,
      correctCount,
      totalCount,
      percent,
      grade,
      date: new Date().toLocaleDateString("uz-UZ"),
    };

    const updated = [newRecord, ...history].slice(0, 10);
    setHistory(updated);
    try {
      localStorage.setItem("ostonovalar_exam_results", JSON.stringify(updated));
    } catch {
      // ignore
    }

    const supabase = createClient();
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        if (!data.user) return;
        supabase.from("exam_results").insert({
          user_id: data.user.id,
          course_slug: activeExam.slug,
          subject_name: activeExam.subjectName,
          correct_count: correctCount,
          total_count: totalCount,
          percent,
          grade,
        });
      });
    }
  }

  // ACTIVE EXAM VIEW
  if (activeExam && !isFinished) {
    const question = activeExam.questions[currentIdx];
    const answeredCount = Object.keys(answers).length;
    const isLowTime = secondsLeft <= 60;

    return (
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-6">
        {/* Top Timer Bar */}
        <div className="cinema-banner text-on-surface p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-brand-secondary">
              {activeExam.examStandard}
            </span>
            <h1 className="font-display text-xl font-bold text-on-surface">
              {activeExam.subjectName} — Vaqtli imtihon simulyatori
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div
              className={`px-4 py-2 rounded-xl font-mono text-lg font-bold tabular-nums ${
                isLowTime
                  ? "bg-error text-white"
                  : "bg-surface-low border border-outline-variant text-on-surface"
              }`}
            >
              ⏱ {formatTimer(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={finishExam}
              className="px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue text-sm font-semibold cursor-pointer"
            >
              Yakunlash ({answeredCount}/{activeExam.questions.length})
            </button>
          </div>
        </div>

        {/* Question Navigator Pills */}
        <div className="flex flex-wrap gap-2">
          {activeExam.questions.map((q, idx) => {
            const isCurrent = idx === currentIdx;
            const isAnswered = answers[q.id] !== undefined;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`w-10 h-10 rounded-lg font-mono text-sm font-semibold transition-colors cursor-pointer ${
                  isCurrent
                    ? "bg-secondary text-on-secondary"
                    : isAnswered
                    ? "bg-success-container text-success border border-success/30"
                    : "bg-surface-lowest border border-outline-variant text-primary hover:bg-surface-low"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Question Card */}
        <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-tertiary-container text-tertiary text-xs font-semibold">
              Mavzu: {question.topic}
            </span>
            <span className="font-mono text-xs text-on-surface-variant">
              Savol {currentIdx + 1} / {activeExam.questions.length}
            </span>
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-bold text-primary leading-snug">
            {question.question}
          </h2>

          <div className="flex flex-col gap-3">
            {question.options.map((opt, idx) => {
              const isSelected = answers[question.id] === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => selectAnswer(question.id, idx)}
                  className={`w-full text-left p-4 rounded-xl border flex items-center gap-4 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-secondary-container border-secondary text-on-secondary-container"
                      : "bg-surface border-outline-variant text-on-surface hover:border-secondary"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-sm font-bold shrink-0 ${
                      isSelected
                        ? "bg-secondary text-on-secondary"
                        : "bg-surface-low text-primary"
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="text-sm sm:text-base font-medium">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Prev / Next Footer */}
          <div className="pt-4 border-t border-outline-variant flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((prev) => prev - 1)}
              className="px-4 py-2.5 rounded-lg border border-outline-variant text-primary hover:bg-surface-low disabled:opacity-40 text-sm font-semibold cursor-pointer"
            >
              ← Oldingi savol
            </button>

            {currentIdx < activeExam.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((prev) => prev + 1)}
                className="px-5 py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue text-sm font-semibold cursor-pointer"
              >
                Keyingi savol →
              </button>
            ) : (
              <button
                type="button"
                onClick={finishExam}
                className="px-5 py-2.5 rounded-lg bg-success text-white hover:opacity-90 text-sm font-semibold cursor-pointer"
              >
                Imtihonni yakunlash ✓
              </button>
            )}
          </div>
        </section>
      </main>
    );
  }

  // RESULT & MISTAKE ANALYSIS VIEW
  if (activeExam && isFinished) {
    const correctCount = activeExam.questions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const totalCount = activeExam.questions.length;
    const wrongCount = totalCount - correctCount;
    const percent = Math.round((correctCount / totalCount) * 100);
    const grade = getGrade(percent);
    const passed = percent >= 60;

    return (
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">
        {/* Score Summary Card */}
        <section className="cinema-banner text-on-surface p-7 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-tertiary-container text-brand-secondary text-xs font-semibold">
              Imtihon yakunlandi • {activeExam.subjectName}
            </span>
            <h1 className="font-display text-3xl font-bold text-on-surface">
              Natijangiz: {percent}% ({grade})
            </h1>
            <p className="text-sm text-on-surface-variant">
              To&apos;g&apos;ri javoblar: <strong className="text-on-surface">{correctCount}</strong> ta •
              Xato / belgilanmagan: <strong className="text-on-surface">{wrongCount}</strong> ta (jami{" "}
              {totalCount} ta savoldan)
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {passed && (
              <Link
                href={`/sertifikat?fan=${encodeURIComponent(
                  activeExam.subjectName
                )}&ball=${percent}&daraja=${encodeURIComponent(grade)}`}
                className="px-5 py-3 rounded-lg bg-success text-white hover:opacity-90 text-sm font-semibold"
              >
                Elektron sertifikatni olish
              </Link>
            )}
            <button
              type="button"
              onClick={() => startExam(activeExam)}
              className="px-5 py-3 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue text-sm font-semibold cursor-pointer"
            >
              Qayta ishlash
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveExam(null);
                setIsFinished(false);
              }}
              className="px-5 py-3 rounded-lg bg-primary-container text-on-primary hover:bg-surface-lowest hover:text-primary text-sm font-semibold cursor-pointer transition-colors"
            >
              Barcha fanlar
            </button>
          </div>
        </section>

        {/* Mistake Analysis List */}
        <section className="flex flex-col gap-4">
          <h2 className="font-display text-2xl font-bold text-primary">
            Xatolar tahlili va to&apos;g&apos;ri javob izohlari
          </h2>

          <div className="flex flex-col gap-4">
            {activeExam.questions.map((q, idx) => {
              const userChoice = answers[q.id];
              const isCorrect = userChoice === q.correctIndex;

              return (
                <article
                  key={q.id}
                  className={`bg-surface-lowest border rounded-2xl p-6 flex flex-col gap-3 ${
                    isCorrect ? "border-success/40" : "border-error/40"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-on-surface-variant">
                      {idx + 1}-savol • {q.topic}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        isCorrect
                          ? "bg-success-container text-success"
                          : "bg-error-container text-error"
                      }`}
                    >
                      {isCorrect ? "✓ To'g'ri" : "✕ Xato"}
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-primary">
                    {q.question}
                  </h3>

                  <div className="text-sm space-y-1">
                    <p className="text-on-surface-variant">
                      Sizning javobingiz:{" "}
                      <strong
                        className={isCorrect ? "text-success" : "text-error"}
                      >
                        {userChoice !== undefined
                          ? `${OPTION_LETTERS[userChoice]}) ${q.options[userChoice]}`
                          : "Belgilanmagan"}
                      </strong>
                    </p>
                    {!isCorrect && (
                      <p className="text-on-surface-variant">
                        To&apos;g&apos;ri javob:{" "}
                        <strong className="text-success">
                          {OPTION_LETTERS[q.correctIndex]}){" "}
                          {q.options[q.correctIndex]}
                        </strong>
                      </p>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-surface-low border border-outline-variant text-sm text-on-surface">
                    <strong className="text-primary">Izoh:</strong>{" "}
                    {q.explanation}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    );
  }

  // DEFAULT: EXAM CENTER HUB
  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-10">
      {/* Intro */}
      <section className="flex flex-col gap-2">
        <span className="inline-flex self-start px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-semibold">
          Imron Yuksalish • Test va Imtihon tizimi
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-primary">
          Imtihonlar markazi
        </h1>
        <p className="text-base text-on-surface-variant max-w-3xl">
          6 ta asosiy fan bo&apos;yicha vaqtli imtihon simulyatorini ishlang,
          xatolaringizni tahlil qiling va 60% dan yuqori natija bilan elektron
          sertifikatga ega bo&apos;ling.
        </p>
      </section>

      {/* 3 Official Exam Systems Overview */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div
          id="abituriyentlar"
          className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-3"
        >
          <span className="text-xs font-semibold text-secondary">
            A. OTM kirish imtihoni (DTM)
          </span>
          <h2 className="font-display text-xl font-bold text-primary">
            Abituriyentlar
          </h2>
          <p className="text-sm text-on-surface-variant">
            Majburiy va mutaxassislik fanlari bo&apos;yicha 189.0 ballik tizimga
            tayyorgarlik.
          </p>
          <span className="font-mono text-sm font-semibold text-primary mt-auto pt-2">
            Mezon: 189.0 ball
          </span>
        </div>

        <div
          id="milliy-sertifikat"
          className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-3"
        >
          <span className="text-xs font-semibold text-tertiary">
            B. Fan sertifikati
          </span>
          <h2 className="font-display text-xl font-bold text-primary">
            Milliy sertifikat
          </h2>
          <p className="text-sm text-on-surface-variant">
            A+, A, B+, B darajali milliy sertifikat sinovlari va xatolar tahlili.
          </p>
          <span className="font-mono text-sm font-semibold text-tertiary mt-auto pt-2">
            Daraja: A+ / A / B+ / B
          </span>
        </div>

        <div
          id="attestatsiya"
          className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-3"
        >
          <span className="text-xs font-semibold text-primary">
            C. Pedagog kadrlar sinovi
          </span>
          <h2 className="font-display text-xl font-bold text-primary">
            O&apos;qituvchilar attestatsiyasi
          </h2>
          <p className="text-sm text-on-surface-variant">
            Oliy, birinchi va ikkinchi malaka toifasi uchun 100 ballik test
            simulyatori.
          </p>
          <span className="font-mono text-sm font-semibold text-primary mt-auto pt-2">
            Mezon: 100 ballik toifa
          </span>
        </div>
      </section>

      {/* 6 SUBJECT SIMULATORS */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-primary">
              Fan bo&apos;yicha vaqtli simulyatorni tanlang
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">
              Har bir sinovda 5 ta namuna savol va 5 daqiqalik taymer ishlaydi.
            </p>
          </div>
          <Link
            href="/sertifikat"
            className="text-sm font-semibold text-secondary hover:text-primary"
          >
            Sertifikat namunasini ko&apos;rish →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SUBJECT_EXAMS.map((exam) => (
            <article
              key={exam.slug}
              className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-secondary transition-colors"
            >
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-1 rounded-full bg-surface-low text-on-surface-variant text-xs font-semibold">
                  {exam.examStandard}
                </span>
                <h3 className="font-display text-xl font-bold text-primary">
                  {exam.subjectName}
                </h3>
                <p className="text-xs sm:text-sm text-on-surface-variant">
                  {exam.questions.length} ta interaktiv savol •{" "}
                  {exam.durationMinutes} daqiqa taymer • Xatolar tahlili
                </p>
              </div>
              <button
                type="button"
                onClick={() => startExam(exam)}
                className="w-full py-2.5 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue transition-colors text-sm font-semibold cursor-pointer"
              >
                Imtihonni boshlash →
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* PAST RESULTS HISTORY */}
      {history.length > 0 && (
        <section className="bg-surface-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="font-display text-xl font-bold text-primary">
            Oxirgi imtihon natijalaringiz
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {history.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-surface-low border border-outline-variant flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-display font-bold text-sm text-primary">
                    {item.subjectName}
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    {item.date} • {item.correctCount}/{item.totalCount} to&apos;g&apos;ri
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-base font-bold text-secondary tabular-nums">
                    {item.percent}%
                  </span>
                  {item.percent >= 60 && (
                    <Link
                      href={`/sertifikat?fan=${encodeURIComponent(
                        item.subjectName
                      )}&ball=${item.percent}&daraja=${encodeURIComponent(
                        item.grade
                      )}`}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-success-container text-success"
                    >
                      Sertifikat
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
