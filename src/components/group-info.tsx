import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";

export function GroupInfo({
  group,
}: {
  group: { name: string; budget: string | null; eventDate: string | null; status: "open" | "drawn" };
}) {
  const date = formatDate(group.eventDate);
  return (
    <div className="space-y-2">
      <h1 className="text-3xl font-bold tracking-tight">{group.name}</h1>
      <div className="flex flex-wrap gap-2 text-sm">
        {group.budget && <Badge variant="secondary">💰 {group.budget}</Badge>}
        {date && <Badge variant="secondary">📅 {date}</Badge>}
        {group.status === "drawn" ? (
          <Badge>Жеребьёвка проведена</Badge>
        ) : (
          <Badge variant="outline">Идёт сбор участников</Badge>
        )}
      </div>
    </div>
  );
}
