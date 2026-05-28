"use strict";

// KHA: Not my implementation. Thank this guy for the code:
// https://www.abbymilberg.com/blog/enforcing-required-fields-strapi-drafts

const utils = require("@strapi/utils");
const { ValidationError } = utils.errors;

/**
 * A function that accepts a Strapi lifecycle event and returns an array
 * of required fields that don't have a value set.
 */
const getEmptyRequiredFields = (event, customComponents) => {
  if (!event.model) {
    console.dir(event, {depth: null});
    console.warn('Lifecycle event is missing model information. Skipping required field validation.');
    return [];
  }

 // switch (event.model.modelType) {
 //   case 'component': 
 //     // Stop it from running on core components and config.
 //     if (!customComponents.includes(event.model.collectionName)) {
 //       console.log(`Skipping validation for component ${event.model.collectionName} since it's not in our list of custom components.`);
 //       return []
 //     }
 //     break;
 //   case 'contentType': 
 //     // Don't run on published content; Strapi handles that already.
 //     // Only run on content types we've created, which start with 'api::',
 //     // otherwise it tries to run on core stuff like user profiles.
 //     if (
 //       event.params.data.publishedAt || 
 //       event.model.uid.substring(0,5) !== 'api::'
 //     ) {
 //       console.log(`Skipping validation for content type ${event.model.uid} since it's either already published or not in our API namespace.`);
 //       return []
 //     }
 //     break;
 //   default:
 //     // Don't run on anything that isn't one of our components or content types.
 //     console.log(`Skipping validation for model ${event.model.uid} since it's not a component or content type.`);
 //     return []
 //     break;
 // }

  const modelSchema = strapi.getModel(event.model.uid);
  if (!modelSchema || !modelSchema.attributes) {
    console.warn(`Could not find model schema for ${event.model.uid}. Skipping required field validation.`);
    return [];
  }

  // It made it past all our weird edge cases...
  // Run our actual checks on each field
  return Object.entries(modelSchema.attributes)
    .filter(([, props]) => {
      return props.required;
    })
    .map(([fieldName]) => {
      return fieldName;
    })
    .reduce((acc, fieldName) => {
      const fieldValue = event.params.data[fieldName];

      // If it returns an actual true or false it's getting it from a boolean
      // field in Strapi; empty fields return null
      if (typeof fieldValue === 'boolean') {
        return acc;
      }

      // Check for empty strings and arrays
      if (
        (typeof fieldValue === 'string' || Array.isArray(fieldValue)) &&
        !fieldValue.length
      ) {
        return [...acc, fieldName]
      }

      // No value
      if (!fieldValue) {
        return [...acc, fieldName]
      }

      // It has a value
      return acc;
    }, []);
}



module.exports = async (strapi) => {
    // List slugs of custom components that we've created via site-building
    const customComponents = Object.values(strapi.components).map((vals) => {
      return vals.collectionName;
    });

    strapi.db.lifecycles.subscribe({
    async beforeCreate(event) {
          console.log(`Running content validation on create for model ${event.model.uid}...`);
          const emptyRequiredFields = getEmptyRequiredFields(event, customComponents);

          if (emptyRequiredFields.length > 0) {
            throw new ValidationError(`
              Seite konnte nicht erstellt werden. Bitte füllen Sie die folgenden Pflichtfelder aus:
              ${emptyRequiredFields.join(', ')}
            `);
          }
    },
    async beforeUpdate(event) {
          console.log(`Running content validation on update for model ${event.model.uid}...`);
          const emptyRequiredFields = getEmptyRequiredFields(event, customComponents);

          if (emptyRequiredFields.length > 0) {
            throw new ValidationError(`
              Seite konnte nicht gespeichert werden. Bitte füllen Sie die folgenden Pflichtfelder aus:
              ${emptyRequiredFields.join(', ')}
            `);
          }
    },
  });
};
