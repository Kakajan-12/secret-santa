import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RecoverForm } from "@/components/recover-form";

export const metadata: Metadata = { title: "Восстановить ссылки — Тайный Санта" };

export default function RecoverPage() {
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <Card>
        <CardHeader className="space-y-1">
          <p className="text-xs font-medium tracking-[0.3em] text-gold uppercase">Потеряли ссылку?</p>
          <CardTitle className="text-3xl">Восстановить ссылки</CardTitle>
          <CardDescription>
            Введите email, который вы указали при создании группы или вступлении. Мы пришлём все
            ваши ссылки: страницы организатора и личные кабинеты.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RecoverForm />
        </CardContent>
      </Card>
      <p className="text-center text-sm text-muted-foreground">
        Открывали группу на этом устройстве?{" "}
        <Link href="/my" className="text-gold underline-offset-4 hover:underline">
          Посмотрите «Мои группы»
        </Link>
      </p>
    </div>
  );
}
