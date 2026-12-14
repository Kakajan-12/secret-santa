import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb, schema } from "@/db";

const { groups, participants, wishlistItems, exclusions } = schema;

export async function getGroupForAdmin(groupId: string, key: string | undefined) {
  if (!key) return null;
  const db = await getDb();
  const [group] = await db.select().from(groups).where(eq(groups.id, groupId));
  if (!group || group.adminKey !== key) return null;
  const members = await db
    .select()
    .from(participants)
    .where(eq(participants.groupId, groupId))
    .orderBy(asc(participants.createdAt));
  const ids = members.map((m) => m.id);
  const counts = new Map<string, number>();
  if (ids.length) {
    const items = await db
      .select({ participantId: wishlistItems.participantId })
      .from(wishlistItems)
      .where(inArray(wishlistItems.participantId, ids));
    for (const i of items) counts.set(i.participantId, (counts.get(i.participantId) ?? 0) + 1);
  }
  const excl = await db.select().from(exclusions).where(eq(exclusions.groupId, groupId));
  const organizer = members.find((m) => m.id === group.organizerParticipantId);
  return {
    group,
    // Only the organizer's own token is exposed here, never other participants'.
    organizer: organizer ? { name: organizer.name, path: `/g/${groupId}/me?token=${organizer.token}` } : null,
    members: members.map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      itemCount: counts.get(m.id) ?? 0,
    })),
    exclusions: excl,
  };
}

/** Path to the organizer's own cabinet, if the key is valid and they have joined. */
export async function getOrganizerCabinet(groupId: string, key: string) {
  const db = await getDb();
  const [row] = await db
    .select({ adminKey: groups.adminKey, token: participants.token })
    .from(groups)
    .innerJoin(participants, eq(participants.id, groups.organizerParticipantId))
    .where(eq(groups.id, groupId));
  return row && row.adminKey === key ? `/g/${groupId}/me?token=${row.token}` : null;
}

export async function getPublicGroup(groupId: string) {
  const db = await getDb();
  const [group] = await db.select().from(groups).where(eq(groups.id, groupId));
  if (!group) return null;
  const members = await db
    .select({ name: participants.name })
    .from(participants)
    .where(eq(participants.groupId, groupId))
    .orderBy(asc(participants.createdAt));
  const { adminKey: _omit, ...rest } = group;
  void _omit;
  return { group: rest, memberNames: members.map((m) => m.name) };
}

export async function getMe(groupId: string, token: string | undefined) {
  if (!token) return null;
  const db = await getDb();
  const [me] = await db
    .select()
    .from(participants)
    .where(and(eq(participants.token, token), eq(participants.groupId, groupId)));
  if (!me) return null;
  const [group] = await db.select().from(groups).where(eq(groups.id, groupId));
  const myItems = await db
    .select({
      id: wishlistItems.id,
      title: wishlistItems.title,
      url: wishlistItems.url,
      price: wishlistItems.price,
      note: wishlistItems.note,
    }) // reservedById is intentionally not selected: it must stay a surprise
    .from(wishlistItems)
    .where(eq(wishlistItems.participantId, me.id))
    .orderBy(asc(wishlistItems.createdAt));

  let recipient: { name: string; items: (typeof wishlistItems.$inferSelect)[] } | null = null;
  if (group.status === "drawn" && me.assignedToId) {
    const [r] = await db
      .select({ name: participants.name })
      .from(participants)
      .where(eq(participants.id, me.assignedToId));
    const items = await db
      .select()
      .from(wishlistItems)
      .where(eq(wishlistItems.participantId, me.assignedToId))
      .orderBy(asc(wishlistItems.createdAt));
    if (r) recipient = { name: r.name, items };
  }
  const { adminKey: _omit, ...publicGroup } = group;
  void _omit;
  return { me, group: publicGroup, myItems, recipient };
}
