import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Playfair_Display, Geist_Mono } from "next/font/google";
import { Gift } from "lucide-react";
import "./globals.css";

const inter = Inter({ variable: "--font-sans", subsets: ["latin", "cyrillic"] });
const serif = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
});
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Тайный Санта — новогодний обмен подарками",
  description:
    "Создайте группу, пригласите друзей, соберите вишлисты и проведите жеребьёвку Тайного Санты.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${inter.variable} ${serif.variable} ${mono.variable} h-full antialiased`}>
      <body className="relative flex min-h-full flex-col">
        <div className="snow" aria-hidden>
          <i />
        </div>
        <header className="relative z-10 border-b border-gold/15">
          <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
            <Link href="/" className="group flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-gold-soft text-gold ring-1 ring-gold/30">
                <Gift className="size-4" />
              </span>
              <span className="font-heading text-lg font-semibold tracking-wide">Тайный Санта</span>
            </Link>
            <nav className="flex items-center gap-5 text-sm">
              <Link href="/my" className="text-foreground/85 underline-offset-4 hover:text-foreground hover:underline">
                Мои группы
              </Link>
              <Link href="/new" className="hidden text-gold/90 underline sm:inline-offset-4 hover:text-gold hover:underline">
                Новая группа
              </Link>
            </nav>
          </div>
        </header>
        <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-5 py-10">{children}</main>
        <footer className="relative z-10 px-5 pb-8">
          <div className="ornament mx-auto max-w-3xl text-xs">✦</div>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Без регистрации · доступ по личным ссылкам
          </p>
        </footer>
      </body>
    </html>
  );
}
