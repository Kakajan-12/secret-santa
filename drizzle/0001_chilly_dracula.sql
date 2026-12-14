CREATE TABLE "email_log" (
	"email" text PRIMARY KEY NOT NULL,
	"last_sent_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "groups" ADD COLUMN "admin_email" text;