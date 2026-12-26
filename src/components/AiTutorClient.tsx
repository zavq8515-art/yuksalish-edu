"use client";

import { useState, type FormEvent } from "react";
import { COURSES } from "@/data/courses";

interface ChatMessage {
  id: string;
  sender: "student" | "ai";
  text: string;
  mode?: "live" | "demo";
}

const quickPrompts: { subject: string; text: string }[] = [
  {
    subject: "Matematika",
    text: "Logarifm nima? Oddiy misol bilan tushuntiring.",
  },
  {
    subject: "Fizika",
    text: "Nyutonning 2-qonunini sodda qilib tushuntirib bering.",
  },
  {
    subject: "Ingliz tili",
    text: "Present Simple va Present Continuous farqi nimada?",
  },
  {
    subject: "Tarix",
    text: "Amir Temur davlati haqida eng muhim 5 ta fakt.",
  },
];

export default function AiTutorClient() {
  const [selectedSubject, setSelectedSubject] = useState(COURSES[0].name);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "Assalomu alaykum! Men Imron Yuksalish platformasining AI Repetitoriman. Yuqoridan fan tanlang va tushunmagan mavzuingiz bo'yicha savol bering — sodda o'zbek tilida tushuntirib beraman.",
    },
  ]);

  async function sendQuestion(textToSend: string, overrideSubject?: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const subjectToUse = overrideSubject ?? selectedSubject;
    if (overrideSubject) {
      setSelectedSubject(overrideSubject);
    }

    const studentMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "student",
      text: trimmed,
    };

    setMessages((prev) => [...prev, studentMsg]);
    setQuestion("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subjectToUse,
          question: trimmed,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: "ai",
            text: data.error || "Xatolik yuz berdi. Qayta urinib ko'ring.",
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: "ai",
            text: data.answer,
            mode: data.mode,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "ai",
          text: "Server bilan bog'lanishda xatolik yuz berdi.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    sendQuestion(question);
  }

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-6">
      {/* Header */}
      <section className="cinema-banner text-on-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-block px-3 py-1 rounded-full bg-tertiary-container text-brand-secondary text-xs font-semibold">
            Server tomonidan himoyalangan AI • imron-yuksalish.uz
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            AI Ta&apos;lim yordamchisi (AI Repetitor)
          </h1>
          <p className="text-sm text-on-surface-variant max-w-2xl">
            6 ta fan bo&apos;yicha tushunmagan mavzular, formulalar va test
            xatolarini 24/7 so&apos;rab o&apos;rganing.
          </p>
        </div>

        <div className="flex flex-col gap-1.5 min-w-[210px]">
          <label
            htmlFor="ai-subject"
            className="text-xs font-semibold text-on-surface-variant"
          >
            Fanni tanlang:
          </label>
          <select
            id="ai-subject"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3.5 py-2.5 rounded-lg bg-primary-container text-on-primary border border-outline/40 text-sm font-semibold focus:outline-none focus:border-cyan-accent"
          >
            {COURSES.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt.text}
            type="button"
            onClick={() => sendQuestion(prompt.text, prompt.subject)}
            disabled={loading}
            className="text-xs font-semibold px-3.5 py-2 rounded-full bg-surface-lowest border border-outline-variant text-primary hover:border-secondary hover:text-secondary transition-colors cursor-pointer"
          >
            {prompt.text}
          </button>
        ))}
      </div>

      {/* Chat Window */}
      <section className="bg-surface-lowest border border-outline-variant rounded-2xl flex flex-col overflow-hidden">
        <div className="p-5 sm:p-6 flex flex-col gap-4 max-h-[460px] overflow-y-auto bg-surface">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={
                msg.sender === "student"
                  ? "self-end max-w-[85%] bg-secondary text-on-secondary rounded-2xl rounded-br-sm px-4 py-3 text-sm leading-relaxed"
                  : "self-start max-w-[85%] bg-surface-lowest border border-outline-variant text-on-surface rounded-2xl rounded-bl-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-line"
              }
            >
              {msg.sender === "ai" && (
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-primary">
                    AI Repetitor
                  </span>
                  {msg.mode && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        msg.mode === "live"
                          ? "bg-success-container text-success"
                          : "bg-warning-container text-warning"
                      }`}
                    >
                      {msg.mode === "live" ? "Jonli AI" : "Namuna rejimi"}
                    </span>
                  )}
                </div>
              )}
              {msg.text}
            </div>
          ))}

          {loading && (
            <div className="self-start bg-surface-lowest border border-outline-variant rounded-2xl px-4 py-3 text-sm text-on-surface-variant">
              AI Repetitor javob tayyorlamoqda...
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 bg-surface-lowest border-t border-outline-variant flex gap-3"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={`${selectedSubject} bo'yicha savolingizni yozing...`}
            className="flex-1 px-4 py-3 rounded-lg border border-outline-variant bg-surface text-on-surface text-sm focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="px-6 py-3 rounded-lg bg-secondary text-on-secondary hover:bg-electric-blue disabled:opacity-50 text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            Yuborish
          </button>
        </form>
      </section>
    </main>
  );
}
