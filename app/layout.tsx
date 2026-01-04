import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Medewerker van de Maand | UGC nominaties",
  description:
    "Nomineer collega’s, bekijk de feed en beheer moderatie voor medewerker van de maand.",
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl">
      <body className="font-sans antialiased bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900">
        <div className="min-h-screen">
          <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
              <Link href="/" className="text-lg font-semibold tracking-tight">
                Medewerkervandemaand.com
              </Link>
              <nav className="flex items-center gap-4 text-sm font-medium">
                <Link href="/feed" className="hover:text-slate-600">
                  Feed
                </Link>
                <Link href="/nomineren" className="hover:text-slate-600">
                  Nomineren
                </Link>
                <Link href="/richtlijnen" className="hover:text-slate-600">
                  Richtlijnen
                </Link>
                <Link
                  href="/admin"
                  className="rounded-full bg-slate-900 px-3 py-1 text-white hover:bg-slate-800"
                >
                  Admin
                </Link>
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
          <footer className="border-t border-slate-200/80 bg-white/70">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <div>© {new Date().getFullYear()} Medewerkervandemaand.com</div>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/privacy" className="hover:text-slate-800">
                  Privacy
                </Link>
                <Link href="/richtlijnen" className="hover:text-slate-800">
                  Community guidelines
                </Link>
                <Link href="/verwijderverzoek" className="hover:text-slate-800">
                  Verwijderverzoek
                </Link>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
