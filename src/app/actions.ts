"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { getDb, schema } from "@/db";
import { newId, newSecret } from "@/lib/ids";
import { drawAssignments } from "@/lib/draw";

const { groups, participants, wishlistItems, exclusions } = schema;

function str(fd: FormData, key: string, max = 200): string | null {
  const v = fd.get(key);
  if (typeof v !== "string") return null;
  const t = v.trim().slice(0, max);
  return t.length ? t : null;
}

function safeUrl(v: string | null): string | null {
  if (!v) return null;
  try {
    const u = new URL(v.startsWith("http") ? v : `https://${v}`);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function price(v: string | null): number | null {
  if (!v) return null;
  // Whole US dollars: "$29.99" -> 30, "1,200" -> 1200
  const cleaned = v.replace(/[^\d.,]/g, "");
  const normalized = /,\d{1,2}$/.test(cleaned) ? cleaned.replace(",", ".") : cleaned.replace(/,/g, "");
  const n = Math.round(Number.parseFloat(normalized));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1_000_000) : null;
}

async function requireAdmin(groupId: string, key: string) {
  const db = await getDb();
  const [group] = await db.select().from(groups).where(eq(groups.id, groupId));
  if (!group || group.adminKey !== key) throw new Error("Нет доступа");
  return { db, group };
}

async function requireParticipant(token: string) {
  const db = await getDb();
  const [me] = await db.select().from(participants).where(eq(participants.token, token));
  if (!me) throw new Error("Нет доступа");
  const [group] = await db.select().from(groups).where(eq(groups.id, me.groupId));
  return { db, me, group };
}

/* ---------- Group ---------- */

export async function createGroup(formData: FormData) {
  const name = str(formData, "name", 80);
  if (!name) throw new Error("Укажите название группы");
  const eventDate = str(formData, "eventDate", 10);
  const id = newId();
  const adminKey = newSecret();
  const db = await getDb();
  await db.insert(groups).values({
    id,
    name,
    budget: str(formData, "budget", 40),
    eventDate: eventDate && /^\d{4}-\d{2}-\d{2}$/.test(eventDate) ? eventDate : null,
    adminKey,
  });
  redirect(`/g/${id}/admin?key=${adminKey}`);
}

export async function joinGroup(groupId: string, formData: FormData) {
  const name = str(formData, "name", 60);
  if (!name) throw new Error("Укажите имя");
  const db = await getDb();
  const [group] = await db.select().from(groups).where(eq(groups.id, groupId));
  if (!group) throw new Error("Группа не найдена");
  if (group.status !== "open") throw new Error("Жеребьёвка уже прошла — вступить нельзя");
  const token = newSecret();
  await db.insert(participants).values({
    id: newId(),
    groupId,
    name,
    email: str(formData, "email", 120),
    token,
  });
  redirect(`/g/${groupId}/me?token=${token}`);
}

/* ---------- Wishlist ---------- */

export async function addItem(token: string, formData: FormData) {
  const { db, me } = await requireParticipant(token);
  const title = str(formData, "title", 120);
  if (!title) return;
  await db.insert(wishlistItems).values({
    id: newId(),
    participantId: me.id,
    title,
    url: safeUrl(str(formData, "url", 500)),
    price: price(str(formData, "price", 20)),
    note: str(formData, "note", 500),
  });
  refresh();
}

export async function updateItem(token: string, itemId: string, formData: FormData) {
  const { db, me } = await requireParticipant(token);
  const title = str(formData, "title", 120);
  if (!title) return;
  await db
    .update(wishlistItems)
    .set({
      title,
      url: safeUrl(str(formData, "url", 500)),
      price: price(str(formData, "price", 20)),
      note: str(formData, "note", 500),
    })
    .where(and(eq(wishlistItems.id, itemId), eq(wishlistItems.participantId, me.id)));
  refresh();
}

export async function deleteItem(token: string, itemId: string) {
  const { db, me } = await requireParticipant(token);
  await db
    .delete(wishlistItems)
    .where(and(eq(wishlistItems.id, itemId), eq(wishlistItems.participantId, me.id)));
  refresh();
}

export async function toggleReserve(token: string, itemId: string) {
  const { db, me, group } = await requireParticipant(token);
  if (group.status !== "drawn" || !me.assignedToId) return;
  const [item] = await db
    .select()
    .from(wishlistItems)
    .where(and(eq(wishlistItems.id, itemId), eq(wishlistItems.participantId, me.assignedToId)));
  if (!item) return;
  await db
    .update(wishlistItems)
    .set({ reservedById: item.reservedById === me.id ? null : me.id })
    .where(eq(wishlistItems.id, itemId));
  refresh();
}

/* ---------- Admin ---------- */

export async function removeParticipant(groupId: string, key: string, participantId: string) {
  const { db, group } = await requireAdmin(groupId, key);
  if (group.status !== "open") return;
  await db
    .delete(participants)
    .where(and(eq(participants.id, participantId), eq(participants.groupId, groupId)));
  refresh();
}

export async function addExclusion(groupId: string, key: string, formData: FormData) {
  const { db } = await requireAdmin(groupId, key);
  const a = str(formData, "a");
  const b = str(formData, "b");
  if (!a || !b || a === b) return;
  const members = await db
    .select({ id: participants.id })
    .from(participants)
    .where(eq(participants.groupId, groupId));
  const ids = new Set(members.map((m) => m.id));
  if (!ids.has(a) || !ids.has(b)) return;
  const [x, y] = a < b ? [a, b] : [b, a];
  await db.insert(exclusions).values({ groupId, aId: x, bId: y }).onConflictDoNothing();
  refresh();
}

export async function removeExclusion(groupId: string, key: string, aId: string, bId: string) {
  const { db } = await requireAdmin(groupId, key);
  await db
    .delete(exclusions)
    .where(and(eq(exclusions.groupId, groupId), eq(exclusions.aId, aId), eq(exclusions.bId, bId)));
  refresh();
}

export type DrawState = { error?: string } | null;

export async function runDraw(groupId: string, key: string): Promise<DrawState> {
  const { db, group } = await requireAdmin(groupId, key);
  if (group.status === "drawn") return { error: "Жеребьёвка уже проведена" };
  const members = await db
    .select({ id: participants.id })
    .from(participants)
    .where(eq(participants.groupId, groupId));
  if (members.length < 3) return { error: "Нужно минимум 3 участника" };
  const excl = await db.select().from(exclusions).where(eq(exclusions.groupId, groupId));
  const result = drawAssignments(
    members.map((m) => m.id),
    excl.map((e) => [e.aId, e.bId] as [string, string]),
  );
  if (!result) {
    return { error: "Не получилось распределить с такими исключениями — уберите часть из них" };
  }
  await db.transaction(async (tx) => {
    for (const [giver, receiver] of result) {
      await tx.update(participants).set({ assignedToId: receiver }).where(eq(participants.id, giver));
    }
    await tx.update(groups).set({ status: "drawn" }).where(eq(groups.id, groupId));
  });
  refresh();
  return null;
}

export async function resetDraw(groupId: string, key: string) {
  const { db } = await requireAdmin(groupId, key);
  await db.transaction(async (tx) => {
    await tx.update(participants).set({ assignedToId: null }).where(eq(participants.groupId, groupId));
    const members = await tx
      .select({ id: participants.id })
      .from(participants)
      .where(eq(participants.groupId, groupId));
    for (const m of members) {
      await tx
        .update(wishlistItems)
        .set({ reservedById: null })
        .where(eq(wishlistItems.participantId, m.id));
    }
    await tx.update(groups).set({ status: "open" }).where(eq(groups.id, groupId));
  });
  refresh();
}
