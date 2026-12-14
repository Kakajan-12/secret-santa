import { Suspense } from "react";
import { addItem, deleteItem, toggleReserve, updateItem } from "@/app/actions";
import { getMe } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/submit-button";
import { CopyLink } from "@/components/copy-link";
import { GroupInfo } from "@/components/group-info";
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
    <div className="space-y-6">
      <GroupInfo group={group} />
      <p className="text-lg">
        Привет, <span className="font-semibold">{me.name}</span>! 👋
      </p>

      <Card className="border-amber-300 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30">
        <CardContent className="space-y-3 text-sm">
          <p>
            🔖 <span className="font-medium">Сохраните эту ссылку</span> — это ваш вход. По ней вы
            узнаете, кому дарите подарок.
          </p>
          <CopyLink path={`/g/${id}/me?token=${token}`} />
        </CardContent>
      </Card>

      {recipient ? (
        <Card className="border-primary/40 ring-2 ring-primary/20">
          <CardHeader>
            <CardDescription>Вы — Тайный Санта для</CardDescription>
            <CardTitle className="text-3xl">🎁 {recipient.name}</CardTitle>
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
                    <li key={item.id} className="flex items-start justify-between gap-3 rounded-lg border p-3">
                      <ItemBody item={item} />
                      <form action={toggleReserve.bind(null, token, item.id)} className="shrink-0">
                        <SubmitButton variant={mine ? "default" : "outline"} size="sm">
                          {mine ? "✓ Беру" : "Я это беру"}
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
          <CardContent className="text-sm text-muted-foreground">
            🎲 Жеребьёвка ещё не проведена. Когда организатор её запустит, здесь появится имя
            человека, которому вы дарите подарок, и его вишлист.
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
                <li key={item.id} className="rounded-lg border p-3">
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

          <form action={addItem.bind(null, token)} className="rounded-lg border border-dashed p-4">
            <div className="mb-3 font-medium">Добавить желание</div>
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
          <a href={item.url} target="_blank" rel="noopener noreferrer nofollow" className="text-primary underline-offset-4 hover:underline">
            {item.title} ↗
          </a>
        ) : (
          item.title
        )}
      </div>
      {price && <div className="text-sm text-muted-foreground">≈ {price}</div>}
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
        <Label htmlFor={`${prefix}-price`}>Цена, ₽</Label>
        <Input id={`${prefix}-price`} name="price" inputMode="numeric" maxLength={12} defaultValue={item?.price ?? ""} placeholder="2500" />
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${prefix}-note`}>Комментарий</Label>
        <Textarea id={`${prefix}-note`} name="note" maxLength={500} rows={2} defaultValue={item?.note ?? ""} placeholder="Размер, цвет, что угодно" />
      </div>
    </div>
  );
}
