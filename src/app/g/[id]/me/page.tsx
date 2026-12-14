import { Suspense } from "react";
import { addItem, deleteItem, setMyEmail, toggleReserve, updateItem } from "@/app/actions";
import { EmailForm } from "@/components/email-form";
import Link from "next/link";
import { getMe } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/submit-button";
import { RememberLink } from "@/components/remember-link";
import { SendToSelf } from "@/components/send-to-self";
import { GroupInfo } from "@/components/group-info";
import { Notice } from "@/components/notice";
import { Bookmark, Check, ExternalLink, Gift, Hourglass, Plus } from "lucide-react";
import { PageSkeleton } from "@/components/page-skeleton";
import { formatPrice } from "@/lib/format";

export default function MePage(props: PageProps<"/g/[id]/me">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Me params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

type ItemView = {
  id: string;
  title: string;
  url: string | null;
  price: number | null;
  note: string | null;
};

async function Me({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : undefined;
  const data = await getMe(id, token);

  if (!data || !token) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardHeader>
          <CardTitle>Ссылка не найдена</CardTitle>
          <CardDescription>
            Проверьте, что вы открыли свою личную ссылку полностью.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const { me, group, myItems, recipient } = data;

  return (
    <div className="space-y-8">
      <GroupInfo group={group} kicker={`Личный кабинет · ${me.name}`} />

      <RememberLink
        groupId={id}
        groupName={group.name}
        role="participant"
        name={me.name}
        path={`/g/${id}/me?token=${token}`}
      />
      <Notice icon={Bookmark} title="Сохраните эту ссылку — это ваш вход">
        <p className="text-muted-foreground">
          По ней вы узнаете, кому дарите подарок. Отправьте её себе, чтобы не потерять. Этот браузер
          тоже запомнит кабинет в разделе «Мои группы».
        </p>
        <SendToSelf
          path={`/g/${id}/me?token=${token}`}
          subject={`Тайный Санта: ${group.name} — мой личный кабинет`}
          intro={`Мой личный кабинет в группе «${group.name}» (Тайный Санта), ${me.name}:`}
        />
        <div className="space-y-2 border-t border-gold/15 pt-4">
          <p className="font-medium text-foreground">Email для восстановления</p>
          <p className="text-muted-foreground">
            Если потеряете ссылку, её можно будет получить на почту на странице{" "}
            <Link href="/recover" className="text-gold underline-offset-4 hover:underline">восстановления</Link>.
          </p>
          <EmailForm action={setMyEmail.bind(null, token)} current={me.email} />
        </div>
      </Notice>

      {recipient ? (
        <Card className="relative ring-2 ring-gold/40">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-gold to-primary"
          />
          <CardHeader className="items-center space-y-2 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-gold-soft text-gold ring-1 ring-gold/40">
              <Gift className="size-6" />
            </span>
            <CardDescription className="text-xs tracking-[0.3em] text-gold uppercase">
              Вы — Тайный Санта для
            </CardDescription>
            <CardTitle className="text-4xl sm:text-5xl">{recipient.name}</CardTitle>
            <div className="ornament mx-auto w-40 text-xs">✦</div>
          </CardHeader>
          <CardContent>
            {recipient.items.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {recipient.name} пока не заполнил(а) вишлист. Загляните позже.
              </p>
            ) : (
              <ul className="space-y-3">
                {recipient.items.map((item) => {
                  const mine = item.reservedById === me.id;
                  return (
                    <li key={item.id} className="flex items-start justify-between gap-3 rounded-xl bg-secondary/60 p-4 ring-1 ring-gold/10">
                      <ItemBody item={item} />
                      <form action={toggleReserve.bind(null, token, item.id)} className="shrink-0">
                        <SubmitButton variant={mine ? "default" : "outline"} size="sm">
                          {mine ? (
                            <>
                              <Check /> Беру
                            </>
                          ) : (
                            "Я это беру"
                          )}
                        </SubmitButton>
                      </form>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Отметка «Я это беру» видна только вам — получатель её не увидит.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex gap-4 text-sm text-muted-foreground">
            <Hourglass className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
            <p>
              Жеребьёвка ещё не проведена. Когда организатор её запустит, здесь появится имя
              человека, которому вы дарите подарок, и его вишлист.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Мой вишлист</CardTitle>
          <CardDescription>Что бы вы хотели получить? Ваш Санта увидит этот список.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {myItems.length > 0 && (
            <ul className="space-y-3">
              {myItems.map((item) => (
                <li key={item.id} className="rounded-xl bg-secondary/60 p-4 ring-1 ring-gold/10">
                  <div className="flex items-start justify-between gap-3">
                    <ItemBody item={item} />
                    <form action={deleteItem.bind(null, token, item.id)} className="shrink-0">
                      <SubmitButton variant="ghost" size="sm">
                        Удалить
                      </SubmitButton>
                    </form>
                  </div>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs text-muted-foreground">Изменить</summary>
                    <form action={updateItem.bind(null, token, item.id)} className="mt-3">
                      <ItemFields item={item} prefix={item.id} />
                      <SubmitButton size="sm" className="mt-3">
                        Сохранить
                      </SubmitButton>
                    </form>
                  </details>
                </li>
              ))}
            </ul>
          )}

          <form action={addItem.bind(null, token)} className="rounded-xl border border-dashed border-gold/30 p-5">
            <div className="mb-4 flex items-center gap-2 font-medium">
              <Plus className="size-4 text-gold" aria-hidden /> Добавить желание
            </div>
            <ItemFields prefix="new" />
            <SubmitButton className="mt-3" pendingText="Добавляем…">
              Добавить
            </SubmitButton>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function ItemBody({ item }: { item: ItemView }) {
  const price = formatPrice(item.price);
  return (
    <div className="min-w-0 space-y-1">
      <div className="font-medium break-words">
        {item.url ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer nofollow" className="text-gold underline-offset-4 hover:underline">
            {item.title}
            <ExternalLink className="ml-1 inline size-3.5 align-baseline" aria-hidden />
          </a>
        ) : (
          item.title
        )}
      </div>
      {price && <div className="text-sm text-gold/80">≈ {price}</div>}
      {item.note && <p className="text-sm whitespace-pre-line break-words text-muted-foreground">{item.note}</p>}
    </div>
  );
}

function ItemFields({ item, prefix }: { item?: ItemView; prefix: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${prefix}-title`}>Что хочу</Label>
        <Input id={`${prefix}-title`} name="title" required maxLength={120} defaultValue={item?.title} placeholder="Тёплый плед" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${prefix}-url`}>Ссылка</Label>
        <Input id={`${prefix}-url`} name="url" maxLength={500} defaultValue={item?.url ?? ""} placeholder="https://…" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${prefix}-price`}>Цена, $</Label>
        <Input id={`${prefix}-price`} name="price" inputMode="decimal" maxLength={12} defaultValue={item?.price ?? ""} placeholder="30" />
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${prefix}-note`}>Комментарий</Label>
        <Textarea id={`${prefix}-note`} name="note" maxLength={500} rows={2} defaultValue={item?.note ?? ""} placeholder="Размер, цвет, что угодно" />
      </div>
    </div>
  );
}
