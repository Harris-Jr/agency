import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_testimonials" ALTER COLUMN "theme" SET DEFAULT 'light';
  ALTER TABLE "_pages_v_blocks_testimonials" ALTER COLUMN "theme" SET DEFAULT 'light';
  ALTER TABLE "pages_blocks_testimonials" ADD COLUMN "seconds" numeric DEFAULT 6;
  ALTER TABLE "_pages_v_blocks_testimonials" ADD COLUMN "seconds" numeric DEFAULT 6;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_testimonials" ALTER COLUMN "theme" SET DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_testimonials" ALTER COLUMN "theme" SET DEFAULT 'sky';
  ALTER TABLE "pages_blocks_testimonials" DROP COLUMN "seconds";
  ALTER TABLE "_pages_v_blocks_testimonials" DROP COLUMN "seconds";`)
}
