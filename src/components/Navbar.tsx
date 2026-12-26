"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import YuksalishLogo from "@/components/YuksalishLogo";
import { createClient } from "@/lib/supabase/client";

const navItems = [
  { label: "Bosh sahifa", href: "/" },
  { label: "Fanlar", href: "/fanlar" },
  { label: "Reyting", href: "/reyting" },
  { label: "Imtihonlar", href: "/imtihonlar" },
  { label: "AI Repetitor", href: "/ai-yordamchi" },
  { label: "Sertifikat", href: "/sertifikat" },
  { label: "To'lov", href: "/tolov" },
];

interface AuthUserSummary {
  email: string;
  fullName: string;
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const metaName =
          typeof data.user.user_metadata?.full_name === "string"
            ? data.user.user_metadata.full_name
            : "";
        setUser({
          email: data.user.email ?? "",
          fullName:
            metaName || data.user.email?.split("@")[0] || "Foydalanuvchi",
        });
      } else {
        setUser(null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const metaName =
          typeof session.user.user_metadata?.full_name === "string"
            ? session.user.user_metadata.full_name
            : "";
        setUser({
          email: session.user.email ?? "",
          fullName:
            metaName || session.user.email?.split("@")[0] || "Foydalanuvchi",
        });
      } else {
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setMobileMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href === "/fanlar") {
      return (
        pathname.startsWith("/fanlar") ||
        pathname.startsWith("/kurslar") ||
        pathname.startsWith("/darslar")
      );
    }
    if (href === "/imtihonlar") return pathname.startsWith("/imtihonlar");
    if (href === "/ai-yordamchi") return pathname.startsWith("/ai-yordamchi");
    if (href === "/sertifikat") return pathname.startsWith("/sertifikat");
    if (href === "/tolov") return pathname.startsWith("/tolov");
    return false;
  }

  return (
    <header className="sticky top-0 z-40 bg-primary text-on-primary border-b border-primary-container shadow-md">
      {/* Yuqori aksent chiziq */}
      <div className="h-1 w-full bg-secondary" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo (Sayt ranglariga mos Deep Navy + Yashil + Elektr-ko'k + Oq emblema) */}
        <Link href="/" className="flex items-center gap-3.5 shrink-0 group">
          <YuksalishLogo
            size={46}
            className="transition-transform duration-200 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="font-display font-bold text-lg sm:text-xl text-on-primary tracking-tight leading-none">
              <span
                className="text-cyan-accent"
                style={{ textShadow: "0 0 12px rgba(6, 182, 212, 0.7)" }}
              >
                Imron
              </span>{" "}
              Yuksalish
            </span>
            <span className="text-xs font-medium text-on-primary-container leading-none mt-1.5">
              imron-yuksalish.uz
            </span>
          </div>
        </Link>

        {/* Desktop Pill Navigation */}
        <nav
          aria-label="Asosiy navigatsiya"
          className="hidden xl:flex items-center gap-1 bg-primary-container border border-on-primary-container/20 rounded-full px-2 py-1.5"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={
                  active
                    ? "px-4 py-1.5 rounded-full bg-secondary text-on-secondary text-sm font-semibold transition-colors whitespace-nowrap"
                    : "px-3.5 py-1.5 rounded-full text-sm font-semibold text-on-primary-container hover:text-on-primary hover:bg-primary transition-colors whitespace-nowrap"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <Link
                href="/kabinet"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-on-secondary hover:bg-electric-blue transition-colors text-sm font-semibold max-w-[210px] truncate"
              >
                <span className="w-2 h-2 rounded-full bg-cyan-accent shrink-0" />
                <span className="truncate">{user.fullName}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-on-primary-container/30 bg-primary-container text-on-primary hover:bg-surface-lowest hover:text-primary transition-colors text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                Chiqish
              </button>
            </>
          ) : (
            <>
              <Link
                href="/kirish"
                className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-on-primary-container/30 bg-primary-container text-on-primary hover:bg-surface-lowest hover:text-primary transition-colors text-sm font-semibold whitespace-nowrap"
              >
                Kirish
              </Link>
              <Link
                href="/royxatdan-otish"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-secondary text-on-secondary hover:bg-electric-blue transition-colors text-sm font-semibold whitespace-nowrap"
              >
                Ro&apos;yxatdan o&apos;tish
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label="Menyuni ochish"
          className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-on-primary-container/30 bg-primary-container text-on-primary hover:bg-secondary transition-colors"
        >
          {mobileMenuOpen ? (
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-primary-container border-t border-on-primary-container/20 px-4 py-4 space-y-3">
          <nav className="flex flex-col gap-1" aria-label="Mobil navigatsiya">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={
                  isActive(item.href)
                    ? "px-3.5 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-semibold"
                    : "px-3.5 py-2.5 rounded-xl text-on-primary-container hover:bg-primary hover:text-on-primary text-sm font-semibold transition-colors"
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-on-primary-container/20">
            {user ? (
              <>
                <Link
                  href="/kabinet"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-secondary text-on-secondary text-sm font-semibold text-center"
                >
                  Shaxsiy kabinet ({user.fullName})
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-on-primary-container/30 text-on-primary hover:bg-primary text-sm font-semibold cursor-pointer"
                >
                  Chiqish
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/kirish"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-on-primary-container/30 text-on-primary hover:bg-primary text-sm font-semibold"
                >
                  Kirish
                </Link>
                <Link
                  href="/royxatdan-otish"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-secondary text-on-secondary hover:bg-electric-blue text-sm font-semibold"
                >
                  Ro&apos;yxatdan o&apos;tish
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
