"use client";

import Link from "next/link";
import { ChevronRight, Crown, Gift, X } from "lucide-react";
import { removeLink, useSavedLinks } from "@/lib/saved-links";

/**
 * Groups this browser has visited. Renders nothing when empty unless `showEmpty`.
 */
export function MyGroups({ showEmpty = false, title = "Мои группы" }: { showEmpty?: boolean; title?: string }) {
  const links = useSavedLinks();

  if (links.length === 0) {
    if (!showEmpty) return null;
    return (
      <div className="rounded-2xl bg-card/80 p-6 text-sm text-muted-foreground ring-1 ring-gold/15">
        На этом устройстве пока нет сохранённых групп. Они появятся здесь автоматически, как только
        вы откроете страницу организатора или личный кабинет.
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="font-heading text-2xl font-semibold">{title}</h2>
      <ul className="divide-y divide-gold/10 overflow-hidden rounded-2xl bg-card/80 ring-1 ring-gold/15 backdrop-blur-sm">
        {links.map((l) => {
          const Icon = l.role === "admin" ? Crown : Gift;
          return (
            <li key={`${l.role}:${l.path}`} className="flex items-center gap-2 pr-2">
              <Link
                href={l.path}
                className="flex min-w-0 flex-1 items-center gap-4 px-5 py-4 transition-colors hover:bg-gold-soft"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold-soft text-gold ring-1 ring-gold/30">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{l.groupName}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {l.role === "admin" ? "Организатор" : `Участник · ${l.name ?? ""}`}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-gold/70" aria-hidden />
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Убрать «${l.groupName}» из списка на этом устройстве? Сама группа не удалится.`)) {
                    removeLink(l);
                  }
                }}
                className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={`Убрать ${l.groupName} из списка`}
                title="Убрать из списка"
              >
                <X className="size-4" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">
        Список хранится только в этом браузере. На другом устройстве используйте ссылку, которую
        отправили себе, или{" "}
        <Link href="/recover" className="text-gold underline-offset-4 hover:underline">
          восстановите ссылки по email
        </Link>
        .
      </p>
    </section>
  );
}
