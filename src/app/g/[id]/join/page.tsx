import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getOrganizerCabinet, getPublicGroup } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { JoinForm } from "@/components/join-form";
import { GroupInfo } from "@/components/group-info";
import { PageSkeleton } from "@/components/page-skeleton";

export default function JoinPage(props: PageProps<"/g/[id]/join">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Join params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Join({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const key = typeof sp.key === "string" ? sp.key : undefined;
  const data = await getPublicGroup(id);
  if (!data) notFound();
  // The organizer who has already joined goes straight to their cabinet.
  if (key) {
    const cabinet = await getOrganizerCabinet(id, key);
    if (cabinet) redirect(cabinet);
  }
  const { group, memberNames } = data;

  return (
    <div className="space-y-8">
      <GroupInfo group={group} kicker="Приглашение" />
      {memberNames.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">Уже в группе:</span>
          {memberNames.map((n, i) => (
            <span key={i} className="rounded-full bg-secondary px-3 py-1 ring-1 ring-gold/15">
              {n}
            </span>
          ))}
        </div>
      )}
      {group.status === "open" ? (
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>Присоединиться</CardTitle>
            <CardDescription>
              Вы получите личную ссылку — она же придёт на почту. По ней вы увидите, кому
              дарите подарок.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <JoinForm groupId={id} adminKey={key} />
          </CardContent>
        </Card>
      ) : (
        <Card className="max-w-lg">
          <CardContent>
            Жеребьёвка в этой группе уже проведена, вступить нельзя. Если вы участник — откройте
            свою личную ссылку.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
