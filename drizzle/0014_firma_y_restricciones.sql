ALTER TABLE "request_phases" ADD COLUMN "signing_request" jsonb;--> statement-breakpoint
ALTER TABLE "subscription_plans" ADD COLUMN "restrictions" text[] DEFAULT '{}' NOT NULL;