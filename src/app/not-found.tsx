import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="space-y-6 py-16 text-center">
      <p className="text-xs font-medium tracking-[0.3em] text-gold uppercase">Ошибка 404</p>
      <h1 className="font-heading text-4xl font-semibold sm:text-5xl">Страница не найдена</h1>
      <div className="ornament mx-auto max-w-xs text-sm">✦</div>
      <p className="mx-auto max-w-md text-muted-foreground">
        Возможно, ссылка скопирована не полностью или группа была удалена.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/recover" className={buttonVariants({ size: "lg", className: "h-11 px-6" })}>
          Восстановить ссылки
        </Link>
        <Link href="/" className={buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-6" })}>
          На главную
        </Link>
      </div>
    </div>
  );
}
