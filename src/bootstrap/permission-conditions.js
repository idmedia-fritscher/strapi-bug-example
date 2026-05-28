'use strict';

const { conditions } = require('../../config/permission-conditions');

/**
 * Registers custom permission conditions for Bereichsredaktion roles.
 * These conditions are used to restrict content access based on user_permission_flags.
 * 
 * @param {object} strapi - The Strapi instance
 */
module.exports = async (strapi) => {
  // Map conditions from config to Strapi permission condition format
  const permissionConditions = conditions.map((condition) => ({
    displayName: condition.displayName,
    name: condition.name,
    category: condition.category,
    handler: () => ({
      user_permission_flags: { 
        $elemMatch: {
          user_permission_flag: { $in: [condition.flagKey] },
        },
      },
    }),
  }));

  await strapi.admin.services.permission.conditionProvider.registerMany(permissionConditions);
};
