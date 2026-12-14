"use client";

import { useActionState } from "react";
import { Check, Mail } from "lucide-react";
import type { EmailFormState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Small "e-mail for link recovery" form used on the cabinet and organizer pages. */
export function EmailForm({
  action,
  current,
}: {
  action: (prev: EmailFormState, formData: FormData) => Promise<EmailFormState>;
  current: string | null;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gold/70" aria-hidden />
          <Input
            name="email"
            type="email"
            maxLength={120}
            defaultValue={current ?? ""}
            placeholder="you@example.com"
            aria-label="Email для восстановления"
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="outline" className="h-10" disabled={pending}>
          {pending ? "…" : current ? "Обновить" : "Сохранить"}
        </Button>
      </div>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.ok && (
        <p className="flex items-center gap-1.5 text-sm text-gold">
          <Check className="size-4" /> Сохранено
        </p>
      )}
    </form>
  );
}
