'use strict';

const { enabledContentTypes, roleToFlagMapping } = require('../../config/permission-lifecycle');

/**
 * Registers a lifecycle hook that automatically assigns user permission flags
 * to newly created entries based on the creator's Bereichsredaktion role.
 * 
 * @param {object} strapi - The Strapi instance
 */
module.exports = (strapi) => {
  strapi.db.lifecycles.subscribe({
    models: enabledContentTypes,
    async afterCreate(event) {
      try {
        const entryId = event.result.id;
        const contentType = event.model.uid;

        // Fetch the created entry with createdBy populated to get the admin user who created it
        const entry = await strapi.entityService.findOne(
          contentType,
          entryId,
          {
            populate: ['createdBy'],
          }
        );

        if (!entry || !entry.createdBy) {
          strapi.log.warn(
            `[Permission Lifecycle] Skipped auto-assignment for ${contentType} (ID: ${entryId}) - No creator information available`
          );
          return;
        }

        const creatorId = entry.createdBy.id;

        // Fetch the admin user with roles populated
        const adminUser = await strapi.query('admin::user').findOne({
          where: { id: creatorId },
          populate: ['roles'],
        });

        if (!adminUser || !adminUser.roles || adminUser.roles.length === 0) {
          strapi.log.warn(
            `[Permission Lifecycle] Skipped auto-assignment for ${contentType} (ID: ${entryId}) - Creator has no roles`
          );
          return;
        }

        // Find matching roles from the creator's roles
        const userRoles = adminUser.roles;
        const matchedRoles = roleToFlagMapping
          .filter((mapping) => userRoles.some((role) => role.id === mapping.id))
          .map((mapping) => ({
            ...mapping,
            roleName: userRoles.find((role) => role.id === mapping.id)?.name || mapping.name,
          }))
          .sort((a, b) => a.roleName.localeCompare(b.roleName));

        if (matchedRoles.length === 0) {
          strapi.log.info(
            `[Permission Lifecycle] Skipped auto-assignment for ${contentType} (ID: ${entryId}) - No matching Bereichsredaktion role found for creator`
          );
          return;
        }

        // Use the first matched role (alphabetically sorted)
        const selectedRole = matchedRoles[0];

        // Find the corresponding user-permission-flag entry
        const flagResults = await strapi.entityService.findMany(
          'api::user-permission-flag.user-permission-flag',
          {
            filters: {
              user_permission_flag: {
                $eq: selectedRole.key,
              },
            },
            limit: 1,
          }
        );

        if (!flagResults || flagResults.length === 0) {
          strapi.log.warn(
            `[Permission Lifecycle] Skipped auto-assignment for ${contentType} (ID: ${entryId}) - Permission flag '${selectedRole.key}' not found in database`
          );
          return;
        }

        const permissionFlag = flagResults[0];

        // Update the created entry to connect the permission flag
        await strapi.entityService.update(
          contentType,
          entryId,
          {
            data: {
              user_permission_flags: [permissionFlag.id],
            },
          }
        );

        strapi.log.info(
          `[Permission Lifecycle] Auto-assigned flag '${selectedRole.key}' (ID: ${permissionFlag.id}) to ${contentType} (ID: ${entryId}) - User Role: ${selectedRole.roleName}`
        );
      } catch (error) {
        strapi.log.error(
          `[Permission Lifecycle] Error during auto-assignment:`,
          error
        );
      }
    },
  });
};
