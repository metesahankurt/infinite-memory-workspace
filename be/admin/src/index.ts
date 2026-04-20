import type { Core } from '@strapi/strapi';

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    // Auto-grant public permissions for memory API on first start
    const publicRole = await (strapi as any).query('plugin::users-permissions.role').findOne({
      where: { type: 'public' },
    });

    if (!publicRole) return;

    const memoryActions = [
      'api::memory.memory.find',
      'api::memory.memory.findOne',
      'api::memory.memory.create',
      'api::memory.memory.update',
    ];

    const existingPermissions = await (strapi as any)
      .query('plugin::users-permissions.permission')
      .findMany({
        where: { role: publicRole.id, action: { $in: memoryActions } },
      });

    const existingActions = new Set(existingPermissions.map((p: any) => p.action));

    for (const action of memoryActions) {
      if (!existingActions.has(action)) {
        await (strapi as any).query('plugin::users-permissions.permission').create({
          data: { action, role: publicRole.id, enabled: true },
        });
      }
    }

    // Also allow upload for public
    const uploadAction = 'plugin::upload.content-api.upload';
    const uploadExists = await (strapi as any)
      .query('plugin::users-permissions.permission')
      .findOne({ where: { role: publicRole.id, action: uploadAction } });

    if (!uploadExists) {
      await (strapi as any).query('plugin::users-permissions.permission').create({
        data: { action: uploadAction, role: publicRole.id, enabled: true },
      });
    }
  },
};
