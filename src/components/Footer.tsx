import Link from "next/link";
import YuksalishLogo from "@/components/YuksalishLogo";

export default function Footer() {
  return (
    <footer className="bg-surface-lowest/70 text-on-surface border-t border-outline-variant mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <YuksalishLogo size={40} />
              <span className="font-display font-bold text-lg text-on-surface">
                <span
                  className="text-brand-secondary"
                  style={{ textShadow: "0 0 14px rgba(0, 212, 200, 0.55)" }}
                >
                  Imron
                </span>{" "}
                Yuksalish
              </span>
              <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-surface-low border border-outline-variant text-on-surface-variant">
                imron-yuksalish.uz
              </span>
            </div>
            <p className="text-sm text-on-surface-variant max-w-md leading-relaxed">
              Bilimni egalla. Imtihondan o&apos;t. Kelajagingni qur.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
            <Link
              href="/fanlar"
              className="text-on-surface-variant hover:text-brand-secondary transition-colors"
            >
              Fanlar katalogi
            </Link>
            <Link
              href="/reyting"
              className="text-on-surface-variant hover:text-brand-secondary transition-colors"
            >
              Top 100 Reyting
            </Link>
            <Link
              href="/imtihonlar"
              className="text-on-surface-variant hover:text-brand-secondary transition-colors"
            >
              Imtihonlar markazi
            </Link>
            <Link
              href="/ai-yordamchi"
              className="text-on-surface-variant hover:text-brand-secondary transition-colors"
            >
              AI Repetitor
            </Link>
            <Link
              href="/kabinet"
              className="text-on-surface-variant hover:text-brand-secondary transition-colors"
            >
              Shaxsiy kabinet
            </Link>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-on-surface-variant">
          <p>
            © 2026 Imron Yuksalish (imron-yuksalish.uz). Barcha huquqlar
            himoyalangan.
          </p>
          <p>O&apos;zbekiston zamonaviy raqamli ta&apos;lim platformasi</p>
        </div>
      </div>
    </footer>
  );
}
