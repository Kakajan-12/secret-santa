import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Gold-tinted callout used for important hints (save your link, etc.). */
export function Notice({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex gap-4 rounded-2xl bg-gold-soft p-5 ring-1 ring-gold/30">
      <Icon className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
      <div className="min-w-0 flex-1 space-y-3 text-sm">
        <p className="font-medium text-foreground">{title}</p>
        {children}
      </div>
    </div>
  );
}
