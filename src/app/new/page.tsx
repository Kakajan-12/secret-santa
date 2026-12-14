import type { Metadata } from "next";
import { createGroup } from "@/app/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Новая группа — Тайный Санта" };

export default function NewGroupPage() {
  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader className="space-y-1">
        <p className="text-xs font-medium tracking-[0.3em] text-gold uppercase">Шаг 1</p>
        <CardTitle className="text-3xl">Новая группа</CardTitle>
        <CardDescription>
          После создания вы получите ссылку организатора и ссылку-приглашение для участников.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={createGroup} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="name">Название</Label>
            <Input id="name" name="name" required maxLength={80} placeholder="Новый год в офисе" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="budget">Бюджет</Label>
              <Input id="budget" name="budget" maxLength={40} placeholder="до $50" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="eventDate">Дата обмена</Label>
              <Input id="eventDate" name="eventDate" type="date" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="adminEmail">Ваш email (необязательно)</Label>
            <Input id="adminEmail" name="adminEmail" type="email" maxLength={120} placeholder="you@example.com" />
            <p className="text-xs text-muted-foreground">
              Пришлём ссылку организатора и поможем восстановить её, если потеряете.
            </p>
          </div>
          <SubmitButton size="lg" className="w-full" pendingText="Создаём…">
            Создать группу
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
