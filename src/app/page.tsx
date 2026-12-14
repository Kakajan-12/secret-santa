import Link from "next/link";
import { ListChecks, Lock, Send, Shuffle, Sparkles, TreePine, UserX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { MyGroups } from "@/components/my-groups";

const steps = [
  { icon: TreePine, title: "Создайте группу", text: "Название, бюджет и дата обмена подарками." },
  { icon: Send, title: "Пригласите участников", text: "Одна ссылка для всех, регистрация не нужна." },
  { icon: ListChecks, title: "Соберите вишлисты", text: "Каждый пишет, что хотел бы получить." },
  { icon: Shuffle, title: "Проведите жеребьёвку", text: "Каждый узнаёт, кому дарит, и видит его вишлист." },
];

const features = [
  { icon: Lock, title: "Полная тайна", text: "Даже организатор не знает, кто кому дарит." },
  { icon: UserX, title: "Исключения", text: "Пары и супруги не попадут друг на друга." },
  { icon: Sparkles, title: "Без повторов", text: "Отметка «беру» видна только дарителю." },
];

export default function Home() {
  return (
    <div className="space-y-20">
      <section className="space-y-7 pt-8 text-center">
        <p className="text-xs font-medium tracking-[0.3em] text-gold uppercase">
          Новогодний обмен подарками
        </p>
        <h1 className="font-heading text-5xl leading-[1.05] font-semibold sm:text-7xl">
          Тайный Санта
        </h1>
        <div className="ornament mx-auto max-w-xs text-sm">✦</div>
        <p className="mx-auto max-w-xl text-lg leading-relaxed text-muted-foreground">
          Устройте обмен подарками с друзьями, коллегами или семьёй. Честная жеребьёвка,
          вишлисты и никакой регистрации.
        </p>
        <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          <Link href="/new" className={buttonVariants({ size: "lg", className: "h-12 px-8 text-base" })}>
            Создать группу
          </Link>
          <a href="#how" className={buttonVariants({ variant: "outline", size: "lg", className: "h-12 px-8 text-base" })}>
            Как это работает
          </a>
        </div>
      </section>

      <MyGroups title="Продолжить" />

      <section id="how" className="scroll-mt-20 space-y-8">
        <h2 className="text-center font-heading text-3xl font-semibold">Четыре шага</h2>
        <ol className="grid gap-4 sm:grid-cols-2">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="relative flex gap-4 rounded-2xl bg-card/80 p-6 ring-1 ring-gold/15 backdrop-blur-sm"
            >
              <span className="font-heading text-4xl leading-none text-gold/70">{i + 1}</span>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-medium">
                  <s.icon className="size-4 text-gold" aria-hidden />
                  {s.title}
                </div>
                <p className="text-sm text-muted-foreground">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-6 border-y border-gold/15 py-10 sm:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="space-y-2 text-center">
            <f.icon className="mx-auto size-5 text-gold" aria-hidden />
            <div className="font-heading text-lg font-semibold">{f.title}</div>
            <p className="text-sm text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="space-y-5 text-center">
        <h2 className="font-heading text-3xl font-semibold">Готовы начать?</h2>
        <Link href="/new" className={buttonVariants({ size: "lg", className: "h-12 px-8 text-base" })}>
          Создать группу
        </Link>
      </section>
    </div>
  );
}
