import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings" ADD COLUMN "blog_related_title" varchar DEFAULT 'Keep reading.';
  ALTER TABLE "settings" ADD COLUMN "blog_updated_label" varchar DEFAULT 'Updated';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings" DROP COLUMN "blog_related_title";
  ALTER TABLE "settings" DROP COLUMN "blog_updated_label";`)
}
