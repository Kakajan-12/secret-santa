import {
  pgTable,
  text,
  integer,
  timestamp,
  date,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";

export const groups = pgTable("groups", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  budget: text("budget"),
  eventDate: date("event_date"),
  adminKey: text("admin_key").notNull(),
  adminEmail: text("admin_email"),
  /** The organizer's own participant row, if they take part themselves. */
  organizerParticipantId: text("organizer_participant_id"),
  status: text("status", { enum: ["open", "drawn"] }).notNull().default("open"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const participants = pgTable(
  "participants",
  {
    id: text("id").primaryKey(),
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email"),
    token: text("token").notNull().unique(),
    assignedToId: text("assigned_to_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("participants_group_idx").on(t.groupId)],
);

export const wishlistItems = pgTable(
  "wishlist_items",
  {
    id: text("id").primaryKey(),
    participantId: text("participant_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    url: text("url"),
    price: integer("price"),
    note: text("note"),
    reservedById: text("reserved_by_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("wishlist_participant_idx").on(t.participantId)],
);

export const exclusions = pgTable(
  "exclusions",
  {
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    aId: text("a_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    bId: text("b_id")
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.aId, t.bId] })],
);

/** Rate limiting for "send me my links" e-mails. */
export const emailLog = pgTable("email_log", {
  email: text("email").primaryKey(),
  lastSentAt: timestamp("last_sent_at").notNull().defaultNow(),
});

export type Group = typeof groups.$inferSelect;
export type Participant = typeof participants.$inferSelect;
export type WishlistItem = typeof wishlistItems.$inferSelect;
