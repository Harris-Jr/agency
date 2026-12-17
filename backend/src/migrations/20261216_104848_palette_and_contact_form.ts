import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_settings_palette" AS ENUM('forest', 'original', 'custom');
  CREATE TABLE "settings_form_project_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "settings_form_budgets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  DROP TABLE "pages_blocks_contact_project_types" CASCADE;
  DROP TABLE "pages_blocks_contact_budgets" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_project_types" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_budgets" CASCADE;
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "show_details" boolean DEFAULT true;
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "show_details" boolean DEFAULT true;
  ALTER TABLE "settings" ADD COLUMN "palette" "enum_settings_palette" DEFAULT 'forest' NOT NULL;
  ALTER TABLE "settings" ADD COLUMN "colors_bg_dark" varchar DEFAULT '#080E0D';
  ALTER TABLE "settings" ADD COLUMN "colors_bg_light" varchar DEFAULT '#F7F8F5';
  ALTER TABLE "settings" ADD COLUMN "colors_bg_tint_a" varchar DEFAULT '#EEF1EA';
  ALTER TABLE "settings" ADD COLUMN "colors_bg_tint_b" varchar DEFAULT '#E7EAE3';
  ALTER TABLE "settings" ADD COLUMN "colors_bg_feature" varchar DEFAULT '#151C1A';
  ALTER TABLE "settings" ADD COLUMN "colors_card_dark" varchar DEFAULT '#151C1A';
  ALTER TABLE "settings" ADD COLUMN "colors_card_light" varchar DEFAULT '#FFFFFF';
  ALTER TABLE "settings" ADD COLUMN "colors_text_on_dark" varchar DEFAULT '#F5F6F3';
  ALTER TABLE "settings" ADD COLUMN "colors_text_on_light" varchar DEFAULT '#18201B';
  ALTER TABLE "settings" ADD COLUMN "colors_muted_on_dark" varchar DEFAULT '#858D89';
  ALTER TABLE "settings" ADD COLUMN "colors_muted_on_light" varchar DEFAULT '#737C75';
  ALTER TABLE "settings" ADD COLUMN "colors_line_on_dark" varchar DEFAULT '#29312E';
  ALTER TABLE "settings" ADD COLUMN "colors_line_on_light" varchar DEFAULT '#E7EAE3';
  ALTER TABLE "settings" ADD COLUMN "colors_accent" varchar DEFAULT '#BEDA46';
  ALTER TABLE "settings" ADD COLUMN "colors_accent_ink" varchar DEFAULT '#080E0D';
  ALTER TABLE "settings" ADD COLUMN "colors_accent_on_light" varchar DEFAULT '#5A7313';
  ALTER TABLE "settings" ADD COLUMN "colors_accent_on_dark" varchar DEFAULT '#BEDA46';
  ALTER TABLE "settings" ADD COLUMN "form_name" varchar DEFAULT 'Your name *';
  ALTER TABLE "settings" ADD COLUMN "form_name_placeholder" varchar DEFAULT 'Full name';
  ALTER TABLE "settings" ADD COLUMN "form_email" varchar DEFAULT 'Email address *';
  ALTER TABLE "settings" ADD COLUMN "form_email_placeholder" varchar DEFAULT 'you@company.com';
  ALTER TABLE "settings" ADD COLUMN "form_phone" varchar DEFAULT 'Phone / WhatsApp';
  ALTER TABLE "settings" ADD COLUMN "form_phone_placeholder" varchar DEFAULT '+260 …';
  ALTER TABLE "settings" ADD COLUMN "form_company" varchar DEFAULT 'Company';
  ALTER TABLE "settings" ADD COLUMN "form_company_placeholder" varchar DEFAULT 'Business name';
  ALTER TABLE "settings" ADD COLUMN "form_project_type" varchar DEFAULT 'What do you need?';
  ALTER TABLE "settings" ADD COLUMN "form_project_type_placeholder" varchar DEFAULT 'Select project type';
  ALTER TABLE "settings" ADD COLUMN "form_budget" varchar DEFAULT 'Estimated budget';
  ALTER TABLE "settings" ADD COLUMN "form_budget_placeholder" varchar DEFAULT 'Select your budget';
  ALTER TABLE "settings" ADD COLUMN "form_message" varchar DEFAULT 'Tell us about your idea *';
  ALTER TABLE "settings" ADD COLUMN "form_message_placeholder" varchar DEFAULT 'Your goals, features you need, timeline…';
  ALTER TABLE "settings" ADD COLUMN "form_template_message" varchar DEFAULT 'I''m interested in the "{template}" template.';
  ALTER TABLE "settings" ADD COLUMN "form_template_type" varchar DEFAULT 'Website template';
  ALTER TABLE "settings" ADD COLUMN "form_submit" varchar DEFAULT 'Send project inquiry';
  ALTER TABLE "settings" ADD COLUMN "form_sending" varchar DEFAULT 'Sending…';
  ALTER TABLE "settings" ADD COLUMN "form_success" varchar DEFAULT 'Thank you! We''ll get back to you within one working day.';
  ALTER TABLE "settings" ADD COLUMN "form_error_missing" varchar DEFAULT 'Please add your name, email and a few words about your idea.';
  ALTER TABLE "settings" ADD COLUMN "form_error_email" varchar DEFAULT 'That email address does not look right.';
  ALTER TABLE "settings" ADD COLUMN "form_error_generic" varchar DEFAULT 'Something went wrong. Please try again or reach us on WhatsApp.';
  ALTER TABLE "settings" ADD COLUMN "form_email_label" varchar DEFAULT 'Email';
  ALTER TABLE "settings" ADD COLUMN "form_phone_label" varchar DEFAULT 'Phone';
  ALTER TABLE "settings" ADD COLUMN "form_whatsapp_label" varchar DEFAULT 'WhatsApp';
  ALTER TABLE "settings" ADD COLUMN "form_whatsapp_link" varchar DEFAULT 'Chat with us';
  ALTER TABLE "settings" ADD COLUMN "footer_show_headline" boolean DEFAULT false;
  ALTER TABLE "settings_form_project_types" ADD CONSTRAINT "settings_form_project_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings_form_budgets" ADD CONSTRAINT "settings_form_budgets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "settings_form_project_types_order_idx" ON "settings_form_project_types" USING btree ("_order");
  CREATE INDEX "settings_form_project_types_parent_id_idx" ON "settings_form_project_types" USING btree ("_parent_id");
  CREATE INDEX "settings_form_budgets_order_idx" ON "settings_form_budgets" USING btree ("_order");
  CREATE INDEX "settings_form_budgets_parent_id_idx" ON "settings_form_budgets" USING btree ("_parent_id");
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_name";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_name_placeholder";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_email";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_email_placeholder";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_phone";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_phone_placeholder";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_company";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_company_placeholder";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_project_type";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_project_type_placeholder";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_budget";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_budget_placeholder";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_message";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_message_placeholder";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_template_message";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_template_type";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_submit";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_sending";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_success";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_error_missing";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_error_email";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_error_generic";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_email_label";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_phone_label";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_whatsapp_label";
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "labels_whatsapp_link";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_name";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_name_placeholder";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_email";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_email_placeholder";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_phone";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_phone_placeholder";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_company";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_company_placeholder";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_project_type";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_project_type_placeholder";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_budget";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_budget_placeholder";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_message";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_message_placeholder";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_template_message";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_template_type";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_submit";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_sending";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_success";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_error_missing";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_error_email";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_error_generic";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_email_label";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_phone_label";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_whatsapp_label";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "labels_whatsapp_link";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_blocks_contact_project_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_contact_budgets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_contact_project_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_contact_budgets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  DROP TABLE "settings_form_project_types" CASCADE;
  DROP TABLE "settings_form_budgets" CASCADE;
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_name" varchar DEFAULT 'Your name *';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_name_placeholder" varchar DEFAULT 'Full name';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_email" varchar DEFAULT 'Email address *';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_email_placeholder" varchar DEFAULT 'you@company.com';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_phone" varchar DEFAULT 'Phone / WhatsApp';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_phone_placeholder" varchar DEFAULT '+260 …';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_company" varchar DEFAULT 'Company';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_company_placeholder" varchar DEFAULT 'Business name';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_project_type" varchar DEFAULT 'What do you need?';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_project_type_placeholder" varchar DEFAULT 'Select project type';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_budget" varchar DEFAULT 'Estimated budget';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_budget_placeholder" varchar DEFAULT 'Select your budget';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_message" varchar DEFAULT 'Tell us about your idea *';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_message_placeholder" varchar DEFAULT 'Your goals, features you need, timeline…';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_template_message" varchar DEFAULT 'I''m interested in the "{template}" template.';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_template_type" varchar DEFAULT 'Website template';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_submit" varchar DEFAULT 'Send project inquiry';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_sending" varchar DEFAULT 'Sending…';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_success" varchar DEFAULT 'Thank you! We''ll get back to you within one working day.';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_error_missing" varchar DEFAULT 'Please add your name, email and a few words about your idea.';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_error_email" varchar DEFAULT 'That email address does not look right.';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_error_generic" varchar DEFAULT 'Something went wrong. Please try again or reach us on WhatsApp.';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_email_label" varchar DEFAULT 'Email';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_phone_label" varchar DEFAULT 'Phone';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_whatsapp_label" varchar DEFAULT 'WhatsApp';
  ALTER TABLE "pages_blocks_contact" ADD COLUMN "labels_whatsapp_link" varchar DEFAULT 'Chat with us';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_name" varchar DEFAULT 'Your name *';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_name_placeholder" varchar DEFAULT 'Full name';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_email" varchar DEFAULT 'Email address *';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_email_placeholder" varchar DEFAULT 'you@company.com';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_phone" varchar DEFAULT 'Phone / WhatsApp';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_phone_placeholder" varchar DEFAULT '+260 …';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_company" varchar DEFAULT 'Company';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_company_placeholder" varchar DEFAULT 'Business name';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_project_type" varchar DEFAULT 'What do you need?';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_project_type_placeholder" varchar DEFAULT 'Select project type';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_budget" varchar DEFAULT 'Estimated budget';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_budget_placeholder" varchar DEFAULT 'Select your budget';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_message" varchar DEFAULT 'Tell us about your idea *';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_message_placeholder" varchar DEFAULT 'Your goals, features you need, timeline…';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_template_message" varchar DEFAULT 'I''m interested in the "{template}" template.';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_template_type" varchar DEFAULT 'Website template';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_submit" varchar DEFAULT 'Send project inquiry';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_sending" varchar DEFAULT 'Sending…';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_success" varchar DEFAULT 'Thank you! We''ll get back to you within one working day.';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_error_missing" varchar DEFAULT 'Please add your name, email and a few words about your idea.';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_error_email" varchar DEFAULT 'That email address does not look right.';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_error_generic" varchar DEFAULT 'Something went wrong. Please try again or reach us on WhatsApp.';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_email_label" varchar DEFAULT 'Email';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_phone_label" varchar DEFAULT 'Phone';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_whatsapp_label" varchar DEFAULT 'WhatsApp';
  ALTER TABLE "_pages_v_blocks_contact" ADD COLUMN "labels_whatsapp_link" varchar DEFAULT 'Chat with us';
  ALTER TABLE "pages_blocks_contact_project_types" ADD CONSTRAINT "pages_blocks_contact_project_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_budgets" ADD CONSTRAINT "pages_blocks_contact_budgets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_project_types" ADD CONSTRAINT "_pages_v_blocks_contact_project_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_budgets" ADD CONSTRAINT "_pages_v_blocks_contact_budgets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_contact"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_contact_project_types_order_idx" ON "pages_blocks_contact_project_types" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_project_types_parent_id_idx" ON "pages_blocks_contact_project_types" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_budgets_order_idx" ON "pages_blocks_contact_budgets" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_budgets_parent_id_idx" ON "pages_blocks_contact_budgets" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_project_types_order_idx" ON "_pages_v_blocks_contact_project_types" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_project_types_parent_id_idx" ON "_pages_v_blocks_contact_project_types" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_budgets_order_idx" ON "_pages_v_blocks_contact_budgets" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_budgets_parent_id_idx" ON "_pages_v_blocks_contact_budgets" USING btree ("_parent_id");
  ALTER TABLE "pages_blocks_contact" DROP COLUMN "show_details";
  ALTER TABLE "_pages_v_blocks_contact" DROP COLUMN "show_details";
  ALTER TABLE "settings" DROP COLUMN "palette";
  ALTER TABLE "settings" DROP COLUMN "colors_bg_dark";
  ALTER TABLE "settings" DROP COLUMN "colors_bg_light";
  ALTER TABLE "settings" DROP COLUMN "colors_bg_tint_a";
  ALTER TABLE "settings" DROP COLUMN "colors_bg_tint_b";
  ALTER TABLE "settings" DROP COLUMN "colors_bg_feature";
  ALTER TABLE "settings" DROP COLUMN "colors_card_dark";
  ALTER TABLE "settings" DROP COLUMN "colors_card_light";
  ALTER TABLE "settings" DROP COLUMN "colors_text_on_dark";
  ALTER TABLE "settings" DROP COLUMN "colors_text_on_light";
  ALTER TABLE "settings" DROP COLUMN "colors_muted_on_dark";
  ALTER TABLE "settings" DROP COLUMN "colors_muted_on_light";
  ALTER TABLE "settings" DROP COLUMN "colors_line_on_dark";
  ALTER TABLE "settings" DROP COLUMN "colors_line_on_light";
  ALTER TABLE "settings" DROP COLUMN "colors_accent";
  ALTER TABLE "settings" DROP COLUMN "colors_accent_ink";
  ALTER TABLE "settings" DROP COLUMN "colors_accent_on_light";
  ALTER TABLE "settings" DROP COLUMN "colors_accent_on_dark";
  ALTER TABLE "settings" DROP COLUMN "form_name";
  ALTER TABLE "settings" DROP COLUMN "form_name_placeholder";
  ALTER TABLE "settings" DROP COLUMN "form_email";
  ALTER TABLE "settings" DROP COLUMN "form_email_placeholder";
  ALTER TABLE "settings" DROP COLUMN "form_phone";
  ALTER TABLE "settings" DROP COLUMN "form_phone_placeholder";
  ALTER TABLE "settings" DROP COLUMN "form_company";
  ALTER TABLE "settings" DROP COLUMN "form_company_placeholder";
  ALTER TABLE "settings" DROP COLUMN "form_project_type";
  ALTER TABLE "settings" DROP COLUMN "form_project_type_placeholder";
  ALTER TABLE "settings" DROP COLUMN "form_budget";
  ALTER TABLE "settings" DROP COLUMN "form_budget_placeholder";
  ALTER TABLE "settings" DROP COLUMN "form_message";
  ALTER TABLE "settings" DROP COLUMN "form_message_placeholder";
  ALTER TABLE "settings" DROP COLUMN "form_template_message";
  ALTER TABLE "settings" DROP COLUMN "form_template_type";
  ALTER TABLE "settings" DROP COLUMN "form_submit";
  ALTER TABLE "settings" DROP COLUMN "form_sending";
  ALTER TABLE "settings" DROP COLUMN "form_success";
  ALTER TABLE "settings" DROP COLUMN "form_error_missing";
  ALTER TABLE "settings" DROP COLUMN "form_error_email";
  ALTER TABLE "settings" DROP COLUMN "form_error_generic";
  ALTER TABLE "settings" DROP COLUMN "form_email_label";
  ALTER TABLE "settings" DROP COLUMN "form_phone_label";
  ALTER TABLE "settings" DROP COLUMN "form_whatsapp_label";
  ALTER TABLE "settings" DROP COLUMN "form_whatsapp_link";
  ALTER TABLE "settings" DROP COLUMN "footer_show_headline";
  DROP TYPE "public"."enum_settings_palette";`)
}
