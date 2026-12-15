"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { MailCheck, UserCheck } from "lucide-react";
import { joinGroup } from "@/app/actions";
import { useSavedLinks } from "@/lib/saved-links";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const linkClass = "text-gold underline-offset-4 hover:underline";

export function JoinForm({ groupId, adminKey }: { groupId: string; adminKey?: string }) {
  const [state, action, pending] = useActionState(joinGroup.bind(null, groupId), null);
  const [anotherPerson, setAnotherPerson] = useState(false);
  const saved = useSavedLinks().filter((l) => l.groupId === groupId && l.role === "participant");

  if (state?.alreadyJoined) {
    return (
      <div className="flex gap-4 rounded-2xl bg-gold-soft p-5 text-sm ring-1 ring-gold/30">
        <MailCheck className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
        <div className="space-y-1">
          <p className="font-medium">Вы уже в этой группе</p>
          <p className="text-muted-foreground">
            С адресом {state.alreadyJoined} уже есть участник. Мы отправили на него ссылку на ваш
            кабинет — загляните и в «Спам». Второй раз вступать не нужно.
          </p>
        </div>
      </div>
    );
  }

  if (saved.length > 0 && !anotherPerson) {
    return (
      <div className="space-y-4">
        <div className="flex gap-4 rounded-2xl bg-gold-soft p-5 text-sm ring-1 ring-gold/30">
          <UserCheck className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
          <div className="space-y-1">
            <p className="font-medium">
              Вы уже участвуете{saved[0].name ? ` как ${saved[0].name}` : ""}
            </p>
            <p className="text-muted-foreground">С этого браузера в группу уже вступали.</p>
          </div>
        </div>
        {saved.map((l) => (
          <Link key={l.path} href={l.path} className={buttonVariants({ size: "lg", className: "w-full" })}>
            Открыть кабинет{saved.length > 1 && l.name ? ` · ${l.name}` : ""}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setAnotherPerson(true)}
          className="w-full text-center text-xs text-muted-foreground underline-offset-4 hover:underline"
        >
          Я другой человек — вступить
        </button>
      </div>
    );
  }

  const nameTaken = state?.nameTaken;

  return (
    <form action={action} className="space-y-4">
      {adminKey && <input type="hidden" name="key" value={adminKey} />}
      {nameTaken && <input type="hidden" name="confirmName" value="1" />}
      <div className="space-y-1.5">
        <Label htmlFor="name">Ваше имя</Label>
        <Input id="name" name="name" required maxLength={60} placeholder="Аня" defaultValue={nameTaken} key={nameTaken} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required maxLength={120} placeholder="anya@example.com" defaultValue={state?.email} key={state?.email} />
        <p className="text-xs text-muted-foreground">
          Пришлём ссылку на ваш кабинет. Потеряете её — восстановите по этому адресу.
        </p>
      </div>
      {nameTaken && (
        <div className="space-y-1 rounded-xl bg-secondary p-4 text-sm ring-1 ring-gold/20">
          <p className="font-medium">Участник «{nameTaken}» уже есть в группе. Это вы?</p>
          <p className="text-muted-foreground">
            Если да — не вступайте заново,{" "}
            <Link href="/recover" className={linkClass}>
              восстановите ссылку по email
            </Link>
            . Если это другой человек с таким же именем — нажмите кнопку ниже (можно добавить
            фамилию).
          </p>
        </div>
      )}
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Вступаем…" : nameTaken ? "Это другой человек — вступить" : "Вступить в группу"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Уже вступали?{" "}
        <Link href="/my" className={linkClass}>
          Мои группы
        </Link>{" "}
        ·{" "}
        <Link href="/recover" className={linkClass}>
          восстановить по email
        </Link>
      </p>
    </form>
  );
}
