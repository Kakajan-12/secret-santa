"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Gift, UserPlus } from "lucide-react";
import { linkOrganizer } from "@/app/actions";
import { buttonVariants } from "@/components/ui/button";
import { useSavedLinks } from "@/lib/saved-links";

/**
 * Shows the organizer either a link to their own personal cabinet or a "join yourself"
 * button. For organizers who joined before cabinets were linked, a cabinet of this group
 * remembered by the browser is used and tied to the group (the server checks the token).
 */
export function OrganizerParticipation({
  groupId,
  adminKey,
  organizer,
  isOpen,
}: {
  groupId: string;
  adminKey: string;
  organizer: { name: string; path: string } | null;
  isOpen: boolean;
}) {
  const saved = useSavedLinks().find((l) => l.groupId === groupId && l.role === "participant");
  const fallback = !organizer && saved ? { name: saved.name ?? "", path: saved.path } : null;
  const cabinet = organizer ?? fallback;
  const savedToken = fallback ? new URL(fallback.path, "http://x").searchParams.get("token") : null;

  useEffect(() => {
    if (savedToken) linkOrganizer(groupId, adminKey, savedToken).catch(() => {});
  }, [groupId, adminKey, savedToken]);

  if (cabinet) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Вы участвуете как <span className="font-medium text-foreground">{cabinet.name}</span>
        </p>
        <Link href={cabinet.path} className={buttonVariants({ variant: "outline" })}>
          <Gift /> Мой личный кабинет
        </Link>
      </div>
    );
  }

  if (!isOpen) {
    return <p className="text-sm text-muted-foreground">Вы не участвуете в обмене подарками.</p>;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">Хотите тоже дарить и получать подарок?</p>
      <Link href={`/g/${groupId}/join?key=${adminKey}`} className={buttonVariants({ variant: "outline" })}>
        <UserPlus /> Вступить самому
      </Link>
    </div>
  );
}
