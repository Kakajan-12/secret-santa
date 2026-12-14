import { Suspense } from "react";
import Link from "next/link";
import { addExclusion, removeExclusion, removeParticipant, resetDraw, setAdminEmail } from "@/app/actions";
import { EmailForm } from "@/components/email-form";
import { getGroupForAdmin } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";
import { CopyLink } from "@/components/copy-link";
import { DrawButton } from "@/components/draw-button";
import { GroupInfo } from "@/components/group-info";
import { Notice } from "@/components/notice";
import { RememberLink } from "@/components/remember-link";
import { SendToSelf } from "@/components/send-to-self";
import { KeyRound } from "lucide-react";
import { OrganizerParticipation } from "@/components/organizer-participation";
import { PageSkeleton } from "@/components/page-skeleton";

export default function AdminPage(props: PageProps<"/g/[id]/admin">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Admin params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

async function Admin({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const key = typeof sp.key === "string" ? sp.key : undefined;
  const data = await getGroupForAdmin(id, key);

  if (!data || !key) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardHeader>
          <CardTitle>Нет доступа</CardTitle>
          <CardDescription>
            Ссылка организатора неверна. Проверьте, что вы скопировали её полностью.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const { group, organizer, members, exclusions } = data;
  const isOpen = group.status === "open";
  const nameOf = new Map(members.map((m) => [m.id, m.name]));

  return (
    <div className="space-y-8">
      <GroupInfo group={group} kicker="Панель организатора" />

      <RememberLink groupId={id} groupName={group.name} role="admin" path={`/g/${id}/admin?key=${key}`} />
      <Notice icon={KeyRound} title="Это страница организатора — сохраните ссылку">
        <p className="text-muted-foreground">
          Без неё вы не сможете управлять группой. Отправьте её себе, чтобы не потерять. Этот браузер
          тоже запомнит группу в разделе «Мои группы». Не пересылайте ссылку участникам.
        </p>
        <SendToSelf
          path={`/g/${id}/admin?key=${key}`}
          subject={`Тайный Санта: ${group.name} — ссылка организатора`}
          intro={`Моя ссылка организатора группы «${group.name}» (Тайный Санта). Никому не пересылать:`}
        />
        <div className="space-y-2 border-t border-gold/15 pt-4">
          <p className="font-medium text-foreground">Email для восстановления</p>
          <p className="text-muted-foreground">
            Если потеряете ссылку, её можно будет получить на почту на странице{" "}
            <Link href="/recover" className="text-gold underline-offset-4 hover:underline">восстановления</Link>.
          </p>
          <EmailForm action={setAdminEmail.bind(null, id, key)} current={group.adminEmail} />
        </div>
      </Notice>

      {isOpen && (
        <Card>
          <CardHeader>
            <CardTitle>Приглашение</CardTitle>
            <CardDescription>Отправьте эту ссылку участникам.</CardDescription>
          </CardHeader>
          <CardContent>
            <CopyLink path={`/g/${id}/join`} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Ваше участие</CardTitle>
        </CardHeader>
        <CardContent>
          <OrganizerParticipation groupId={id} adminKey={key} organizer={organizer} isOpen={isOpen} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Участники · {members.length}</CardTitle>
          {members.length < 3 && (
            <CardDescription>Для жеребьёвки нужно минимум 3 участника.</CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {members.length === 0 ? (
            <p className="text-sm text-muted-foreground">Пока никто не присоединился.</p>
          ) : (
            <ul className="divide-y divide-gold/10">
              {members.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate font-medium">{m.name}</div>
                    {m.email && <div className="truncate text-xs text-muted-foreground">{m.email}</div>}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant={m.itemCount ? "secondary" : "outline"} className="ring-1 ring-gold/15">
                      {m.itemCount ? `вишлист: ${m.itemCount}` : "вишлист пуст"}
                    </Badge>
                    {isOpen && (
                      <form action={removeParticipant.bind(null, id, key, m.id)}>
                        <SubmitButton variant="ghost" size="sm" aria-label={`Удалить ${m.name}`}>
                          Удалить
                        </SubmitButton>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Исключения</CardTitle>
          <CardDescription>
            Эти пары не будут дарить подарки друг другу (например, супруги).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {exclusions.length > 0 && (
            <ul className="space-y-2">
              {exclusions.map((e) => (
                <li key={`${e.aId}|${e.bId}`} className="flex items-center justify-between gap-2 text-sm">
                  <span>
                    {nameOf.get(e.aId)} <span className="px-1 text-gold">⇄</span> {nameOf.get(e.bId)}
                  </span>
                  {isOpen && (
                    <form action={removeExclusion.bind(null, id, key, e.aId, e.bId)}>
                      <SubmitButton variant="ghost" size="sm">
                        Убрать
                      </SubmitButton>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
          {isOpen && members.length >= 2 ? (
            <form action={addExclusion.bind(null, id, key)} className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <div className="space-y-1.5">
                <Label htmlFor="ex-a">Участник</Label>
                <select id="ex-a" name="a" required className={selectClass} defaultValue="">
                  <option value="" disabled>Выберите…</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ex-b">не дарит</Label>
                <select id="ex-b" name="b" required className={selectClass} defaultValue="">
                  <option value="" disabled>Выберите…</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <SubmitButton variant="outline">Добавить</SubmitButton>
            </form>
          ) : (
            exclusions.length === 0 && <p className="text-sm text-muted-foreground">Исключений нет.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Жеребьёвка</CardTitle>
          <CardDescription>
            {isOpen
              ? "После жеребьёвки новые участники не смогут вступить. Каждый увидит своего получателя по личной ссылке. Даже вы не увидите, кто кому дарит."
              : "Готово! Участники видят своих получателей по личным ссылкам."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isOpen ? (
            <DrawButton groupId={id} adminKey={key} disabled={members.length < 3} />
          ) : (
            <form action={resetDraw.bind(null, id, key)}>
              <SubmitButton variant="destructive" pendingText="Сбрасываем…">
                Отменить жеребьёвку
              </SubmitButton>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
