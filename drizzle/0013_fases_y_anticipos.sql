CREATE TYPE "public"."phase_status" AS ENUM('pendiente', 'en_curso', 'hecha');--> statement-breakpoint
ALTER TYPE "public"."intake_status" ADD VALUE 'por_corregir';--> statement-breakpoint
CREATE TABLE "request_phases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"key" varchar(40) NOT NULL,
	"kind" varchar(20),
	"label" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"estimate" text,
	"position" integer NOT NULL,
	"status" "phase_status" DEFAULT 'pendiente' NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"client_note" text,
	"scheduled_at" timestamp with time zone,
	"schedule_detail" text,
	"document_id" uuid
);
--> statement-breakpoint
ALTER TABLE "payments" ADD COLUMN "part" varchar(10) DEFAULT 'total' NOT NULL;--> statement-breakpoint
ALTER TABLE "payments" ADD COLUMN "installments" integer;--> statement-breakpoint
ALTER TABLE "request_intakes" ADD COLUMN "review_note" text;--> statement-breakpoint
ALTER TABLE "request_intakes" ADD COLUMN "approved_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "request_intakes" ADD COLUMN "approved_by" text;--> statement-breakpoint
ALTER TABLE "service_requests" ADD COLUMN "payment_plan" varchar(10);--> statement-breakpoint
ALTER TABLE "request_phases" ADD CONSTRAINT "request_phases_request_id_service_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."service_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_phases" ADD CONSTRAINT "request_phases_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "request_phases_uq" ON "request_phases" USING btree ("request_id","key");--> statement-breakpoint
CREATE INDEX "request_phases_request_idx" ON "request_phases" USING btree ("request_id");