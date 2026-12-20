import Link from "next/link";
import YuksalishLogo from "@/components/YuksalishLogo";

export default function Footer() {
  return (
    <footer className="bg-primary text-on-primary border-t border-primary-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <YuksalishLogo size={40} />
              <span className="font-display font-bold text-xl text-on-primary">
                <span
                  className="text-cyan-accent"
                  style={{ textShadow: "0 0 12px rgba(6, 182, 212, 0.7)" }}
                >
                  Imron
                </span>{" "}
                Yuksalish
              </span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-primary-container text-on-primary-container">
                imron-yuksalish.uz
              </span>
            </div>
            <p className="text-sm text-on-primary-container max-w-md">
              Bilimni egalla. Imtihondan o&apos;t. Kelajagingni qur.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm font-semibold">
            <Link
              href="/fanlar"
              className="text-on-primary-container hover:text-on-primary transition-colors"
            >
              Fanlar katalogi
            </Link>
            <Link
              href="/imtihonlar"
              className="text-on-primary-container hover:text-on-primary transition-colors"
            >
              Imtihonlar markazi
            </Link>
            <Link
              href="/ai-yordamchi"
              className="text-on-primary-container hover:text-on-primary transition-colors"
            >
              AI Repetitor
            </Link>
            <Link
              href="/kabinet"
              className="text-on-primary-container hover:text-on-primary transition-colors"
            >
              Shaxsiy kabinet
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-primary-container flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-on-primary-container/80">
          <p>© 2026 Imron Yuksalish (imron-yuksalish.uz). Barcha huquqlar himoyalangan.</p>
          <p>O&apos;zbekiston zamonaviy raqamli ta&apos;lim platformasi</p>
        </div>
      </div>
    </footer>
  );
}
