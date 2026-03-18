DROP TABLE IF EXISTS "suggested_fix_lines" CASCADE;
DROP TABLE IF EXISTS "suggested_fixes" CASCADE;
ALTER TABLE "analyses" ADD COLUMN "fixed_code" text;
