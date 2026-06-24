import type { Core } from '@strapi/strapi';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const contestModel = strapi.contentType('api::contest.contest');
    if (!contestModel) {
      return;
    }

    const knex = strapi.db.connection;

    const hasContestsTable = await knex.schema.hasTable('contests');
    if (!hasContestsTable) {
      return;
    }

    const hasOldStatusColumn = await knex.schema.hasColumn('contests', 'status');
    const hasNewStatusColumn = await knex.schema.hasColumn('contests', 'contest_status');

    if (hasOldStatusColumn && !hasNewStatusColumn) {
      await knex.schema.alterTable('contests', (table) => {
        table.renameColumn('status', 'contest_status');
      });
    }

    await knex.raw(`DROP TYPE IF EXISTS "public"."contests_status_enum"`);
    await knex.raw(`
      CREATE TYPE "public"."contests_status_enum" AS ENUM ('DRAFT', 'ACTIVE', 'ENDED')
    `);
    await knex.raw(`
      ALTER TABLE "contests"
      ALTER COLUMN "contest_status" TYPE "public"."contests_status_enum"
      USING CASE
        WHEN "contest_status"::text = 'PUBLISHED' THEN 'ACTIVE'
        WHEN "contest_status"::text = 'COMPLETED' THEN 'ENDED'
        ELSE "contest_status"::text
      END::"public"."contests_status_enum"
    `).catch(() => undefined);
    await knex.raw(`
      ALTER TABLE "contests"
      ALTER COLUMN "contest_status" SET DEFAULT 'DRAFT'
    `).catch(() => undefined);
  },
};
