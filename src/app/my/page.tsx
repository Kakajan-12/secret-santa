import type { Metadata } from "next";
import Link from "next/link";
import { MyGroups } from "@/components/my-groups";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Мои группы — Тайный Санта" };

export default function MyGroupsPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <p className="text-xs font-medium tracking-[0.3em] text-gold uppercase">На этом устройстве</p>
        <h1 className="font-heading text-4xl font-semibold sm:text-5xl">Мои группы</h1>
        <p className="max-w-xl text-muted-foreground">
          Здесь собраны все группы, которые вы открывали в этом браузере: страницы организатора и
          личные кабинеты.
        </p>
      </div>
      <MyGroups showEmpty title="Сохранённые" />
      <div className="flex flex-wrap gap-3">
        <Link href="/recover" className={buttonVariants({ size: "lg" })}>
          Восстановить ссылки по email
        </Link>
        <Link href="/new" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Создать новую группу
        </Link>
      </div>
    </div>
  );
}
