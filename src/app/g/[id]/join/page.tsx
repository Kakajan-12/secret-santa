import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { joinGroup } from "@/app/actions";
import { getOrganizerCabinet, getPublicGroup } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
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
              После этого вы получите личную ссылку. Сохраните её — по ней вы увидите, кому
              дарите подарок.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={joinGroup.bind(null, id)} className="space-y-4">
              {key && <input type="hidden" name="key" value={key} />}
              <div className="space-y-1.5">
                <Label htmlFor="name">Ваше имя</Label>
                <Input id="name" name="name" required maxLength={60} placeholder="Аня" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email (необязательно)</Label>
                <Input id="email" name="email" type="email" maxLength={120} placeholder="anya@example.com" />
                <p className="text-xs text-muted-foreground">
                  Пришлём ссылку на ваш кабинет и поможем восстановить её, если потеряете.
                </p>
              </div>
              <SubmitButton size="lg" className="w-full" pendingText="Вступаем…">
                Вступить в группу
              </SubmitButton>
              <p className="text-center text-xs text-muted-foreground">
                Уже вступали?{" "}
                <Link href="/my" className="text-gold underline-offset-4 hover:underline">
                  Мои группы
                </Link>{" "}
                ·{" "}
                <Link href="/recover" className="text-gold underline-offset-4 hover:underline">
                  восстановить по email
                </Link>
              </p>
            </form>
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
