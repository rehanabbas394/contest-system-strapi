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
    await ensurePublicPermissions(strapi, {
      contest: ['find', 'findOne'],
      question: ['find', 'findOne'],
      option: ['find', 'findOne'],
      prize: ['find', 'findOne'],
    });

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
  },
};

async function ensurePublicPermissions(
  strapi: Core.Strapi,
  permissions: Record<string, string[]>,
) {
  const publicRole = await strapi.query('plugin::users-permissions.role').findOne({
    where: { type: 'public' },
  });

  if (!publicRole) {
    return;
  }

  for (const [controller, actions] of Object.entries(permissions)) {
    for (const action of actions) {
      const actionKey = `api::${controller}.${controller}.${action}`;
      const existing = await strapi
        .query('plugin::users-permissions.permission')
        .findOne({
          where: {
            action: actionKey,
            role: publicRole.id,
          },
        });

      if (existing) {
        await strapi.query('plugin::users-permissions.permission').update({
          where: { id: existing.id },
          data: { enabled: true },
        });
        continue;
      }

      await strapi.query('plugin::users-permissions.permission').create({
        data: {
          action: actionKey,
          role: publicRole.id,
          enabled: true,
        },
      });
    }
  }
}
