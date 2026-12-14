import { CalendarDays, Wallet } from "lucide-react";
import { formatDate } from "@/lib/format";

export function GroupInfo({
  group,
  kicker,
}: {
  group: { name: string; budget: string | null; eventDate: string | null; status: "open" | "drawn" };
  kicker?: string;
}) {
  const date = formatDate(group.eventDate);
  return (
    <div className="space-y-4">
      {kicker && <p className="text-xs font-medium tracking-[0.3em] text-gold uppercase">{kicker}</p>}
      <h1 className="font-heading text-4xl leading-tight font-semibold sm:text-5xl">{group.name}</h1>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
        {group.budget && (
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="size-4 text-gold" aria-hidden /> {group.budget}
          </span>
        )}
        {date && (
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4 text-gold" aria-hidden /> {date}
          </span>
        )}
        <span
          className={
            group.status === "drawn"
              ? "inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-medium text-primary-foreground ring-1 ring-primary/40"
              : "inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-medium text-gold ring-1 ring-gold/30"
          }
        >
          <span className={`size-1.5 rounded-full ${group.status === "drawn" ? "bg-primary" : "bg-gold"}`} />
          {group.status === "drawn" ? "Жеребьёвка проведена" : "Идёт сбор участников"}
        </span>
      </div>
    </div>
  );
}
