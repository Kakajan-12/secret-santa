import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-sans", subsets: ["latin", "cyrillic"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Тайный Санта — обмен подарками с вишлистами",
  description:
    "Создайте группу, пригласите друзей, соберите вишлисты и проведите жеребьёвку Тайного Санты.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${inter.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gradient-to-b from-red-50/60 to-background dark:from-red-950/20">
        <header className="border-b bg-background/80 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-3xl items-center px-4">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span aria-hidden>🎅</span> Тайный Санта
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{children}</main>
        <footer className="py-6 text-center text-xs text-muted-foreground">
          Без регистрации · доступ по личным ссылкам
        </footer>
      </body>
    </html>
  );
}
