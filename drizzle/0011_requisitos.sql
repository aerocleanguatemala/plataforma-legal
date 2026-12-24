CREATE TYPE "public"."intake_status" AS ENUM('borrador', 'enviado');--> statement-breakpoint
CREATE TABLE "request_intakes" (
	"request_id" uuid PRIMARY KEY NOT NULL,
	"form_id" varchar(80) NOT NULL,
	"answers" jsonb NOT NULL,
	"status" "intake_status" DEFAULT 'borrador' NOT NULL,
	"wants_call" boolean DEFAULT false NOT NULL,
	"consent_at" timestamp with time zone,
	"submitted_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "request_intakes" ADD CONSTRAINT "request_intakes_request_id_service_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."service_requests"("id") ON DELETE cascade ON UPDATE no action;