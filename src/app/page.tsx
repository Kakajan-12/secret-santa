import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  { icon: "🎄", title: "Создайте группу", text: "Название, бюджет и дата обмена подарками." },
  { icon: "✉️", title: "Пригласите друзей", text: "Отправьте ссылку — регистрация не нужна." },
  { icon: "📝", title: "Заполните вишлисты", text: "Каждый пишет, что хотел бы получить." },
  { icon: "🎲", title: "Жеребьёвка", text: "Каждый узнаёт, кому дарит, и видит его вишлист." },
];

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="space-y-5 pt-6 text-center">
        <div className="text-6xl" aria-hidden>🎁</div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Тайный Санта с вишлистами</h1>
        <p className="mx-auto max-w-xl text-lg text-muted-foreground">
          Устройте обмен подарками с друзьями, коллегами или семьёй. Никто не получит себя, а
          подарок точно понравится — ведь есть вишлист.
        </p>
        <Link href="/new" className={buttonVariants({ size: "lg", className: "h-11 px-6 text-base" })}>
          Создать группу
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {steps.map((s, i) => (
          <Card key={s.title}>
            <CardContent className="flex gap-4">
              <div className="text-3xl" aria-hidden>{s.icon}</div>
              <div>
                <div className="font-semibold">
                  {i + 1}. {s.title}
                </div>
                <p className="text-sm text-muted-foreground">{s.text}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
