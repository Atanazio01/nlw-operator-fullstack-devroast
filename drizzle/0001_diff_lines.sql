DROP TABLE IF EXISTS "suggested_fix_lines" CASCADE;
DROP TABLE IF EXISTS "suggested_fixes" CASCADE;

CREATE TYPE "public"."diff_line_type" AS ENUM('removed', 'added', 'context');

CREATE TABLE "suggested_fixes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"analysis_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
ALTER TABLE "suggested_fixes" ADD CONSTRAINT "suggested_fixes_analysis_id_analyses_id_fk" FOREIGN KEY ("analysis_id") REFERENCES "public"."analyses"("id") ON DELETE cascade ON UPDATE no action;

CREATE TABLE "suggested_fix_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"suggested_fix_id" uuid NOT NULL,
	"type" "diff_line_type" NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
ALTER TABLE "suggested_fix_lines" ADD CONSTRAINT "suggested_fix_lines_suggested_fix_id_suggested_fixes_id_fk" FOREIGN KEY ("suggested_fix_id") REFERENCES "public"."suggested_fixes"("id") ON DELETE cascade ON UPDATE no action;
