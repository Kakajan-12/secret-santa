"use client";

import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { requestRecovery } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RecoverForm() {
  const [state, action, pending] = useActionState(requestRecovery, null);

  if (state?.ok) {
    return (
      <div className="flex gap-4 rounded-2xl bg-gold-soft p-5 text-sm ring-1 ring-gold/30">
        <MailCheck className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
        <div className="space-y-1">
          <p className="font-medium">Проверьте почту</p>
          <p className="text-muted-foreground">
            Если этот адрес привязан к каким-то группам, мы отправили на него все ссылки. Письмо
            может прийти в течение пары минут — загляните и в «Спам».
          </p>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required maxLength={120} placeholder="you@example.com" />
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Отправляем…" : "Прислать мои ссылки"}
      </Button>
    </form>
  );
}
