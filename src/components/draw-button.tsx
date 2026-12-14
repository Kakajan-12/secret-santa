"use client";

import { useActionState } from "react";
import { runDraw, type DrawState } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function DrawButton({ groupId, adminKey, disabled }: { groupId: string; adminKey: string; disabled?: boolean }) {
  const [state, action, pending] = useActionState<DrawState>(() => runDraw(groupId, adminKey), null);
  return (
    <form action={action} className="space-y-2">
      <Button type="submit" size="lg" disabled={disabled || pending} className="w-full sm:w-auto">
        {pending ? "Тянем жребий…" : "🎲 Провести жеребьёвку"}
      </Button>
      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
    </form>
  );
}
